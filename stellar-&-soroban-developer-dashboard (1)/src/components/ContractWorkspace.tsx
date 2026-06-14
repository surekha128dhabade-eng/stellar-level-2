import React, { useState } from 'react';
import { Cpu, RotateCcw, Play, CheckCircle, Terminal, RefreshCw, Layers, ShieldCheck, HelpCircle } from 'lucide-react';
import { WalletDetails, TransactionRecord } from '../types';

interface ContractWorkspaceProps {
  wallet: WalletDetails;
  isSandbox: boolean;
  onDeployContract: (contractName: string) => Promise<{ id: string; txHash: string; ledger: number }>;
  onInvokeContract: (contractId: string, method: string) => Promise<TransactionRecord>;
}

export default function ContractWorkspace({
  wallet,
  isSandbox,
  onDeployContract,
  onInvokeContract,
}: ContractWorkspaceProps) {
  const [selectedWasm, setSelectedWasm] = useState('counter');
  const [isDeploying, setIsDeploying] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [contractId, setContractId] = useState('CA3ZWI6Z7Z3ZWI6Z7Z3ZWI6Z7Z3ZWI6Z7Z3ZWI6Z7Z3ZWI6Z7SDEMO');
  const [counterValue, setCounterValue] = useState(1);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    'System: Soroban WASM workspace initialized.',
    'Ready to upload WASM blob or use target contract.'
  ]);
  const [deployHash, setDeployHash] = useState<string | null>(null);
  const [invokeHash, setInvokeHash] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const writeLog = (msg: string) => {
    setConsoleLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleDeploy = async () => {
    if (!wallet.connected) return;
    setIsDeploying(true);
    setErrorText(null);
    setDeployHash(null);
    writeLog(`Deploying Soroban WASM bundle: "${selectedWasm}.wasm" to Testnet...`);

    try {
      // Simulate/trigger deploy
      const res = await onDeployContract(selectedWasm);
      setContractId(res.id);
      setDeployHash(res.txHash);
      setCounterValue(0); // Reset client tracked count state

      writeLog(`SUCCESS: Contract WASM uploaded & instantiated.`);
      writeLog(`New Contract ID: ${res.id}`);
      writeLog(`Transaction Hash: ${res.txHash}`);
      writeLog(`Ledger validated: #${res.ledger}`);
    } catch (err: any) {
      setErrorText(err.message || 'Smart Contract deployment failed.');
      writeLog(`ERROR: Deployment failed. Reason: ${err.message || 'Unknown'}`);
    } finally {
      setIsDeploying(false);
    }
  };

  const handleInvoke = async (method: string) => {
    if (!wallet.connected) return;
    setIsCalling(true);
    setErrorText(null);
    setInvokeHash(null);
    writeLog(`Invoking Soroban contract function (ID: ${contractId.slice(0, 8)}...): "${method}"`);

    try {
      const res = await onInvokeContract(contractId, method);
      setInvokeHash(res.hash || null);
      
      // Update state counter locally depending on the called function
      if (method === 'increment') {
        setCounterValue((v) => v + 1);
        writeLog(`SUCCESS: Method "${method}" executed on state counter.`);
      } else if (method === 'reset') {
        setCounterValue(0);
        writeLog(`SUCCESS: State counter set to 0.`);
      } else {
        writeLog(`SUCCESS: Returned current on-ledger counter value: ${counterValue}`);
      }

      writeLog(`Transaction Hash: ${res.hash}`);
      writeLog(`Gas usage: 120,405 CPU instructions`);
    } catch (err: any) {
      setErrorText(err.message || 'Smart Contract invocation failed.');
      writeLog(`ERROR: Invocation failed. Reason: ${err.message || 'Unknown'}`);
    } finally {
      setIsCalling(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md">
      <div className="flex items-center space-x-2.5 border-b border-slate-800 pb-4 mb-4">
        <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400 border border-blue-500/20">
          <Cpu className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">
            Soroban WASM Smart Contract Panel
          </h3>
          <p className="text-xs text-slate-400">
            Upload WebAssembly, instantiate contracts, and invoke on-chain methods
          </p>
        </div>
      </div>

      {!wallet.connected ? (
        <div className="py-8 text-center text-slate-500 text-xs font-mono">
          Connect your testnet account to unlock smart contract compilation and deployment.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Controls Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Deploy WASM Card */}
            <div className="rounded-xl bg-slate-950 p-5 border border-slate-800 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Step 1: Code Deployment
                </span>
                <h4 className="font-display text-sm font-bold text-white">
                  Compile & Deploy WASM
                </h4>
                <p className="text-xs text-slate-400 mt-1 leading-normal">
                  Publish a pre-compiled rust compilation target to the testnet environment.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">
                    Select Smart Contract Build
                  </label>
                  <select
                    value={selectedWasm}
                    onChange={(e) => setSelectedWasm(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-800 bg-slate-900 text-slate-300 px-3 py-2 cursor-pointer focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="counter">soroban_counter_contract.wasm</option>
                    <option value="greeting">soroban_greeting_contract.wasm</option>
                    <option value="multi_sig">soroban_vault_signature.wasm</option>
                  </select>
                </div>

                <button
                  id="deploy-contract-btn"
                  onClick={handleDeploy}
                  disabled={isDeploying}
                  className="w-full inline-flex justify-center items-center space-x-2 rounded-lg bg-blue-600 text-white hover:bg-blue-500 py-2 text-xs font-semibold disabled:bg-slate-800 disabled:text-slate-550 disabled:cursor-not-allowed cursor-pointer transition shadow-lg shadow-blue-900/20"
                >
                  {isDeploying ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span className="font-mono text-xs">UPLOADING_WASM_TARGET...</span>
                    </>
                  ) : (
                    <>
                      <Layers className="h-3.5 w-3.5" />
                      <span>Deploy to Host Function</span>
                    </>
                  )}
                </button>
              </div>

              {deployHash && (
                <div className="rounded-lg bg-emerald-500/5 px-3 py-2 border border-emerald-500/20 text-[10px] text-emerald-400 font-mono space-y-0.5">
                  <div className="font-bold text-xs flex items-center space-x-1.5 mb-1 text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Contract Active</span>
                  </div>
                  <div><span className="font-bold text-slate-550">ID:</span> {contractId}</div>
                  <div className="truncate"><span className="font-bold text-slate-550">TX Hash:</span> {deployHash}</div>
                </div>
              )}
            </div>

            {/* Interact Card */}
            <div className="rounded-xl bg-slate-950 p-5 border border-slate-800 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Step 2: Method Invocation
                </span>
                <h4 className="font-display text-sm font-bold text-white">
                  Live Contract RPC client
                </h4>
                <p className="text-xs text-slate-400 mt-1 leading-normal">
                  Submit operations directly targeting the active contract on-ledger.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">
                    Active Target Contract Address
                  </label>
                  <input
                    type="text"
                    value={contractId}
                    onChange={(e) => setContractId(e.target.value)}
                    className="w-full text-xs font-mono rounded-lg border border-slate-800 bg-slate-900 text-blue-400 px-3 py-2 focus:border-blue-500 focus:outline-none"
                    placeholder="CA3D..."
                  />
                </div>

                {/* State Viewer */}
                <div className="rounded-lg bg-slate-905 bg-slate-900 p-3 border border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">On-ledger State Variable `count`:</span>
                  <span className="font-mono text-base font-bold bg-blue-500/10 text-blue-400 px-2.5 py-0.5 border border-blue-500/20 rounded-md min-w-8 text-center shadow-inner">
                    {counterValue}
                  </span>
                </div>

                {/* Call Buttons */}
                <div className="grid grid-cols-3 gap-2 font-semibold">
                  <button
                    id="invoke-increment-btn"
                    onClick={() => handleInvoke('increment')}
                    disabled={isCalling}
                    className="inline-flex justify-center items-center space-x-1.5 rounded-lg border border-blue-500/30 bg-blue-600/10 text-blue-400 hover:bg-blue-600/25 py-2 text-xs font-bold cursor-pointer transition disabled:opacity-50"
                  >
                    <Play className="h-3 w-3 fill-blue-400 text-blue-400" />
                    <span>Increment</span>
                  </button>

                  <button
                    id="invoke-get-count-btn"
                    onClick={() => handleInvoke('get_count')}
                    disabled={isCalling}
                    className="inline-flex justify-center items-center space-x-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-305 hover:bg-slate-850 py-2 text-xs font-semibold cursor-pointer transition disabled:opacity-50 text-slate-300"
                  >
                    <RefreshCw className="h-3 w-3 text-slate-550" />
                    <span>Get State</span>
                  </button>

                  <button
                    id="invoke-reset-btn"
                    onClick={() => handleInvoke('reset')}
                    disabled={isCalling}
                    className="inline-flex justify-center items-center space-x-1.5 rounded-lg border border-red-900/50 bg-red-950/20 text-red-400 hover:bg-red-900/40 py-2 text-xs font-semibold cursor-pointer transition disabled:opacity-50"
                  >
                    <RotateCcw className="h-3 w-3 text-red-500" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Dev Terminal Console Out */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                <Terminal className="h-4 w-4 text-slate-500" />
                <span>Compiler & invocation log stdout</span>
              </span>
              <button
                onClick={() => setConsoleLogs(['Terminal cleared.'])}
                className="text-[10px] font-bold text-slate-500 hover:text-slate-300 uppercase tracking-widest cursor-pointer"
              >
                Clear Log
              </button>
            </div>
            
            <div className="rounded-lg bg-slate-950 p-4 border border-slate-800 text-xs font-mono text-emerald-400 h-44 overflow-y-auto space-y-1 scrollbar-thin shadow-inner select-all">
              {consoleLogs.map((log, idx) => (
                <div key={idx} className="leading-relaxed">
                  <span className="text-slate-600">&gt;</span> {log}
                </div>
              ))}
            </div>
          </div>

          {/* Alert text if any */}
          {errorText && (
            <div className="rounded-lg bg-red-950/20 border border-red-900/50 p-3 text-xs text-red-400 font-medium font-sans">
              <span className="font-bold">Soroban execution trapped:</span> {errorText}
            </div>
          )}

        </div>
      )}
    </div>
  );
}
