#![cfg_attr(not(feature = "std"), no_std, no_main)]
#![allow(clippy::arithmetic_side_effects, clippy::cast_possible_truncation)]

#[ink::contract]
mod portal_pay {
    use ink::prelude::string::String;
    use ink::storage::Mapping;

    /// ==========================================
    /// DATA STRUCTURES
    /// ==========================================

    /// Represents a merchant's subscription plan.
    #[derive(scale::Decode, scale::Encode, Debug, Clone, PartialEq, Eq)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    pub struct Plan {
        pub plan_id: u32,
        pub merchant_wallet: AccountId,
        pub usd_price_per_period: u128, // Priced in USD (6 decimals: $10.00 = 10_000_000)
        pub period_duration: u64,       // Period duration in seconds (e.g. 30 days = 2,592,000)
        pub name: String,
    }

    /// Represents an active or paused subscription.
    #[derive(scale::Decode, scale::Encode, Debug, Clone, Copy, PartialEq, Eq)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    pub struct Subscription {
        pub subscriber_wallet: AccountId,
        pub plan_id: u32,
        pub next_payment_due: u64,      // Unix timestamp in seconds when the next charge is due
        pub active: bool,
    }

    /// ==========================================
    /// PORTALPAY SMART CONTRACT
    /// ==========================================
    #[ink(storage)]
    pub struct PortalPay {
        /// Administrator of the protocol (only admin can update the price oracle).
        admin: AccountId,
        
        /// Registry of all subscription plans by ID.
        plans: Mapping<u32, Plan>,
        
        /// Counter to auto-increment and assign unique Plan IDs.
        next_plan_id: u32,
        
        /// Active subscriptions map. Key is `(subscriber_address, plan_id)`.
        subscriptions: Mapping<(AccountId, u32), Subscription>,

        /// Mock Oracle Price Feed: Current price of 1 POT in USD cents (6 decimals).
        /// Example: If 1 POT = $0.50, then current_pot_usd_price = 500_000.
        current_pot_usd_price: u128,

        /// Internal Vault Balances: Tracks POT tokens deposited by users into the contract.
        /// Native tokens are held inside the contract and credited to internal balances
        /// to allow automated recurring deductions without requiring user signatures each month.
        pot_balances: Mapping<AccountId, u128>,

        /// Allowances: Tracks approved amount of POT that a spender (usually this contract)
        /// is allowed to pull from a user's internal vault balance.
        /// Key: `(owner, spender) -> allowance_amount`
        allowances: Mapping<(AccountId, AccountId), u128>,
    }

    /// ==========================================
    /// EVENTS
    /// ==========================================

    /// Emitted when a merchant registers a new subscription plan.
    #[ink(event)]
    pub struct PlanCreated {
        #[ink(topic)]
        plan_id: u32,
        #[ink(topic)]
        merchant: AccountId,
        usd_price: u128,
        name: String,
    }

    /// Emitted when a subscriber initiates a new subscription.
    #[ink(event)]
    pub struct Subscribed {
        #[ink(topic)]
        subscriber: AccountId,
        #[ink(topic)]
        plan_id: u32,
        next_payment_due: u64,
    }

    /// Emitted when a recurring subscription payment is successfully executed.
    #[ink(event)]
    pub struct PaymentProcessed {
        #[ink(topic)]
        subscriber: AccountId,
        #[ink(topic)]
        merchant: AccountId,
        plan_id: u32,
        pot_amount: u128, // Amount of POT deducted and transferred
    }

    /// Emitted when the Mock Oracle is updated by the administrator.
    #[ink(event)]
    pub struct OracleUpdated {
        new_price: u128,
    }

    /// Emitted when internal POT funds are deposited.
    #[ink(event)]
    pub struct FundsDeposited {
        #[ink(topic)]
        account: AccountId,
        amount: u128,
    }

    /// Emitted when internal POT funds are withdrawn.
    #[ink(event)]
    pub struct FundsWithdrawn {
        #[ink(topic)]
        account: AccountId,
        amount: u128,
    }

    /// Emitted when a subscriber approves a POT token allowance.
    #[ink(event)]
    pub struct AllowanceApproved {
        #[ink(topic)]
        owner: AccountId,
        #[ink(topic)]
        spender: AccountId,
        amount: u128,
    }

    /// ==========================================
    /// ERROR CODES
    /// ==========================================
    #[derive(Debug, PartialEq, Eq, scale::Encode, scale::Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo))]
    pub enum Error {
        OnlyAdminAllowed,
        PlanNotFound,
        SubscriptionNotFound,
        SubscriptionNotDueYet,
        SubscriptionInactive,
        InsufficientVaultBalance,
        InsufficientAllowance,
        TransferFailed,
        InvalidPrice,
        InvalidPeriod,
    }

    impl PortalPay {
        /// ==========================================
        /// CONSTRUCTOR
        /// ==========================================
        #[ink(constructor)]
        pub fn new(initial_pot_usd_price: u128) -> Self {
            let caller = Self::env().caller();
            Self {
                admin: caller,
                plans: Mapping::default(),
                next_plan_id: 1,
                subscriptions: Mapping::default(),
                current_pot_usd_price: initial_pot_usd_price,
                pot_balances: Mapping::default(),
                allowances: Mapping::default(),
            }
        }

        /// ==========================================
        /// MOCK ORACLE / ADMIN FUNCTIONS
        /// ==========================================

        /// Updates the POT token USD price feed (Admin-only).
        /// `new_price` represents the price of 1 POT in USD with 6 decimals (e.g. 500_000 for $0.50).
        #[ink(message)]
        pub fn update_price_feed(&mut self, new_price: u128) -> Result<(), Error> {
            self.ensure_admin()?;
            if new_price == 0 {
                return Err(Error::InvalidPrice);
            }
            self.current_pot_usd_price = new_price;
            self.env().emit_event(OracleUpdated { new_price });
            Ok(())
        }

        /// Returns the current POT token price in USD (scaled to 6 decimals).
        #[ink(message)]
        pub fn get_oracle_price(&self) -> u128 {
            self.current_pot_usd_price
        }

        /// Returns the Admin AccountId.
        #[ink(message)]
        pub fn get_admin(&self) -> AccountId {
            self.admin
        }

        /// ==========================================
        /// VAULT & ALLOWANCE INTERFACES (MVP FEATURE)
        /// ==========================================

        /// Allows users to deposit native POT tokens into the contract's vault.
        /// This increases their internal `pot_balances` and is used to pay for subscriptions.
        #[ink(message, payable)]
        pub fn deposit_funds(&mut self) -> Result<(), Error> {
            let caller = self.env().caller();
            let amount = self.env().transferred_value();
            
            let current_balance = self.pot_balances.get(caller).unwrap_or(0);
            self.pot_balances.insert(caller, &(current_balance + amount));
            
            self.env().emit_event(FundsDeposited {
                account: caller,
                amount,
            });
            Ok(())
        }

        /// Allows users to withdraw native POT tokens from their internal contract balance.
        #[ink(message)]
        pub fn withdraw_funds(&mut self, amount: u128) -> Result<(), Error> {
            let caller = self.env().caller();
            let current_balance = self.pot_balances.get(caller).unwrap_or(0);
            
            if current_balance < amount {
                return Err(Error::InsufficientVaultBalance);
            }
            
            self.pot_balances.insert(caller, &(current_balance - amount));
            
            // Transfer native POT back to user's wallet
            if self.env().transfer(caller, amount).is_err() {
                return Err(Error::TransferFailed);
            }

            self.env().emit_event(FundsWithdrawn {
                account: caller,
                amount,
            });
            Ok(())
        }

        /// Returns the internal vault balance of an account in POT base units.
        #[ink(message)]
        pub fn balance_of(&self, account: AccountId) -> u128 {
            self.pot_balances.get(account).unwrap_or(0)
        }

        /// Approves a `spender` to pull a certain `amount` of POT from the caller's internal vault balance.
        /// This mirrors ERC20/PSP22 allowances, allowing PortalPay to execute automated recurring charges.
        #[ink(message)]
        pub fn approve_allowance(&mut self, spender: AccountId, amount: u128) -> Result<(), Error> {
            let owner = self.env().caller();
            self.allowances.insert((owner, spender), &amount);
            
            self.env().emit_event(AllowanceApproved {
                owner,
                spender,
                amount,
            });
            Ok(())
        }

        /// Returns the approved allowance that a `spender` can pull from an `owner`'s balance.
        #[ink(message)]
        pub fn allowance(&self, owner: AccountId, spender: AccountId) -> u128 {
            self.allowances.get((owner, spender)).unwrap_or(0)
        }

        /// ==========================================
        /// MERCHANT & SUBSCRIPTION CORE LOGIC
        /// ==========================================

        /// Allows a merchant to register a new service subscription plan.
        /// `usd_price_per_period` has 6 decimals ($10.00 = 10_000_000).
        /// `period_duration` is in seconds (e.g. 30 days = 2,592,000).
        #[ink(message)]
        pub fn create_plan(&mut self, name: String, usd_price_per_period: u128, period_duration: u64) -> Result<u32, Error> {
            if period_duration == 0 {
                return Err(Error::InvalidPeriod);
            }
            if usd_price_per_period == 0 {
                return Err(Error::InvalidPrice);
            }

            let merchant = self.env().caller();
            let plan_id = self.next_plan_id;
            
            let plan = Plan {
                plan_id,
                merchant_wallet: merchant,
                usd_price_per_period,
                period_duration,
                name: name.clone(),
            };

            self.plans.insert(plan_id, &plan);
            self.next_plan_id += 1;

            self.env().emit_event(PlanCreated {
                plan_id,
                merchant,
                usd_price: usd_price_per_period,
                name,
            });

            Ok(plan_id)
        }

        /// Allows a user to subscribe to an existing merchant plan.
        /// Requires the user to have deposited enough POT into their vault,
        /// and to have approved this contract as a spender (allowance) for automated billing.
        #[ink(message)]
        pub fn subscribe(&mut self, plan_id: u32) -> Result<(), Error> {
            let subscriber = self.env().caller();
            
            // Retrieve plan details
            let plan = self.plans.get(plan_id).ok_or(Error::PlanNotFound)?;
            
            // Calculate POT amount required for the initial payment
            let pot_required = self.calculate_pot_required(plan.usd_price_per_period)?;
            
            // Check subscriber's internal vault balance
            let subscriber_vault_balance = self.pot_balances.get(subscriber).unwrap_or(0);
            if subscriber_vault_balance < pot_required {
                return Err(Error::InsufficientVaultBalance);
            }

            // Check if user approved the contract to pull the POT
            let contract_address = self.env().account_id();
            let allowed_amount = self.allowances.get((subscriber, contract_address)).unwrap_or(0);
            if allowed_amount < pot_required {
                return Err(Error::InsufficientAllowance);
            }

            // Deduct POT from subscriber's vault balance and transfer directly to merchant's wallet
            self.pot_balances.insert(subscriber, &(subscriber_vault_balance - pot_required));
            self.allowances.insert((subscriber, contract_address), &(allowed_amount - pot_required));

            // Pay the merchant immediately
            if self.env().transfer(plan.merchant_wallet, pot_required).is_err() {
                return Err(Error::TransferFailed);
            }

            // Set next payment due date (current time + period duration)
            let current_time = self.env().block_timestamp(); // unix timestamp in seconds (ink! represents in milliseconds, so we divide by 1000)
            let current_time_sec = current_time / 1000;
            let next_payment_due = current_time_sec + plan.period_duration;

            let subscription = Subscription {
                subscriber_wallet: subscriber,
                plan_id,
                next_payment_due,
                active: true,
            };

            self.subscriptions.insert((subscriber, plan_id), &subscription);

            // Emit events for transparency
            self.env().emit_event(Subscribed {
                subscriber,
                plan_id,
                next_payment_due,
            });

            self.env().emit_event(PaymentProcessed {
                subscriber,
                merchant: plan.merchant_wallet,
                plan_id,
                pot_amount: pot_required,
            });

            Ok(())
        }

        /// Anyone can call this to execute a recurring payment if the subscription's next_payment_due has passed.
        /// It calculates the required POT based on the USD price and the current oracle price,
        /// pulls the POT from the subscriber's internal contract balance using the allowance,
        /// transfers the POT directly to the merchant, and updates next_payment_due.
        #[ink(message)]
        pub fn process_payment(&mut self, subscriber: AccountId, plan_id: u32) -> Result<(), Error> {
            // Fetch active subscription
            let mut sub = self.subscriptions.get((subscriber, plan_id)).ok_or(Error::SubscriptionNotFound)?;
            if !sub.active {
                return Err(Error::SubscriptionInactive);
            }

            // Verify if payment is actually due
            let current_time_sec = self.env().block_timestamp() / 1000;
            if current_time_sec < sub.next_payment_due {
                return Err(Error::SubscriptionNotDueYet);
            }

            // Retrieve plan details
            let plan = self.plans.get(plan_id).ok_or(Error::PlanNotFound)?;

            // Calculate POT amount based on latest oracle conversion
            let pot_required = self.calculate_pot_required(plan.usd_price_per_period)?;

            // Verify and pull funds from subscriber vault
            let subscriber_vault_balance = self.pot_balances.get(subscriber).unwrap_or(0);
            if subscriber_vault_balance < pot_required {
                // If funds are insufficient, deactivate subscription to prevent further attempts
                sub.active = false;
                self.subscriptions.insert((subscriber, plan_id), &sub);
                return Err(Error::InsufficientVaultBalance);
            }

            // Verify and deduct allowance for the contract to pull the POT
            let contract_address = self.env().account_id();
            let allowed_amount = self.allowances.get((subscriber, contract_address)).unwrap_or(0);
            if allowed_amount < pot_required {
                return Err(Error::InsufficientAllowance);
            }

            // Deduct the POT balance and allowance
            self.pot_balances.insert(subscriber, &(subscriber_vault_balance - pot_required));
            self.allowances.insert((subscriber, contract_address), &(allowed_amount - pot_required));

            // Dispatch payment directly to merchant's wallet
            if self.env().transfer(plan.merchant_wallet, pot_required).is_err() {
                return Err(Error::TransferFailed);
            }

            // Extend next payment due date
            sub.next_payment_due += plan.period_duration;
            self.subscriptions.insert((subscriber, plan_id), &sub);

            // Emit event
            self.env().emit_event(PaymentProcessed {
                subscriber,
                merchant: plan.merchant_wallet,
                plan_id,
                pot_amount: pot_required,
            });

            Ok(())
        }

        /// Returns a Plan by its ID.
        #[ink(message)]
        pub fn get_plan(&self, plan_id: u32) -> Option<Plan> {
            self.plans.get(plan_id)
        }

        /// Returns a Subscription by subscriber address and Plan ID.
        #[ink(message)]
        pub fn get_subscription(&self, subscriber: AccountId, plan_id: u32) -> Option<Subscription> {
            self.subscriptions.get((subscriber, plan_id))
        }

        /// ==========================================
        /// INTERNAL UTILITY FUNCTIONS
        /// ==========================================

        /// Checks if the caller is the contract admin.
        fn ensure_admin(&self) -> Result<(), Error> {
            if self.env().caller() != self.admin {
                return Err(Error::OnlyAdminAllowed);
            }
            Ok(())
        }

        /// Calculates the required POT base units for a given USD price.
        /// Conversion: POT_amount = (USD_price / POT_USD_price) * 10^14.
        /// Both USD prices are scaled to 6 decimals, so:
        /// `pot_required = (usd_price * 10^14) / current_pot_usd_price`
        pub fn calculate_pot_required(&self, usd_price: u128) -> Result<u128, Error> {
            if self.current_pot_usd_price == 0 {
                return Err(Error::InvalidPrice);
            }
            // Base decimals for POT token is 14 (1 POT = 10^14 base units)
            let base_decimals: u128 = 100_000_000_000_000;
            
            // To maintain arithmetic precision, we multiply before we divide
            let pot_required = usd_price
                .checked_mul(base_decimals)
                .ok_or(Error::InvalidPrice)?
                .checked_div(self.current_pot_usd_price)
                .ok_or(Error::InvalidPrice)?;
                
            Ok(pot_required)
        }
    }

    /// ==========================================
    /// UNIT TESTS (for compiling validation)
    /// ==========================================
    #[cfg(test)]
    mod tests {
        use super::*;

        #[ink::test]
        fn constructor_works() {
            let contract = PortalPay::new(500_000); // 1 POT = $0.50
            assert_eq!(contract.get_oracle_price(), 500_000);
            assert_eq!(contract.get_admin(), AccountId::from([0x01; 32]));
        }

        #[ink::test]
        fn update_price_works() {
            let mut contract = PortalPay::new(500_000);
            assert_eq!(contract.update_price_feed(600_000), Ok(()));
            assert_eq!(contract.get_oracle_price(), 600_000);
        }

        #[ink::test]
        fn pot_calculation_works() {
            let contract = PortalPay::new(500_000); // 1 POT = $0.50
            // $10.00 usd_price (10_000_000)
            let pot_required = contract.calculate_pot_required(10_000_000).unwrap();
            // Expected: 20 POT (20 * 10^14 base units = 2_000_000_000_000_000)
            assert_eq!(pot_required, 2_000_000_000_000_000);
        }

        #[ink::test]
        fn create_plan_works() {
            let mut contract = PortalPay::new(500_000);
            let result = contract.create_plan(String::from("Netflix"), 10_000_000, 2592000);
            assert_eq!(result, Ok(1));
            
            let plan = contract.get_plan(1).unwrap();
            assert_eq!(plan.name, "Netflix");
            assert_eq!(plan.usd_price_per_period, 10_000_000);
        }
    }
}
