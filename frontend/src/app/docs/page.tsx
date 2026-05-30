"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWeb3 } from '@/context/Web3Context';
import { 
  ArrowRight, 
  Cpu, 
  Layers, 
  DollarSign, 
  ShieldCheck, 
  Zap, 
  Clock, 
  Copy, 
  Check, 
  Terminal, 
  BookOpen, 
  ChevronRight, 
  ExternalLink,
  Code,
  Compass,
  Sparkles,
  Info
} from 'lucide-react';

export default function DeveloperDocsPage() {
  const router = useRouter();
  const { 
    blockchainConnected, 
    walletConnected, 
    activeAddress, 
    activeWallet, 
    nativeBalance, 
    vaultBalance, 
    allowance, 
    oraclePrice,
    wsUrl,
    contractAddress 
  } = useWeb3();

  const [isClient, setIsClient] = useState(false);
  const [activeTab, setActiveTab] = useState<'intro' | 'hooks' | 'checkout' | 'abi'>('intro');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  if (!isClient) return null;

  return (
    <div className="flex flex-col min-h-screen relative bg-[#050505] text-[#F8F9FA] font-sans">
      {/* Premium Ambient Backgrounds */}
      <div className="aurora-bg"></div>
      <div className="dot-grid"></div>

      {/* ==========================================
         NAVIGATION HEADER
         ========================================== */}
      <header className="sticky top-0 w-full z-50 border-b border-white/[0.05] bg-[#050505]/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push('/')}>
            <div className="h-8 w-8 bg-gradient-to-tr from-purple-600 to-purple-400 rounded-lg flex items-center justify-center glow-pill">
              <Cpu className="h-4 w-4 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white">
              Portal<span className="text-purple-500 font-extrabold">Pay</span>
              <span className="ml-2 px-1.5 py-0.5 bg-purple-500/10 text-purple-400 text-[9px] uppercase tracking-wider rounded border border-purple-500/20 font-bold">Docs</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push('/app')}
              className="btn-premium px-6 py-2 text-xs flex items-center gap-1.5"
            >
              Start App
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </header>

      {/* ==========================================
         HERO SECTION
         ========================================== */}
      <section className="relative pt-12 pb-8 px-6 max-w-7xl mx-auto w-full z-10">
        <div className="flex flex-col gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-950/20 border border-purple-500/20 rounded-full text-xs text-purple-300 w-fit">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Developer Reference Manual</span>
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">
            Integration Specifications & Hook API
          </h2>
          <p className="text-sm text-gray-400 max-w-2xl leading-relaxed">
            Integrate PortalPay's decentralized payment infrastructure directly into your custom SaaS applications or websites. Fully compatible with Portaldot smart contract runtimes.
          </p>
        </div>
      </section>

      {/* ==========================================
         MAIN LAYOUT COCKPIT
         ========================================== */}
      <main className="max-w-7xl mx-auto w-full px-6 pb-24 grid grid-cols-1 lg:grid-cols-4 gap-8 z-10 flex-1">
        
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-1 flex flex-col gap-2">
          <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider px-3 mb-2">Protocol Architecture</div>
          
          <button 
            onClick={() => setActiveTab('intro')}
            className={`w-full text-left p-3 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${activeTab === 'intro' ? 'bg-purple-950/20 text-white border-l-2 border-purple-500 font-bold' : 'text-gray-400 hover:text-white hover:bg-white/[0.02]'}`}
          >
            <span>Getting Started</span>
            <ChevronRight className="h-3.5 w-3.5 opacity-65" />
          </button>

          <button 
            onClick={() => setActiveTab('hooks')}
            className={`w-full text-left p-3 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${activeTab === 'hooks' ? 'bg-purple-950/20 text-white border-l-2 border-purple-500 font-bold' : 'text-gray-400 hover:text-white hover:bg-white/[0.02]'}`}
          >
            <span>useWeb3() React Hook</span>
            <ChevronRight className="h-3.5 w-3.5 opacity-65" />
          </button>

          <button 
            onClick={() => setActiveTab('checkout')}
            className={`w-full text-left p-3 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${activeTab === 'checkout' ? 'bg-purple-950/20 text-white border-l-2 border-purple-500 font-bold' : 'text-gray-400 hover:text-white hover:bg-white/[0.02]'}`}
          >
            <span>Checkout Widget Integration</span>
            <ChevronRight className="h-3.5 w-3.5 opacity-65" />
          </button>

          <button 
            onClick={() => setActiveTab('abi')}
            className={`w-full text-left p-3 rounded-lg text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${activeTab === 'abi' ? 'bg-purple-950/20 text-white border-l-2 border-purple-500 font-bold' : 'text-gray-400 hover:text-white hover:bg-white/[0.02]'}`}
          >
            <span>Smart Contract & ABI Specs</span>
            <ChevronRight className="h-3.5 w-3.5 opacity-65" />
          </button>

          {/* Interactive Live States Widget */}
          <div className="mt-8 p-4 bg-white/[0.02] border border-white/[0.04] rounded-xl flex flex-col gap-4">
            <div className="flex items-center gap-1.5 border-b border-white/[0.05] pb-2">
              <span className="h-2 w-2 rounded-full bg-purple-500 animate-pulse"></span>
              <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">Live Sandbox Context</span>
            </div>
            <div className="flex flex-col gap-2.5 font-mono text-[10px] text-gray-400">
              <div className="flex justify-between">
                <span>Node Connection:</span>
                <span className={blockchainConnected ? "text-green-400" : "text-yellow-400"}>
                  {blockchainConnected ? "CONNECTED" : "OFFLINE"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>User Wallet:</span>
                <span className="text-white truncate max-w-[100px]">{walletConnected ? activeWallet : "NOT INSTATED"}</span>
              </div>
              <div className="flex justify-between">
                <span>Native Balance:</span>
                <span className="text-white">{nativeBalance.toFixed(2)} POT</span>
              </div>
              <div className="flex justify-between">
                <span>Vault Balance:</span>
                <span className="text-purple-400">{vaultBalance.toFixed(2)} POT</span>
              </div>
              <div className="flex justify-between">
                <span>Vault Allowance:</span>
                <span className="text-purple-400">{allowance.toFixed(2)} POT</span>
              </div>
              <div className="flex justify-between">
                <span>POT Price Oracle:</span>
                <span className="text-green-400">${oraclePrice.toFixed(2)} USD</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Documentation Content Center */}
        <section className="lg:col-span-3 flex flex-col gap-6">
          
          {/* TAB 1: INTRO */}
          {activeTab === 'intro' && (
            <div className="glass-card p-8 rounded-xl flex flex-col gap-6 animate-fadeIn">
              <div className="flex items-center gap-2 border-b border-white/[0.05] pb-4">
                <Compass className="h-5 w-5 text-purple-400" />
                <h3 className="font-display font-bold text-xl text-white">Getting Started</h3>
              </div>

              <p className="text-sm text-gray-400 leading-relaxed">
                PortalPay is a non-custodial decentralized recurring payment protocol. Merchants register subscription tiers priced in fiat dollars (USD), and subscribers authorize the PortalPay contract to deduct the dollar-equivalent amount of native POT utility tokens automatically using approved on-chain allowances.
              </p>

              <div className="flex flex-col gap-3">
                <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider">How to implement the architecture:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-1">
                  <div className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-lg">
                    <span className="text-[11px] font-bold text-white block mb-1">1. Define Plans</span>
                    <span className="text-[11px] text-gray-400 leading-relaxed block">
                      Register a plan on-chain using our Merchant Dashboard. You'll receive a unique on-chain `PlanId`.
                    </span>
                  </div>
                  <div className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-lg">
                    <span className="text-[11px] font-bold text-white block mb-1">2. Embed Checkouts</span>
                    <span className="text-[11px] text-gray-400 leading-relaxed block">
                      Forward subscribers directly to the pre-built, elegant PortalPay Checkout page with your `PlanId`.
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#0B0B0C] border border-white/[0.04] p-4 rounded-lg flex flex-col gap-2">
                <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block font-mono">Current RPC Endpoint configs</span>
                <div className="flex justify-between items-center bg-black/40 p-2.5 rounded font-mono text-xs">
                  <span className="text-gray-400">WsProvider endpoint:</span>
                  <span className="text-white select-all">{wsUrl}</span>
                </div>
                <div className="flex justify-between items-center bg-black/40 p-2.5 rounded font-mono text-xs mt-1">
                  <span className="text-gray-400">PortalPay deployed contract:</span>
                  <span className="text-purple-300 text-[10px] select-all truncate max-w-[220px] sm:max-w-none">{contractAddress || "Not set"}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REACT HOOKS */}
          {activeTab === 'hooks' && (
            <div className="glass-card p-8 rounded-xl flex flex-col gap-6 animate-fadeIn">
              <div className="flex items-center gap-2 border-b border-white/[0.05] pb-4">
                <Code className="h-5 w-5 text-purple-400" />
                <h3 className="font-display font-bold text-xl text-white">useWeb3() React Hook</h3>
              </div>

              <p className="text-sm text-gray-400 leading-relaxed">
                If you are building a custom React/Next.js dashboard inside your own app, you can consume the entire on-chain state engine using our unified React hook.
              </p>

              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Example Usage snippet</span>
                  <button 
                    onClick={() => copyToClipboard(`import { useWeb3 } from '@/context/Web3Context';\n\nconst MyComponent = () => {\n  const { \n    walletConnected, \n    activeAddress, \n    vaultBalance, \n    depositFunds \n  } = useWeb3();\n\n  return (\n    <div>\n      <p>Wallet Address: {activeAddress}</p>\n      <p>Escrow Balance: {vaultBalance} POT</p>\n      <button onClick={() => depositFunds(20.00)}>Deposit $20.00 POT</button>\n    </div>\n  );\n};`, 'hook')}
                    className="text-[10px] text-gray-400 hover:text-white flex items-center gap-1 transition"
                  >
                    {copiedText === 'hook' ? <Check className="h-3 w-3 text-green-400" /> : <Copy className="h-3 w-3" />}
                    {copiedText === 'hook' ? 'Copied!' : 'Copy Code'}
                  </button>
                </div>

                <div className="bg-[#0B0B0C] border border-white/[0.04] p-4 rounded-lg font-mono text-[11px] text-purple-300 overflow-x-auto leading-relaxed">
                  <pre>{`import { useWeb3 } from '@/context/Web3Context';

const MyComponent = () => {
  const { 
    walletConnected, 
    activeAddress, 
    vaultBalance, 
    depositFunds 
  } = useWeb3();

  return (
    <div>
      <p>Wallet Address: {activeAddress}</p>
      <p>Escrow Balance: {vaultBalance} POT</p>
      <button onClick={() => depositFunds(20.00)}>Deposit $20.00 POT</button>
    </div>
  );
};`}</pre>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Hook Core variables Reference</span>
                <div className="border border-white/[0.05] rounded-lg overflow-hidden">
                  <table className="w-full text-left font-mono text-xs border-collapse">
                    <thead>
                      <tr className="bg-white/[0.03] text-gray-300 font-sans font-bold border-b border-white/[0.05]">
                        <th className="p-3">Variable</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03] text-gray-400">
                      <tr>
                        <td className="p-3 text-white">`walletConnected`</td>
                        <td className="p-3 text-purple-400">boolean</td>
                        <td className="p-3">Indicates if user wallet is actively coupled.</td>
                      </tr>
                      <tr>
                        <td className="p-3 text-white">`activeAddress`</td>
                        <td className="p-3 text-purple-400">string</td>
                        <td className="p-3">The subscriber's SS58 encoded account address.</td>
                      </tr>
                      <tr>
                        <td className="p-3 text-white">`vaultBalance`</td>
                        <td className="p-3 text-purple-400">number</td>
                        <td className="p-3">The amount of POT deposited in contract vault.</td>
                      </tr>
                      <tr>
                        <td className="p-3 text-white">`allowance`</td>
                        <td className="p-3 text-purple-400">number</td>
                        <td className="p-3">Contract's spending approval amount in POT.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CHECKOUT */}
          {activeTab === 'checkout' && (
            <div className="glass-card p-8 rounded-xl flex flex-col gap-6 animate-fadeIn">
              <div className="flex items-center gap-2 border-b border-white/[0.05] pb-4">
                <ArrowRight className="h-5 w-5 text-purple-400" />
                <h3 className="font-display font-bold text-xl text-white">Checkout Widget Integration</h3>
              </div>

              <p className="text-sm text-gray-400 leading-relaxed">
                PortalPay features a premium pre-built, on-chain checkout page (`/checkout/[id]`) that merchants can embed or link to. The widget guides the user step-by-step through connection, funding their vault, approving allowances, and final subscription signing.
              </p>

              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Example Iframe Embedding Integration</span>
                  <button 
                    onClick={() => copyToClipboard(`<iframe \n  src="http://localhost:3000/checkout/1" \n  width="100%" \n  height="700px" \n  style={{ border: 'none', borderRadius: '16px' }} \n  title="PortalPay Checkout"\n/>`, 'iframe')}
                    className="text-[10px] text-gray-400 hover:text-white flex items-center gap-1 transition"
                  >
                    {copiedText === 'iframe' ? <Check className="h-3 w-3 text-green-400" /> : <Copy className="h-3 w-3" />}
                    {copiedText === 'iframe' ? 'Copied!' : 'Copy Code'}
                  </button>
                </div>

                <div className="bg-[#0B0B0C] border border-white/[0.04] p-4 rounded-lg font-mono text-[11px] text-purple-300 overflow-x-auto leading-relaxed">
                  <pre>{`<iframe 
  src="http://localhost:3000/checkout/1" 
  width="100%" 
  height="700px" 
  style={{ border: 'none', borderRadius: '16px', background: 'transparent' }} 
  title="PortalPay Checkout"
/>`}</pre>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Checkout Wizard Sequence</span>
                <div className="p-4 bg-[#0A0A0A] border border-white/[0.04] rounded-lg text-xs leading-relaxed text-gray-400 flex flex-col gap-3 font-sans">
                  <div className="flex gap-2">
                    <span className="h-5 w-5 bg-purple-900/30 border border-purple-500/30 text-purple-300 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">1</span>
                    <p><strong className="text-white">Verify Wallet:</strong> User logs in via their browser wallet extension or sandboxed keyrings.</p>
                  </div>
                  <div className="flex gap-2 border-t border-white/[0.03] pt-3">
                    <span className="h-5 w-5 bg-purple-900/30 border border-purple-500/30 text-purple-300 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">2</span>
                    <p><strong className="text-white">Fund Escrow:</strong> Computes the required POT for the subscription dynamically based on the oracle conversion feed and lets the user fund the internal vault.</p>
                  </div>
                  <div className="flex gap-2 border-t border-white/[0.03] pt-3">
                    <span className="h-5 w-5 bg-purple-900/30 border border-purple-500/30 text-purple-300 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">3</span>
                    <p><strong className="text-white">Approve Allowance:</strong> Authorizes the PortalPay smart contract to draw funds automatically on billing cycle updates.</p>
                  </div>
                  <div className="flex gap-2 border-t border-white/[0.03] pt-3">
                    <span className="h-5 w-5 bg-purple-900/30 border border-purple-500/30 text-purple-300 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">4</span>
                    <p><strong className="text-white">Subscribe:</strong> Dispatches the subscribe call, transfers the first month's payment directly to the merchant, and completes checkout.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SMART CONTRACT / ABI */}
          {activeTab === 'abi' && (
            <div className="glass-card p-8 rounded-xl flex flex-col gap-6 animate-fadeIn">
              <div className="flex items-center gap-2 border-b border-white/[0.05] pb-4">
                <Terminal className="h-5 w-5 text-purple-400" />
                <h3 className="font-display font-bold text-xl text-white">Smart Contract & ABI Specifications</h3>
              </div>

              <p className="text-sm text-gray-400 leading-relaxed">
                The smart contract is written using Substrate **ink! (v4.3.0)** and compiles to optimized WASM bytecode. The on-chain state engine calculates conversions and tracks merchant-subscriber allowances transparently.
              </p>

              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Core Struct Specifications (Rust)</span>
                <div className="bg-[#0B0B0C] border border-white/[0.04] p-4 rounded-lg font-mono text-[11px] text-purple-300 overflow-x-auto leading-relaxed">
                  <pre>{`/// Represents a merchant's subscription plan.
pub struct Plan {
    pub plan_id: u32,
    pub merchant_wallet: AccountId,
    pub usd_price_per_period: u128, // Scaled to 6 decimals: $10.00 = 10_000_000
    pub period_duration: u64,       // Duration in seconds (e.g. 2,592,000)
    pub name: String,
}

/// Represents an active or paused subscription.
pub struct Subscription {
    pub subscriber_wallet: AccountId,
    pub plan_id: u32,
    pub next_payment_due: u64,      // Unix timestamp when payment is due
    pub active: bool,
}`}</pre>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Oracle Stable Conversion Formula</span>
                <p className="text-sm text-gray-400 leading-relaxed">
                  To prevent token volatility, all recurring plans are priced in static USD terms (6 decimals). The required token amount in base units is calculated dynamically at the time of execution:
                </p>
                <div className="bg-black/60 p-4 rounded-lg border border-white/[0.05] font-mono text-xs text-center text-purple-300">
                  POT_required = (USD_price * 10^14) / current_pot_usd_price
                </div>
              </div>
            </div>
          )}

        </section>
      </main>

      {/* ==========================================
         FOOTER
         ========================================== */}
      <footer className="mt-auto w-full py-12 px-6 border-t border-white/[0.04] bg-[#030303] text-gray-500 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 bg-purple-600 rounded-md flex items-center justify-center">
              <Cpu className="h-3 w-3 text-white" />
            </div>
            <span className="font-display font-bold text-sm tracking-tight text-white">
              Portal<span className="text-purple-500 font-extrabold">Pay</span>
            </span>
          </div>

          <p className="text-xs text-gray-600 font-mono">
            &copy; 2026 PortalPay. Deployed on Portaldot Testnet.
          </p>
        </div>
      </footer>
    </div>
  );
}
