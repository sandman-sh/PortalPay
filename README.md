<p align="center">
  <img src="frontend/src/app/icon.svg" width="80" height="80" alt="PortalPay Logo" />
</p>

<h1 align="center">PortalPay</h1>

<p align="center">
  <strong>Decentralized Subscription Payment Protocol on Portaldot</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#smart-contract">Smart Contract</a> •
  <a href="#project-structure">Project Structure</a> •
  <a href="#license">License</a>
</p>

---

## Overview

**PortalPay** is a fully on-chain, decentralized subscription management protocol built on the **Portaldot** (Substrate) blockchain. It enables merchants to create USD-priced recurring billing plans and subscribers to pay automatically using native **POT** tokens — with real-time oracle price conversion ensuring stable dollar-equivalent charges regardless of token price fluctuations.

No mock data. No simulated transactions. Every operation — from vault deposits to recurring payment processing — is executed as a real extrinsic on-chain.

---

## Features

| Category | Details |
|---|---|
| **Merchant Dashboard** | Create and manage subscription plans priced in USD with configurable billing periods |
| **Subscriber Dashboard** | Subscribe to plans, fund vault, set allowances, and track active subscriptions |
| **Internal Vault System** | Deposit/withdraw native POT tokens into a contract-managed vault for automated billing |
| **ERC20-style Allowances** | Approve the contract to pull funds automatically for recurring charges |
| **Oracle Price Feed** | Admin-controlled POT/USD price oracle ensures subscribers always pay the correct dollar equivalent |
| **Recurring Payments** | Permissionless `process_payment` — anyone can trigger overdue subscription renewals on-chain |
| **Real-time State Sync** | Frontend polls on-chain state every 8 seconds for live balance, plan, and subscription updates |
| **Wallet Integration** | Supports Polkadot.js browser extension and built-in dev keyring (Alice/Bob) for local testing |
| **Offline Mode** | Gracefully handles node disconnections with auto-retry and a skip-to-dashboard option |

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 16)                │
│                                                         │
│  Landing Page  →  Wallet Connect  →  Dashboard Cockpit  │
│                                       ├── Merchant View │
│                                       └── Subscriber    │
│                         │               View            │
│                         │                               │
│              ┌──────────┴──────────┐                    │
│              │   Web3Context.tsx    │                    │
│              │  (State Management) │                    │
│              └──────────┬──────────┘                    │
└─────────────────────────┼───────────────────────────────┘
                          │ WebSocket (RPC)
                          │ @polkadot/api
                          ▼
