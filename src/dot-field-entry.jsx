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
import ContextMeter from './ContextMeter.jsx';
import LightRays from './LightRays.jsx';
import CircularText from './CircularText.jsx';
import {
  mountDashboardBento,
  mountStateBento,
  unmountDashboardBento
} from './dashboard-bento.jsx';

function LoginTechTitle({ text }) {
  return (
    <TechText
      text={text}
      fontFamily="'Roboto Flex', ui-sans-serif, system-ui, sans-serif"
      fontWeight={700}
      fontSize={66}
      letterSpacing={-0.035}
      align="left"
      color="currentColor"
      accentColor="#d4d4ce"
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
  return (
    <SpecularButton
      size="md"
      radius={10}
      tint="#f4f3ef"
      tintOpacity={0.08}
      blur={14}
      textColor="#f4f3ef"
      lineColor="#f4f3ef"
      baseColor="#4a4a50"
      intensity={1}
      idleIntensity={0.42}
      shineSize={14}
      shineFade={38}
      thickness={1.25}
      glow={0.85}
      followMouse
      proximity={240}
      autoAnimate={!disabled}
      speed={0.32}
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
  const isBack = kind === 'back';

  return (
    <SpecularButton
      size="sm"
      radius={10}
      tint="#f4f3ef"
      tintOpacity={0.055}
      blur={14}
      textColor="#f4f3ef"
      lineColor="#f4f3ef"
      baseColor="#424248"
      intensity={0.9}
      idleIntensity={0.36}
      shineSize={12}
      shineFade={36}
      thickness={1.15}
      glow={0.7}
      followMouse
      proximity={200}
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

function SheetStatusMeter({ subjects, onRetry }) {
  const totalCount = subjects.length || 1;
  const okCount = subjects.filter(s => s.loadStatus === 'ok').length;
  const errCount = subjects.filter(s => s.loadStatus === 'err').length;
  const loadingCount = subjects.filter(s => s.loadStatus === 'loading' || s.loadStatus === 'idle').length;
  const totalLectures = subjects.reduce((a, s) => a + (s.lectures || 0), 0);
  const maxLectures = Math.max(1, ...subjects.map(s => s.lectures || 0));

  const items = subjects.map(s => {
    const isErr = s.loadStatus === 'err';
    const isLoad = s.loadStatus === 'loading' || s.loadStatus === 'idle';
    const studentText = `${s.students} student${s.students === 1 ? '' : 's'}`;
    return {
      id: s.id,
      label: s.short,
      meta: s.code,
      tokens: 1,
      color: isErr ? '#f87171' : isLoad ? '#fbbf24' : s.color,
      segmentColor: isErr
        ? '#f87171'
        : isLoad
          ? 'rgba(251, 191, 36, 0.55)'
          : s.color,
      fillRatio: isErr ? 0.14 : isLoad ? 0.28 : Math.max(0.22, (s.lectures || 0) / maxLectures),
      valueText: isErr ? 'Retry ↻' : isLoad ? 'Syncing…' : studentText,
      countColor: isErr ? 'var(--bad)' : isLoad ? 'var(--warn)' : undefined,
      dialText: isErr ? '!' : isLoad ? '…' : `${s.lectures || 0}`,
      subText: isErr
        ? `${s.code} · ${s.error || 'Load failed'} — click to retry`
        : isLoad
          ? `${s.code} · Fetching from Google Sheets…`
          : `${s.code} · ${studentText} · ${s.lectures || 0} lectures`,
      loadStatus: s.loadStatus
    };
  });

  const compactLabel =
    errCount > 0
      ? `${okCount}/${totalCount} live`
      : loadingCount > 0
        ? `Syncing ${okCount}/${totalCount}`
        : `${okCount}/${totalCount} live`;

  const captionText =
    errCount > 0
      ? `${errCount} sheet${errCount === 1 ? '' : 's'} failed · click a row to retry`
      : loadingCount > 0
        ? 'Fetching live attendance sheets…'
        : `All ${totalCount} Google Sheets connected`;

  return (
    <ContextMeter
      title="Google Sheets"
      limit={totalCount}
      segments={Math.min(96, totalCount * 7)}
      defaultOpen={false}
      showRemaining={true}
      surfaceColor="rgba(22, 22, 25, 0.72)"
      color="#f4f3ef"
      duration={360}
      width={720}
      collapsedWidth={174}
      radius={16}
      items={items}
      compactLabel={compactLabel}
      captionText={captionText}
      percentOverride={`${okCount}/${totalCount}`}
      remainingLabel={errCount > 0 ? 'Status' : 'Total held'}
      remainingValue={
        errCount > 0
          ? `${errCount} failed · ${totalLectures} lectures`
          : `${totalLectures} lectures`
      }
      alertState={errCount > 0}
      className="login-sheet-meter"
      onSelect={item => {
        if (item && item.loadStatus === 'err') onRetry?.(item.id);
      }}
    />
  );
}

function ThemedLightRays({ mode = 'login' }) {
  const isDash = mode === 'dashboard';

  return (
    <LightRays
      raysOrigin="top-center"
      raysColor="#f4f3ef"
      raysSpeed={isDash ? 0.6 : 0.9}
      lightSpread={isDash ? 0.75 : 0.55}
      rayLength={3}
      raySharpness={isDash ? 0.28 : 0.42}
      glow={isDash ? 0.45 : 0.68}
      haze={0.28}
      atmosphere={0.45}
      intensity={isDash ? 0.9 : 1.15}
      followMouse
      mouseInfluence={isDash ? 0.08 : 0.12}
      cursorShadow={!isDash}
      lightMode={false}
      opacity={isDash ? 0.48 : 0.88}
      intro
    />
  );
}

function BrandCircularSeal() {
  return (
    <CircularText
      text="DSE • MBA • SEM II • "
      onHover="slowDown"
      direction="counterclockwise"
      spinDuration={26}
      size={56}
      fontSize={6.9}
      fontWeight={700}
      color="rgba(244, 243, 239, 0.72)"
      fill={true}
      repeat={1}
      ring
      ringColor="rgba(244, 243, 239, 0.18)"
      draggable
      hoverTilt={12}
      className="brand-circular-text"
    >
      <span className="brand-circular-dot" aria-hidden="true">II</span>
    </CircularText>
  );
}

const roots = {
  rays: { root: null, el: null },
  seal: { root: null, el: null },
  title: { root: null, el: null },
  sub: { root: null, el: null },
  status: { root: null, el: null },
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

window.LightRaysBG = {
  mount: (container, mode = 'login') =>
    renderInto('rays', container, <ThemedLightRays mode={mode} />),
  unmount: () => clearSlot('rays')
};

window.CircularTextUI = {
  mount: container => renderInto('seal', container, <BrandCircularSeal />),
  unmount: () => clearSlot('seal')
};

window.SheetStatusUI = {
  mount: (container, subjects, onRetry) =>
    renderInto('status', container, <SheetStatusMeter subjects={subjects} onRetry={onRetry} />),
  unmount: () => clearSlot('status')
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
