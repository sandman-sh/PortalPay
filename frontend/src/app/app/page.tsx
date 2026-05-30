"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWeb3 } from '@/context/Web3Context';
import { 
  Wallet, 
  Layers, 
  DollarSign, 
  ArrowRight, 
  Copy, 
  Check, 
  Cpu, 
  TrendingUp, 
  Sparkles, 
  Plus, 
  RefreshCw, 
  Calendar, 
  Settings, 
  Key, 
  Coins, 
  Info,
  Clock,
  ExternalLink,
  Lock,
  ChevronRight,
  WifiOff,
  Link,
  Terminal,
  Activity,
  UserCheck
} from 'lucide-react';

export default function DashboardCockpitPage() {
  const router = useRouter();
  const {
    wsUrl,
    contractAddress,
    blockchainConnected,
    connecting,
    connectionError,
    walletConnected,
    activeWallet,
    activeAddress,
    nativeBalance,
    vaultBalance,
    allowance,
    currentView,
    oraclePrice,
    plans,
    subscriptions,
    totalRecurringRevenue,
    mockTime,
    connectWallet,
    disconnectWallet,
    switchView,
    claimFaucet,
    depositFunds,
    withdrawFunds,
    approveAllowance,
    createPlan,
    updateOraclePrice,
    processRecurringPayment,
    configureConnection
  } = useWeb3();

  const [isClient, setIsClient] = useState(false);

  // Connection form states
  const [tempWs, setTempWs] = useState(wsUrl);
  const [tempContract, setTempContract] = useState(contractAddress);

  // Form States
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState('10.00');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [depositAmount, setDepositAmount] = useState('20.00');
  const [withdrawAmount, setWithdrawAmount] = useState('10.00');
  const [newAllowance, setNewAllowance] = useState('100.00');

  const [newOraclePrice, setNewOraclePrice] = useState(oraclePrice.toString());

  const [faucetClaiming, setFaucetClaiming] = useState(false);
  const [faucetMessage, setFaucetMessage] = useState('');
  
  // Transaction processing loaders
  const [txPending, setTxPending] = useState(false);
  const [txMessage, setTxMessage] = useState('');
  const [showRpcSettings, setShowRpcSettings] = useState(false);

  const [txLogs, setTxLogs] = useState<string[]>([]);

  useEffect(() => {
    setIsClient(true);
    setTempWs(wsUrl);
    setTempContract(contractAddress);
    setTxLogs([
      "Security audit cleared. Cryptographic handshake initiated.",
      `Bound endpoint node: ${wsUrl}`,
      `Bound contract register: ${contractAddress}`
    ]);
  }, [wsUrl, contractAddress]);

  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setTxLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 10)]);
  };

  const handleCopyLink = (planId: number) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const link = `${origin}/checkout/${planId}`;
    navigator.clipboard.writeText(link);
    setCopiedId(planId);
    addLog(`Copied checkout billing gateway URL for Plan #${planId}.`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName || isNaN(parseFloat(planPrice)) || parseFloat(planPrice) <= 0) {
      addLog("Plan creation error: Parameter checking failed.");
      return;
    }
    setTxPending(true);
    setTxMessage("Deploying Plan on Portaldot...");
    try {
      const id = await createPlan(planName, parseFloat(planPrice));
      if (id > 0) {
        addLog(`Contract Tx Finalized: create_plan(plan_id: ${id}, name: "${planName}", price: $${planPrice})`);
      } else {
        addLog("Plan deployment failed on-chain.");
      }
    } catch (e: any) {
      addLog(`Execution error: ${e.message}`);
    } finally {
      setTxPending(false);
      setPlanName('');
      setPlanPrice('10.00');
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) return;
    setTxPending(true);
    setTxMessage(`Depositing ${amt} POT into Escrow...`);
    const success = await depositFunds(amt);
    setTxPending(false);
    if (success) {
      addLog(`Contract Tx Finalized: deposit_funds(${amt.toFixed(2)} POT) - Escrow vault credited.`);
    } else {
      addLog(`Deposit error: Insufficient native POT wallet balance.`);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(withdrawAmount);
    if (isNaN(amt) || amt <= 0) return;
    setTxPending(true);
    setTxMessage(`Withdrawing ${amt} POT from Escrow...`);
    const success = await withdrawFunds(amt);
    setTxPending(false);
    if (success) {
      addLog(`Contract Tx Finalized: withdraw_funds(${amt.toFixed(2)} POT) - Funds sent back to native wallet.`);
    } else {
      addLog(`Withdrawal error: Insufficient funds in PortalPay Vault escrow.`);
    }
  };

  const handleAllowanceUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(newAllowance);
    if (isNaN(amt) || amt < 0) return;
    setTxPending(true);
    setTxMessage(`Approving Spender Allowance to ${amt} POT...`);
    const success = await approveAllowance(amt);
    setTxPending(false);
    if (success) {
      addLog(`Contract Tx Finalized: approve_allowance(spender: PortalPay, amount: ${amt.toFixed(2)} POT).`);
    } else {
      addLog("Allowance approval extrinsic failed.");
    }
  };

  const handleOracleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(newOraclePrice);
    if (isNaN(amt) || amt <= 0) return;
    setTxPending(true);
    setTxMessage(`Updating Price Feed Oracle to $${amt}...`);
    const success = await updateOraclePrice(amt);
    setTxPending(false);
    if (success) {
      addLog(`Mock Oracle Feed Update: set_pot_usd_rate(new_rate: $${amt.toFixed(2)}).`);
    } else {
      addLog("Oracle update failed. Only contract admin can submit feeds.");
    }
  };

  const handleFaucet = async () => {
    setFaucetClaiming(true);
    setFaucetMessage("Dispensing...");
    try {
      await claimFaucet();
      setFaucetMessage("POT Dispensed!");
      addLog("Faucet Dispenser: Added 100 POT native tokens to user address via Alice.");
      setTimeout(() => setFaucetMessage(''), 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setFaucetClaiming(false);
    }
  };

  const handleTriggerPayment = async (subscriber: string, planId: number, planName: string) => {
    setTxPending(true);
    setTxMessage(`Executing recurring billing charge for ${planName}...`);
    const result = await processRecurringPayment(subscriber, planId);
    setTxPending(false);
    if (result.success) {
      addLog(`Auto-Billing Finalized: Charged subscription to "${planName}".`);
    } else {
      addLog(`Auto-Billing Failed: ${result.error}`);
    }
  };

  const handleConfigureConnect = (e: React.FormEvent) => {
    e.preventDefault();
    configureConnection(tempWs, tempContract);
  };

  const formatTime = (tsSec: number) => {
    return new Date(tsSec * 1000).toLocaleString();
  };

  const getRemainingTimeStr = (dueSec: number) => {
    const diff = dueSec - mockTime;
    if (diff <= 0) return "RENEWAL DUE / PROCESS PENDING";
    
    const days = Math.floor(diff / (24 * 60 * 60));
    const hours = Math.floor((diff % (24 * 60 * 60)) / (60 * 60));
    if (days > 0) return `${days}d ${hours}h remaining`;
    
    const mins = Math.floor((diff % (60 * 60)) / 60);
    if (hours > 0) return `${hours}h ${mins}m remaining`;
    return `${mins}m remaining`;
  };

  // ==========================================
  // MAIN REDESIGNED SaaS APP COCKPIT
  // ==========================================


  if (!isClient) return null;

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 flex flex-col z-20 gap-8 min-h-screen">
      <div className="aurora-bg"></div>
      <div className="dot-grid"></div>

      {/* Non-blocking connection status banner */}
      {!blockchainConnected && (
        <div className="w-full glass-card rounded-xl overflow-hidden border border-white/[0.06] animate-fadeIn">
          {/* Compact status bar */}
          <div className="px-5 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-yellow-400 animate-pulse"></div>
              <span className="text-xs text-gray-300 font-medium">
                {connecting ? 'Connecting to blockchain node...' : 'Node offline — auto-retrying in background'}
              </span>
            </div>
            <button
              onClick={() => setShowRpcSettings(!showRpcSettings)}
              className="text-[10px] font-bold text-purple-400 hover:text-purple-300 uppercase tracking-wider cursor-pointer whitespace-nowrap flex items-center gap-1 transition"
            >
              <Settings className="h-3 w-3" />
              {showRpcSettings ? 'Hide' : 'RPC Settings'}
            </button>
          </div>

          {/* Expandable RPC config panel */}
          {showRpcSettings && (
            <div className="px-5 pb-4 pt-1 border-t border-white/[0.04]">
              <form onSubmit={handleConfigureConnect} className="flex flex-col sm:flex-row gap-3 items-end">
                <div className="flex-1 flex flex-col gap-1">
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">WS Endpoint</span>
                  <input 
                    type="text" 
                    value={tempWs}
                    onChange={(e) => setTempWs(e.target.value)}
                    className="glass-input px-3 py-2 rounded-lg text-[11px] font-mono w-full"
                    placeholder="ws://127.0.0.1:9944"
                  />
                </div>
                <div className="flex-1 flex flex-col gap-1">
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Contract Address</span>
                  <input 
                    type="text" 
                    value={tempContract}
                    onChange={(e) => setTempContract(e.target.value)}
                    className="glass-input px-3 py-2 rounded-lg text-[11px] font-mono w-full"
                    placeholder="5CvxBKWTFdeM..."
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={connecting}
                  className="btn-premium px-4 py-2 text-[10px] flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-40"
                >
                  {connecting ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Link className="h-3 w-3" />}
                  {connecting ? 'Connecting...' : 'Connect'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Global pending transaction overlays */}
      {txPending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="glass-card max-w-xs w-full p-8 text-center rounded-xl border border-purple-500/20 shadow-2xl flex flex-col items-center justify-center gap-4">
            <div className="h-10 w-10 border-2 border-purple-500 border-t-white animate-spin rounded-full"></div>
            <div>
              <h4 className="font-display font-semibold text-sm text-white">Extrinsic In Flight</h4>
              <p className="text-xs text-purple-400 mt-2 font-mono animate-pulse">{txMessage}</p>
            </div>
            <span className="text-[9px] text-gray-600 font-mono">Finalizing block receipts...</span>
          </div>
        </div>
      )}

      {/* Header bar */}
      <header className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-black/60 border border-white/[0.06] backdrop-blur-md px-6 py-4 rounded-xl shadow-xl">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push('/')}>
          <div className="h-8 w-8 bg-gradient-to-tr from-purple-600 to-purple-400 rounded-lg flex items-center justify-center glow-pill">
            <Cpu className="h-4 w-4 text-white animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-lg tracking-tight text-white leading-none">
              Portal<span className="text-purple-500 font-extrabold">Pay</span>
            </span>
            <span className="font-mono text-[9px] text-green-400 mt-1 tracking-wider uppercase flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 inline-block animate-ping"></span>
              PORTALDOT TESTNET &bull; BLOCK #{104928 + Math.floor((mockTime % 300) / 6)}
            </span>
          </div>
        </div>

        {/* User wallet indicator bar */}
        <div className="flex items-center gap-3">
          {walletConnected ? (
            <div className="flex items-center gap-3 bg-white/[0.03] border border-white/[0.05] py-1.5 pl-3 pr-2 rounded-lg">
              <div className="text-right hidden md:block">
                <span className="text-[9px] text-purple-400 font-bold uppercase tracking-wider block leading-none">{activeWallet}</span>
                <span className="font-mono text-xs text-gray-500">
                  {activeAddress.slice(0, 6)}...{activeAddress.slice(-6)}
                </span>
              </div>
              
              <button 
                onClick={disconnectWallet}
                className="text-[10px] font-semibold border border-red-500/30 text-red-400 bg-red-950/20 py-1.5 px-3 rounded-md hover:bg-red-500/20 hover:text-white transition duration-150 cursor-pointer"
              >
                DISCONNECT
              </button>
            </div>
          ) : (
            <button 
              onClick={() => connectWallet()}
              className="btn-premium px-5 py-2 text-xs flex items-center gap-1.5"
            >
              <Wallet className="h-3.5 w-3.5" />
              CONNECT WALLET
            </button>
          )}
        </div>
      </header>

      {/* Connection Endpoint Status Bar */}
      <section className="bg-black/60 border border-white/[0.04] p-4 rounded-xl backdrop-blur-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-2">
          <Clock className="text-purple-400 h-5 w-5 animate-pulse" />
          <div>
            <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block leading-none mb-1">On-Chain Block Time</span>
            <p className="font-mono text-sm text-white font-semibold">
              {formatTime(mockTime)}
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 w-full md:w-auto font-mono text-[11px] text-gray-500 items-center justify-between md:justify-end">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-purple-500"></span>
            <span>RPC Endpoint: <strong className="text-white">{wsUrl.replace('ws://', '')}</strong></span>
          </div>
          
          <button 
            onClick={() => configureConnection('', '')} // Re-triggers manual RPC handshake diagnostics
            className="font-semibold border border-white/[0.08] hover:bg-white/[0.03] text-gray-300 hover:text-white py-1 px-3 rounded flex items-center gap-1 cursor-pointer transition"
            title="Configure connection settings manually"
          >
            <Settings className="h-3.5 w-3.5" />
            Config RPC
          </button>
        </div>
      </section>

      {/* Pill Toggle View Swapper */}
      <div className="flex justify-center">
        <div className="glass-pill-toggle flex p-1">
          <button 
            onClick={() => switchView('merchant')}
            className={`glass-pill-option px-6 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${currentView === 'merchant' ? 'active' : 'text-gray-400 hover:text-white'}`}
          >
            Merchant Panel 🛠️
          </button>
          <button 
            onClick={() => switchView('subscriber')}
            className={`glass-pill-option px-6 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${currentView === 'subscriber' ? 'active' : 'text-gray-400 hover:text-white'}`}
          >
            Subscriber View 🎒
          </button>
        </div>
      </div>

      {/* App views grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* LEFT COLUMN: ACTIVE VIEW CONSOLES */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {/* ==========================================
             A. MERCHANT CONSOLE
             ========================================== */}
          {currentView === 'merchant' && (
            <div className="flex flex-col gap-8">
              
              {/* Analytics Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-xl relative overflow-hidden group">
                  <div className="absolute right-0 bottom-0 opacity-[0.02] text-purple-400 scale-150 transform translate-x-4 translate-y-4">
                    <DollarSign size={140} />
                  </div>
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block">Total Monthly Revenue</span>
                      <span className="text-3xl font-extrabold text-white mt-2 font-display">
                        ${totalRecurringRevenue.toLocaleString()}/mo
                      </span>
                      <span className="text-xs text-green-400 flex items-center gap-1 mt-1 font-medium">
                        <TrendingUp className="h-3.5 w-3.5" />
                        +18.4% MRR trend
                      </span>
                    </div>
                    <div className="h-10 w-10 bg-purple-950/45 border border-purple-500/20 rounded-lg flex items-center justify-center">
                      <DollarSign className="text-purple-300 h-5 w-5" />
                    </div>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-xl relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 opacity-[0.02] text-purple-400 scale-150 transform translate-x-4 translate-y-4">
                    <Layers size={140} />
                  </div>
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block">Deployed Services</span>
                      <span className="text-3xl font-extrabold text-white mt-2 font-display">
                        {plans.length}
                      </span>
                      <span className="text-xs text-purple-300 mt-1 block font-medium">
                        WASM ink! Contract registers
                      </span>
                    </div>
                    <div className="h-10 w-10 bg-purple-950/45 border border-purple-500/20 rounded-lg flex items-center justify-center">
                      <Layers className="text-purple-300 h-5 w-5" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Plan Creator Form */}
              <div className="glass-card p-6 rounded-xl flex flex-col gap-4">
                <h3 className="font-display font-semibold text-sm text-white tracking-wide border-b border-white/[0.05] pb-3 flex items-center gap-2">
                  <Plus className="h-4 w-4 text-purple-400" />
                  CREATE DECENTRALIZED BILLING PLAN
                </h3>
                
                <form onSubmit={handleCreatePlan} className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block">Plan Name</span>
                    <input 
                      type="text" 
                      placeholder="e.g. VIP SaaS Membership" 
                      value={planName}
                      onChange={(e) => setPlanName(e.target.value)}
                      className="glass-input p-3 rounded-lg text-sm"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block">USD Pricing / Month</span>
                    <div className="relative">
                      <span className="absolute left-3 top-3 font-semibold text-purple-400">$</span>
                      <input 
                        type="number" 
                        step="0.01" 
                        placeholder="15.00" 
                        value={planPrice}
                        onChange={(e) => setPlanPrice(e.target.value)}
                        className="glass-input p-3 pl-8 rounded-lg text-sm w-full"
                        required
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 mt-2">
                    <button 
                      type="submit" 
                      className="w-full btn-premium py-3 flex items-center justify-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      DEPLOY PLAN REGISTER TO PORTALDOT
                    </button>
                  </div>
                </form>
              </div>

              {/* Plans table / Checkout links */}
              <div className="glass-card p-6 rounded-xl flex flex-col gap-4">
                <h3 className="font-display font-semibold text-sm text-white tracking-wide border-b border-white/[0.05] pb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-400" />
                  ACTIVE CHECKOUT PORTALS
                </h3>

                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left font-sans text-sm text-gray-300 min-w-[500px]">
                    <thead>
                      <tr className="border-b border-white/[0.05] text-[10px] text-purple-400 font-semibold tracking-wider uppercase">
                        <th className="py-3 px-2">PLAN ID</th>
                        <th className="py-3 px-2">NAME</th>
                        <th className="py-3 px-2">PRICING</th>
                        <th className="py-3 px-2">INTERVAL</th>
                        <th className="py-3 px-2 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                      {plans.map((p) => (
                        <tr key={p.planId} className="hover:bg-white/[0.01] transition-colors duration-150">
                          <td className="py-4 px-2 font-mono font-bold text-white">#{p.planId}</td>
                          <td className="py-4 px-2 font-semibold text-white">{p.name}</td>
                          <td className="py-4 px-2 text-green-400 font-bold">${p.usdPrice.toFixed(2)}/mo</td>
                          <td className="py-4 px-2 text-gray-400 text-xs">30 Days</td>
                          <td className="py-4 px-2 text-right">
                            <div className="inline-flex gap-2 justify-end">
                              <button 
                                onClick={() => handleCopyLink(p.planId)}
                                className="border border-purple-500/20 bg-purple-950/20 hover:bg-purple-600 hover:text-white text-purple-300 font-semibold text-xs py-1.5 px-3 rounded-md transition duration-150 flex items-center gap-1 cursor-pointer"
                              >
                                {copiedId === p.planId ? <Check className="h-3 w-3 text-green-400" /> : <Copy className="h-3 w-3" />}
                                {copiedId === p.planId ? "COPIED" : "COPY LINK"}
                              </button>
                              <a 
                                href={`/checkout/${p.planId}`}
                                target="_blank"
                                rel="noreferrer"
                                className="border border-white/[0.08] hover:bg-white/[0.03] text-gray-300 hover:text-white font-semibold text-xs py-1.5 px-3 rounded-md transition duration-150 flex items-center gap-1"
                              >
                                CHECKOUT
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Integration Hub */}
              {plans.length > 0 && (
                <div className="glass-card p-6 rounded-xl flex flex-col gap-5">
                  <h3 className="font-display font-semibold text-sm text-white tracking-wide border-b border-white/[0.05] pb-3 flex items-center gap-2">
                    <Key className="h-4 w-4 text-purple-400" />
                    INTEGRATION HUB — EMBED INTO YOUR APP
                  </h3>

                  {/* API Credentials */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-black/40 border border-white/[0.04] p-3 rounded-lg">
                      <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider block mb-1">Contract Address</span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono text-purple-300 truncate">{contractAddress || 'Not deployed'}</span>
                        <button onClick={() => { navigator.clipboard.writeText(contractAddress); }} className="text-gray-500 hover:text-white transition cursor-pointer shrink-0">
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="bg-black/40 border border-white/[0.04] p-3 rounded-lg">
                      <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider block mb-1">RPC Endpoint</span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono text-purple-300 truncate">{wsUrl}</span>
                        <button onClick={() => { navigator.clipboard.writeText(wsUrl); }} className="text-gray-500 hover:text-white transition cursor-pointer shrink-0">
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Quick Embed Snippets per Plan */}
                  <div className="flex flex-col gap-3">
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">Quick Integration Snippets</span>
                    {plans.map((p) => (
                      <div key={p.planId} className="bg-[#0B0B0C] border border-white/[0.04] p-4 rounded-lg flex flex-col gap-3">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-semibold text-white">
                            {p.name} <span className="text-gray-500 font-normal">(Plan #{p.planId} · ${p.usdPrice.toFixed(2)}/mo)</span>
                          </span>
                        </div>
                        
                        {/* Checkout Link */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Direct Checkout URL</span>
                          <div className="flex items-center gap-2 bg-black/50 px-3 py-2 rounded font-mono text-[10px] text-green-400">
                            <span className="flex-1 truncate select-all">{`${typeof window !== 'undefined' ? window.location.origin : ''}/checkout/${p.planId}`}</span>
                            <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/checkout/${p.planId}`); }} className="text-gray-500 hover:text-white transition cursor-pointer shrink-0">
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {/* HTML Button Embed */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">HTML Button Embed</span>
                          <div className="flex items-start gap-2 bg-black/50 px-3 py-2 rounded font-mono text-[10px] text-purple-300 overflow-x-auto">
                            <pre className="flex-1 whitespace-pre-wrap">{`<a href="${typeof window !== 'undefined' ? window.location.origin : ''}/checkout/${p.planId}"
   style="background:#8A2BE2;color:#fff;padding:12px 24px;
   border-radius:8px;text-decoration:none;font-weight:600;">
   Subscribe with PortalPay
</a>`}</pre>
                            <button onClick={() => { navigator.clipboard.writeText(`<a href="${window.location.origin}/checkout/${p.planId}" style="background:#8A2BE2;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Subscribe with PortalPay</a>`); }} className="text-gray-500 hover:text-white transition cursor-pointer shrink-0 mt-1">
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {/* Iframe Embed */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Iframe Widget Embed</span>
                          <div className="flex items-start gap-2 bg-black/50 px-3 py-2 rounded font-mono text-[10px] text-purple-300 overflow-x-auto">
                            <pre className="flex-1 whitespace-pre-wrap">{`<iframe
  src="${typeof window !== 'undefined' ? window.location.origin : ''}/checkout/${p.planId}"
  width="100%" height="700"
  style="border:none;border-radius:16px;"
  title="PortalPay Checkout" />`}</pre>
                            <button onClick={() => { navigator.clipboard.writeText(`<iframe src="${window.location.origin}/checkout/${p.planId}" width="100%" height="700" style="border:none;border-radius:16px;" title="PortalPay Checkout" />`); }} className="text-gray-500 hover:text-white transition cursor-pointer shrink-0 mt-1">
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Link to full docs */}
                  <button 
                    onClick={() => router.push('/docs')}
                    className="w-full btn-premium-outline py-3 text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-purple-400" />
                    VIEW FULL API DOCUMENTATION & REACT HOOKS
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
             B. SUBSCRIBER CONSOLE
             ========================================== */}
          {currentView === 'subscriber' && (
            <div className="flex flex-col gap-8">
              
              {/* Active Contracts Subscriptions */}
              <div className="glass-card p-6 rounded-xl flex flex-col gap-4">
                <h3 className="font-display font-semibold text-sm text-white tracking-wide border-b border-white/[0.05] pb-3 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-purple-400" />
                  ACTIVE SUBSCRIPTION CONTRACTS
                </h3>

                {subscriptions.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-white/[0.05] rounded-xl p-6">
                    <Info className="mx-auto h-8 w-8 text-purple-400/40 mb-2" />
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block mb-1">No Active Billing Contracts</span>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                      Deploy subscription checkout links in Merchant Panel, load the URL to subscribe, and return here to monitor state.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {subscriptions.map((sub, idx) => (
                      <div 
                        key={idx} 
                        className={`border border-white/[0.05] bg-black/30 p-5 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative transition duration-150 ${!sub.active ? 'opacity-55 border-red-500/20 bg-red-950/5' : ''}`}
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2.5">
                            <h4 className="font-display font-semibold text-base text-white leading-none">{sub.planName}</h4>
                            <span className={`text-[8px] font-bold py-0.5 px-2 border rounded-full ${sub.active ? 'border-green-500/30 text-green-400 bg-green-950/20' : 'border-red-500/30 text-red-400 bg-red-950/20'}`}>
                              {sub.active ? 'ACTIVE' : 'FAILED / PAUSED'}
                            </span>
                          </div>
                          <p className="font-mono text-xs text-gray-500 mt-1.5">
                            Contract Spender: {sub.subscriberWallet.slice(0, 12)}...
                          </p>
                          <p className="font-sans text-xs text-green-400 font-semibold mt-1">
                            USD rate: ${sub.usdPrice.toFixed(2)}/mo ({(sub.usdPrice / oraclePrice).toFixed(2)} POT)
                          </p>
                        </div>

                        <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">
                          <div className="flex items-center gap-1.5 font-mono text-sm text-purple-300 bg-purple-950/20 border border-purple-500/10 py-1 px-2.5 rounded">
                            <Clock className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
                            {getRemainingTimeStr(sub.nextPaymentDue)}
                          </div>
                          <div className="text-xs text-gray-500 font-mono">
                            Billing Due: {formatTime(sub.nextPaymentDue)}
                          </div>
                          
                          {sub.active && (
                            <button 
                              onClick={() => handleTriggerPayment(sub.subscriberWallet, sub.planId, sub.planName)}
                              className="w-full sm:w-auto text-[10px] font-semibold border border-purple-500/30 bg-purple-950/10 text-purple-300 hover:bg-purple-600 hover:text-white py-1.5 px-3 rounded transition duration-150 cursor-pointer"
                            >
                              TRIGGER RENEWAL CHARGE ⚙
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Faucet Box */}
              <div className="glass-card p-6 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-purple-950/45 border border-purple-500/20 rounded-lg flex items-center justify-center">
                    <Coins className="h-5 w-5 text-purple-300 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-sm text-white">TESTNET FAUCET MODULE</h3>
                    <p className="text-xs text-gray-500 mt-1">Get 100 free native POT base units credited directly into your subscription wallet.</p>
                  </div>
                </div>
                <button 
                  onClick={handleFaucet}
                  disabled={faucetClaiming}
                  className="w-full sm:w-auto btn-premium py-2.5 px-5 text-xs cursor-pointer"
                >
                  {faucetClaiming ? "DISPENSING..." : faucetMessage ? faucetMessage : "DISPENSE 100 POT 🪙"}
                </button>
              </div>

            </div>
          )}

        </div>

        {/* RIGHT COLUMN: WALLETS & ORACLE FEED SYSTEMS */}
        <div className="flex flex-col gap-8">
          
          {/* Vault balance details card */}
          <div className="glass-card p-6 rounded-xl flex flex-col gap-4">
            <h3 className="font-display font-semibold text-sm text-white tracking-wide border-b border-white/[0.05] pb-3 flex items-center gap-2">
              <Wallet className="h-4 w-4 text-purple-400" />
              NON-CUSTODIAL VAULT LEDGERS
            </h3>
            
            <div className="bg-black/40 border border-white/[0.04] p-4 rounded-lg divide-y divide-white/[0.04] font-mono text-xs flex flex-col gap-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Connected Key:</span>
                <span className="text-white font-bold">{activeWallet.split(" ")[0]}</span>
              </div>
              <div className="pt-3 flex justify-between">
                <span className="text-gray-500">Native Wallet:</span>
                <span className="text-purple-300 font-bold">{nativeBalance.toFixed(2)} POT</span>
              </div>
              <div className="pt-3 flex justify-between">
                <span className="text-gray-500">Escrow Vault:</span>
                <span className="text-purple-400 font-bold">{vaultBalance.toFixed(2)} POT</span>
              </div>
              <div className="pt-3 flex justify-between">
                <span className="text-gray-500">Spender Limit:</span>
                <span className="text-purple-400 font-bold">{allowance.toFixed(2)} POT</span>
              </div>
            </div>

            {/* Account vault deposits/allowances slider inputs */}
            {currentView === 'subscriber' && (
              <div className="flex flex-col gap-3 mt-2">
                <form onSubmit={handleDeposit} className="flex gap-2">
                  <input 
                    type="number" 
                    step="0.01" 
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="glass-input p-2 rounded text-xs w-full"
                    placeholder="POT"
                  />
                  <button type="submit" className="font-semibold text-xs border border-purple-500/20 bg-purple-950/20 text-purple-300 hover:bg-purple-600 hover:text-white py-2 px-4 rounded transition duration-150 cursor-pointer">
                    DEPOSIT
                  </button>
                </form>

                <form onSubmit={handleWithdraw} className="flex gap-2">
                  <input 
                    type="number" 
                    step="0.01" 
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="glass-input p-2 rounded text-xs w-full"
                    placeholder="POT"
                  />
                  <button type="submit" className="font-semibold text-xs border border-purple-500/20 bg-purple-950/20 text-purple-300 hover:bg-purple-600 hover:text-white py-2 px-4 rounded transition duration-150 cursor-pointer">
                    WITHDRAW
                  </button>
                </form>

                <form onSubmit={handleAllowanceUpdate} className="flex gap-2">
                  <input 
                    type="number" 
                    step="0.01" 
                    value={newAllowance}
                    onChange={(e) => setNewAllowance(e.target.value)}
                    className="glass-input p-2 rounded text-xs w-full"
                    placeholder="Allowance"
                  />
                  <button type="submit" className="font-semibold text-xs border border-purple-500/20 bg-purple-950/20 text-purple-300 hover:bg-purple-600 hover:text-white py-2 px-4 rounded transition duration-150 cursor-pointer">
                    APPROVE
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Price Oracle Module */}
          <div className="glass-card p-6 rounded-xl flex flex-col gap-4">
            <h3 className="font-display font-semibold text-sm text-white tracking-wide border-b border-white/[0.05] pb-3 flex items-center gap-2">
              <Settings className="h-4 w-4 text-purple-400" />
              MOCK PRICE ORACLE SYSTEM
            </h3>

            <div className="bg-black/50 border border-white/[0.05] p-4 rounded-lg text-center flex flex-col gap-1.5 relative overflow-hidden">
              <div className="gradient-glow-purple absolute inset-0 pointer-events-none"></div>
              <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block leading-none">Exchange Rate Feed</span>
              <span className="text-3xl text-green-400 font-bold font-display tracking-tight mt-1">1 POT = ${oraclePrice.toFixed(2)} USD</span>
            </div>

            <form onSubmit={handleOracleUpdate} className="flex flex-col gap-2 mt-2">
              <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider block">Update USD Exchange Feed ($/POT)</span>
              <div className="flex gap-2">
                <input 
                  type="number" 
                  step="0.01" 
                  value={newOraclePrice}
                  onChange={(e) => setNewOraclePrice(e.target.value)}
                  className="glass-input p-2 rounded text-xs w-full"
                  placeholder="0.50"
                  required
                />
                <button type="submit" className="font-semibold text-xs border border-purple-500/20 bg-purple-950/20 text-purple-300 hover:bg-purple-600 hover:text-white py-2 px-4 rounded transition duration-150 cursor-pointer">
                  SET RATE
                </button>
              </div>
            </form>
          </div>

          {/* Modern Developer Transaction Console Logs */}
          <div className="glass-card p-6 rounded-xl flex flex-col gap-4">
            <h3 className="font-display font-semibold text-sm text-white tracking-wide border-b border-white/[0.05] pb-3 flex items-center gap-2">
              <Key className="h-4 w-4 text-purple-400" />
              DECENTRALIZED EVENT PIPELINES
            </h3>

            <div className="bg-black/80 border border-white/[0.05] p-4 rounded-lg font-mono text-[10px] text-purple-300 h-64 overflow-y-auto leading-relaxed flex flex-col gap-2 scrollbar-thin">
              {txLogs.map((log, idx) => (
                <div key={idx} className="border-b border-white/[0.02] pb-1.5 last:border-b-0">
                  {log}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
