import { useEffect, useRef } from 'react';
import './VariableProximity.css';

function parseVariationSettings(settingsStr) {
  const map = new Map();
  if (!settingsStr) return map;
  settingsStr.split(',').forEach(part => {
    const match = part.trim().match(/^['"]?([A-Za-z0-9]{4})['"]?\s+(-?[\d.]+)$/);
    if (match) map.set(match[1], parseFloat(match[2]));
  });
  return map;
}

export default function VariableProximity({
  label,
  fromFontVariationSettings = "'wght' 400, 'opsz' 14",
  toFontVariationSettings = "'wght' 760, 'opsz' 40",
  radius = 95,
  falloff = 'gaussian',
  className = '',
  style
}) {
  const containerRef = useRef(null);
  const letterRefs = useRef([]);
  const pointerRef = useRef({ x: -9999, y: -9999, inside: false });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const fromMap = parseVariationSettings(fromFontVariationSettings);
    const toMap = parseVariationSettings(toFontVariationSettings);
    const axes = [...fromMap.keys()].filter(axis => toMap.has(axis));
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || axes.length === 0) return undefined;

    let raf = 0;

    const calcFalloff = distance => {
      const norm = Math.min(Math.max(1 - distance / radius, 0), 1);
      if (falloff === 'exponential') return norm * norm;
      if (falloff === 'gaussian') return Math.exp(-((distance / (radius / 2)) ** 2) / 2);
      return norm;
    };

    const update = () => {
      raf = 0;
      const p = pointerRef.current;
      const rect = container.getBoundingClientRect();
      const letters = letterRefs.current;

      for (let i = 0; i < letters.length; i++) {
        const el = letters[i];
        if (!el) continue;
        if (!p.inside) {
          el.style.fontVariationSettings = fromFontVariationSettings;
          continue;
        }
        const lr = el.getBoundingClientRect();
        const cx = lr.left + lr.width / 2 - rect.left;
        const cy = lr.top + lr.height / 2 - rect.top;
        const dist = Math.hypot(p.x - cx, p.y - cy);
        if (dist >= radius) {
          el.style.fontVariationSettings = fromFontVariationSettings;
          continue;
        }
        const f = calcFalloff(dist);
        const value = axes
          .map(axis => {
            const a = fromMap.get(axis);
            const b = toMap.get(axis);
            return `'${axis}' ${(a + (b - a) * f).toFixed(1)}`;
          })
          .join(', ');
        el.style.fontVariationSettings = value;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onMove = e => {
      const rect = container.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.inside = true;
      schedule();
    };

    const onLeave = () => {
      pointerRef.current.inside = false;
      schedule();
    };

    container.addEventListener('pointermove', onMove, { passive: true });
    container.addEventListener('pointerleave', onLeave, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerleave', onLeave);
    };
  }, [fromFontVariationSettings, toFontVariationSettings, radius, falloff]);

  const words = label.split(' ');
  let idx = 0;

  return (
    <span
      ref={containerRef}
      className={`variable-proximity ${className}`.trim()}
      style={style}
    >
      <span className="variable-proximity-sr">{label}</span>
      <span aria-hidden="true">
        {words.map((word, wIdx) => (
          <span key={wIdx} className="variable-proximity-word">
            {Array.from(word).map((char, cIdx) => {
              const letterIndex = idx++;
              return (
                <span
                  key={cIdx}
                  ref={el => {
                    letterRefs.current[letterIndex] = el;
                  }}
                  className="variable-proximity-letter"
                  style={{ fontVariationSettings: fromFontVariationSettings }}
                >
                  {char}
                </span>
              );
            })}
            {wIdx < words.length - 1 ? <span className="variable-proximity-space">{'\u00A0'}</span> : null}
          </span>
        ))}
      </span>
    </span>
  );
}
