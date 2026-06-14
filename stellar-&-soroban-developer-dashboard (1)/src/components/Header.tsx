import React from 'react';
import { ShieldCheck, HardDrive, Cpu, Globe, Info } from 'lucide-react';

interface HeaderProps {
  isSandbox: boolean;
  setIsSandbox: (val: boolean) => void;
  walletConnected: boolean;
  freighterAvailable: boolean;
}

export default function Header({ isSandbox, setIsSandbox, walletConnected, freighterAvailable }: HeaderProps) {
  return (
    <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-lg shadow-blue-900/30">
              <Cpu className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight text-white flex items-center">
                StellarBridge <span className="text-slate-500 font-normal ml-2 text-xs hidden sm:inline">Console v1.0.4</span>
              </h1>
              <p className="font-sans text-[11px] text-slate-400">
                Autonomous Testnet Workspace
              </p>
            </div>
          </div>

          {/* Mode Selectors */}
          <div className="flex items-center space-x-3">
            {/* Real Network vs Sandbox Toggle */}
            <div className="inline-flex rounded-lg bg-slate-950 p-1 border border-slate-800">
              <button
                id="real-mode"
                onClick={() => setIsSandbox(false)}
                className={`inline-flex items-center space-x-1.5 rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-all duration-200 ${
                  !isSandbox
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Globe className="h-3.5 w-3.5 text-teal-300" />
                <span className="hidden xs:inline">Freighter Testnet</span>
                <span className="xs:hidden">Testnet</span>
              </button>
              <button
                id="sandbox-mode"
                onClick={() => setIsSandbox(true)}
                className={`inline-flex items-center space-x-1.5 rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-all duration-200 ${
                  isSandbox
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <HardDrive className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden xs:inline">Local Sandbox</span>
                <span className="xs:hidden">Sandbox</span>
              </button>
            </div>

            {/* Network / Connection Status Badges */}
            <div className="hidden md:flex items-center space-x-2">
              <span className={`inline-flex items-center space-x-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                walletConnected 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                  : 'bg-slate-800/50 text-slate-400 border-slate-700/50'
              }`}>
                <span className={`h-1.5 w-1.5 rounded-full ${walletConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                <span>{walletConnected ? 'Connected' : 'Disconnected'}</span>
              </span>

              {freighterAvailable ? (
                <span className="inline-flex items-center space-x-1.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2.5 py-0.5 text-xs font-semibold">
                  <ShieldCheck className="h-3 w-3 text-blue-400" />
                  <span>Freighter Ready</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold">
                  <Info className="h-3 w-3 text-amber-500" />
                  <span>No Freighter</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
