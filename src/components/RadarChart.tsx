import React from 'react';
import { CapabilityScores } from '../data/types';

export interface RadarSeries {
  id: string;
  label: string;
  color: string;
  scores: CapabilityScores;
}

interface RadarChartProps {
  series: RadarSeries[];
  size?: number;
}

const AXES: { key: keyof CapabilityScores; label: string }[] = [
  { key: 'reasoning', label: '深度推理' },
  { key: 'coding', label: '代码工程' },
  { key: 'multimodal', label: '多模态' },
  { key: 'longContext', label: '长上下文' },
  { key: 'agentic', label: '自主智能体' },
  { key: 'efficiency', label: '算力性价比' },
];

export const RadarChart: React.FC<RadarChartProps> = ({ series, size = 260 }) => {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.29;
  const levels = [25, 50, 75, 100];

  const getPoint = (axisIndex: number, value: number) => {
    const angle = (Math.PI * 2 * axisIndex) / AXES.length - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, value)) / 100) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      cos: Math.cos(angle),
      sin: Math.sin(angle),
    };
  };

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible select-none"
      >
        <defs>
          {series.map((s) => (
            <radialGradient key={`grad-${s.id}`} id={`radar-grad-${s.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.42" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0.12" />
            </radialGradient>
          ))}
        </defs>

        {/* Concentric grid webs */}
        {levels.map((lvl) => {
          const pts = AXES.map((_, idx) => {
            const p = getPoint(idx, lvl);
            return `${p.x},${p.y}`;
          }).join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill={lvl === 100 ? 'rgba(255,255,255,0.015)' : 'none'}
              stroke="rgba(255,255,255,0.09)"
              strokeWidth={lvl === 100 ? 1.1 : 0.75}
              strokeDasharray={lvl === 50 ? '3 3' : undefined}
            />
          );
        })}

        {/* Axis spokes & labels */}
        {AXES.map((axis, idx) => {
          const end = getPoint(idx, 100);
          const labelPt = getPoint(idx, 118);
          const anchor =
            Math.abs(labelPt.cos) < 0.2 ? 'middle' : labelPt.cos > 0 ? 'start' : 'end';
          const dy = labelPt.sin < -0.8 ? -4 : labelPt.sin > 0.8 ? 6 : 0;
          return (
            <g key={axis.key}>
              <line
                x1={cx}
                y1={cy}
                x2={end.x}
                y2={end.y}
                stroke="rgba(255,255,255,0.09)"
                strokeWidth={0.8}
              />
              <text
                x={labelPt.x}
                y={labelPt.y + dy}
                textAnchor={anchor}
                dominantBaseline="middle"
                className="fill-slate-300 text-[11px] font-medium"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        {/* Data polygons */}
        {series.map((s) => {
          const polygonPoints = AXES.map((axis, idx) => {
            const p = getPoint(idx, s.scores[axis.key]);
            return `${p.x},${p.y}`;
          }).join(' ');
          return (
            <g key={s.id}>
              <polygon
                points={polygonPoints}
                fill={`url(#radar-grad-${s.id})`}
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                className="transition-all duration-500"
              />
              {AXES.map((axis, idx) => {
                const p = getPoint(idx, s.scores[axis.key]);
                return (
                  <circle
                    key={`${s.id}-${axis.key}`}
                    cx={p.x}
                    cy={p.y}
                    r={3.2}
                    fill="#05060b"
                    stroke={s.color}
                    strokeWidth={2}
                    className="transition-all duration-500"
                  />
                );
              })}
            </g>
          );
        })}
      </svg>

      {series.length > 1 && (
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {series.map((s) => (
            <div key={s.id} className="flex items-center gap-1.5 text-xs text-slate-300">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: s.color, boxShadow: `0 0 8px ${s.color}` }}
              />
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
