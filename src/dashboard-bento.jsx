import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Alert02Icon,
  Award01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  ChartLineData01Icon,
  CheckmarkCircle02Icon,
  GridViewIcon,
  InformationCircleIcon,
  Target01Icon,
  UserGroupIcon
} from '@hugeicons/core-free-icons';

import MagicBento from './MagicBento.jsx';
import ReflectiveCard from './ReflectiveCard.jsx';
import CountUp from './CountUp.jsx';
import './dashboard-bento.css';

const MONTH_ORDER = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function classify(pct, threshold) {
  if (pct >= 85) return 'good';
  if (pct >= threshold) return 'warn';
  return 'bad';
}

function statusLabel(cls) {
  return cls === 'good' ? 'On track' : cls === 'warn' ? 'Watch list' : 'Below threshold';
}

function CardEyebrow({ icon, label, right }) {
  return (
    <div className="mb-card-head">
      <span className="mb-card-eyebrow">
        <span className="mb-card-eyebrow-icon" aria-hidden="true">
          <HugeiconsIcon icon={icon} size={13} strokeWidth={1.9} />
        </span>
        {label}
      </span>
      {right}
    </div>
  );
}

function ProjectionBody({ combined, threshold }) {
  const pct = combined.total ? (combined.present / combined.total) * 100 : 0;
  const cls = classify(pct, threshold);
  let body;
  let icon = CheckmarkCircle02Icon;
  let heading = 'Standing projection';

  if (cls === 'good') {
    const x = Math.max(0, Math.floor(combined.present / 0.75 - combined.total));
    body = (
      <>
        Combined attendance is <b>{pct.toFixed(1)}%</b>. Across all subjects, you can miss up to{' '}
        <b>{x}</b> more lecture{x === 1 ? '' : 's'} and stay above {threshold}%.
      </>
    );
    heading = 'Safe buffer';
  } else if (cls === 'warn') {
    const x = Math.max(0, Math.floor(combined.present / 0.75 - combined.total));
    icon = InformationCircleIcon;
    heading = 'Watch list margin';
    body = (
      <>
        Combined attendance is <b>{pct.toFixed(1)}%</b> — just above the line. Margin: <b>{x}</b>{' '}
        lecture{x === 1 ? '' : 's'} across all subjects.
      </>
    );
  } else {
    const x = Math.max(1, Math.ceil((0.75 * combined.total - combined.present) / 0.25));
    icon = Alert02Icon;
    heading = 'Recovery needed';
    body = (
      <>
        Combined attendance is <b>{pct.toFixed(1)}%</b> — <b>below</b> the {threshold}% line. You&apos;d
        need to attend the next <b>{x}</b> lectures in a row to clear it.
      </>
    );
  }

  return (
    <div className={`mb-status-card is-${cls}`}>
      <span className="mb-status-icon" aria-hidden="true">
        <HugeiconsIcon icon={icon} size={16} strokeWidth={1.9} />
      </span>
      <div className="mb-status-body">
        <div className="mb-status-title">{heading}</div>
        <div>{body}</div>
      </div>
    </div>
  );
}

