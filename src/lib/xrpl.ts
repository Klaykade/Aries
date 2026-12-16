import { ARIES_CURRENCY_HEX, ARIES_ISSUER, XRPL_ENDPOINTS } from './constants';

export interface AriesBalanceResult {
  balance: number;
  hasTrustline: boolean;
  endpoint: string;
}

interface AccountLinesResponse {
  type?: string;
  id?: number;
  status?: string;
  error?: string;
  error_message?: string;
  result?: {
    lines?: { account?: string; currency?: string; balance?: string }[];
  };
}

const REQUEST_ID = 1;
const REQUEST_TIMEOUT_MS = 10_000;

/** Sends one read-only account_lines request over the XRPL WebSocket API. */
function queryEndpoint(endpoint: string, address: string): Promise<AriesBalanceResult> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let socket: WebSocket | null = null;
    let timer = 0;

    const finish = (error: Error | null, result?: AriesBalanceResult) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      try {
        socket?.close();
      } catch {
        // The socket can already be closed after a failed or timed-out connection.
      }
      if (error) reject(error);
      else resolve(result as AriesBalanceResult);
    };

    timer = window.setTimeout(
      () => finish(new Error(`XRPL lookup timed out at ${endpoint}.`)),
      REQUEST_TIMEOUT_MS,
    );

    try {
      socket = new WebSocket(endpoint);
    } catch {
      window.clearTimeout(timer);
      reject(new Error(`Could not open ${endpoint}.`));
      return;
    }

    socket.onopen = () => {
      socket?.send(
        JSON.stringify({
          id: REQUEST_ID,
          command: 'account_lines',
          account: address,
          ledger_index: 'validated',
          limit: 400,
        }),
      );
    };

    socket.onmessage = (event) => {
      if (settled) return;
      let message: AccountLinesResponse;
      try {
        message = JSON.parse(String(event.data)) as AccountLinesResponse;
      } catch {
        return;
      }
      if (message.type !== 'response' || message.id !== REQUEST_ID) return;
      if (message.status !== 'success') {
        finish(new Error(message.error_message || message.error || `XRPL rejected the request at ${endpoint}.`));
        return;
      }

      let balance = 0;
      let hasTrustline = false;
      for (const line of message.result?.lines ?? []) {
        const currency = String(line.currency ?? '').toUpperCase();
        if (currency === ARIES_CURRENCY_HEX && line.account === ARIES_ISSUER) {
          hasTrustline = true;
          const value = Number(line.balance);
          if (Number.isFinite(value) && value > 0) balance += value;
        }
      }
      finish(null, { balance, hasTrustline, endpoint });
    };

    socket.onerror = () => finish(new Error(`Could not reach ${endpoint}.`));
    socket.onclose = () => finish(new Error(`Connection to ${endpoint} closed before the balance arrived.`));
  });
}

/** Reads the public $ARIES trustline balance from a validated ledger. */
export async function fetchAriesBalance(address: string): Promise<AriesBalanceResult> {
  let lastError: unknown = null;
  for (const endpoint of XRPL_ENDPOINTS) {
    try {
      return await queryEndpoint(endpoint, address);
    } catch (error) {
      lastError = error;
    }
  }
  const reason = lastError instanceof Error ? lastError.message : 'No XRPL endpoint answered.';
  throw new Error(`Could not reach the XRP Ledger. ${reason}`);
}
