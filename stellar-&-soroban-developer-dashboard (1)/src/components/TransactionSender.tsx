import React, { useState } from 'react';
import { Send, AlertTriangle, CheckCircle, RefreshCw, HelpCircle, ArrowRightLeft } from 'lucide-react';
import { WalletDetails, TransactionRecord } from '../types';

interface TransactionSenderProps {
  wallet: WalletDetails;
  isSandbox: boolean;
  onSendTx: (destination: string, amount: string) => Promise<TransactionRecord>;
}

export default function TransactionSender({ wallet, isSandbox, onSendTx }: TransactionSenderProps) {
  const [destination, setDestination] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [txResult, setTxResult] = useState<TransactionRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Suggested demo addresses to help the developer quickly try
  const demoAccounts = [
    { name: 'SDF Dev Fund', address: 'GBH4Z45JU67Q3Y763ZWI6Z7Z3ZWI6Z7Z3ZWI6Z7Z3ZWI6Z7Z3ZWI6XLM' },
    { name: 'Stellar Foundation', address: 'GCO2CO77I6U27OC76A6ZVI6PWIOP6OW2ZWI6Z7Z3ZWI6Z7Z3ZWI6STLR' },
    { name: 'Generic Mock Client', address: 'GCSUXM2ZWI6Z7Z3ZWI6Z7Z3ZWI6Z7Z3ZWI6Z7Z3ZWI6Z7Z3ZWI6TEST' },
  ];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet.connected) return;

    setIsLoading(true);
    setTxResult(null);
    setErrorMessage(null);

    // Validation
    const destTrim = destination.trim();
    const amtTrim = amount.trim();

    try {
      // 1. Validate empty inputs
      if (!destTrim) {
        throw new Error('Destination Address is required.');
      }
      if (!amtTrim) {
        throw new Error('Payment amount is required.');
      }

      // 2. Validate prefix and length (Level 2: 3 error types handled)
      if (!destTrim.startsWith('G') || destTrim.length !== 56) {
        throw new Error('Invalid Destination Address: Stellar public keys must start with "G" and contain 56 characters.');
      }

      // 3. Validate positive amount
      const parsedAmount = parseFloat(amtTrim);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        throw new Error('Invalid Payment Amount: Amount must be a positive number greater than 0 XLM.');
      }

      // 4. Validate insufficient balance
      const currentBalance = parseFloat(wallet.balance || '0');
      if (currentBalance < parsedAmount + 0.00001) {
        throw new Error(`Insufficient Balance: Your current balance is ${currentBalance.toFixed(4)} XLM. You cannot afford to send ${parsedAmount} XLM plus the standard baseline fee.`);
      }

      // If validation succeeds, trigger transaction
      const record = await onSendTx(destTrim, amtTrim);
      setTxResult(record);
      
      // Clear form inputs
      setDestination('');
      setAmount('');
    } catch (err: any) {
      setErrorMessage(err.message || 'Transaction submission or signature process failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoAddress = (address: string) => {
    setDestination(address);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md">
      <div className="flex items-center space-x-2.5 border-b border-slate-800 pb-4 mb-4">
        <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400 border border-blue-500/20">
          <ArrowRightLeft className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">
            Send native XLM Payment
          </h3>
          <p className="text-xs text-slate-400">
            Submit cryptographic payment details to testnet or memory clients
          </p>
        </div>
      </div>

      {!wallet.connected ? (
        <div className="py-8 text-center text-slate-500 text-xs font-mono">
          Please connect your workspace to authorize and sign XLM transactions
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={handleSend} className="space-y-4">
            {/* Recipient Input */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5 tracking-wider">
                Destination Public Key
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="G..."
                className="w-full text-xs font-mono rounded-lg border border-slate-850 bg-slate-950 px-3 py-2.5 text-blue-400 placeholder-slate-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {/* Quick Demo Fills */}
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 block">
                Quick-Fill Demo Destinations
              </span>
              <div className="flex flex-wrap gap-1.5">
                {demoAccounts.map((acct, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => fillDemoAddress(acct.address)}
                    className="inline-flex items-center rounded-md bg-slate-950 border border-slate-800 px-2.5 py-1 text-[10px] font-medium text-slate-450 text-slate-400 hover:bg-blue-600/10 hover:border-blue-500/35 hover:text-blue-300 cursor-pointer transition"
                  >
                    {acct.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount Input */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1.5 tracking-wider">
                Amount (XLM)
              </label>
              <div className="relative rounded-lg shadow-sm">
                <input
                  type="number"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="e.g. 15.5"
                  className="w-full text-xs font-semibold rounded-lg border border-slate-850 bg-slate-950 px-3 py-2.5 pr-12 text-white placeholder-slate-705 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                  <span className="text-xs font-mono text-slate-500">XLM</span>
                </div>
              </div>
            </div>

            {/* Submission Status & Submit Button */}
            <button
              id="send-transaction-btn"
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex justify-center items-center space-x-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white py-2.5 text-sm font-semibold disabled:bg-slate-800 disabled:text-slate-550 disabled:cursor-not-allowed cursor-pointer transition shadow-lg shadow-blue-900/20"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span className="font-mono text-xs">
                    {isSandbox 
                      ? 'GEN_CRYPT_LEDGER_ENTRY...' 
                      : 'WAITING_FREIGHTER_SIGN...'}
                  </span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Authorize & Broadcast Transaction</span>
                </>
              )}
            </button>
          </form>

          {/* Success Dialog */}
          {txResult && (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-4 mt-3">
              <div className="flex">
                <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mr-3 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">
                    Transaction Broadcasted Successfully!
                  </h4>
                  <p className="text-xs text-slate-400">
                    Your testnet funds have been completed on-ledger.
                  </p>
                  
                  {/* Ledger Detail & Hash */}
                  <div className="pt-2 text-[10px] space-y-1 font-mono text-emerald-400">
                    <div>
                      <span className="font-bold text-slate-450 text-slate-400">Ledger:</span> {txResult.ledger || 'Pending validation'}
                    </div>
                    <div className="break-all pt-1">
                      <span className="font-bold text-slate-450 text-slate-400 block sm:inline">Transaction Hash:</span>{' '}
                      <span className="font-bold text-blue-400 select-all">{txResult.hash}</span>
                    </div>
                  </div>
                  
                  {!isSandbox && (
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${txResult.hash}`}
                      target="_blank"
                      referrerPolicy="no-referrer"
                      className="inline-block mt-2 text-[10px] font-bold text-blue-400 hover:text-blue-300 hover:underline"
                    >
                      View on Stellar.expert Explorer &rarr;
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Error Dialog */}
          {errorMessage && (
            <div className="rounded-lg bg-red-950/25 border border-red-900/40 p-4 mt-3">
              <div className="flex">
                <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mr-3 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">
                    Transaction Failed
                  </h4>
                  <p className="text-xs text-slate-400">
                    An error occurred during verification or signature collection.
                  </p>
                  <p className="text-xs font-mono text-red-400 font-medium pt-1.5 leading-normal">
                    <span className="font-bold text-slate-500">Error Output:</span> {errorMessage}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
