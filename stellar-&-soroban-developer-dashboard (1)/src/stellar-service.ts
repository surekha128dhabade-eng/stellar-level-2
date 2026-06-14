import * as FreighterApi from '@stellar/freighter-api';
import { 
  Horizon, 
  TransactionBuilder, 
  Operation, 
  Asset, 
  Transaction, 
  BASE_FEE, 
  Contract
} from '@stellar/stellar-sdk';
import { TransactionRecord } from './types';

// SDF Developer Testnet endpoints
export const HORIZON_TESTNET_URL = 'https://horizon-testnet.stellar.org';
export const SOROBAN_TESTNET_RPC_URL = 'https://soroban-testnet.stellar.org';
export const TESTNET_PASSPHRASE = 'Test SDF Network ; September 2015';

// Initialize Horizon client lazily to avoid startup crashes if missing network
let horizonInstance: Horizon.Server | null = null;
export function getHorizonServer(): Horizon.Server {
  if (!horizonInstance) {
    horizonInstance = new Horizon.Server(HORIZON_TESTNET_URL);
  }
  return horizonInstance;
}

/**
 * Check if Freighter is installed in the user's browser.
 */
export async function isFreighterInstalled(): Promise<boolean> {
  try {
    const res = await FreighterApi.isConnected();
    return !!res?.isConnected;
  } catch (error) {
    console.warn('Error checking Freighter availability:', error);
    return false;
  }
}

/**
 * Request public key (connect wallet) using Freighter API.
 */
export async function connectFreighterWallet(): Promise<string> {
  const installed = await isFreighterInstalled();
  if (!installed) {
    throw new Error('Freighter wallet extension is not installed or enabled in your browser.');
  }
  
  try {
    // This prompts the user to grant access
    const res = await FreighterApi.requestAccess();
    if (res.error) {
      throw new Error(res.error);
    }
    if (!res.address) {
      throw new Error('No address returned from Freighter.');
    }
    return res.address;
  } catch (error: any) {
    if (error.message && error.message.includes('User declined')) {
      throw new Error('Connection request was declined by the user.');
    }
    throw new Error(error.message || 'Failed to authenticate and retrieve public key from Freighter.');
  }
}

/**
 * Fetch native XLM balance using the Stellar Horizon HTTP API directly (very high performance).
 */
export async function fetchAccountBalance(publicKey: string): Promise<string> {
  try {
    const url = `${HORIZON_TESTNET_URL}/accounts/${publicKey}`;
    const response = await fetch(url);
    
    if (response.status === 404) {
      // Account is not created/funded on testnet yet
      return '0.0000000';
    }
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    const nativeAsset = data.balances?.find((b: any) => b.asset_type === 'native');
    return nativeAsset ? parseFloat(nativeAsset.balance).toFixed(4) : '0.0000';
  } catch (err: any) {
    console.error('Failed to fetch account balance from Horizon:', err);
    throw new Error('Network timeout: Horizon server is temporarily unresponsive. Please retry.');
  }
}

/**
 * Request testnet XLM funds via Friendbot faucet for a public key
 */
export async function fundWithFriendbot(publicKey: string): Promise<boolean> {
  try {
    const url = `https://friendbot.stellar.org/?addr=${publicKey}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Friendbot responded with status: ${response.status}`);
    }
    await response.json();
    return true;
  } catch (err: any) {
    console.error('Friendbot funding failed:', err);
    throw new Error(err.message || 'Friendbot faucet is currently busy. Try again later.');
  }
}

/**
 * Send an XLM payment on the testnet.
 */
