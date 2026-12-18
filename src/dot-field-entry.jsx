import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  RefreshIcon
} from '@hugeicons/core-free-icons';
import TechText from './TechText.jsx';
import VariableProximity from './VariableProximity.jsx';
import SpecularButton from './SpecularButton.jsx';
import {
  mountDashboardBento,
  mountStateBento,
  unmountDashboardBento
} from './dashboard-bento.jsx';

function readTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

function usePageTheme() {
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

  return theme;
}

function LoginTechTitle({ text }) {
  const theme = usePageTheme();
  const isDark = theme === 'dark';

  return (
    <TechText
      text={text}
      fontFamily="'Roboto Flex', ui-sans-serif, system-ui, sans-serif"
      fontWeight={700}
      fontSize={66}
      letterSpacing={-0.035}
      align="left"
      color="currentColor"
      accentColor={isDark ? '#d4d4ce' : '#57534e'}
      reveal="letter"
      dashLength={4}
      dashGap={2}
      specks={14}
      intro="none"
      introDuration={2}
      clickKick
      guides={false}
    />
  );
}

function LoginSubProximity({ text }) {
  return (
    <VariableProximity
      label={text}
      fromFontVariationSettings="'wght' 380, 'opsz' 14"
      toFontVariationSettings="'wght' 760, 'opsz' 48"
      radius={90}
      falloff="gaussian"
    />
  );
}

function LookupSpecularButton({ disabled, onClick }) {
  const theme = usePageTheme();
  const isDark = theme === 'dark';

  return (
    <SpecularButton
      size="md"
      radius={10}
      tint={isDark ? '#f4f3ef' : '#161614'}
      tintOpacity={isDark ? 0.94 : 0.95}
      textColor={isDark ? '#111112' : '#f4f3ef'}
      lineColor="#ffffff"
      baseColor={isDark ? '#a1a19b' : '#52524e'}
      intensity={isDark ? 0.95 : 0.85}
      idleIntensity={isDark ? 0.35 : 0.35}
      shineSize={12}
      shineFade={36}
      thickness={1.2}
      glow={isDark ? 0.7 : 0.45}
      followMouse
      proximity={240}
      disabled={disabled}
      onClick={onClick}
      className="lookup-specular-btn"
      type="button"
    >
      <span>View</span>
      <HugeiconsIcon icon={ArrowRight02Icon} size={15} strokeWidth={2.2} />
    </SpecularButton>
  );
}

function NavSpecularButton({ kind, onClick }) {
  const theme = usePageTheme();
  const isDark = theme === 'dark';
  const isBack = kind === 'back';

  return (
    <SpecularButton
      size="sm"
      radius={9}
      tint={isDark ? '#ffffff' : '#161614'}
      tintOpacity={isDark ? 0.04 : 0.03}
      textColor={isDark ? '#e6e5e0' : '#161614'}
      lineColor={isDark ? '#f4f3ef' : '#161614'}
      baseColor={isDark ? '#3a3a3f' : '#d6d3cb'}
      intensity={isDark ? 0.75 : 0.55}
      idleIntensity={isDark ? 0.25 : 0.2}
      shineSize={10}
      shineFade={34}
      thickness={1.1}
      glow={isDark ? 0.55 : 0.28}
      followMouse
      proximity={180}
      onClick={onClick}
      className="nav-specular-btn"
      type="button"
    >
      <HugeiconsIcon
        icon={isBack ? ArrowLeft02Icon : RefreshIcon}
        size={13}
        strokeWidth={2}
      />
      <span>{isBack ? 'Back' : 'Refresh'}</span>
    </SpecularButton>
  );
}

const roots = {
  title: { root: null, el: null },
  sub: { root: null, el: null },
  lookup: { root: null, el: null },
  back: { root: null, el: null },
  refresh: { root: null, el: null }
};

function renderInto(slot, container, node) {
  if (!container) return;
  const rec = roots[slot];
  if (rec.el !== container) {
    if (rec.root) {
      rec.root.unmount();
      rec.root = null;
    }
    rec.root = createRoot(container);
    rec.el = container;
  }
  rec.root.render(node);
}

function clearSlot(slot) {
  const rec = roots[slot];
  if (rec.root) {
    rec.root.unmount();
    rec.root = null;
    rec.el = null;
  }
}

window.MagicBentoDashboard = {
  mount: mountDashboardBento,
  mountState: mountStateBento,
  unmount: unmountDashboardBento
};

window.TechTextTitle = {
  mount: (container, text = 'Check your attendance') =>
    renderInto('title', container, <LoginTechTitle text={text} />),
  mountSub: (container, text) =>
    renderInto('sub', container, <LoginSubProximity text={text} />),
  unmount: () => {
    clearSlot('title');
    clearSlot('sub');
  }
};

window.SpecularButtonUI = {
  mountLookup: (container, { disabled, onClick }) =>
    renderInto(
      'lookup',
      container,
      <LookupSpecularButton disabled={Boolean(disabled)} onClick={onClick} />
    ),
  unmountLookup: () => clearSlot('lookup'),
  mountBack: (container, { onClick }) =>
    renderInto('back', container, <NavSpecularButton kind="back" onClick={onClick} />),
  mountRefresh: (container, { onClick }) =>
    renderInto('refresh', container, <NavSpecularButton kind="refresh" onClick={onClick} />),
  unmountTopBar: () => {
    clearSlot('back');
    clearSlot('refresh');
  }
};

window.dispatchEvent(new CustomEvent('magic-bento-ready'));
