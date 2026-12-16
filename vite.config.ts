import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Replaces __SITE_URL__ in index.html so link-preview tags (og:image, og:url,
 * twitter:image, canonical) are absolute. VITE_APP_URL must be set at build time.
 * On Vercel, VERCEL_PROJECT_PRODUCTION_URL is used when VITE_APP_URL is empty.
 */
function siteUrlPlugin(siteUrl: string): Plugin {
  let isBuild = false;
  return {
    name: 'site-url-meta',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    buildStart() {
      if (isBuild && !siteUrl) {
        this.warn(
          'VITE_APP_URL is not set. X and Open Graph link previews need an absolute image URL. Set VITE_APP_URL to your public site URL before you deploy.',
        );
      }
    },
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', siteUrl);
    },
  };
}

// In cloud previews, pass the exact preview hostname through
// __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS (Vite's built-in per-process setting).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  // Vercel system environment variables: the production domain (for example
  // my-app.vercel.app) and the current deployment URL. This lets a Vercel build
  // set the meta tags without a manually entered VITE_APP_URL.
  const systemEnv =
    (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  const vercelHost = (
    systemEnv.VERCEL_PROJECT_PRODUCTION_URL ||
    systemEnv.VERCEL_URL ||
    ''
  )
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '');
  const siteUrl = (
    (env.VITE_APP_URL ?? '').trim() || (vercelHost ? `https://${vercelHost}` : '')
  ).replace(/\/+$/, '');

  // Sub-path hosts (like GitHub Pages at /Aries/) need a matching base path.
  const trimmedBase = (env.VITE_BASE ?? '').trim().replace(/^\/+|\/+$/g, '');
  const base = trimmedBase ? `/${trimmedBase}/` : '/';

  return {
    base,
    plugins: [react(), tailwindcss(), siteUrlPlugin(siteUrl)],
    server: {
      host: '0.0.0.0',
      port: 3000,
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
    },
  };
});