export async function sendXlmPayment(
  sourcePublicKey: string,
  destinationPublicKey: string,
  amount: string
): Promise<TransactionRecord> {
  try {
    const horizon = getHorizonServer();
    
    // Validate inputs
    if (!destinationPublicKey || !destinationPublicKey.startsWith('G') || destinationPublicKey.length !== 56) {
      throw new Error('Invalid Destination Address: Stellar public keys must start with "G" and contain 56 characters.');
    }
    
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      throw new Error('Invalid Payment Amount: Amount must be greater than 0 XLM.');
    }

    // 1. Fetch source account sequence number
    let account;
    try {
      account = await horizon.loadAccount(sourcePublicKey);
    } catch (loadErr: any) {
      if (loadErr.response?.status === 404) {
        throw new Error('Account Not Funded: Your testnet wallet has 0 XLM. Please use Friendbot to fund it first.');
      }
      throw new Error('Failed to retrieve sender account details from testnet.');
    }

    // Check balance
    const nativeBal = account.balances.find((b: any) => b.asset_type === 'native');
    const balanceNum = nativeBal ? parseFloat(nativeBal.balance) : 0;
    if (balanceNum < amountNum + 0.00001) {
      throw new Error(`Insufficient Balance: You have ${balanceNum.toFixed(4)} XLM, which is less than the transaction total of ${amountNum} XLM + fee.`);
    }

    // 2. Build transaction
    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: TESTNET_PASSPHRASE,
    })
    .addOperation(
      Operation.payment({
        destination: destinationPublicKey,
        asset: Asset.native(),
        amount: amount,
      })
    )
    .setTimeout(30)
    .build();

    const xdrString = tx.toXDR();

    // 3. Sign transaction using Freighter
    let signedXdr: string;
    try {
      const result = await FreighterApi.signTransaction(xdrString, {
        networkPassphrase: TESTNET_PASSPHRASE,
      });
      if (result.error) {
        throw new Error(result.error);
      }
      signedXdr = result.signedTxXdr;
    } catch (signErr: any) {
      throw new Error(signErr.message || 'Transaction Rejected: Wallet owner declined to sign the payment transaction.');
    }

    // 4. Submit signed transaction to Stellar Testnet Horizon
    const completedTx = TransactionBuilder.fromXDR(signedXdr, TESTNET_PASSPHRASE);
    const horizonResult = await horizon.submitTransaction(completedTx);

    return {
      id: horizonResult.hash,
      type: 'payment',
      status: 'success',
      sender: sourcePublicKey,
      recipient: destinationPublicKey,
      amount: amount,
      timestamp: new Date().toISOString(),
      hash: horizonResult.hash,
      network: 'TESTNET',
      ledger: horizonResult.ledger,
    };
  } catch (err: any) {
    console.error('sendXlmPayment failure:', err);
    throw err; // bubble up
  }
}

/**
 * Call a Soroban smart contract function on Testnet.
 */
export async function invokeSorobanContract(
  sourcePublicKey: string,
  contractId: string,
  methodName: string
): Promise<TransactionRecord> {
  try {
    const horizon = getHorizonServer();
    
    // Validate contract ID
    if (!contractId || contractId.length < 40) {
      throw new Error('Invalid Contract ID: Soroban contract IDs are hex-encoded strings (starting with "C" or hex hash).');
    }

    // Fetch account details
    let account;
    try {
      account = await horizon.loadAccount(sourcePublicKey);
    } catch (e) {
      throw new Error('Sender account is not active or funded on Testnet.');
    }

    // Build the transaction with Contract InvokeHostFunction operation
    const contract = new Contract(contractId);
    const operation = contract.call(methodName);

    const tx = new TransactionBuilder(account, {
      fee: '200000', // Higher fee allocated for complex Soroban transactions
      networkPassphrase: TESTNET_PASSPHRASE,
    })
    .addOperation(operation)
    .setTimeout(30)
    .build();

    const xdrString = tx.toXDR();

    // Request Freighter sign
    let signedXdr: string;
    try {
      const result = await FreighterApi.signTransaction(xdrString, {
        networkPassphrase: TESTNET_PASSPHRASE,
      });
      if (result.error) {
        throw new Error(result.error);
      }
      signedXdr = result.signedTxXdr;
    } catch (err: any) {
      throw new Error(err.message || 'Transaction Rejected: User declined the signature request for the contract call.');
    }

    const completedTx = TransactionBuilder.fromXDR(signedXdr, TESTNET_PASSPHRASE);
    const horizonResult = await horizon.submitTransaction(completedTx);

    return {
      id: horizonResult.hash,
      type: 'contract_invoke',
      status: 'success',
      sender: sourcePublicKey,
      contractId: contractId,
      methodName: methodName,
      timestamp: new Date().toISOString(),
      hash: horizonResult.hash,
      network: 'TESTNET',
      ledger: horizonResult.ledger,
    };
  } catch (err: any) {
    console.error('invokeSorobanContract failure:', err);
    throw err;
  }
}
