import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Trophy,
  Sparkles,
  TrendingUp,
  Unlock,
  Flame,
  ChevronRight,
  Gauge,
} from 'lucide-react';
import {
  BENCHMARK_METRICS,
  LEADERBOARD_HISTORY,
  METRIC_ORDER,
} from '../data/benchmarks';
import { FAMILIES, FAMILY_ORDER } from '../data/families';
import { MODEL_MAP } from '../data/models';
import { BenchmarkMetricId, FamilyId, LLMVersion } from '../data/types';

interface DynamicLeaderboardProps {
  onSelectModel: (model: LLMVersion) => void;
}

export const DynamicLeaderboard: React.FC<DynamicLeaderboardProps> = ({
  onSelectModel,
}) => {
  const [metric, setMetric] = useState<BenchmarkMetricId>('arenaElo');
  const [quarterIdx, setQuarterIdx] = useState<number>(LEADERBOARD_HISTORY.length - 1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(1350);
  const [onlyOpenWeight, setOnlyOpenWeight] = useState<boolean>(false);
  const [hoveredQuarterIdx, setHoveredQuarterIdx] = useState<number | null>(null);

  const metricMeta = BENCHMARK_METRICS[metric];
  const snapshot = LEADERBOARD_HISTORY[quarterIdx];
  const prevSnapshot = quarterIdx > 0 ? LEADERBOARD_HISTORY[quarterIdx - 1] : null;

  // Auto-play race loop
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setQuarterIdx((cur) => {
        if (cur >= LEADERBOARD_HISTORY.length - 1) {
          setIsPlaying(false);
          return cur;
        }
        return cur + 1;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, speedMs]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (quarterIdx >= LEADERBOARD_HISTORY.length - 1) {
      setQuarterIdx(0);
    }
    setIsPlaying(true);
  };

  // Ranked entries for the active quarter
  const rankedEntries = useMemo(() => {
    const base = onlyOpenWeight
      ? snapshot.entries.filter((e) => e.isOpenWeight)
      : snapshot.entries;
    return [...base].sort((a, b) => b[metric] - a[metric]);
  }, [snapshot, metric, onlyOpenWeight]);

  // Previous quarter scores by familyId for QoQ delta indicators
  const prevByFamily = useMemo(() => {
    const map: Partial<Record<FamilyId, number>> = {};
    if (!prevSnapshot) return map;
    for (const e of prevSnapshot.entries) {
      map[e.familyId] = Math.max(map[e.familyId] ?? 0, e[metric]);
    }
    return map;
  }, [prevSnapshot, metric]);

  // Open-Weight vs Closed Frontier gap metrics for current quarter
  const frontierGap = useMemo(() => {
    const closedScores = snapshot.entries.filter((e) => !e.isOpenWeight).map((e) => e[metric]);
    const openScores = snapshot.entries.filter((e) => e.isOpenWeight).map((e) => e[metric]);
    const bestClosed = closedScores.length ? Math.max(...closedScores) : null;
    const bestOpen = openScores.length ? Math.max(...openScores) : null;
    return {
      bestClosed,
      bestOpen,
      gap:
        bestClosed !== null && bestOpen !== null
          ? Number((bestClosed - bestOpen).toFixed(1))
          : null,
    };
  }, [snapshot, metric]);

  // Scale helper for racing bars
  const getBarPercent = (val: number) => {
    const span = metricMeta.maxDomain - metricMeta.minDomain;
    return Math.max(4, Math.min(100, ((val - metricMeta.minDomain) / span) * 100));
  };

  // Multi-line SVG Trajectory Chart geometry
  const chartW = 680;
  const chartH = 270;
  const padL = 44;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const xForQuarter = (idx: number) =>
    padL + (idx / (LEADERBOARD_HISTORY.length - 1)) * innerW;

  const yForValue = (val: number) => {
    const ratio = (val - metricMeta.minDomain) / (metricMeta.maxDomain - metricMeta.minDomain);
    return padT + innerH * (1 - Math.max(0, Math.min(1, ratio)));
  };

  // Build per-family polyline points across quarters
  const familySeries = useMemo(() => {
    return FAMILY_ORDER.map((fid) => {
      const pts: { qIdx: number; x: number; y: number; val: number; name: string }[] = [];
      LEADERBOARD_HISTORY.forEach((snap, qIdx) => {
        const match = snap.entries
          .filter((e) => e.familyId === fid)
          .sort((a, b) => b[metric] - a[metric])[0];
        if (match) {
          pts.push({
            qIdx,
            x: xForQuarter(qIdx),
            y: yForValue(match[metric]),
            val: match[metric],
            name: match.name,
          });
        }
      });
      return { familyId: fid, color: FAMILIES[fid].color, lab: FAMILIES[fid].lab, pts };
    });
  }, [metric]);

  // Overall Pareto frontier curve (highest score per quarter)
  const frontierPath = useMemo(() => {
    return LEADERBOARD_HISTORY.map((snap, qIdx) => {
      const top = Math.max(...snap.entries.map((e) => e[metric]));
      return `${qIdx === 0 ? 'M' : 'L'} ${xForQuarter(qIdx).toFixed(1)} ${yForValue(top).toFixed(1)}`;
    }).join(' ');
  }, [metric]);

  const rowHeight = 62;

  return (
    <section id="leaderboard" className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 mb-3">
            <Trophy className="h-3.5 w-3.5" />
            TIME-VARYING BENCHMARK ARENA · 2023 Q1 — 2026 Q4
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            随时间演进的动态评测榜单
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            拖动时间轴或点击<span className="text-white font-medium">「播放演进动画」</span>，亲眼见证从 GPT-4 一骑绝尘、DeepSeek-R1 开源破局，到 2026 年七大前沿模型在 1550+ Elo 与 97% 博士级推理贴身肉搏的全过程。
          </p>
        </div>

        {/* Metric Switcher Pills */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#0b0f1b]/90 p-1.5">
          {METRIC_ORDER.map((mId) => {
            const meta = BENCHMARK_METRICS[mId];
            const active = metric === mId;
            return (
              <button
                key={mId}
                onClick={() => setMetric(mId)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500/25 to-violet-500/25 text-white border border-cyan-400/40 shadow-lg'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Time-Travel Control Deck */}
      <div className="glass-panel rounded-3xl p-5 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          {/* Play / Speed / Filter buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 active:scale-[0.98] transition"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
              {isPlaying ? '暂停演进' : quarterIdx === LEADERBOARD_HISTORY.length - 1 ? '从 2023 重播演进' : '播放演进动画'}
            </button>

            <button
              onClick={() => {
                setIsPlaying(false);
                setQuarterIdx(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-slate-300 hover:bg-white/10 hover:text-white transition"
              title="回到 2023 Q1"
            >
              <RotateCcw className="h-3.5 w-3.5" /> 起点
            </button>

            {/* Speed selector */}
            <div className="flex items-center rounded-xl border border-white/10 bg-black/40 p-1 text-[11px]">
              <Gauge className="h-3.5 w-3.5 text-slate-500 mx-1.5" />
              {[
                { label: '0.5×', ms: 2200 },
                { label: '1×', ms: 1350 },
                { label: '2×', ms: 720 },
              ].map((s) => (
                <button
                  key={s.label}
                  onClick={() => setSpeedMs(s.ms)}
                  className={`rounded-lg px-2 py-1 font-mono transition ${
                    speedMs === s.ms
                      ? 'bg-cyan-500/25 text-cyan-200 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => setOnlyOpenWeight((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium border transition ${
                onlyOpenWeight
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Unlock className="h-3.5 w-3.5" />
              {onlyOpenWeight ? '仅看开源模型' : '筛选开源模型'}
            </button>
          </div>

          {/* Giant Current Quarter Readout */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[11px] text-slate-400">{snapshot.dateLabel}</div>
              <div className="font-mono text-2xl sm:text-3xl font-black tracking-tight text-gradient-aurora tabular-nums">
                {snapshot.quarter}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Scrubber Slider + Quarter Ticks */}
        <div className="space-y-2">
          <input
            type="range"
            min={0}
            max={LEADERBOARD_HISTORY.length - 1}
            step={1}
            value={quarterIdx}
            onChange={(e) => {
              setIsPlaying(false);
              setQuarterIdx(Number(e.target.value));
            }}
            className="chrono-slider w-full"
            aria-label="选择评测时间季度"
          />
          <div className="grid grid-cols-8 sm:grid-cols-[repeat(16,minmax(0,1fr))] gap-0.5 text-center">
            {LEADERBOARD_HISTORY.map((item, idx) => {
              const isCurrent = idx === quarterIdx;
              const isYearStart = item.quarter.endsWith('Q1');
              return (
                <button
                  key={item.quarter}
                  onClick={() => {
                    setIsPlaying(false);
                    setQuarterIdx(idx);
                  }}
                  className={`rounded py-1 font-mono text-[10px] transition ${
                    isCurrent
                      ? 'bg-cyan-500/25 text-cyan-200 font-bold ring-1 ring-cyan-400/50'
                      : isYearStart
                      ? 'text-slate-300 hover:bg-white/10'
                      : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 hidden sm:block'
                  }`}
                >
                  {item.quarter.replace('20', "'")}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Historical Commentary Strip */}
        <div className="mt-4 rounded-2xl border border-cyan-500/20 bg-gradient-to-r from-cyan-500/[0.08] via-violet-500/[0.06] to-transparent px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Flame className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-white mr-2">{snapshot.eraTitle}</span>
              <span className="text-xs text-slate-300 leading-relaxed">{snapshot.commentary}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Grid: Racing Bar Chart + Frontier Trajectory Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: Animated Racing Leaderboard */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                {metricMeta.label}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{metricMeta.description}</p>
            </div>
            <span className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-slate-300">
              点击条目看档案
            </span>
          </div>

          {/* Racing Bars Stage */}
          <div
            className="relative flex-1 transition-all duration-300"
            style={{ minHeight: `${Math.max(4, rankedEntries.length) * rowHeight + 16}px` }}
          >
            {/* Optional Human Baseline Vertical Reference Line */}
            {metricMeta.humanBaseline && (
              <div
                className="pointer-events-none absolute top-0 bottom-2 z-20 border-l-2 border-dashed border-amber-400/70"
                style={{
                  left: `calc(210px + (100% - 210px) * ${(
                    getBarPercent(metricMeta.humanBaseline.value) / 100
                  ).toFixed(4)})`,
                }}
              >
                <div className="absolute -top-5 -translate-x-1/2 whitespace-nowrap rounded-md bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-semibold text-amber-200 backdrop-blur-md">
                  {metricMeta.humanBaseline.label}
                </div>
              </div>
            )}

            {rankedEntries.map((entry, rankIdx) => {
              const fam = FAMILIES[entry.familyId];
              const score = entry[metric];
              const widthPct = getBarPercent(score);
              const prevFamScore = prevByFamily[entry.familyId];
              const delta =
                prevFamScore !== undefined ? Number((score - prevFamScore).toFixed(1)) : null;
              const linkedModel = MODEL_MAP[entry.modelId];

              return (
                <button
                  key={`${entry.familyId}-${entry.name}`}
                  onClick={() => linkedModel && onSelectModel(linkedModel)}
                  className="group absolute left-0 right-0 flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-white/[0.04] transition-all text-left"
                  style={{
                    height: `${rowHeight - 6}px`,
                    transform: `translateY(${rankIdx * rowHeight}px)`,
                    transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease',
                  }}
                >
                  {/* Rank & Model Label Column */}
                  <div className="w-[198px] shrink-0 flex items-center gap-2.5">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        rankIdx === 0
                          ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50 shadow-sm shadow-amber-500/20'
                          : rankIdx === 1
                          ? 'bg-slate-300/15 text-slate-200 border border-slate-300/30'
                          : rankIdx === 2
                          ? 'bg-orange-400/15 text-orange-300 border border-orange-400/30'
                          : 'bg-white/5 text-slate-400 border border-white/10'
                      }`}
                    >
                      {rankIdx === 0 ? '👑' : `#${rankIdx + 1}`}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="truncate text-xs font-bold text-white group-hover:text-cyan-200 transition-colors">
                          {entry.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: fam.color }}
                        />
                        <span className="text-[10px] text-slate-400 truncate">{fam.lab}</span>
                        {entry.isOpenWeight && (
                          <span className="whitespace-nowrap shrink-0 rounded bg-emerald-500/15 px-1 py-[1px] text-[9px] font-medium text-emerald-300 border border-emerald-500/30">
                            开源
                          </span>
                        )}
                        {entry.isNew && (
                          <span className="whitespace-nowrap shrink-0 rounded bg-cyan-500/20 px-1 text-[9px] font-mono font-bold text-cyan-200">
                            NEW
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Animated Bar Track */}
                  <div className="relative flex-1 h-9 rounded-xl bg-white/[0.04] border border-white/[0.05] overflow-hidden flex items-center">
                    <div
                      className="h-full rounded-xl relative flex items-center justify-end pr-2.5 transition-all duration-700 ease-out"
                      style={{
                        width: `${widthPct}%`,
                        background: `linear-gradient(90deg, ${fam.color}38 0%, ${fam.color}cc 78%, ${fam.color} 100%)`,
                        boxShadow: rankIdx === 0 ? `0 0 24px ${fam.color}55` : 'none',
                      }}
                    >
                      <span className="font-mono text-xs font-extrabold text-white drop-shadow tabular-nums whitespace-nowrap">
                        {metric === 'arenaElo' ? Math.round(score) : `${score.toFixed(1)}%`}
                      </span>
                    </div>

                    {/* QoQ jump badge */}
                    {delta !== null && delta > 0.5 && (
                      <span className="ml-2 font-mono text-[10px] font-semibold text-emerald-300 whitespace-nowrap">
                        +{metric === 'arenaElo' ? Math.round(delta) : delta.toFixed(1)}
                      </span>
                    )}

                    <ChevronRight className="ml-auto mr-2 h-3.5 w-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Synchronized Frontier Trajectory Curve + Open vs Closed Gap */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Interactive Trajectory Chart */}
          <div className="glass-panel rounded-3xl p-5 flex-1 flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-cyan-400" />
                  各家族前沿演进曲线 (2023–2026)
                </h3>
                <p className="text-[11px] text-slate-400">
                  点击图表任意季度即可同步跳转左侧榜单
                </p>
              </div>
            </div>

            <div className="relative w-full">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="w-full h-auto overflow-visible select-none"
              >
                <defs>
                  <linearGradient id="frontierGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines & Y labels */}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const val =
                    metricMeta.minDomain + t * (metricMeta.maxDomain - metricMeta.minDomain);
                  const y = yForValue(val);
                  return (
                    <g key={t}>
                      <line
                        x1={padL}
                        x2={chartW - padR}
                        y1={y}
                        y2={y}
                        stroke="rgba(255,255,255,0.07)"
                        strokeWidth={1}
                      />
                      <text
                        x={padL - 8}
                        y={y + 3}
                        textAnchor="end"
                        className="fill-slate-500 font-mono text-[10px]"
                      >
                        {metric === 'arenaElo' ? Math.round(val) : `${Math.round(val)}%`}
                      </text>
                    </g>
                  );
                })}

                {/* Human Baseline horizontal line */}
                {metricMeta.humanBaseline && (
                  <g>
                    <line
                      x1={padL}
                      x2={chartW - padR}
                      y1={yForValue(metricMeta.humanBaseline.value)}
                      y2={yForValue(metricMeta.humanBaseline.value)}
                      stroke="#FBBF24"
                      strokeWidth={1.2}
                      strokeDasharray="4 4"
                      opacity={0.75}
                    />
                    <text
                      x={chartW - padR}
                      y={yForValue(metricMeta.humanBaseline.value) - 6}
                      textAnchor="end"
                      className="fill-amber-300 text-[10px] font-semibold"
                    >
                      {metricMeta.humanBaseline.label}
                    </text>
                  </g>
                )}

                {/* Overall Frontier Area Shadow */}
                <path
                  d={`${frontierPath} L ${xForQuarter(LEADERBOARD_HISTORY.length - 1)} ${
                    padT + innerH
                  } L ${xForQuarter(0)} ${padT + innerH} Z`}
                  fill="url(#frontierGlow)"
                />

                {/* Per-Family Curves */}
                {familySeries.map((s) => {
                  if (s.pts.length < 2) return null;
                  const d = s.pts
                    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                    .join(' ');
                  const activePt = s.pts.find((p) => p.qIdx === quarterIdx);
                  return (
                    <g key={s.familyId}>
                      <path
                        d={d}
                        fill="none"
                        stroke={s.color}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={0.82}
                      />
                      {activePt && (
                        <circle
                          cx={activePt.x}
                          cy={activePt.y}
                          r={4.2}
                          fill="#05060b"
                          stroke={s.color}
                          strokeWidth={2.5}
                        />
                      )}
                    </g>
                  );
                })}

                {/* Active Quarter Vertical Playhead */}
                <line
                  x1={xForQuarter(quarterIdx)}
                  x2={xForQuarter(quarterIdx)}
                  y1={padT}
                  y2={padT + innerH}
                  stroke="#38BDF8"
                  strokeWidth={1.8}
                  strokeDasharray="3 3"
                />
                <rect
                  x={xForQuarter(quarterIdx) - 24}
                  y={2}
                  width={48}
                  height={16}
                  rx={5}
                  fill="#0ea5e9"
                />
                <text
                  x={xForQuarter(quarterIdx)}
                  y={13}
                  textAnchor="middle"
                  className="fill-slate-950 font-mono text-[9px] font-bold"
                >
                  {snapshot.quarter}
                </text>

                {/* Clickable Quarter Columns + Year X Labels */}
                {LEADERBOARD_HISTORY.map((snap, qIdx) => {
                  const x = xForQuarter(qIdx);
                  const colW = innerW / LEADERBOARD_HISTORY.length;
                  const showLabel = snap.quarter.endsWith('Q1') || qIdx === LEADERBOARD_HISTORY.length - 1;
                  return (
                    <g key={snap.quarter}>
                      <rect
                        x={x - colW / 2}
                        y={padT}
                        width={colW}
                        height={innerH}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredQuarterIdx(qIdx)}
                        onMouseLeave={() => setHoveredQuarterIdx(null)}
                        onClick={() => {
                          setIsPlaying(false);
                          setQuarterIdx(qIdx);
                        }}
                      />
                      {hoveredQuarterIdx === qIdx && qIdx !== quarterIdx && (
                        <line
                          x1={x}
                          x2={x}
                          y1={padT}
                          y2={padT + innerH}
                          stroke="rgba(255,255,255,0.22)"
                          strokeWidth={1}
                        />
                      )}
                      {showLabel && (
                        <text
                          x={x}
                          y={chartH - 8}
                          textAnchor="middle"
                          className="fill-slate-400 font-mono text-[10px]"
                        >
                          {snap.quarter.replace('20', "'")}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Compact Legend */}
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 pt-3 border-t border-white/5">
              {FAMILY_ORDER.map((fid) => {
                const fam = FAMILIES[fid];
                return (
                  <div key={fid} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: fam.color }}
                    />
                    <span>{fam.lab}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Open-Weight vs Proprietary Gap Tracker Card */}
          <div className="glass-panel rounded-3xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">闭源 vs 开源前沿代差追踪</h3>
              </div>
              <span className="font-mono text-xs text-slate-400">{snapshot.quarter}</span>
            </div>

            {frontierGap.bestClosed !== null && frontierGap.bestOpen !== null ? (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5">
                    <div className="text-[10px] text-slate-400">闭源榜首</div>
                    <div className="mt-0.5 font-mono text-base font-bold text-white tabular-nums">
                      {metric === 'arenaElo'
                        ? Math.round(frontierGap.bestClosed)
                        : `${frontierGap.bestClosed.toFixed(1)}%`}
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-500/[0.07] border border-emerald-500/25 p-2.5">
                    <div className="text-[10px] text-emerald-300">开源榜首</div>
                    <div className="mt-0.5 font-mono text-base font-bold text-emerald-200 tabular-nums">
                      {metric === 'arenaElo'
                        ? Math.round(frontierGap.bestOpen)
                        : `${frontierGap.bestOpen.toFixed(1)}%`}
                    </div>
                  </div>
                  <div className="rounded-xl bg-cyan-500/[0.08] border border-cyan-500/25 p-2.5">
                    <div className="text-[10px] text-cyan-300">当前代差</div>
                    <div className="mt-0.5 font-mono text-base font-bold text-cyan-200 tabular-nums">
                      {frontierGap.gap !== null
                        ? `${frontierGap.gap > 0 ? '-' : '+'}${Math.abs(frontierGap.gap)}${
                            metric === 'arenaElo' ? '' : '%'
                          }`
                        : '--'}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  从 2023 Q1 开源落后闭源超过 <span className="text-slate-200 font-mono">226 Elo</span>，到 2026 年 DeepSeek-V4 将代差收窄至 <span className="text-emerald-300 font-mono">~52 Elo</span>，开源生态实现了历史性追赶。
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-400">该季度暂无开源模型入榜数据。</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
