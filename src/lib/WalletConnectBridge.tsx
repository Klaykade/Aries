import { useEffect, useRef } from 'react';
import { advanced } from '@joey-wallet/wc-client/react';
import type { Config } from '@joey-wallet/wc-client';
import { publishWcSnapshot, registerWcCommands } from './wcBridge';

const { Provider: WcProvider, useProvider } = advanced.default;

function Bridge() {
  const context = useProvider();
  const contextRef = useRef(context);
  contextRef.current = context;

  useEffect(() => {
    registerWcCommands({
      connect: () => contextRef.current.actions.connect(),
      disconnect: () => contextRef.current.actions.disconnect(),
    });
    return () => registerWcCommands(null);
  }, []);

  const accountsKey = (context.accounts ?? []).join('|');

  useEffect(() => {
    publishWcSnapshot({
      ready: Boolean(context.self),
      accounts: context.accounts ?? [],
      chain: context.chain || 'xrpl:0',
      hasSession: Boolean(context.session),
    });
    // accountsKey stands in for the accounts array identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context.self, accountsKey, context.chain, context.session]);

  return null;
}

/** Lazily loaded by WalletProvider only when WalletConnect is configured and requested. */
export default function WalletConnectRoot({ config }: { config: Config }) {
  return (
    <WcProvider config={config}>
      <Bridge />
    </WcProvider>
  );
}