┌─────────────────────────────────────────────────────────┐
│              PORTALDOT SUBSTRATE NODE                   │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │            PortalPay ink! Smart Contract           │  │
│  │                                                    │  │
│  │  Storage:                                          │  │
│  │  ├── plans:          Mapping<u32, Plan>            │  │
│  │  ├── subscriptions:  Mapping<(AccId, u32), Sub>   │  │
│  │  ├── pot_balances:   Mapping<AccId, u128>         │  │
│  │  ├── allowances:     Mapping<(AccId, AccId), u128>│  │
│  │  └── oracle_price:   u128 (6 decimals)            │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org/) | 16.2.6 | React framework with Turbopack |
| [React](https://react.dev/) | 19.2.4 | UI component library |
| [TypeScript](https://typescriptlang.org/) | 5.x | Type-safe development |
| [@polkadot/api](https://polkadot.js.org/docs/api/) | 16.5.6 | Substrate RPC client |
| [@polkadot/api-contract](https://polkadot.js.org/docs/api-contract/) | 16.5.6 | ink! smart contract interaction |
| [@polkadot/extension-dapp](https://polkadot.js.org/docs/extension/) | 0.63.1 | Browser wallet integration |
| [Lucide React](https://lucide.dev/) | 1.17.0 | Icon library |

### Smart Contract
| Technology | Version | Purpose |
|---|---|---|
| [ink!](https://use.ink/) | 4.3.0 | Rust eDSL for Substrate smart contracts |
| [parity-scale-codec](https://github.com/paritytech/parity-scale-codec) | 3.1.5 | Binary serialization codec |
| [scale-info](https://github.com/paritytech/scale-info) | 2.6.0 | Type metadata for ABI generation |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x
- **Rust** ≥ 1.70 (with `wasm32-unknown-unknown` target)
- **cargo-contract** ≥ 3.x — `cargo install cargo-contract`
- **Portaldot Substrate Node** — local development chain

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/portal.git
cd portal
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Build the Smart Contract

```bash
cd contract
cargo contract build --release
```

This generates the `.contract`, `.wasm`, and `metadata.json` files in `target/ink/`.

### 4. Start the Local Blockchain Node

In a **separate terminal**, launch your Portaldot development node:

```bash
portaldot_dev --dev --alice
```

> The node must be running on `ws://127.0.0.1:9944` before the frontend can establish an RPC connection.

### 5. Deploy the Smart Contract

Using the [Contracts UI](https://contracts-ui.substrate.io/) or `cargo-contract`:

```bash
cargo contract instantiate \
  --constructor new \
  --args 500000 \
  --suri //Alice \
  --value 0 \
  --url ws://127.0.0.1:9944
```

The `--args 500000` sets the initial oracle price to **$0.50** per POT token (6 decimal places).

Copy the deployed contract address — you'll enter it in the frontend connection portal.

### 6. Start the Frontend

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 7. Connect & Use

1. Click **Start** on the landing page
2. Connect using your **Polkadot.js extension** or the built-in **Dev Keyring** (Alice/Bob)
3. On the **Blockchain Connect Portal**, enter:
   - **RPC Endpoint**: `ws://127.0.0.1:9944`
   - **Contract Address**: *(paste from step 5)*
4. Click **Establish RPC Connection**

> **Tip:** If you don't have a node running yet, click **Skip to Dashboard (Offline Mode)** to explore the UI. The app will auto-connect when a node comes online.

---

## Smart Contract

### Contract: `PortalPay`

The core protocol logic lives in [`contract/lib.rs`](contract/lib.rs). All monetary values use **6-decimal USD precision** (e.g., `$10.00 = 10_000_000`) and POT tokens use **14-decimal base units**.

### Messages

| Message | Access | Description |
|---|---|---|
| `create_plan(name, usd_price, period)` | Public | Register a new subscription plan (caller becomes merchant) |
| `subscribe(plan_id)` | Public | Subscribe to a plan — charges the first payment immediately |
| `process_payment(subscriber, plan_id)` | Public | Execute an overdue recurring payment (permissionless) |
| `deposit_funds()` | Public | Deposit native POT into the internal vault (payable) |
| `withdraw_funds(amount)` | Public | Withdraw POT from the internal vault |
| `approve_allowance(spender, amount)` | Public | Approve contract to pull POT for automated billing |
| `update_price_feed(new_price)` | Admin | Update the POT/USD oracle price |
| `get_plan(plan_id)` | View | Query a plan by ID |
| `get_subscription(subscriber, plan_id)` | View | Query a subscription by subscriber + plan |
| `balance_of(account)` | View | Query internal vault balance |
| `allowance(owner, spender)` | View | Query approved allowance |
| `get_oracle_price()` | View | Query current POT/USD price |
| `get_admin()` | View | Query admin account |

### Events

| Event | Emitted When |
|---|---|
| `PlanCreated` | A new subscription plan is registered |
| `Subscribed` | A user subscribes to a plan |
| `PaymentProcessed` | A subscription payment is executed |
| `OracleUpdated` | The admin updates the price feed |
| `FundsDeposited` | POT tokens are deposited into the vault |
| `FundsWithdrawn` | POT tokens are withdrawn from the vault |
| `AllowanceApproved` | A spending allowance is set |

### Error Codes

| Error | Condition |
|---|---|
| `OnlyAdminAllowed` | Non-admin attempts an admin-only operation |
| `PlanNotFound` | Referenced plan ID does not exist |
| `SubscriptionNotFound` | No subscription exists for the given key |
| `SubscriptionNotDueYet` | Payment triggered before the due date |
| `SubscriptionInactive` | Attempting to process a deactivated subscription |
| `InsufficientVaultBalance` | User's vault doesn't have enough POT |
| `InsufficientAllowance` | Contract isn't approved to pull enough POT |
| `TransferFailed` | Native token transfer to merchant failed |
| `InvalidPrice` | Zero or invalid price provided |
| `InvalidPeriod` | Zero billing period provided |

### Payment Flow

```
Subscriber                    PortalPay Contract              Merchant
    │                               │                            │
    ├── deposit_funds(POT) ────────►│                            │
    ├── approve_allowance() ───────►│                            │
    ├── subscribe(plan_id) ────────►│                            │
    │                               ├── Deduct vault balance     │
    │                               ├── Reduce allowance         │
    │                               ├── Transfer POT ───────────►│
    │                               ├── Set next_payment_due     │
    │                               └── Emit events              │
    │                               │                            │
    │   ... 30 days later ...       │                            │
    │                               │                            │
    ├── process_payment() ─────────►│ (anyone can call this)     │
    │                               ├── Verify due date passed   │
    │                               ├── Calculate POT at oracle  │
    │                               ├── Deduct + Transfer ──────►│
    │                               └── Extend due date          │
```

---

## Project Structure

```
portal/
├── contract/                      # ink! Smart Contract
│   ├── Cargo.toml                 # Rust dependencies & features
│   ├── lib.rs                     # PortalPay contract source (528 lines)
│   └── target/                    # Build artifacts
│
├── frontend/                      # Next.js 16 Web Application
│   ├── next.config.ts             # Turbopack + Webpack fallback config
│   ├── package.json               # Node dependencies
│   ├── tsconfig.json              # TypeScript configuration
│   │
│   └── src/
│       ├── app/
│       │   ├── layout.tsx         # Root layout with Web3Provider
│       │   ├── page.tsx           # Landing page (SaaS marketing)
│       │   ├── globals.css        # Design system (glassmorphism, aurora)
│       │   ├── icon.svg           # Brand favicon
│       │   │
│       │   ├── app/
│       │   │   └── page.tsx       # Main dashboard cockpit
│       │   │                        # (merchant + subscriber views)
│       │   │
│       │   └── checkout/
│       │       └── [id]/
│       │           └── page.tsx   # Subscription checkout wizard
│       │
│       └── context/
│           ├── Web3Context.tsx    # Global blockchain state provider
│           └── PortalPayAbi.ts   # Contract ABI/metadata
│
└── README.md                     # ← You are here
```

---

## Environment Configuration

The frontend connects to the blockchain via WebSocket. Configuration is entered through the in-app **Blockchain Connect Portal** and persisted in `localStorage`:

| Key | Default | Description |
|---|---|---|
| `portalpay_ws` | `ws://127.0.0.1:9944` | Portaldot node RPC endpoint |
| `portalpay_contract` | — | Deployed PortalPay contract address |

---

## Development

### Running Tests (Smart Contract)

```bash
cd contract
cargo test
```

### Building for Production (Frontend)

```bash
cd frontend
npm run build
npm start
```

### Linting

```bash
cd frontend
npm run lint
```

---

## Design

PortalPay features a premium glassmorphic dark-mode UI with:

- **Aurora gradient backgrounds** — animated ambient lighting effects
- **Glass-card components** — frosted glass panels with subtle borders
- **Dot-grid overlays** — depth-adding geometric patterns
- **Micro-animations** — smooth transitions, pulse indicators, and loading states
- **Premium typography** — Inter + JetBrains Mono font pairing
- **Responsive layout** — mobile-first, adapts from 320px to ultrawide

---

## License

This project is provided as-is for educational and development purposes.

---

<p align="center">
  Built with 🟣 on <strong>Portaldot</strong>
</p>
