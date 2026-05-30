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
  Coins, 
  ChevronRight, 
  Terminal,
  Activity,
  ChevronDown,
  X,
  Wallet,
  Compass,
  Sparkles
} from 'lucide-react';

export default function SaaSLandingPage() {
  const router = useRouter();
  const { walletConnected, connectWallet, blockchainConnected, wsUrl } = useWeb3();
  const [isClient, setIsClient] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [connectingWallet, setConnectingWallet] = useState(false);
  
  // Interactive mock counter
  const [activeSubscribers, setActiveSubscribers] = useState(1482);
  const [blockHeight, setBlockHeight] = useState(104928);

  useEffect(() => {
    setIsClient(true);
    // Simulate active ticks
    const interval = setInterval(() => {
      setActiveSubscribers(prev => prev + (Math.random() > 0.7 ? 1 : 0));
      setBlockHeight(prev => prev + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleStartClick = () => {
    if (walletConnected) {
      router.push('/app');
    } else {
      setIsModalOpen(true);
    }
  };

  const handleConnect = async (type: 'extension' | 'dev' | 'demo') => {
    setConnectingWallet(true);
    try {
      if (type === 'extension') {
        await connectWallet();
      } else if (type === 'dev') {
        await connectWallet('bob'); // Auto-bind Bob dev key for instant testing
      } else {
        await connectWallet('bob'); // Direct sandbox demo login
      }
      setIsModalOpen(false);
      router.push('/app');
    } catch (e) {
      console.error(e);
    } finally {
      setConnectingWallet(false);
    }
  };

  if (!isClient) return null;

  return (
    <div className="flex flex-col min-h-screen relative font-sans">
      {/* Decorative Blur Orbs */}
      <div className="aurora-bg"></div>
      <div className="dot-grid"></div>

      {/* ==========================================
         NAVIGATION HEADER
         ========================================== */}
      <header className="sticky top-0 w-full z-50 border-b border-white/[0.05] bg-[#050505]/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push('/')}>
            <div className="h-8 w-8 bg-gradient-to-tr from-purple-600 to-purple-400 rounded-lg flex items-center justify-center glow-pill">
              <Cpu className="h-4 w-4 text-white animate-pulse" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white">
              Portal<span className="text-purple-500 font-extrabold">Pay</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 font-medium text-sm text-gray-400">
            <a href="#features" className="hover:text-white transition duration-150">Features</a>
            <a href="#how-it-works" className="hover:text-white transition duration-150">How it Works</a>
            <a href="#developers" className="hover:text-white transition duration-150">Contract Specs</a>
            <button onClick={() => router.push('/docs')} className="hover:text-white transition duration-150 cursor-pointer">Docs & API</button>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              onClick={handleStartClick}
              className="btn-premium px-6 py-2 text-xs flex items-center gap-1.5"
            >
              Start
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </header>

      {/* ==========================================
         HERO SECTION
         ========================================== */}
      <section className="relative pt-16 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center justify-center text-center gap-8 z-10">
        {/* Glow Notification Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-950/30 border border-purple-500/20 rounded-full text-xs text-purple-300 font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-purple-500 animate-ping"></span>
          <span>Deployed on Portaldot Testnet &bull; Block #{blockHeight}</span>
        </div>

        {/* Hero Title */}
        <h2 className="font-display font-extrabold text-4xl sm:text-6xl max-w-4xl tracking-tight leading-[1.1] neon-gradient-text text-glow">
          Decentralized Subscription Infrastructure for Web3 Businesses
        </h2>

        {/* Hero Subtitle */}
        <p className="text-gray-400 max-w-2xl text-base sm:text-lg leading-relaxed">
          Accept USD-pegged recurring subscription payments in native POT tokens automatically every 30 days. Fully non-custodial, oracle-backed, and built entirely using ink! smart contracts on the Portaldot chain.
        </p>

        {/* Hero CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-2 w-full sm:w-auto justify-center">
          <button 
            onClick={handleStartClick}
            className="btn-premium px-8 py-3.5 text-sm flex items-center justify-center gap-2"
          >
            Start App
            <ArrowRight className="h-4 w-4" />
          </button>
          <button 
            onClick={() => handleConnect('demo')}
            className="btn-premium-outline px-8 py-3.5 text-sm flex items-center justify-center gap-2"
          >
            TRY INSTANT DEMO
            <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" />
          </button>
        </div>

        {/* ==========================================
           INTERACTIVE HERO DASHBOARD PREVIEW
           ========================================== */}
        <div className="w-full max-w-4xl mt-12 glass-card p-2 rounded-2xl border border-white/[0.08] shadow-2xl relative overflow-hidden group">
          {/* Neon Border Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/5 to-purple-800/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none rounded-2xl"></div>

          {/* Clean Subheader Console */}
          <div className="bg-[#0B0B0C] rounded-xl p-6 border border-white/[0.03] flex flex-col gap-6 text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/[0.05] pb-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                <span className="font-mono text-xs text-green-400">PortalPay Oracle Node Activated</span>
              </div>
              <div className="flex gap-4 font-mono text-[11px] text-gray-500">
                <span>Active Users: <strong className="text-white">{activeSubscribers.toLocaleString()}</strong></span>
                <span>Conversion: <strong className="text-purple-400">1 POT = $0.50</strong></span>
              </div>
            </div>

            {/* Interactive Grid Demo Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
              
              <div className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-lg">
                <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block">Total Recurring Volume</span>
                <span className="text-2xl font-bold text-white block mt-1">$1,285.00/mo</span>
                <span className="text-xs text-green-500 flex items-center gap-1 mt-1 font-medium">
                  <Activity className="h-3.5 w-3.5 animate-pulse" />
                  Realtime contract analytics
                </span>
              </div>

              <div className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-lg">
                <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block">Mock Pricing Feed</span>
                <span className="text-2xl font-bold text-white block mt-1">1 POT = $0.50 USD</span>
                <span className="text-xs text-purple-300 mt-1 block">Locked to Portaldot Testnet</span>
              </div>

              <div className="p-4 bg-white/[0.02] border border-white/[0.04] rounded-lg">
                <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block">Execution Trigger</span>
                <span className="text-2xl font-bold text-white block mt-1">Non-Custodial</span>
                <span className="text-xs text-gray-500 mt-1 block">Pre-approved billing vaults</span>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
         CORE SYSTEM FEATURES SECTION
         ========================================== */}
      <section id="features" className="py-24 px-6 border-t border-white/[0.04] bg-[#070708] relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col gap-12">
          
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
            <span className="text-xs text-purple-500 font-bold uppercase tracking-widest">Architectural Pillars</span>
            <h3 className="font-display font-bold text-3xl sm:text-4xl text-white">
              Subscription Infrastructure Engineered for Web3
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Accept subscriptions, manage customer pipelines, and calculate oracle conversion prices using self-executing smart contract algorithms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="glass-card p-8 rounded-xl flex flex-col gap-4">
              <div className="h-10 w-10 bg-purple-950/45 border border-purple-500/20 rounded-lg flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-purple-400" />
              </div>
              <h4 className="font-display font-semibold text-lg text-white">USD-Pegged Pricing</h4>
              <p className="text-sm text-gray-400 leading-relaxed">
                Define your subscription pricing in USD. The smart contract queries the Mock Oracle to dynamically compute the native POT token amount required for billing at checkout time.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-card p-8 rounded-xl flex flex-col gap-4">
              <div className="h-10 w-10 bg-purple-950/45 border border-purple-500/20 rounded-lg flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-purple-400" />
              </div>
              <h4 className="font-display font-semibold text-lg text-white">Non-Custodial Vault Escrow</h4>
              <p className="text-sm text-gray-400 leading-relaxed">
                Subscribers deposit native POT tokens into their contract-based vault and approvespender allowances. Funds are pulled dynamically only when subscription bill cycles trigger.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-card p-8 rounded-xl flex flex-col gap-4">
              <div className="h-10 w-10 bg-purple-950/45 border border-purple-500/20 rounded-lg flex items-center justify-center">
                <Zap className="h-5 w-5 text-purple-400" />
              </div>
              <h4 className="font-display font-semibold text-lg text-white">Automated Cron Deductions</h4>
              <p className="text-sm text-gray-400 leading-relaxed">
                Once a subscription billing cycle lapses, anyone can trigger the payment execution call. The contract pulls pre-approved allowances from subscriber vaults, transferring it directly to the merchant.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ==========================================
         HOW IT WORKS / TIMELINE SECTION
         ========================================== */}
      <section id="how-it-works" className="py-24 px-6 relative z-10 max-w-7xl mx-auto w-full">
        <div className="flex flex-col gap-16">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
            <span className="text-xs text-purple-500 font-bold uppercase tracking-widest">Protocol Flow</span>
            <h3 className="font-display font-bold text-3xl sm:text-4xl text-white">
              Three Steps to Web3 Subscriptions
            </h3>
            <p className="text-sm text-gray-400">
              How the billing pipeline processes payments non-custodially from checkout to monthly execution.
            </p>
          </div>

          {/* Interactive Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500/5 via-purple-500/30 to-purple-500/5 hidden md:block z-0 transform -translate-y-1/2"></div>
            
            {/* Step 1 */}
            <div className="glass-card p-8 rounded-xl flex flex-col gap-4 relative z-10 bg-[#050505]">
              <div className="h-8 w-8 bg-purple-900 border border-purple-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
                1
              </div>
              <h4 className="font-display font-semibold text-lg text-white">Merchant Deploys Plan</h4>
              <p className="text-sm text-gray-400 leading-relaxed">
                The merchant connects their wallet and registers a subscription plan (e.g. $10.00/mo) in the PortalPay ink! smart contract registry, generating a secure checkout link.
              </p>
            </div>

            {/* Step 2 */}
            <div className="glass-card p-8 rounded-xl flex flex-col gap-4 relative z-10 bg-[#050505]">
              <div className="h-8 w-8 bg-purple-900 border border-purple-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
                2
              </div>
              <h4 className="font-display font-semibold text-lg text-white">Subscriber Authorizes Vault</h4>
              <p className="text-sm text-gray-400 leading-relaxed">
                The subscriber clicks the checkout link, reviews exchange conversions, deposits POT tokens into the secure escrow vault, and approves a spender allowance.
              </p>
            </div>

            {/* Step 3 */}
            <div className="glass-card p-8 rounded-xl flex flex-col gap-4 relative z-10 bg-[#050505]">
              <div className="h-8 w-8 bg-purple-900 border border-purple-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
                3
              </div>
              <h4 className="font-display font-semibold text-lg text-white">Automated Charge Triggers</h4>
              <p className="text-sm text-gray-400 leading-relaxed">
                Every 30 days, the subscription becomes due. A Cron worker (or anyone) executes the automated charge. POT tokens transfer securely to the merchant, extending the plan by 30 days.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ==========================================
         DEVELOPER TERMINAL CONSOLE SECTION
         ========================================== */}
      <section id="developers" className="py-24 px-6 border-t border-white/[0.04] bg-[#070708] relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="flex flex-col gap-6 text-left">
            <span className="text-xs text-purple-500 font-bold uppercase tracking-widest">Rust & ink! Infrastructure</span>
            <h3 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
              Built on Polkadot's high-performance WASM contract standard
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              PortalPay compiles to webassembly using cargo-contract, offering sub-second confirmation speed, quantum-resistant security, and extremely low transaction execution costs.
            </p>
            
            <div className="flex flex-col gap-4 font-mono text-xs text-purple-300">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-purple-500"></span>
                <span>Type Safe Mapping structures: Mapping&lt;(AccountId, u32), Subscription&gt;</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-purple-500"></span>
                <span>Precision scaled values: scale u128 calculations</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-purple-500"></span>
                <span>Zero administrative custody of subscriber private keys</span>
              </div>
            </div>
          </div>

          {/* Dev Terminal Console */}
          <div className="glass-card p-1 rounded-xl border border-white/[0.06] shadow-2xl relative overflow-hidden bg-black/90">
            <div className="bg-[#0B0B0C] p-4 rounded-lg flex items-center justify-between border-b border-white/[0.05]">
              <div className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-500/80"></span>
                <span className="h-3 w-3 rounded-full bg-yellow-500/80"></span>
                <span className="h-3 w-3 rounded-full bg-green-500/80"></span>
              </div>
              <span className="font-mono text-xs text-gray-500">portal_pay::lib.rs</span>
              <Terminal className="h-4 w-4 text-purple-500" />
            </div>
            
            <pre className="p-6 font-mono text-[10px] text-purple-300 leading-relaxed overflow-x-auto text-left">
<code><span className="text-gray-500">/// Creates a plan priced in USD (6 decimal scaling).</span>{"\n"}
<span className="text-purple-400">#[ink(message)]</span>{"\n"}
<span className="text-blue-400">pub fn</span> <span className="text-yellow-400">create_plan</span>({"\n"}
    &amp;<span className="text-blue-400">mut</span> <span className="text-white">self</span>,{"\n"}
    <span className="text-white">name</span>: String,{"\n"}
    <span className="text-white">usd_price_per_period</span>: u128,{"\n"}
    <span className="text-white">period_duration</span>: u64{"\n"}
) -&gt; Result&lt;u32, Error&gt; &#123;{"\n"}
    <span className="text-blue-400">let</span> <span className="text-white">merchant</span> = <span className="text-white">self</span>.env().caller();{"\n"}
    <span className="text-blue-400">let</span> <span className="text-white">plan_id</span> = <span className="text-white">self</span>.next_plan_id;{"\n"}
    {"\n"}
    <span className="text-blue-400">let</span> <span className="text-white">plan</span> = Plan &#123;{"\n"}
        plan_id,{"\n"}
        merchant_wallet: merchant,{"\n"}
        usd_price_per_period,{"\n"}
        period_duration,{"\n"}
        name,{"\n"}
    &#125;;{"\n"}
    {"\n"}
    <span className="text-white">self</span>.plans.insert(plan_id, &amp;plan);{"\n"}
    <span className="text-white">self</span>.next_plan_id += <span className="text-white">1</span>;{"\n"}
    Ok(plan_id){"\n"}
&#125;</code>
            </pre>
          </div>

        </div>
      </section>

      {/* ==========================================
         FINAL CTA BANNERS
         ========================================== */}
      <section className="py-24 px-6 text-center max-w-4xl mx-auto flex flex-col gap-6 items-center relative z-10">
        <h3 className="font-display font-extrabold text-3xl sm:text-5xl text-white leading-tight">
          Ready to scale your recurring Web3 business model?
        </h3>
        <p className="text-gray-400 max-w-xl text-sm leading-relaxed">
          Open the PortalPay Sandbox workspace, test allowances, mock smart contract interactions, and trigger subscription charges instantly.
        </p>
        <button 
          onClick={handleStartClick}
          className="btn-premium px-10 py-4 text-sm mt-4 flex items-center gap-2"
        >
          Start
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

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

          <div className="flex gap-8 text-xs font-medium text-gray-500">
            <button onClick={() => router.push('/docs')} className="hover:text-white transition cursor-pointer">Documentation</button>
            <a href="https://github.com/portaldotVolunteer/Portaldot-node" target="_blank" rel="noreferrer" className="hover:text-white transition">Github Source</a>
            <a href="#" className="hover:text-white transition">Security Audits</a>
          </div>

          <p className="text-xs text-gray-600 font-mono">
            &copy; 2026 PortalPay. Deployed on Portaldot Testnet.
          </p>
        </div>
      </footer>

      {/* ==========================================
         MODAL OVERLAY: WEB3 WALLET SELECTION
         ========================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md transition-opacity duration-300">
          <div className="glass-card max-w-md w-full p-8 rounded-2xl border border-white/[0.08] relative overflow-hidden shadow-2xl animate-fade-in">
            <div className="absolute right-4 top-4">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-white border border-white/[0.05] p-1.5 rounded-lg transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-6 text-center">
              <div className="mx-auto h-12 w-12 bg-purple-950/45 border border-purple-500/20 rounded-xl flex items-center justify-center">
                <Wallet className="h-6 w-6 text-purple-400 animate-pulse" />
              </div>

              <div>
                <h3 className="font-display font-bold text-lg text-white">Connect Your Wallet</h3>
                <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                  Establish a secure connection with the Portaldot blockchain network to access the billing cockpit.
                </p>
              </div>

              <div className="flex flex-col gap-3 mt-2">
                <button 
                  onClick={() => handleConnect('extension')}
                  disabled={connectingWallet}
                  className="w-full btn-premium py-3 text-xs uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Cpu className="h-4 w-4" />
                  Browser Extension (Polkadot.js)
                </button>
                
                <button 
                  onClick={() => handleConnect('dev')}
                  disabled={connectingWallet}
                  className="w-full btn-premium-outline py-3 text-xs uppercase flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Compass className="h-4 w-4 text-purple-400" />
                  Developer test account (Alice/Bob)
                </button>

                <button 
                  onClick={() => handleConnect('demo')}
                  disabled={connectingWallet}
                  className="w-full py-3 rounded-lg text-xs font-semibold text-purple-300 hover:text-white border border-purple-500/25 bg-purple-950/10 hover:bg-purple-950/20 transition-all duration-300 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" />
                  BYPASS WITH DEMO WALLET (Instant)
                </button>
              </div>

              <span className="text-[10px] text-gray-500 font-mono">
                {blockchainConnected ? "🟢 Active Portaldot node connection detected." : "🔴 Offline. Attempting RPC connection."}
              </span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
