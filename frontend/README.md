<p align="center">
  <img src="src/app/icon.svg" width="80" height="80" alt="PortalPay Logo" />
</p>

<h1 align="center">PortalPay Subscription Protocol</h1>

<p align="center">
  <strong>Decentralized B2B SaaS Subscription Billing Protocol Deployed on Substrate & ink! Smart Contracts</strong>
</p>

<p align="center">
  <a href="#overview">Overview</a> •
  <a href="#key-architectural-features">Architecture</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#vercel-deployment-guide">Vercel Deployment</a> •
  <a href="#web3-context--state-management">Web3 API Context</a> •
  <a href="#nextjs-config--bundling">Next.js Bundling</a> •
  <a href="#design-system">Design System</a>
</p>

---

## Overview

**PortalPay** is an enterprise-grade, decentralized subscription payment protocol built on **Next.js 16 (App Router)**, **React 19**, and **TypeScript**. It connects directly to the Substrate blockchain network using `@polkadot/api` and interacts dynamically with our custom ink! smart contract via `@polkadot/api-contract`.

The interface features a state-of-the-art glassmorphic dark-mode dashboard tailored for B2B SaaS merchants to register billing plans, obtain copy-paste HTML widgets/checkout URLs, and manage subscribers programmatically on-chain.

---

## Key Architectural Features

- **Robust Blockchain State Engine:** Non-blocking Substrate RPC connection layer featuring a 5-second handshake timeout racing pattern and automated silent background retries to prevent client-side freezing.
- **Client-Side Hydration Safeguards:** Browser-only library components (like `@polkadot/extension-dapp`) are lazy-loaded dynamically with mounting guards to ensure complete compatibility with Next.js Server-Side Rendering (SSR).
- **Environment-Driven Configurations:** Built-in dynamic fallbacks that read contract registers and WebSocket endpoints from Vercel/system environment variables, providing zero-config testnet/mainnet versatility.
- **Micro-transaction Sequencing:** Formulates structured `await` chains for subscription onboarding, verifying vault deposits and allowance approvals before executing on-chain subscribe extrinsics.

---

## Getting Started

### 1. Installation

Install all required dependencies inside the protocol directory:

```bash
npm install
```

### 2. Development Execution

Run the local Next.js development server with Turbopack for near-instant compiling speeds:

```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Compilation

Verify standard type safety and compile the highly optimized build bundle:

```bash
npm run build
npm run start
```

---

## Vercel Deployment Guide

PortalPay is designed to deploy seamlessly to **Vercel** with full monorepo compatibility and zero build-time configuration errors:

### 1. Project Setup
When deploying this repository from a monorepo setup on the Vercel dashboard:
* **Framework Preset:** Select **Next.js**.
* **Root Directory:** Set this to **`frontend`** (to focus the compilation scope inside this directory).

### 2. Environment Variables
To override default local endpoints and point your Vercel deployment to testnets or mainnets, configure the following **Environment Variables** in the Vercel dashboard:

| Variable Name | Description | Default Fallback |
|---|---|---|
| `NEXT_PUBLIC_WS_URL` | The WebSocket endpoint of your Substrate/ink! blockchain node. | `ws://127.0.0.1:9944` |
| `NEXT_PUBLIC_CONTRACT_ADDRESS` | The SS58 address of your deployed PortalPay smart contract. | `5CvxBKWTFdeMAbtHYNAxZQX6AFs7YdXptLwK6Edp9eBrrts9` |

### 3. Compilation Integrity
During Vercel’s compilation pipeline (`next build`), our custom Webpack fallbacks disable browser-incompatible Node.js standard modules (`fs`, `path`, etc.) used internally by the Polkadot-JS SDK. Since blockchain connections are dynamically isolated to client-side mounts, the Vercel builder succeeds with **zero network timeouts or build crashes**.

---

## Web3 Context & State Management

The core state of the blockchain is provided at the root layout via `<Web3Provider>` in `src/context/Web3Context.tsx`.

### Consumable Hook Properties

Developers can consume on-chain variables and transactional utilities from any sub-component using the custom hook:

```typescript
import { useWeb3 } from "@/context/Web3Context";

const {
  wsUrl,               // Configured WebSocket endpoint
  contractAddress,     // Active smart contract address
  blockchainConnected, // Boolean indicating RPC connection status
  connecting,          // Loading state for connection attempts
  walletConnected,     // Boolean indicating active wallet status
  activeAddress,       // Active SS58 subscriber address string
  nativeBalance,       // Free wallet balance in POT
  vaultBalance,        // Balance deposited inside smart contract vault
  allowance,           // Approved POT spender allowance for subscriptions
  oraclePrice,         // Current USD price per POT from on-chain Oracle
  plans,               // Array of registered subscription plans
  subscriptions,       // Array of active subscriptions for current address
  connectWallet,       // Trigger keyring/extension connection
  claimFaucet,         // Claim native POT for development testing
  depositFunds,        // Deposit POT into contract vault
  approveAllowance,    // Grant billing permissions to contract
} = useWeb3();
```

---

## Next.js Config & Bundling

Because the `@polkadot/api` SDK is node-native, bundling it safely for modern browsers requires specific polyfill fallbacks. Our [`next.config.ts`](next.config.ts) handles this gracefully:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {}, // Silence Turbopack webpack-coexistence check error in Next.js 16
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        crypto: false,
        fs: false,
        path: false,
        stream: false,
      };
    }
    return config;
  },
};

export default nextConfig;
```

---

## Design System

The application relies on a premium dark SaaS theme structured with native CSS variables inside [`src/app/globals.css`](src/app/globals.css):

### Core Color Palette

| Token | CSS Variable Value | Purpose |
|---|---|---|
| **Canvas** | `#050505` | Jet-black background canvas |
| **Accent Primary**| `rgba(168, 85, 247, 0.6)` | Vibrant neon-purple accents |
| **Glass Base** | `rgba(255, 255, 255, 0.03)` | Frosted semi-transparent container cards |
| **Border Highlight**| `rgba(255, 255, 255, 0.08)` | Microscopic card outlining |

### Special Visual Layouts

- **Ambient Aurora Glows (`.aurora-bg`):** Multi-layered blurred background gradients that create smooth visual depth.
- **Dot Matrix Overlay (`.dot-grid`):** Micro-pattern grid system providing structural layout contrast.
- **Glassmorphic Inputs (`.glass-input`):** Frosted entries that integrate seamlessly with thin neon borders.
