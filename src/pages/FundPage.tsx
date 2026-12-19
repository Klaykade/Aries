import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  RefreshCw,
  Send,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { useToast } from '../components/Toast';
import { apiGet } from '../lib/api';
import { getNetwork, isNetworkKey } from '../lib/networks';
import { formatXrp } from '../lib/tokens';

interface FundInfo {
  id: string;
  network: string;
  address: string;
  amountXrp: string | null;
  requiredXrp: string;
  receivedXrp: string;
  balanceXrp: string;
  status: 'pending' | 'funded' | 'expired';
  createdAt: string;
  expiresAt: string;
  fundedAt: string | null;
  launchFeePercent: number;
  telegramUrl: string | null;
}

export function FundPage() {
  const { id } = useParams();
  const toast = useToast();
  const [info, setInfo] = useState<FundInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [tick, setTick] = useState(0);

  const validId = typeof id === 'string' && /^[a-f0-9-]{36}$/i.test(id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!validId) {
      setLoading(false);
      setError('This funding link is not valid.');
      return undefined;
    }
    let cancelled = false;
    let timer = 0;
    setLoading(true);
    setError(null);

    const load = async (initial: boolean) => {
      try {
        const data = await apiGet<FundInfo>(`/api/fund/${id}`);
        if (cancelled) return;
        setInfo(data);
        setError(null);
        setChecking(false);
        if (data.status === 'pending') {
          timer = window.setTimeout(() => void load(false), 5000);
        }
      } catch (err) {
        if (cancelled) return;
        setChecking(false);
        if (initial) {
          setError(err instanceof Error ? err.message : 'Could not load this funding link.');
        } else {
          timer = window.setTimeout(() => void load(false), 6000);
        }
      } finally {
        if (!cancelled && initial) setLoading(false);
      }
    };

    void load(true);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [validId, id, tick]);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success('Address copied.');
    } catch {
      toast.error('Could not copy the address.');
    }
  };

  if (loading) {
    return (
      <div className="fund-page">
        <div className="container fund-state">
          <span className="page-loader-mark">
            <Loader2 size={24} className="spin" aria-hidden="true" />
          </span>
          <p>Loading funding link…</p>
        </div>
      </div>
    );
  }

  if (error || !info || !isNetworkKey(info.network)) {
    return (
      <div className="fund-page">
        <div className="container token-missing">
          <span className="empty-icon">
            <TriangleAlert size={26} aria-hidden="true" />
          </span>
          <span className="kicker">Funding link</span>
          <h1>
            This link is <em>not valid.</em>
          </h1>
          <p>{error ?? 'The funding request was not found or it expired.'}</p>
          <div className="token-missing-actions">
            <Link to="/" className="btn btn-primary">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Ember
            </Link>
            <button type="button" className="btn btn-secondary" onClick={() => setTick((n) => n + 1)}>
              <RefreshCw size={15} aria-hidden="true" />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const netInfo = getNetwork(info.network);
  const required = Number(info.requiredXrp) || 0;
  const received = Number(info.receivedXrp) || 0;
  const progress = required > 0 ? Math.min(100, Math.round((received / required) * 100)) : 0;

  return (
    <div className="fund-page">
      <section className="page-hero page-hero-compact">
        <div className="page-hero-glow" aria-hidden="true" />
        <div className="container">
          <span className="kicker">Fund your Ember wallet</span>
          <h1>
            Send XRP. <em>Start your launch.</em>
          </h1>
          <p>
            Scan the code or copy the address. Send XRP from any external wallet on{' '}
            {netInfo.label}. The Telegram bot watches this wallet and continues your launch when
            the XRP arrives.
          </p>
        </div>
      </section>

      <div className="container fund-layout">
        <section className="fund-card">
          <div className="fund-top">
            <span className={`tag tag-network network-tag-${info.network}`}>
              <span className={`net-dot net-dot-${info.network}`} aria-hidden="true" />
              {netInfo.label}
            </span>
            <span
              className={`fund-status ${
                info.status === 'funded'
                  ? 'fund-status-funded'
                  : info.status === 'expired'
                    ? 'fund-status-expired'
                    : 'fund-status-pending'
              }`}
            >
              {info.status === 'funded' ? 'Funded' : info.status === 'expired' ? 'Expired' : 'Waiting for XRP'}
            </span>
          </div>

          <div className="fund-amount-row">
            <div>
              <span className="fund-label">Amount to send</span>
              <strong className="fund-amount">{formatXrp(info.amountXrp ?? info.requiredXrp)} XRP</strong>
              <span className="fund-sub">Send this amount or more.</span>
            </div>
            <img
              className="fund-qr"
              src={`/api/fund/${info.id}/qr.svg`}
              alt={`QR code for wallet ${info.address}`}
              width={196}
              height={196}
            />
          </div>

          <div className="fund-address-block">
            <span className="fund-label">Your {netInfo.label} wallet address</span>
            <div className="fund-address-row">
              <code>{info.address}</code>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => void copy(info.address)}>
                <Copy size={14} aria-hidden="true" />
                Copy address
              </button>
            </div>
            <p className="fund-warning">
              <TriangleAlert size={14} aria-hidden="true" />
              Send only XRP on {netInfo.label} to this address. Assets from another network can be
              lost.
            </p>
          </div>

          {info.status === 'pending' && (
            <div className="fund-state-box">
              <div className="fund-progress-head">
                <strong>Waiting for payment</strong>
                <span>
                  {formatXrp(info.receivedXrp)} / {formatXrp(info.requiredXrp)} XRP received
                </span>
              </div>
              <div className="split-bar" aria-hidden="true">
                <span className="split-bar-dev" style={{ width: `${progress}%` }} />
              </div>
              <p>
                This page checks the ledger every few seconds. Keep it open or return to Telegram.
                The bot sends you a message when the XRP arrives.
              </p>
              <div className="fund-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={checking}
                  onClick={() => {
                    setChecking(true);
                    setTick((n) => n + 1);
                  }}
                >
                  {checking ? (
                    <Loader2 size={16} className="spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw size={16} aria-hidden="true" />
                  )}
                  Check now
                </button>
                {info.telegramUrl && (
                  <a href={info.telegramUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
                    <Send size={15} aria-hidden="true" />
                    Open Telegram
                  </a>
                )}
              </div>
            </div>
          )}

          {info.status === 'funded' && (
            <div className="fund-success">
              <span className="fund-success-icon">
                <CheckCircle2 size={28} aria-hidden="true" />
              </span>
              <div>
                <strong>Payment received</strong>
                <p>
                  {formatXrp(info.receivedXrp)} XRP arrived. Balance: {formatXrp(info.balanceXrp)}{' '}
                  XRP. Your Telegram bot is notified. Go back to Telegram and continue your launch.
                </p>
                {info.telegramUrl && (
                  <a href={info.telegramUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                    <Send size={15} aria-hidden="true" />
                    Return to Telegram
                  </a>
                )}
              </div>
            </div>
          )}

          {info.status === 'expired' && (
            <div className="fund-expired">
              <TriangleAlert size={18} aria-hidden="true" />
              <div>
                <strong>This funding link expired.</strong>
                <p>Go back to Telegram and create a new funding link.</p>
                {info.telegramUrl && (
                  <a href={info.telegramUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                    <Send size={14} aria-hidden="true" />
                    Open Telegram
                  </a>
                )}
              </div>
            </div>
          )}
        </section>

        <aside className="fund-side">
          <div className="panel">
            <span className="kicker">How it works</span>
            <h2>Three simple steps.</h2>
            <ol className="fund-steps">
              <li>
                <span>01</span>
                <div>
                  <strong>Copy the address or scan the QR code.</strong>
                  <p>Use any XRP wallet you control outside Telegram.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Send XRP on {netInfo.label}.</strong>
                  <p>Send at least the amount shown. More XRP stays in your bot wallet for future launches.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Return to Telegram.</strong>
                  <p>The bot sees the payment and shows the launch button.</p>
                </div>
              </li>
            </ol>
          </div>

          <div className="panel fund-note-panel">
            <ShieldCheck size={18} aria-hidden="true" />
            <div>
              <strong>Launch fee: {info.launchFeePercent}% of the pool liquidity.</strong>
              <p>
                The fee is paid on top of the XRP that goes into the AMM pool. Example: a 10 XRP pool
                has a 1 XRP launch fee.
              </p>
            </div>
          </div>

          <a
            href={`${netInfo.explorer}/accounts/${info.address}`}
            target="_blank"
            rel="noreferrer"
            className="fund-explorer-link"
          >
            Check this wallet on the {netInfo.label} explorer
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </aside>
      </div>
    </div>
  );
}

export default FundPage;
