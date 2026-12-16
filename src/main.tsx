import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/cinzel/700.css';
import '@fontsource/cinzel/800.css';
import '@fontsource/cinzel/900.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import './index.css';
import App from './App';

const container = document.getElementById('root');
if (!container) throw new Error('Root element was not found.');

const root = createRoot(container);
let rendered = false;
const renderApp = () => {
  if (rendered) return;
  rendered = true;
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
};

// Canvas text should use Cinzel and Inter from the very first paint.
async function boot() {
  try {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      const loads = [
        '700 24px "Cinzel"',
        '800 24px "Cinzel"',
        '900 80px "Cinzel"',
        '400 16px "Inter"',
        '500 16px "Inter"',
        '600 16px "Inter"',
        '700 16px "Inter"',
        '800 16px "Inter"',
      ].map((font) => document.fonts.load(font));
      await Promise.race([
        Promise.allSettled(loads),
        new Promise((resolve) => window.setTimeout(resolve, 1400)),
      ]);
    }
  } catch {
    // Fallback fonts still render the app.
  }
  renderApp();
}

void boot();
