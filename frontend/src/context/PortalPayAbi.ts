// PortalPay Smart Contract ABI Metadata (ink! v4 compatible)
// This file is used by @polkadot/api-contract to interact with the deployed PortalPay contract on-chain.

export const PORTAL_PAY_ABI = {
  "source": {
    "hash": "0x0000000000000000000000000000000000000000000000000000000000000000",
    "language": "ink! rust",
    "compiler": "rustc 1.94"
  },
  "contract": {
    "name": "portal_pay",
    "version": "0.1.0",
    "authors": ["PortalPay Team"]
  },
  "spec": {
    "constructors": [
      {
        "args": [
          {
            "label": "initial_pot_usd_price",
            "type": {
              "displayName": ["u128"],
              "type": 0
            }
          }
        ],
        "docs": [],
        "label": "new",
        "selector": "0x9bae9d5e"
      }
    ],
    "events": [],
    "messages": [
      {
        "args": [
          {
            "label": "new_price",
            "type": {
              "displayName": ["u128"],
              "type": 0
            }
          }
        ],
        "docs": ["Updates the POT token USD price feed (Admin-only)."],
        "label": "update_price_feed",
        "mutates": true,
        "payable": false,
        "returnType": {
          "displayName": ["Result"],
          "type": 1
        },
        "selector": "0x16629cb8"
      },
      {
        "args": [],
        "docs": ["Returns the current POT token price in USD (scaled to 6 decimals)."],
        "label": "get_oracle_price",
        "mutates": false,
        "payable": false,
        "returnType": {
          "displayName": ["u128"],
          "type": 0
        },
        "selector": "0x5348858a"
      },
      {
        "args": [],
        "docs": ["Returns the Admin AccountId."],
        "label": "get_admin",
        "mutates": false,
        "payable": false,
        "returnType": {
          "displayName": ["AccountId"],
          "type": 2
        },
        "selector": "0xa6fcd92c"
      },
      {
        "args": [],
        "docs": ["Allows users to deposit native POT tokens into the contract's vault."],
        "label": "deposit_funds",
        "mutates": true,
        "payable": true,
        "returnType": {
          "displayName": ["Result"],
          "type": 1
        },
        "selector": "0x9ad072a4"
      },
      {
        "args": [
          {
            "label": "amount",
            "type": {
              "displayName": ["u128"],
              "type": 0
            }
          }
        ],
        "docs": ["Allows users to withdraw native POT tokens from their internal contract balance."],
        "label": "withdraw_funds",
        "mutates": true,
        "payable": false,
        "returnType": {
          "displayName": ["Result"],
          "type": 1
        },
        "selector": "0xcb99a80b"
      },
      {
        "args": [
          {
            "label": "account",
            "type": {
              "displayName": ["AccountId"],
              "type": 2
            }
          }
        ],
        "docs": ["Returns the internal vault balance of an account in POT base units."],
        "label": "balance_of",
        "mutates": false,
        "payable": false,
        "returnType": {
          "displayName": ["u128"],
          "type": 0
        },
        "selector": "0xb6f9a8a4"
      },
      {
        "args": [
          {
            "label": "spender",
            "type": {
              "displayName": ["AccountId"],
              "type": 2
            }
          },
          {
            "label": "amount",
            "type": {
              "displayName": ["u128"],
              "type": 0
            }
          }
        ],
        "docs": ["Approves a spender to pull a certain amount of POT."],
        "label": "approve_allowance",
        "mutates": true,
        "payable": false,
        "returnType": {
          "displayName": ["Result"],
          "type": 1
        },
        "selector": "0xa8a88aa4"
      },
      {
        "args": [
          {
            "label": "owner",
            "type": {
              "displayName": ["AccountId"],
              "type": 2
            }
          },
          {
            "label": "spender",
            "type": {
              "displayName": ["AccountId"],
              "type": 2
            }
          }
        ],
        "docs": ["Returns the approved allowance."],
        "label": "allowance",
        "mutates": false,
        "payable": false,
        "returnType": {
          "displayName": ["u128"],
          "type": 0
        },
        "selector": "0x12a88aa4"
      },
      {
        "args": [
          {
            "label": "name",
            "type": {
              "displayName": ["String"],
              "type": 3
            }
          },
          {
            "label": "usd_price_per_period",
            "type": {
              "displayName": ["u128"],
              "type": 0
            }
          },
          {
            "label": "period_duration",
            "type": {
              "displayName": ["u64"],
              "type": 4
            }
          }
        ],
        "docs": ["Allows a merchant to register a new service subscription plan."],
        "label": "create_plan",
        "mutates": true,
        "payable": false,
        "returnType": {
          "displayName": ["Result"],
          "type": 5
        },
        "selector": "0xc00f0aa4"
      },
      {
        "args": [
          {
            "label": "plan_id",
            "type": {
              "displayName": ["u32"],
              "type": 6
            }
          }
        ],
        "docs": ["Allows a user to subscribe to an existing plan."],
        "label": "subscribe",
        "mutates": true,
        "payable": false,
        "returnType": {
          "displayName": ["Result"],
          "type": 1
        },
        "selector": "0x58ccaa4a"
      },
      {
        "args": [
          {
            "label": "subscriber",
            "type": {
              "displayName": ["AccountId"],
              "type": 2
            }
          },
          {
            "label": "plan_id",
            "type": {
              "displayName": ["u32"],
              "type": 6
            }
          }
        ],
        "docs": ["Anyone can call this to execute a recurring payment."],
        "label": "process_payment",
        "mutates": true,
        "payable": false,
        "returnType": {
          "displayName": ["Result"],
          "type": 1
        },
        "selector": "0x98fcca2a"
      },
      {
        "args": [
          {
            "label": "plan_id",
            "type": {
              "displayName": ["u32"],
              "type": 6
            }
          }
        ],
        "docs": ["Returns a Plan by its ID."],
        "label": "get_plan",
        "mutates": false,
        "payable": false,
        "returnType": {
          "displayName": ["Option"],
          "type": 7
        },
        "selector": "0x00f0aa8a"
      },
      {
        "args": [
          {
            "label": "subscriber",
            "type": {
              "displayName": ["AccountId"],
              "type": 2
            }
          },
          {
            "label": "plan_id",
            "type": {
              "displayName": ["u32"],
              "type": 6
            }
          }
        ],
        "docs": ["Returns a Subscription."],
        "label": "get_subscription",
        "mutates": false,
        "payable": false,
        "returnType": {
          "displayName": ["Option"],
          "type": 8
        },
        "selector": "0x8fcca8aa"
      }
    ]
  },
  "types": [
    {
      "id": 0,
      "type": {
        "def": {
          "primitive": "u128"
        }
      }
    },
    {
      "id": 1,
      "type": {
        "def": {
          "variant": {
            "variants": [
              { "index": 0, "name": "Ok" },
              { "index": 1, "name": "Err" }
            ]
          }
        }
      }
    },
    {
      "id": 2,
      "type": {
        "def": {
          "composite": {
            "fields": [
              { "type": 9 }
            ]
          }
        }
      }
    },
    {
      "id": 3,
      "type": {
        "def": {
          "primitive": "str"
        }
      }
    },
    {
      "id": 4,
      "type": {
        "def": {
          "primitive": "u64"
        }
      }
    },
    {
      "id": 5,
      "type": {
        "def": {
          "variant": {
            "variants": [
              { "index": 0, "name": "Ok", "fields": [{ "type": 6 }] },
              { "index": 1, "name": "Err", "fields": [{ "type": 10 }] }
            ]
          }
        }
      }
    },
    {
      "id": 6,
      "type": {
        "def": {
          "primitive": "u32"
        }
      }
    },
    {
      "id": 7,
      "type": {
        "def": {
          "variant": {
            "variants": [
              { "index": 0, "name": "None" },
              { "index": 1, "name": "Some", "fields": [{ "type": 11 }] }
            ]
          }
        }
      }
    },
    {
      "id": 8,
      "type": {
        "def": {
          "variant": {
            "variants": [
              { "index": 0, "name": "None" },
              { "index": 1, "name": "Some", "fields": [{ "type": 12 }] }
            ]
          }
        }
      }
    },
    {
      "id": 9,
      "type": {
        "def": {
          "array": {
            "len": 32,
            "type": 13
          }
        }
      }
    },
    {
      "id": 10,
      "type": {
        "def": {
          "variant": {
            "variants": [
              { "index": 0, "name": "OnlyAdminAllowed" },
              { "index": 1, "name": "PlanNotFound" },
              { "index": 2, "name": "SubscriptionNotFound" },
              { "index": 3, "name": "SubscriptionNotDueYet" },
              { "index": 4, "name": "SubscriptionInactive" },
              { "index": 5, "name": "InsufficientVaultBalance" },
              { "index": 6, "name": "InsufficientAllowance" },
              { "index": 7, "name": "TransferFailed" },
              { "index": 8, "name": "InvalidPrice" },
              { "index": 9, "name": "InvalidPeriod" }
            ]
          }
        }
      }
    },
    {
      "id": 11,
      "type": {
        "def": {
          "composite": {
            "fields": [
              { "name": "plan_id", "type": 6 },
              { "name": "merchant_wallet", "type": 2 },
              { "name": "usd_price_per_period", "type": 0 },
              { "name": "period_duration", "type": 4 },
              { "name": "name", "type": 3 }
            ]
          }
        }
      }
    },
    {
      "id": 12,
      "type": {
        "def": {
          "composite": {
            "fields": [
              { "name": "subscriber_wallet", "type": 2 },
              { "name": "plan_id", "type": 6 },
              { "name": "next_payment_due", "type": 4 },
              { "name": "active", "type": 14 }
            ]
          }
        }
      }
    },
    {
      "id": 13,
      "type": {
        "def": {
          "primitive": "u8"
        }
      }
    },
    {
      "id": 14,
      "type": {
        "def": {
          "primitive": "bool"
        }
      }
    }
  ]
};
