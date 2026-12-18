import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import DotField from './DotField.jsx';
import {
  mountDashboardBento,
  mountStateBento,
  unmountDashboardBento
} from './dashboard-bento.jsx';

function readTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function ThemedDotField() {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    return () => observer.disconnect();
  }, []);

  const isDark = theme === 'dark';

  return (
    <DotField
      dotRadius={1.5}
      dotSpacing={14}
      bulgeStrength={67}
      glowRadius={160}
      sparkle={false}
      waveAmplitude={0}
      gradientFrom={isDark ? 'rgba(168, 85, 247, 0.35)' : 'rgba(99, 102, 241, 0.24)'}
      gradientTo={isDark ? 'rgba(180, 151, 207, 0.25)' : 'rgba(168, 85, 247, 0.14)'}
      glowColor={isDark ? '#120F17' : 'rgba(245, 245, 248, 0.92)'}
    />
  );
}

window.MagicBentoDashboard = {
  mount: mountDashboardBento,
  mountState: mountStateBento,
  unmount: unmountDashboardBento
};

const mount = document.getElementById('dot-field-root');
if (!mount) throw new Error('DotField mount element was not found');

createRoot(mount).render(<ThemedDotField />);

window.dispatchEvent(new CustomEvent('magic-bento-ready'));