function SubjectRow({ entry, threshold, onRetry }) {
  const { config, subj, record, loadStatus } = entry;

  if (!record) {
    if (loadStatus === 'loading' || loadStatus === 'idle') {
      return (
        <div className="subj-row">
          <span className="subj-row-color" style={{ background: config.color }} />
          <div className="subj-row-meta">
            <div className="subj-row-name">{config.short}</div>
            <div className="subj-row-sub">{config.code} · loading…</div>
          </div>
          <div />
        </div>
      );
    }
    if (loadStatus === 'err') {
      return (
        <div className="subj-row">
          <span className="subj-row-color" style={{ background: 'var(--bad)' }} />
          <div className="subj-row-meta">
            <div className="subj-row-name">{config.short}</div>
            <div className="subj-row-sub" style={{ color: 'var(--bad)' }}>
              {subj.error || 'load failed'}
            </div>
          </div>
          <button
            type="button"
            className="back-btn"
            onClick={() => onRetry?.(config.id)}
            style={{ fontSize: 11, textDecoration: 'underline', padding: '4px 0' }}
          >
            retry
          </button>
        </div>
      );
    }
    return (
      <div className="subj-row">
        <span className="subj-row-color" style={{ background: 'var(--border-2)' }} />
        <div className="subj-row-meta">
          <div className="subj-row-name">{config.short}</div>
          <div className="subj-row-sub">{config.code} · not enrolled</div>
        </div>
        <div />
      </div>
    );
  }

  const cls = classify(record.pct, threshold);
  return (
    <div className="subj-row">
      <span className="subj-row-color" style={{ background: config.color }} />
      <div className="subj-row-meta">
        <div className="subj-row-name">{config.short}</div>
        <div className="subj-row-sub">
          {config.code} · {config.prof}
        </div>
      </div>
      <div>
        <div className={`subj-row-pct is-${cls}`}>
          {record.pct.toFixed(1)}
          <small>%</small>
        </div>
        <div className="subj-row-frac">
          {record.present}/{record.total}
        </div>
      </div>
      <div className="subj-row-bar">
        <div
          className={`subj-row-bar-fill is-${cls}`}
          style={{ transform: `scaleX(${Math.min(1, record.pct / 100)})` }}
        />
        <div className="subj-row-bar-thr" style={{ left: `${threshold}%` }} />
      </div>
    </div>
  );
}

