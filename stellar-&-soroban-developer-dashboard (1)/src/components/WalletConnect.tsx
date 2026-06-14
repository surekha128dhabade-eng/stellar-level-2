import React, { useState } from 'react';
import { Wallet, LogOut, Copy, Check, Sparkles, RefreshCw, AlertCircle, Coins } from 'lucide-react';
import { WalletDetails } from '../types';

interface WalletConnectProps {
  wallet: WalletDetails;
  isSandbox: boolean;
  onConnect: () => Promise<void>;
  onDisconnect: () => void;
  onRefreshBalance: () => Promise<void>;
  onFundWallet: () => Promise<void>;
  onSimulateWallet: () => void;
  errorMsg: string | null;
  setErrorMsg: (val: string | null) => void;
}

export default function WalletConnect({
  wallet,
  isSandbox,
  onConnect,
  onDisconnect,
  onRefreshBalance,
  onFundWallet,
  onSimulateWallet,
  errorMsg,
  setErrorMsg,
}: WalletConnectProps) {
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFunding, setIsFunding] = useState(false);
  const [fundingSuccess, setFundingSuccess] = useState(false);

  const handleConnect = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      await onConnect();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to connect to Freighter Wallet.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFund = async () => {
    if (!wallet.publicKey) return;
    setIsFunding(true);
    setErrorMsg(null);
    setFundingSuccess(false);
    try {
      await onFundWallet();
      setFundingSuccess(true);
      setTimeout(() => setFundingSuccess(false), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Friendbot faucet is currently busy. Please retry.');
    } finally {
      setIsFunding(false);
    }
  };

  const handleCopy = () => {
    if (!wallet.publicKey) return;
    navigator.clipboard.writeText(wallet.publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTruncatedKey = (key: string) => {
    if (!key) return '';
    return `${key.slice(0, 8)}...${key.slice(-8)}`;
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
        <div className="flex items-center space-x-2.5">
          <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400 border border-blue-500/20">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              {isSandbox ? 'Sandbox Wallet' : 'Stellar Testnet Account'}
            </h3>
            <p className="text-xs text-slate-400">
              {isSandbox ? 'Local memory ledger client' : 'Freighter Cryptographic Wallet'}
            </p>
          </div>
        </div>

        {/* Action Button */}
        {wallet.connected ? (
          <button
            id="disconnect-wallet-btn"
            onClick={onDisconnect}
            className="inline-flex items-center space-x-1.5 rounded-lg border border-red-900/50 bg-red-950/20 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-900/30 cursor-pointer transition-all duration-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Disconnect</span>
          </button>
        ) : null}
      </div>

      {wallet.connected ? (
        <div className="space-y-4">
          {/* Public Key Display */}
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Wallet Address
            </span>
            <div className="flex items-center justify-between rounded-lg bg-slate-950 px-3 py-2 border border-slate-800">
              <span className="font-mono text-xs font-medium text-blue-400 select-all truncate max-w-xs sm:max-w-md">
                {wallet.publicKey}
              </span>
              <button
                onClick={handleCopy}
                className="ml-2 rounded-md p-1 text-slate-505 hover:bg-slate-900 hover:text-slate-300 cursor-pointer"
                title="Copy Address"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Balance Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                  Available Balance
                </span>
                <span className="font-display text-2xl font-bold text-white mt-1 block">
                  {wallet.balance !== null ? `${wallet.balance} XLM` : '--- XLM'}
                </span>
              </div>
              
              <button
                onClick={onRefreshBalance}
                className="mt-3 inline-flex items-center space-x-1.5 self-start text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3 animate-spin duration-3000" />
                <span>Sync Balance</span>
              </button>
            </div>

            {/* Faucet / Funding section */}
            <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                  Testnet Friendbot
                </span>
                <span className="text-xs text-slate-400 mt-1 block leading-normal">
                  {isSandbox 
                    ? 'Refill your mock development wallet. No real testnet transaction required.'
                    : 'Instantly request 10,000 XLM testnet funds directly from the Stellar developer faucet.'}
                </span>
              </div>

              <div className="mt-3">
                <button
                  onClick={handleFund}
                  disabled={isFunding}
                  className={`inline-flex items-center space-x-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all duration-200 ${
                    isFunding
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : fundingSuccess
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-blue-600 text-white hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-900/20'
                  }`}
                >
                  <Coins className="h-3.5 w-3.5" />
                  <span>
                    {isFunding ? 'Funding Account...' : fundingSuccess ? 'Funded +10K XLM!' : 'Run Friendbot'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-6 flex flex-col items-center justify-center text-center">
          <div className="rounded-full bg-slate-950 p-4 border border-dashed border-slate-800 text-slate-500 mb-4">
            <Coins className="h-8 w-8 text-slate-400" />
          </div>
          <h4 className="font-display text-sm font-semibold text-white">
            Account Connection Required
          </h4>
          <p className="text-xs text-slate-400 max-w-sm mt-1">
            To view balances, deploy smart contracts, or execute testnet payments, connect your active account.
          </p>

          <div className="mt-5 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 w-full max-w-xs">
            {!isSandbox ? (
              <button
                id="connect-freighter-btn"
                onClick={handleConnect}
                disabled={isLoading}
                className="w-full inline-flex justify-center items-center space-x-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-all cursor-pointer shadow-lg shadow-blue-900/20"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <Wallet className="h-4 w-4" />
                    <span>Connect Freighter</span>
                  </>
                )}
              </button>
            ) : (
              <button
                id="connect-sandbox-btn"
                onClick={onSimulateWallet}
                className="w-full inline-flex justify-center items-center space-x-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-all cursor-pointer shadow-lg shadow-blue-900/20"
              >
                <Sparkles className="h-4 w-4" />
                <span>Initialize Sandbox</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Error handling clearly display */}
      {errorMsg && (
        <div className="mt-4 rounded-lg bg-red-950/20 border border-red-900/50 p-3.5">
          <div className="flex space-x-2">
            <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <div className="text-xs text-red-400 font-medium">
              <span className="font-bold">Error Handled:</span> {errorMsg}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
