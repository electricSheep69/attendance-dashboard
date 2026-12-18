import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import TechText from './TechText.jsx';
import {
  mountDashboardBento,
  mountStateBento,
  unmountDashboardBento
} from './dashboard-bento.jsx';

function readTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function LoginTechTitle({ text }) {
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
    <TechText
      text={text}
      fontFamily="'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif"
      fontWeight={600}
      fontSize={64}
      letterSpacing={-0.03}
      align="left"
      color="currentColor"
      accentColor={isDark ? '#a855f7' : '#6366f1'}
      reveal="letter"
      dashLength={4}
      dashGap={2}
      specks={15}
      intro="none"
      introDuration={2}
      clickKick
      guides={false}
    />
  );
}

let titleRoot = null;
let titleContainer = null;

function mountLoginTitle(container, text = 'Check your attendance') {
  if (!container) return;
  if (titleContainer !== container) {
    if (titleRoot) {
      titleRoot.unmount();
      titleRoot = null;
    }
    titleRoot = createRoot(container);
    titleContainer = container;
  }
  titleRoot.render(<LoginTechTitle text={text} />);
}

function unmountLoginTitle() {
  if (titleRoot) {
    titleRoot.unmount();
    titleRoot = null;
    titleContainer = null;
  }
}

window.MagicBentoDashboard = {
  mount: mountDashboardBento,
  mountState: mountStateBento,
  unmount: unmountDashboardBento
};

window.TechTextTitle = {
  mount: mountLoginTitle,
  unmount: unmountLoginTitle
};

window.dispatchEvent(new CustomEvent('magic-bento-ready'));