function TrendChart({ across, subjects, threshold }) {
  const [focusId, setFocusId] = useState(null);

  const monthSet = new Set();
  for (const r of across) for (const m of r.subj.monthly || []) monthSet.add(m.month);
  const months = [...monthSet].sort((a, b) => MONTH_ORDER.indexOf(a) - MONTH_ORDER.indexOf(b));
  if (!months.length) return <div className="chart-empty">No monthly data yet.</div>;

  const W = 780;
  const H = 220;
  const PAD = { l: 34, r: 16, t: 14, b: 26 };
  const w = W - PAD.l - PAD.r;
  const h = H - PAD.t - PAD.b;
  const cx = i => PAD.l + (months.length === 1 ? w / 2 : (i / (months.length - 1)) * w);
  const cy = pct => PAD.t + (1 - pct / 100) * h;
  const yTicks = [0, 25, 50, 75, 100];

  return (
    <>
      <div className="chart-wrap">
        <svg
          className={`chart-svg${focusId ? ' has-focus' : ''}`}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Attendance trend by month, per subject"
        >
          {yTicks.map(t => (
            <g key={t}>
              <line
                x1={PAD.l}
                y1={cy(t)}
                x2={W - PAD.r}
                y2={cy(t)}
                stroke={t === threshold ? 'var(--fg-mute)' : 'var(--mb-line)'}
                strokeWidth={t === 0 || t === threshold ? 1 : 0.75}
                strokeDasharray={t === threshold ? '3 3' : undefined}
              />
              <text
                x={PAD.l - 8}
                y={cy(t) + 3}
                textAnchor="end"
                fontSize="10"
                fill="var(--fg-dim)"
                fontFamily="var(--mono)"
              >
                {t}
              </text>
            </g>
          ))}

          {across
            .filter(r => r.record)
            .map(r => {
              const pts = months
                .map((m, i) => {
                  const mm = r.record.byMonth.find(x => x.month === m);
                  if (!mm || mm.total === 0) return null;
                  return { i, m, pct: mm.pct, present: mm.present, total: mm.total };
                })
                .filter(Boolean);
              if (!pts.length) return null;
              const d = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${cx(p.i)},${cy(p.pct)}`).join(' ');
              const isFocus = focusId === r.config.id;
              return (
                <g
                  key={r.config.id}
                  data-series={r.config.id}
                  className={isFocus ? 'is-focus' : undefined}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setFocusId(r.config.id)}
                  onMouseLeave={() => setFocusId(null)}
                >
                  <path
                    data-halo=""
                    d={d}
                    fill="none"
                    stroke="var(--mb-card-solid, var(--surface))"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={r.config.color}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {pts.map(p => (
                    <circle
                      key={p.m}
                      cx={cx(p.i)}
                      cy={cy(p.pct)}
                      r="4"
                      fill={r.config.color}
                      stroke="var(--mb-card-solid, var(--surface))"
                      strokeWidth="2.5"
                    >
                      <title>{`${r.config.short} · ${p.m} · ${p.pct.toFixed(0)}% (${p.present}/${p.total})`}</title>
                    </circle>
                  ))}
                </g>
              );
            })}

          {months.map((m, i) => (
            <text
              key={m}
              x={cx(i)}
              y={H - 10}
              textAnchor="middle"
              fontSize="11"
              fill="var(--mb-muted)"
              fontFamily="var(--mono)"
              fontWeight="500"
            >
              {m}
            </text>
          ))}

          <text
            x={W - PAD.r - 4}
            y={cy(threshold) - 4}
            textAnchor="end"
            fontSize="10"
            fill="var(--fg-mute)"
            fontFamily="var(--mono)"
          >
            {threshold}% threshold
          </text>
        </svg>
      </div>

      <div className={`chart-legend${focusId ? ' has-focus' : ''}`}>
        {subjects.map(s => (
          <span
            key={s.id}
            className={`chart-legend-item${focusId === s.id ? ' is-focus' : ''}`}
            data-series={s.id}
            onMouseEnter={() => setFocusId(s.id)}
            onMouseLeave={() => setFocusId(null)}
          >
            <span className="chart-legend-dot" style={{ background: s.color }} />
            {s.short}
          </span>
        ))}
        <span className="chart-legend-item">
          <span className="chart-legend-thr" />
          {threshold}% threshold
        </span>
      </div>
    </>
  );
}

function HeatMatrix({ across, threshold }) {
  const monthSet = new Set();
  for (const r of across) for (const m of r.subj.monthly || []) monthSet.add(m.month);
  const months = [...monthSet].sort((a, b) => MONTH_ORDER.indexOf(a) - MONTH_ORDER.indexOf(b));
  const enrolled = across.filter(r => r.record);
  if (!months.length || !enrolled.length) return <div className="chart-empty">No monthly data yet.</div>;

  const overall = enrolled.reduce((a, r) => a + r.record.pct, 0) / enrolled.length;
  const oCls = classify(overall, threshold);

  return (
    <div className="hm-wrap">
      <table className="hm-table">
        <thead>
          <tr>
            <th className="hm-th hm-th-label" />
            {months.map(m => (
              <th key={m} className="hm-th">
                {m}
              </th>
            ))}
            <th className="hm-th hm-th-total">All</th>
          </tr>
        </thead>
        <tbody>
          {enrolled.map(r => {
            const overallCls = classify(r.record.pct, threshold);
            return (
              <tr key={r.config.id}>
                <th className="hm-row-label">
                  <div className="hm-subject">
                    <span className="hm-dot" style={{ background: r.config.color }} />
                    {r.config.short}
                  </div>
                </th>
                {months.map(m => {
                  const mm = r.record.byMonth.find(x => x.month === m);
                  if (!mm || mm.total === 0) {
                    return (
                      <td key={m} className="hm-cell hm-cell-empty" title="No lectures held">
                        —
                      </td>
                    );
                  }
                  const cls = classify(mm.pct, threshold);
                  return (
                    <td
                      key={m}
                      className={`hm-cell hm-cell-${cls}`}
                      title={`${mm.present}/${mm.total} · ${mm.pct.toFixed(1)}%`}
                    >
                      <div className="hm-pct">{mm.pct.toFixed(0)}%</div>
                      <div className="hm-frac">
                        {mm.present}/{mm.total}
                      </div>
                    </td>
                  );
                })}
                <td
                  className={`hm-cell hm-cell-${overallCls} hm-total-cell`}
                  title={`Overall · ${r.record.pct.toFixed(1)}%`}
                >
                  <div className="hm-pct">{r.record.pct.toFixed(0)}%</div>
                  <div className="hm-frac">
                    {r.record.present}/{r.record.total}
                  </div>
                </td>
              </tr>
            );
          })}
          <tr style={{ borderTop: '2px solid var(--mb-line)' }}>
            <th className="hm-row-label">
              <div className="hm-subject" style={{ color: 'var(--mb-muted)', fontStyle: 'italic' }}>
                <span className="hm-dot" style={{ background: 'var(--border-2)' }} />
                avg
              </div>
            </th>
            {months.map(m => {
              const vals = enrolled
                .map(r => {
                  const mm = r.record.byMonth.find(x => x.month === m);
                  return mm && mm.total > 0 ? mm.pct : null;
                })
                .filter(v => v !== null);
              if (!vals.length) {
                return (
                  <td key={m} className="hm-cell hm-cell-empty">
                    —
                  </td>
                );
              }
              const avg = vals.reduce((a, v) => a + v, 0) / vals.length;
              const cls = classify(avg, threshold);
              return (
                <td key={m} className={`hm-cell hm-cell-${cls}`} title={`Avg · ${avg.toFixed(1)}%`}>
                  <div className="hm-pct">{avg.toFixed(0)}%</div>
                  <div className="hm-frac">avg</div>
                </td>
              );
            })}
            <td
              className={`hm-cell hm-cell-${oCls} hm-total-cell`}
              title={`Overall avg · ${overall.toFixed(1)}%`}
            >
              <div className="hm-pct">{overall.toFixed(0)}%</div>
              <div className="hm-frac">avg</div>
            </td>
          </tr>
        </tbody>
      </table>
      <div className="hm-legend">
        <span className="hm-legend-item hm-cell-good">≥85% on track</span>
        <span className="hm-legend-item hm-cell-warn">{threshold}–84% watch list</span>
        <span className="hm-legend-item hm-cell-bad">&lt;{threshold}% below threshold</span>
      </div>
    </div>
  );
}

function DashboardBento({ data, callbacks }) {
  const {
    roll,
    name,
    across,
    subjects,
    combined,
    cls,
    classRank,
    classTotal,
    classAvgCombined,
    enrolledCount,
    lowSubjects,
    chartView,
    theme,
    threshold
  } = data;

  const isDark = theme === 'dark';
  const glowColor = isDark ? '244, 243, 239' : '22, 22, 20';
  const cardSolid = isDark ? '#151517' : '#fcfbf9';

  const items = [
    {
      id: 'hero',
      colSpan: 1,
      content: (
        <ReflectiveCard
          theme={theme}
          webcam={false}
          tint={isDark ? '#e8e7e2' : '#ffffff'}
          metalness={isDark ? 0.92 : 0.85}
          roughness={isDark ? 0.34 : 0.32}
          blurStrength={6}
          grayscale={1}
          warp={0.55}
          warpScale={1}
          shine={isDark ? 0.95 : 0.9}
          bevel={2.5}
          glare={isDark ? 0.48 : 0.42}
          enableTilt={true}
          tiltStrength={6}
          intro={false}
          width="100%"
          height="100%"
          radius={16}
          className={`mb-hero-reflective is-${cls}`}
        >
          <div className="mb-hero">
            <div className="mb-hero-top">
              <div>
                <div className="mb-hero-name">{name}</div>
                <div className="mb-hero-roll">
                  {roll} · Across {enrolledCount} subject{enrolledCount === 1 ? '' : 's'}
                </div>
              </div>
              <span className={`hero-badge is-${cls}`}>{statusLabel(cls)}</span>
            </div>

            <div className={`hero-pct hero-state-${cls}`}>
              <span className="hero-pct-v" style={{ color: `var(--${cls})` }}>
                <CountUp to={combined.pct} from={0} duration={700} decimals={1} />
                <small>%</small>
              </span>
            </div>

            <div className="hero-frac">
              <b style={{ color: 'var(--mb-ink)' }}>{combined.present}</b> attended of{' '}
              <b style={{ color: 'var(--mb-ink)' }}>{combined.total}</b> total lectures
            </div>

            <div className="hero-bar">
              <div className={`hero-bar-track is-${cls}`}>
                <div
                  className="hero-bar-fill"
                  style={{ transform: `scaleX(${Math.min(1, combined.pct / 100)})` }}
                />
                <div className="hero-bar-threshold" style={{ left: `${threshold}%` }} />
              </div>
              <div className="hero-bar-bottom">
                <span>0%</span>
                <span>{threshold}% threshold</span>
                <span>100%</span>
              </div>
            </div>
          </div>
        </ReflectiveCard>
      )
    },
    {
      id: 'projection',
      colSpan: 1,
      content: <ProjectionBody combined={combined} threshold={threshold} />
    },
    {
      id: 'subjects',
      colSpan: 1,
      rowSpan: 2,
      content: (
        <>
          <CardEyebrow
            icon={BookOpen01Icon}
            label="Per subject"
            right={<span className="mb-card-meta">{enrolledCount} enrolled</span>}
          />
          <div className="subjects">
            {across.map(entry => (
              <SubjectRow
                key={entry.config.id}
                entry={entry}
                threshold={threshold}
                onRetry={callbacks.onRetry}
              />
            ))}
          </div>
        </>
      )
    },
    {
      id: 'class-comp',
      colSpan: 1,
      content: (
        <>
          <CardEyebrow icon={UserGroupIcon} label="Compared to your class" />
      <div className="mb-class-stats">
        <div className="stat-row">
          <span className="stat-row-l">Your combined attendance</span>
          <span className="stat-row-v" style={{ color: `var(--${cls})` }}>
            {combined.pct.toFixed(1)}%
          </span>
        </div>
        <div className="stat-row">
          <span className="stat-row-l">Class combined average</span>
          <span className="stat-row-v">{classAvgCombined.toFixed(1)}%</span>
        </div>
        <div className="stat-row">
          <span className="stat-row-l">Difference</span>
          <span
            className="stat-row-v"
            style={{ color: combined.pct >= classAvgCombined ? 'var(--good)' : 'var(--bad)' }}
          >
            {combined.pct >= classAvgCombined ? '+' : ''}
            {(combined.pct - classAvgCombined).toFixed(1)} pts
          </span>
        </div>
        {classRank ? (
          <div className="stat-row">
            <span className="stat-row-l" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <HugeiconsIcon icon={Award01Icon} size={13} strokeWidth={1.8} />
              Combined rank
            </span>
            <span className="stat-row-v">
              #{classRank} <small>of {classTotal}</small>
            </span>
          </div>
        ) : null}
      </div>
      {across.some(r => r.record && r.record.marks !== null) && (
        <div className="mb-marks-section">
          <div className="mb-marks-label">
            <HugeiconsIcon icon={Target01Icon} size={12} strokeWidth={1.9} />
            Attendance marks
          </div>
          <div className="mb-marks-grid">
            {across
              .filter(r => r.record && r.record.marks !== null)
              .map(r => (
                <div key={r.config.id} className="mb-mark-chip">
                  <span className="mb-mark-dot" style={{ background: r.config.color }} />
                  <span className="mb-mark-name">{r.config.short}</span>
                  <span className="mb-mark-val">
                    {r.record.marks}
                    <small>/10</small>
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
        </>
      )
    }
  ];

  if (lowSubjects.length > 0) {
    items.push({
      id: 'alert',
      colSpan: 2,
      content: (
        <div className="mb-status-card is-bad" style={{ alignItems: 'center' }}>
          <span className="mb-status-icon" aria-hidden="true" style={{ marginTop: 0 }}>
            <HugeiconsIcon icon={Alert02Icon} size={16} strokeWidth={1.9} />
          </span>
          <div className="mb-status-body">
            <b>
              Below threshold in {lowSubjects.length} subject{lowSubjects.length === 1 ? '' : 's'}:
            </b>{' '}
            {lowSubjects.map((r, i) => (
              <span key={r.config.id}>
                {i > 0 ? ', ' : ''}
                <b>{r.config.short}</b> ({r.record.pct.toFixed(0)}%)
              </span>
            ))}
            .
          </div>
        </div>
      )
    });
  }

  items.push({
    id: 'monthly',
    colSpan: 2,
    content: (
      <>
        <CardEyebrow
          icon={Calendar03Icon}
          label="Monthly view"
          right={
            <div className="view-toggle">
              <button
                type="button"
                className={`vt-btn${chartView === 'trend' ? ' is-active' : ''}`}
                onClick={() => callbacks.onSetChartView?.('trend')}
              >
                <HugeiconsIcon icon={ChartLineData01Icon} size={12} strokeWidth={2} />
                Trend
              </button>
              <button
                type="button"
                className={`vt-btn${chartView === 'matrix' ? ' is-active' : ''}`}
                onClick={() => callbacks.onSetChartView?.('matrix')}
              >
                <HugeiconsIcon icon={GridViewIcon} size={12} strokeWidth={2} />
                Matrix
              </button>
            </div>
          }
        />
        <div className="mb-monthly-body">
          {chartView === 'trend' ? (
            <TrendChart across={across} subjects={subjects} threshold={threshold} />
          ) : (
            <HeatMatrix across={across} threshold={threshold} />
          )}
        </div>
      </>
    )
  });

  return (
    <MagicBento
      items={items}
      columns={3}
      rowHeight={140}
      gap={12}
      radius={16}
      theme={theme}
      glowColor={glowColor}
      enableBorderGlow={true}
      enableSpotlight={true}
      spotlightRadius={320}
      clickEffect={true}
      textAutoHide={false}
      intro={true}
      className={`dash-bento hero-${cls} msg-${cls}${lowSubjects.length ? ' has-alert' : ''}`}
      style={{ '--mb-card-solid': cardSolid }}
    />
  );
}

function StateCard({ kind, roll, theme }) {
  const isDark = theme === 'dark';
  const glowColor = isDark ? '244, 243, 239' : '22, 22, 20';
  const content =
    kind === 'loading' ? (
      <span className="pill is-loading">
        <i />
        Loading attendance for {roll}…
      </span>
    ) : (
      <>
        <h2>No record for {roll}</h2>
        <p>
          This roll number isn&apos;t on the roster for any tracked subject. Double-check it, or go back and
          try again.
        </p>
      </>
    );

  return (
    <MagicBento
      items={[{ id: kind, content }]}
      columns={1}
      rowHeight={140}
      gap={14}
      radius={16}
      theme={theme}
      glowColor={glowColor}
      enableBorderGlow={true}
      enableSpotlight={true}
      spotlightRadius={320}
      clickEffect={true}
      textAutoHide={false}
      intro={true}
      className="state-bento"
    />
  );
}

let activeRoot = null;
let activeContainer = null;

export function mountDashboardBento(container, data, callbacks) {
  if (!container) return;
  if (activeContainer !== container) {
    if (activeRoot) {
      activeRoot.unmount();
      activeRoot = null;
    }
    activeRoot = createRoot(container);
    activeContainer = container;
  }
  activeRoot.render(<DashboardBento data={data} callbacks={callbacks} />);
}

export function mountStateBento(container, kind, roll, theme) {
  if (!container) return;
  if (activeContainer !== container) {
    if (activeRoot) {
      activeRoot.unmount();
      activeRoot = null;
    }
    activeRoot = createRoot(container);
    activeContainer = container;
  }
  activeRoot.render(<StateCard kind={kind} roll={roll} theme={theme} />);
}

export function unmountDashboardBento() {
  if (activeRoot) {
    activeRoot.unmount();
    activeRoot = null;
    activeContainer = null;
  }
}
