/**
 * Ember dev escrow.
 *
 * A launched token can lock the developer's dev claim tokens in an XRPL token
 * escrow until a release time. When the time passes, the bot sends EscrowFinish
 * and the tokens move to the developer's wallet.
 *
 * Token escrow needs:
 * - the issuer's Allow Trust Line Locking flag (asfAllowTrustLineLocking = 17)
 * - a FinishAfter time and a CancelAfter time (CancelAfter is required for tokens)
 */
import { Client } from 'xrpl';
import { NETWORK_MAP, isNetwork } from './config.mjs';

// Seconds between the Unix epoch (1970) and the Ripple epoch (2000-01-01).
export const RIPPLE_EPOCH_OFFSET = 946_684_800;
// Keep the escrow cancellable for a year after release if the finish never happens.
export const ESCROW_CANCEL_WINDOW_SECONDS = 365 * 24 * 60 * 60;
// Minimum release delay from the moment the escrow is created.
export const ESCROW_MIN_DELAY_SECONDS = 12;

export function unixToRipple(unixSeconds) {
  return Number(unixSeconds) - RIPPLE_EPOCH_OFFSET;
}

export function rippleToUnix(rippleSeconds) {
  return Number(rippleSeconds) + RIPPLE_EPOCH_OFFSET;
}

/** Send EscrowFinish for a timed token escrow. Anyone may finish it after FinishAfter. */
export async function finishTokenEscrow({ network, wallet, owner, sequence }) {
  if (!isNetwork(network)) throw new Error(`Unknown network: ${network}`);
  const client = new Client(NETWORK_MAP[network].wss);
  await client.connect();
  try {
    const prepared = await client.autofill({
      TransactionType: 'EscrowFinish',
      Account: wallet.address,
      Owner: owner,
      OfferSequence: Number(sequence),
    });
    const signed = wallet.sign(prepared);
    const response = await client.submitAndWait(signed.tx_blob);
    const code = response.result?.meta?.TransactionResult ?? response.result?.engine_result;
    if (code !== 'tesSUCCESS') {
      const detail = response.result?.engine_result_message ?? '';
      throw new Error(`EscrowFinish failed with ${code ?? 'an unknown error'}${detail ? `: ${detail}` : ''}.`);
    }
    return response.result?.hash ?? signed.hash;
  } finally {
    try {
      await client.disconnect();
    } catch {
      /* ignore */
    }
  }
}
