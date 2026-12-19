import { Wallet } from 'xrpl';
import {
  FEES,
  LAUNCH_FEE_PERCENT,
  NETWORK_MAP,
  dropsToXrpString,
  isAddress,
  launchFeeDrops,
} from './config.mjs';
import { getPlatformWallet, insertPlatformWallet } from './db.mjs';
import { encryptSecret } from './vault.mjs';

export { LAUNCH_FEE_PERCENT, launchFeeDrops, dropsToXrpString };

function envFeeAddress(network) {
  const specific = process.env[`EMBER_FEE_ADDRESS_${network.toUpperCase()}`];
  const shared = process.env.EMBER_FEE_ADDRESS;
  const value = (specific ?? shared ?? '').trim();
  if (!value) return null;
  if (!isAddress(value)) {
    throw new Error(`The fee address for ${network} is not a valid XRPL address.`);
  }
  return value;
}

/**
 * Where launch fees go on a network.
 * Set EMBER_FEE_ADDRESS (or EMBER_FEE_ADDRESS_<NETWORK>) to use your own wallet.
 * Without it, Ember creates and holds one fee wallet per network.
 */
export function getFeeDestination(network) {
  if (!NETWORK_MAP[network]) throw new Error(`Unknown network: ${network}`);
  const configured = envFeeAddress(network);
  if (configured) return { address: configured, custody: false };

  const defaultAddress = typeof FEES.feeAddress === 'string' ? FEES.feeAddress.trim() : '';
  if (defaultAddress) {
    if (!isAddress(defaultAddress)) {
      throw new Error('The default fee address is not a valid XRPL address.');
    }
    return { address: defaultAddress, custody: false };
  }

  const existing = getPlatformWallet(network);
  if (existing) return { address: existing.address, custody: true };

  const wallet = Wallet.generate();
  insertPlatformWallet({
    network,
    address: wallet.classicAddress,
    encryptedSeed: encryptSecret(wallet.seed),
    createdAt: new Date().toISOString(),
  });
  return { address: wallet.classicAddress, custody: true };
}

export function getFeeInfo(network) {
  const destination = getFeeDestination(network);
  return {
    network,
    percent: LAUNCH_FEE_PERCENT,
    feeAddress: destination.address,
    custody: destination.custody,
    note: `The launch fee is ${LAUNCH_FEE_PERCENT}% of the XRP added to the AMM pool. It is paid on top of the pool liquidity.`,
  };
}
