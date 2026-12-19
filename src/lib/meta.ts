import type { TokenMetaInput } from './types';

export interface MetaFormValues {
  name: string;
  description: string;
  logoUrl: string | null;
  website: string;
  twitter: string;
  telegram: string;
}

export type MetaField = 'name' | 'description' | 'website' | 'twitter' | 'telegram' | 'logoUrl';
export type MetaErrors = Partial<Record<MetaField, string>>;

export function normalizeLinkInput(
  value: string,
  kind: 'website' | 'twitter' | 'telegram',
): string | null {
  const rawInput = value.trim();
  if (!rawInput) return null;
  if (rawInput.length > 240) throw new Error('Link is too long.');

  let raw = rawInput;
  if (kind !== 'website' && /^@?[A-Za-z0-9_]{1,32}$/.test(raw)) {
    return kind === 'twitter'
      ? `https://x.com/${raw.replace(/^@/, '')}`
      : `https://t.me/${raw.replace(/^@/, '')}`;
  }
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`"${rawInput}" is not a valid link.`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only http and https links are allowed.');
  }
  if (!parsed.hostname.includes('.')) throw new Error(`"${rawInput}" is not a valid link.`);
  return parsed.toString();
}

export function buildMeta(values: MetaFormValues): { meta: TokenMetaInput | null; errors: MetaErrors } {
  const errors: MetaErrors = {};
  const name = values.name.trim();
  const description = values.description.trim().replace(/\r\n/g, '\n');

  if (name.length < 1) errors.name = 'Give your token a name.';
  else if (name.length > 40) errors.name = 'Keep the name to 40 characters or less.';

  if (description.length > 280) errors.description = 'Keep the description to 280 characters or less.';

  let website: string | null = null;
  let twitter: string | null = null;
  let telegram: string | null = null;

  try {
    website = normalizeLinkInput(values.website, 'website');
  } catch (error) {
    errors.website = error instanceof Error ? error.message : 'Enter a valid website link.';
  }
  try {
    twitter = normalizeLinkInput(values.twitter, 'twitter');
  } catch (error) {
    errors.twitter = error instanceof Error ? error.message : 'Enter a valid X profile.';
  }
  try {
    telegram = normalizeLinkInput(values.telegram, 'telegram');
  } catch (error) {
    errors.telegram = error instanceof Error ? error.message : 'Enter a valid Telegram handle.';
  }

  if (Object.keys(errors).length) return { meta: null, errors };

  return {
    meta: {
      name,
      description,
      logoUrl: values.logoUrl || null,
      website,
      twitter,
      telegram,
    },
    errors,
  };
}
