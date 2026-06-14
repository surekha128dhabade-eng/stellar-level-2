export interface TransactionRecord {
  id: string; // hash or custom uuid
  type: 'payment' | 'contract_deploy' | 'contract_invoke';
  status: 'pending' | 'success' | 'failed';
  sender: string;
  recipient?: string;
  amount?: string;
  contractId?: string;
  methodName?: string;
  timestamp: string;
  hash?: string;
  error?: string;
  network: string;
  ledger?: number;
}

export interface CommitRecord {
  sha: string;
  author: string;
  email: string;
  date: string;
  message: string;
  files: string[];
}

export interface WalletDetails {
  connected: boolean;
  publicKey: string | null;
  balance: string | null; // XLM Balance
  network: string; // TESTNET, PUBLIC, custom
  freighterInstalled: boolean;
}

export interface ContractDetails {
  id: string;
  name: string;
  status: 'deployed' | 'failed';
  timestamp: string;
  hash: string;
  developer: string;
}
