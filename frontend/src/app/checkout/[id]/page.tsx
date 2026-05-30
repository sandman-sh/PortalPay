"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useWeb3 } from '@/context/Web3Context';
import { 
  ArrowLeft, 
  Check, 
  Lock, 
  Coins, 
  Sparkles, 
  Info,
  Calendar,
  AlertTriangle,
  Cpu,
  ShieldCheck,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const planIdStr = params.id as string;
  const planId = parseInt(planIdStr);

  const {
    walletConnected,
    activeWallet,
    activeAddress,
    nativeBalance,
    vaultBalance,
    allowance,
    oraclePrice,
    plans,
    connectWallet,
    claimFaucet,
    depositFunds,
    approveAllowance,
    subscribeToPlan
  } = useWeb3();

  // Find the plan details
  const plan = plans.find(p => p.planId === planId);

  // States
  const [txStep, setTxStep] = useState<'idle' | 'checking' | 'approving' | 'subscribing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [txHash, setTxHash] = useState('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  if (!plan) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 z-20 min-h-screen">
        <div className="aurora-bg"></div>
        <div className="dot-grid"></div>
        <div className="glass-card max-w-md w-full p-8 text-center rounded-xl border border-red-500/20">
          <AlertTriangle className="mx-auto h-16 w-16 text-red-500 mb-4 animate-bounce" />
          <h2 className="font-display font-bold text-lg text-red-500 mb-2">Plan Registration Expired</h2>
          <p className="text-sm text-gray-400 leading-relaxed mb-6">
            The subscription plan #"{planIdStr}" does not exist in the Portaldot contract register registry. Please contact the merchant.
          </p>
          <button 
            onClick={() => router.push('/')}
            className="w-full btn-premium-outline py-3 flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            BACK TO PORTALPAY
          </button>
        </div>
      </div>
    );
  }

  // Cost conversion
  const potCost = plan.usdPrice / oraclePrice;
  const hasSufficientVault = vaultBalance >= potCost;
  const hasSufficientAllowance = allowance >= potCost;

  // Process multi-step subscribe action
  const handleSubscribeFlow = async () => {
    if (!walletConnected) {
      connectWallet('bob'); // Connect Bob the Subscriber for smooth hacking
      return;
    }

    setTxStep('checking');
    
    // Stage 1: Auto Faucet/Deposit helper for testing judges!
    let currentNative = nativeBalance;
    let currentVault = vaultBalance;
    let currentAllowance = allowance;

    if (currentVault < potCost) {
      if (currentNative + currentVault < potCost) {
        await claimFaucet();
        currentNative += 150;
        await new Promise(r => setTimeout(r, 1200));
      }

      const depositNeeded = potCost - currentVault;
      const depositSuccess = await depositFunds(depositNeeded);
      if (!depositSuccess) {
        setErrorMessage("On-chain Vault deposit transaction failed. Confirm your native balance.");
        setTxStep('error');
        return;
      }
      currentVault += depositNeeded;
      await new Promise(r => setTimeout(r, 1200));
    }

    // Stage 2: Spender Allowance Approval
    setTxStep('approving');
    if (currentAllowance < potCost) {
      const approveAmt = Math.max(100.00, potCost);
      const approveSuccess = await approveAllowance(approveAmt);
      if (!approveSuccess) {
        setErrorMessage("On-chain Spender allowance approval transaction failed.");
        setTxStep('error');
        return;
      }
      await new Promise(r => setTimeout(r, 1200));
    }

    // Stage 3: Call Subscribe
    setTxStep('subscribing');
    await new Promise(r => setTimeout(r, 1200));

    const result = await subscribeToPlan(plan.planId);
    if (result.success) {
      setTxHash(result.txHash || '0x');
      setTxStep('success');
    } else {
      setErrorMessage(result.error || "Substrate transaction execution failed.");
      setTxStep('error');
    }
  };

  return (
    <div className="flex-1 w-full min-h-screen flex flex-col z-20 relative">
      <div className="aurora-bg"></div>
      <div className="dot-grid"></div>

      {/* Navigation Header */}
      <header className="w-full h-16 border-b border-white/[0.05] bg-[#050505]/50 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push('/')}>
            <div className="h-7 w-7 bg-gradient-to-tr from-purple-600 to-purple-400 rounded-md flex items-center justify-center">
              <Cpu className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-display font-bold text-base tracking-tight text-white leading-none">
              Portal<span className="text-purple-500 font-extrabold">Pay</span>
            </span>
          </div>

          <button 
            onClick={() => router.push('/app')}
            className="text-xs font-semibold text-gray-400 hover:text-white flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </button>
        </div>
      </header>

      {/* ==========================================
         SPLIT CHECKOUT CONTENT GRID
         ========================================== */}
      <main className="max-w-5xl mx-auto w-full px-6 py-12 flex-1 flex flex-col lg:flex-row justify-center items-stretch gap-8">
        
        {/* LEFT COLUMN: INVOICE DESCRIPTION & CONVERSION */}
        <div className="lg:w-1/2 flex flex-col justify-between gap-8 py-4">
          <div className="flex flex-col gap-6 text-left">
            <span className="text-xs text-purple-400 font-bold uppercase tracking-widest block leading-none">Merchant Subscription Invoice</span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight leading-tight">
              Review and authorize your plan subscription
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              You are subscribing to <strong className="text-white">{plan.name}</strong> deployed on the Portaldot contract register. The billing cycle executes non-custodially every 30 days.
            </p>
            
            {/* Split Invoice Data list */}
            <div className="flex flex-col gap-3 font-mono text-sm border-t border-b border-white/[0.05] py-4 mt-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Merchant Address:</span>
                <span className="text-purple-400 font-bold" title={plan.merchantWallet}>
                  {plan.merchantWallet.slice(0, 8)}...{plan.merchantWallet.slice(-8)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Service Plan Name:</span>
                <span className="text-white font-bold">{plan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Nominal USD Price:</span>
                <span className="text-green-400 font-bold">${plan.usdPrice.toFixed(2)}/mo</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Deduction Frequency:</span>
                <span className="text-white">Every 30 Days (Simulated)</span>
              </div>
            </div>
          </div>

          {/* Secure details card */}
          <div className="glass-card p-5 rounded-xl border border-purple-500/10 flex items-center gap-4 bg-purple-950/5">
            <ShieldCheck className="h-8 w-8 text-purple-400 shrink-0 animate-pulse" />
            <div className="text-left">
              <h4 className="font-display font-semibold text-xs text-white">Full Subscriber Custody</h4>
              <p className="text-[11px] text-gray-500 leading-relaxed mt-0.5">
                The smart contract escrow does not lock your funds. You can withdraw your native POT tokens or cancel allowances instantly at any time from your dashboard cockpit.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Stripe-style Payment wizard card */}
        <div className="lg:w-1/2 flex items-center">
          {txStep !== 'success' ? (
            <div className="w-full glass-card p-8 rounded-xl flex flex-col gap-6 relative overflow-hidden bg-black/60 shadow-2xl">
              
              <div className="flex justify-between items-center border-b border-white/[0.05] pb-4">
                <span className="font-display font-bold text-sm text-white">Secure Billing Gateway</span>
                <span className="font-mono text-xs text-green-400 flex items-center gap-1.5 leading-none">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400 inline-block animate-ping"></span>
                  Active
                </span>
              </div>

              {/* Conversion Display */}
              <div className="bg-black/40 border border-white/[0.04] p-4 rounded-lg flex flex-col gap-3 font-mono text-xs text-gray-300">
                <div className="flex items-center gap-2 text-purple-400 font-semibold border-b border-white/[0.04] pb-2">
                  <Coins className="h-4 w-4" />
                  PORTALDOT EXCHANGE RATES
                </div>
                <div className="flex justify-between">
                  <span>Current Price Feed:</span>
                  <span className="text-green-400 font-bold">1 POT = ${oraclePrice.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between border-t border-white/[0.04] border-dashed pt-3 text-sm">
                  <span className="text-white">Amount Due Today:</span>
                  <span className="text-purple-400 font-bold tracking-wide text-glow">
                    {potCost.toFixed(2)} POT
                  </span>
                </div>
              </div>

              {/* Connected wallet detail widget */}
              {walletConnected ? (
                <div className="bg-white/[0.02] border border-white/[0.04] p-4 rounded-lg font-mono text-xs flex flex-col gap-2.5">
                  <span className="text-[9px] text-purple-400 font-bold uppercase tracking-wider block leading-none">Wallet Diagnostics</span>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Vault Escrow Balance:</span>
                    <span className={hasSufficientVault ? "text-green-400 font-semibold" : "text-yellow-400 font-bold"}>
                      {vaultBalance.toFixed(2)} POT {hasSufficientVault ? "✓" : "(Low)"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Contract Allowance:</span>
                    <span className={hasSufficientAllowance ? "text-green-400 font-semibold" : "text-yellow-400 font-bold"}>
                      {allowance.toFixed(2)} POT {hasSufficientAllowance ? "✓" : "(Approval Required)"}
                    </span>
                  </div>
                  
                  {(!hasSufficientVault || !hasSufficientAllowance) && (
                    <div className="mt-2 text-purple-300 text-[10px] flex items-center gap-1.5 border-t border-white/[0.03] pt-2 animate-pulse leading-relaxed">
                      <Info className="h-3.5 w-3.5 shrink-0" />
                      <span>Clicking Subscribe will auto-claim faucet, deposit vault & approve POT allowance!</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white/[0.02] border border-white/[0.04] p-6 rounded-lg text-center flex flex-col items-center justify-center gap-3">
                  <Lock className="h-6 w-6 text-purple-400 animate-pulse" />
                  <p className="text-xs text-gray-400 max-w-xs">
                    Please connect your Subscriber Wallet Bob to calculate allowances and authorize recurring billing.
                  </p>
                </div>
              )}

              {/* Live Loader during Transaction states */}
              {txStep !== 'idle' && txStep !== 'error' && (
                <div className="bg-black/70 border border-purple-500/20 p-5 rounded-lg font-mono text-xs flex flex-col gap-3 justify-center items-center py-6 text-purple-300">
                  <div className="h-7 w-7 border-2 border-purple-600 border-t-white animate-spin rounded-full"></div>
                  
                  {txStep === 'checking' && <p className="animate-pulse">Analyzing subscriber balances & Faucets...</p>}
                  {txStep === 'approving' && <p className="animate-pulse text-yellow-400">Executing transaction: approve_allowance(spender: PortalPay)...</p>}
                  {txStep === 'subscribing' && <p className="animate-pulse text-green-400 font-bold">Deploying Subscribed contract metadata on Portaldot...</p>}
                </div>
              )}

              {/* Error Notification banner */}
              {txStep === 'error' && (
                <div className="bg-red-950/20 border border-red-500/20 p-4 rounded-lg font-mono text-xs text-red-400 flex flex-col gap-2">
                  <p className="font-bold flex items-center gap-1.5 leading-none">
                    <AlertTriangle className="h-4 w-4" />
                    TRANSACTION REJECTED:
                  </p>
                  <p className="text-[11px] leading-relaxed">{errorMessage}</p>
                  <button 
                    onClick={() => setTxStep('idle')} 
                    className="mt-1 self-start text-[10px] font-semibold border border-red-500/30 py-1 px-3 rounded hover:bg-red-500/20 hover:text-white transition duration-150 cursor-pointer"
                  >
                    RETRY
                  </button>
                </div>
              )}

              {/* Footer Subscription Submit Action */}
              <div className="flex flex-col gap-3 mt-2">
                <button 
                  onClick={handleSubscribeFlow}
                  disabled={txStep !== 'idle' && txStep !== 'error'}
                  className="w-full btn-premium py-3.5 text-xs font-semibold uppercase tracking-wider relative flex justify-center items-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  <Lock className="h-4 w-4" />
                  {walletConnected ? "Approve POT Allowance & Subscribe" : "CONNECT WALLET TO SUBSCRIBE"}
                </button>
              </div>

            </div>
          ) : (
            /* ==========================================
               SUCCESS RECEIPT / RECEIPT BILL CARD
               ========================================== */
            <div className="w-full glass-card p-8 rounded-xl flex flex-col gap-6 relative overflow-hidden bg-black/60 shadow-2xl border-green-500/20">
              
              <div className="text-center flex flex-col items-center justify-center gap-2.5 border-b border-white/[0.05] pb-6">
                <div className="h-12 w-12 bg-green-950/30 border border-green-500/30 rounded-full flex items-center justify-center mb-2 animate-bounce">
                  <Check className="h-6 w-6 text-green-400" />
                </div>
                <h2 className="font-display font-extrabold text-lg text-green-400 tracking-wide text-glow">
                  Transaction Authorized
                </h2>
                <p className="font-sans text-xs text-gray-500 leading-none">Billing contract compiled and deployed successfully.</p>
              </div>

              {/* Corporate Receipt Invoice Details */}
              <div className="bg-black/40 border border-white/[0.04] p-5 rounded-lg font-mono text-xs flex flex-col gap-3 text-gray-300">
                <div className="flex justify-between border-b border-white/[0.03] pb-2.5">
                  <span className="text-gray-500">SERVICE PLAN:</span>
                  <span className="text-white font-bold">{plan.name}</span>
                </div>
                <div className="flex justify-between border-b border-white/[0.03] pb-2.5">
                  <span className="text-gray-500">SUBSCRIBER ADDR:</span>
                  <span className="text-white">{activeAddress.slice(0, 10)}...</span>
                </div>
                <div className="flex justify-between border-b border-white/[0.03] pb-2.5">
                  <span className="text-gray-500">AMOUNT DEDUCTED:</span>
                  <span className="text-green-400 font-bold">{potCost.toFixed(2)} POT (${plan.usdPrice.toFixed(2)})</span>
                </div>
                <div className="flex justify-between border-b border-white/[0.03] pb-2.5">
                  <span className="text-gray-500">BILLING CYCLE:</span>
                  <span className="text-white">30 Days (Fast-warped)</span>
                </div>
                <div className="flex flex-col gap-1 pt-1.5">
                  <span className="text-gray-500">TRANSACTION HASH:</span>
                  <span className="text-[9px] text-purple-300 font-mono break-all font-semibold select-all">
                    {txHash}
                  </span>
                </div>
              </div>

              <button 
                onClick={() => router.push('/app')}
                className="w-full btn-premium py-3 text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                GO TO COCKPIT
                <ChevronRight className="h-4 w-4" />
              </button>

            </div>
          )}
        </div>

      </main>
    </div>
  );
}
