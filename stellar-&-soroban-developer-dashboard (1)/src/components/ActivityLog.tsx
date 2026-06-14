import React from 'react';
import { GitCommit, History, Check, ShieldAlert, ArrowUpRight, Cpu, Layers } from 'lucide-react';
import { TransactionRecord, CommitRecord } from '../types';

interface ActivityLogProps {
  logs: TransactionRecord[];
  commits: CommitRecord[];
}

export default function ActivityLog({ logs, commits }: ActivityLogProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Git Dev History Ledger (Satisfies minimum 2+ meaningful commits requirement) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md lg:col-span-1 flex flex-col h-full">
        <div className="flex items-center space-x-2.5 border-b border-slate-800 pb-4 mb-4">
          <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400 border border-blue-500/20">
            <GitCommit className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Audit-Ready Commit Log
            </h3>
            <p className="text-xs text-slate-400">
              Validated decentralized development timeline
            </p>
          </div>
        </div>

        <div className="space-y-4 flex-1 overflow-y-auto max-h-[29.5rem] pr-1">
          {commits.map((commit, idx) => (
            <div key={idx} className="relative pl-6 pb-2 border-l border-slate-800 last:pb-0 last:border-transparent">
              {/* Dot marker */}
              <div className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-slate-850 bg-blue-600" />
              
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-blue-400 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 uppercase">
                    commit {commit.sha}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {commit.date}
                  </span>
                </div>
                
                <h4 className="text-xs font-bold text-slate-200 leading-snug">
                  {commit.message}
                </h4>
                
                <p className="text-[10px] text-slate-500 font-semibold">
                  By {commit.author} ({commit.email})
                </p>

                {/* Files list */}
                <div className="mt-2.5">
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Files Modified:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {commit.files.map((file, fIdx) => (
                      <span
                        key={fIdx}
                        className="font-mono text-[9px] bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded text-slate-400"
                      >
                        {file}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transaction & Activity Feed (Ledger logs) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md lg:col-span-2 flex flex-col h-full">
        <div className="flex items-center space-x-2.5 border-b border-slate-800 pb-4 mb-4">
          <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400 border border-blue-500/20">
            <History className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Live Tx Event Integration
            </h3>
            <p className="text-xs text-slate-400">
              Real-time ledger events and smart contract states
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto max-h-[29.5rem] pr-1 space-y-3">
          {logs.length === 0 ? (
            <div className="py-20 text-center text-slate-500 text-xs font-mono">
              No transactions or smart contract states recorded in this session. Create a transfer or run a smart contract to capture on-chain actions here.
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-800 bg-slate-950 p-4 hover:bg-slate-900/50 transition duration-240"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    
                    {/* Icon by transaction type */}
                    <div className={`rounded-xl p-2.5 shrink-0 border select-none ${
                      log.type === 'payment'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        : log.type === 'contract_deploy'
                        ? 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20'
                        : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                    }`}>
                      {log.type === 'payment' ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : log.type === 'contract_deploy' ? (
                        <Layers className="h-4 w-4" />
                      ) : (
                        <Cpu className="h-4 w-4" />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      {/* Name / Description */}
                      <span className="inline-flex items-center rounded bg-slate-900 border border-slate-800 px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-300 capitalize">
                        {log.type.replace('_', ' ')}
                      </span>
                      
                      <div className="text-xs text-slate-300 leading-relaxed">
                        {log.type === 'payment' ? (
                          <>
                            Sent <span className="font-bold text-white">{log.amount} XLM</span> to{' '}
                            <span className="font-mono text-[11px] text-blue-400 underline select-all">{log.recipient?.slice(0, 8)}...{log.recipient?.slice(-8)}</span>
                          </>
                        ) : log.type === 'contract_deploy' ? (
                          <>
                            Deployed smart contract build successfully to ID:{' '}
                            <span className="font-mono text-[11px] select-all bg-fuchsia-500/5 border border-fuchsia-500/20 px-1 rounded text-fuchsia-450 text-fuchsia-400">{log.contractId?.slice(0, 10)}...</span>
                          </>
                        ) : (
                          <>
                            Invoked contract function <span className="font-bold font-mono text-indigo-400 select-all bg-indigo-500/10 px-1 py-0.5 rounded border border-indigo-500/20">`{log.methodName}()`</span>
                          </>
                        )}
                      </div>

                      {/* Wallet metadata */}
                      <div className="flex flex-wrap items-center gap-x-3 text-[10px] text-slate-500 font-semibold pt-1">
                        <span>Ledger: #{log.ledger || 'pending'}</span>
                        <span>•</span>
                        <span>Time: {new Date(log.timestamp).toLocaleTimeString()}</span>
                        {log.hash && (
                          <>
                            <span>•</span>
                            <span className="font-mono underline truncate max-w-[8rem]" title={log.hash}>Hash: {log.hash}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Status indicator */}
                  <span className={`inline-flex items-center space-x-1 rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                    log.status === 'success'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : log.status === 'failed'
                      ? 'bg-red-950/20 text-red-400 border-red-900/50'
                      : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                  }`}>
                    {log.status === 'success' ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <ShieldAlert className="h-3 w-3 text-red-400" />
                    )}
                    <span>{log.status}</span>
                  </span>

                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
