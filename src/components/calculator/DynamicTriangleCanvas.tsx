import React, { useRef, useState } from 'react';
import { Download, Eye, RotateCw } from 'lucide-react';
import { formatNumber } from '../../utils/pythagorasMath';
import { t } from '../../utils/i18n';

interface DynamicTriangleCanvasProps {
  a: number; // vertical leg
  b: number; // horizontal leg
  c: number; // hypotenuse
  alphaDeg: number;
  betaDeg: number;
  altitudeC?: number;
  inradius?: number;
  circumradius?: number;
  unit?: string;
  precision?: number;
  locale?: string;
}

export const DynamicTriangleCanvas: React.FC<DynamicTriangleCanvasProps> = ({
  a,
  b,
  c,
  alphaDeg,
  betaDeg,
  altitudeC,
  inradius,
  circumradius,
  unit = '',
  precision = 2,
  locale = 'en'
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [showAltitude, setShowAltitude] = useState(false);
  const [showIncircle, setShowIncircle] = useState(false);
  const [showCircumcircle, setShowCircumcircle] = useState(false);

  // Canvas dimensions
  const width = 420;
  const height = 320;
  const padding = 55;

  // Scale the triangle to fit nicely inside the box
  const availableW = width - padding * 2;
  const availableH = height - padding * 2;

  const scale = Math.min(availableW / Math.max(b, 0.0001), availableH / Math.max(a, 0.0001));

  const scaledB = Math.max(15, b * scale);
  const scaledA = Math.max(15, a * scale);

  // Coordinates:
  // Right angle vertex C at bottom-left: (padding, height - padding)
  // Vertex B at bottom-right: (padding + scaledB, height - padding)
  // Vertex A at top-left: (padding, height - padding - scaledA)
  const Cx = padding;
  const Cy = height - padding;

  const Bx = padding + scaledB;
  const By = Cy;

  const Ax = Cx;
  const Ay = Cy - scaledA;

  // Right angle marker size
  const markerSize = Math.min(18, scaledA * 0.25, scaledB * 0.25);

  // Incircle center & radius
  const scaledInradius = (inradius || 0) * scale;
  const incenterX = Cx + scaledInradius;
  const incenterY = Cy - scaledInradius;

  // Circumcircle center & radius
  const circumX = (Ax + Bx) / 2;
  const circumY = (Ay + By) / 2;
  const scaledCircumradius = (c / 2) * scale;

  // Foot of altitude on hypotenuse
  // Using projection
  const footX = Cx + (scaledB * (scaledA * scaledA)) / (c * c * scale);
  const footY = Cy - (scaledA * (scaledB * scaledB)) / (c * c * scale);

  const uStr = unit ? ` ${unit}` : '';

  const handleDownloadSVG = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `right-triangle-${a}x${b}x${formatNumber(c, 2)}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="calc-container flex flex-col items-center justify-between h-full w-full">
      {/* Visualizer header & toggles */}
      <div className="flex flex-wrap items-center justify-between w-full gap-2 mb-3 text-xs text-zinc-600 dark:text-zinc-400">
        <span className="font-semibold tracking-wide text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          {t(locale, 'calc.svg_title')}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={showAltitude}
            onClick={() => setShowAltitude(!showAltitude)}
            className={`px-2 py-1 rounded-md text-[11px] font-medium transition-all ${
              showAltitude
                ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 ring-1 ring-purple-400'
                : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700'
            }`}
          >
            {t(locale, 'canvas.toggle_altitude')}
          </button>
          <button
            type="button"
            aria-pressed={showIncircle}
            onClick={() => setShowIncircle(!showIncircle)}
            className={`px-2 py-1 rounded-md text-[11px] font-medium transition-all ${
              showIncircle
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 ring-1 ring-emerald-400'
                : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700'
            }`}
          >
            {t(locale, 'canvas.toggle_inradius')}
          </button>
          <button
            type="button"
            aria-pressed={showCircumcircle}
            onClick={() => setShowCircumcircle(!showCircumcircle)}
            className={`px-2 py-1 rounded-md text-[11px] font-medium transition-all ${
              showCircumcircle
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 ring-1 ring-blue-400'
                : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700'
            }`}
          >
            {t(locale, 'canvas.toggle_circumradius')}
          </button>
        </div>
      </div>

      {/* Dynamic SVG Container (Aspect-Ratio Locked + CSS Layout/Paint Containment) */}
      <figure className="w-full">
      <div className="svg-stage-contain relative w-full max-h-[340px] flex items-center justify-center rounded-2xl bg-gradient-to-b from-zinc-50/80 to-zinc-100/40 dark:from-zinc-900/40 dark:to-zinc-950/80 border border-zinc-200/80 dark:border-zinc-800/80 p-2 overflow-hidden shadow-inner">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Proportional right triangle diagram: leg a equals ${formatNumber(a, precision)}, leg b equals ${formatNumber(b, precision)}, and right triangle hypotenuse c equals ${formatNumber(c, precision)} computed using the Pythagorean theorem formula.`}
          className="w-full h-full select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="hypotenuseGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
            <linearGradient id="triangleFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.08" />
            </linearGradient>
            <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.15" />
            </filter>
          </defs>

          {/* Grid background subtle lines */}
          <g stroke="currentColor" strokeWidth="0.5" className="text-zinc-300/40 dark:text-zinc-800/40">
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={`h-${i}`} x1="10" y1={(i + 1) * 32} x2={width - 10} y2={(i + 1) * 32} strokeDasharray="3 3" />
            ))}
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={`v-${i}`} x1={(i + 1) * 32} y1="10" x2={(i + 1) * 32} y2={height - 10} strokeDasharray="3 3" />
            ))}
          </g>

          {/* Optional Circumcircle */}
          {showCircumcircle && (
            <circle
              cx={circumX}
              cy={circumY}
              r={scaledCircumradius}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.6"
            />
          )}

          {/* Optional Incircle */}
          {showIncircle && scaledInradius > 1 && (
            <circle
              cx={incenterX}
              cy={incenterY}
              r={scaledInradius}
              fill="#10b981"
              fillOpacity="0.1"
              stroke="#10b981"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          )}

          {/* Triangle body filled */}
          <polygon
            points={`${Cx},${Cy} ${Bx},${By} ${Ax},${Ay}`}
            fill="url(#triangleFill)"
            className="transition-all duration-300"
          />

          {/* Right angle square indicator at Vertex C */}
          <path
            d={`M ${Cx + markerSize} ${Cy} L ${Cx + markerSize} ${Cy - markerSize} L ${Cx} ${Cy - markerSize}`}
            fill="none"
            stroke="#6366f1"
            strokeWidth="2"
          />
          <circle cx={Cx + markerSize / 2} cy={Cy - markerSize / 2} r="2" fill="#6366f1" />

          {/* Leg a (Vertical, C to A) */}
          <line
            x1={Cx}
            y1={Cy}
            x2={Ax}
            y2={Ay}
            stroke="#6366f1"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Leg b (Horizontal, C to B) */}
          <line
            x1={Cx}
            y1={Cy}
            x2={Bx}
            y2={By}
            stroke="#10b981"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Hypotenuse c (A to B) */}
          <line
            x1={Ax}
            y1={Ay}
            x2={Bx}
            y2={By}
            stroke="url(#hypotenuseGlow)"
            strokeWidth="4"
            strokeLinecap="round"
            filter="url(#softShadow)"
          />

          {/* Altitude line h_c if enabled */}
          {showAltitude && (
            <g>
              <line
                x1={Cx}
                y1={Cy}
                x2={footX}
                y2={footY}
                stroke="#a855f7"
                strokeWidth="2"
                strokeDasharray="4 2"
              />
              <text
                x={(Cx + footX) / 2 - 8}
                y={(Cy + footY) / 2 - 4}
                className="text-[10px] font-semibold fill-purple-600 dark:fill-purple-400"
              >
                h={formatNumber(altitudeC || 0, 1)}
              </text>
            </g>
          )}

          {/* Vertex Points & Labels */}
          {/* Vertex C (Right Angle) */}
          <circle cx={Cx} cy={Cy} r="4.5" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />
          <text
            x={Cx - 14}
            y={Cy + 18}
            className="text-[12px] font-bold fill-zinc-700 dark:fill-zinc-300"
          >
            C (90°)
          </text>

          {/* Vertex A (Top) */}
          <circle cx={Ax} cy={Ay} r="4.5" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />
          <text
            x={Ax - 16}
            y={Ay - 10}
            className="text-[12px] font-bold fill-zinc-700 dark:fill-zinc-300"
          >
            A (α ≈ {formatNumber(alphaDeg, 1)}°)
          </text>

          {/* Vertex B (Right) */}
          <circle cx={Bx} cy={By} r="4.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
          <text
            x={Bx + 8}
            y={By + 18}
            className="text-[12px] font-bold fill-zinc-700 dark:fill-zinc-300"
          >
            B (β ≈ {formatNumber(betaDeg, 1)}°)
          </text>

          {/* Side Labels */}
          {/* Side a label (Left) */}
          <g transform={`translate(${Cx - 14}, ${(Cy + Ay) / 2})`}>
            <rect x="-35" y="-12" width="46" height="22" rx="6" fill="#eef2ff" className="dark:fill-indigo-950/80" stroke="#c7d2fe" strokeWidth="1" />
            <text x="-12" y="3" textAnchor="middle" className="text-[11px] font-bold fill-indigo-700 dark:fill-indigo-300">
              a = {formatNumber(a, precision)}
            </text>
          </g>

          {/* Side b label (Bottom) */}
          <g transform={`translate(${(Cx + Bx) / 2}, ${Cy + 22})`}>
            <rect x="-28" y="-11" width="56" height="22" rx="6" fill="#ecfdf5" className="dark:fill-emerald-950/80" stroke="#a7f3d0" strokeWidth="1" />
            <text x="0" y="4" textAnchor="middle" className="text-[11px] font-bold fill-emerald-700 dark:fill-emerald-300">
              b = {formatNumber(b, precision)}
            </text>
          </g>

          {/* Hypotenuse c label (Center diagonal) */}
          <g transform={`translate(${(Ax + Bx) / 2 + 18}, ${(Ay + By) / 2 - 12})`}>
            <rect x="-32" y="-12" width="64" height="24" rx="7" fill="#fffbeb" className="dark:fill-amber-950/90" stroke="#fde68a" strokeWidth="1.5" filter="url(#softShadow)" />
            <text x="0" y="4" textAnchor="middle" className="text-[12px] font-extrabold fill-amber-700 dark:fill-amber-300">
              c = {formatNumber(c, precision)}
            </text>
          </g>
        </svg>
      </div>
      <figcaption className="text-[11px] text-zinc-500 dark:text-zinc-400 text-center mt-2">
        Interactive Pythagorean theorem formula diagram illustrating perpendicular legs and right triangle hypotenuse proportions.
      </figcaption>
      </figure>

      {/* Action footer */}
      <div className="flex items-center justify-between w-full mt-3 text-xs">
        <span className="text-zinc-500 text-[11px]">
          {t(locale, 'tab.triangle')} • {t(locale, 'calc.area')}: {formatNumber(0.5 * a * b, precision)}{uStr}²
        </span>
        <button
          type="button"
          onClick={handleDownloadSVG}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-750 transition-all shadow-sm active:scale-95"
          title="Download vector SVG diagram"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t(locale, 'calc.save_svg')}</span>
        </button>
      </div>
    </div>
  );
};

