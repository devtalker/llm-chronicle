import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  Sparkles,
  Unlock,
  Lock,
  Filter,
  ChevronRight,
  RotateCcw,
  Compass,
} from 'lucide-react';
import { ALL_FILTER_TAGS, ERAS, FAMILIES, FAMILY_ORDER } from '../data/families';
import { MODELS } from '../data/models';
import { EraId, FamilyId, LLMVersion } from '../data/types';

interface EvolutionTimelineProps {
  selectedEra: EraId | 'all';
  onSelectEra: (era: EraId | 'all') => void;
  onSelectModel: (model: LLMVersion) => void;
  compareIds: string[];
}

// Convert YYYY-MM into a non-linear visual x% coordinate so 2018-2022 is compact and 2023-2026 has spacious room
function dateToPositionPercent(releaseDate: string): number {
  const [yStr, mStr] = releaseDate.split('-');
  const year = parseInt(yStr, 10);
  const month = parseInt(mStr, 10) - 1;
  const decimalYear = year + month / 12;

  // Piecewise linear mapping for generous visual spacing across 2022-2026 without axis label overlap
  const anchors: [number, number][] = [
    [2018.0, 2],
    [2022.0, 13],
    [2023.0, 22],
    [2024.0, 41],
    [2025.0, 63],
    [2026.0, 83],
    [2027.0, 97],
  ];

  if (decimalYear <= anchors[0][0]) return anchors[0][1];
  for (let i = 0; i < anchors.length - 1; i++) {
    const [x0, p0] = anchors[i];
    const [x1, p1] = anchors[i + 1];
    if (decimalYear <= x1) {
      const t = (decimalYear - x0) / (x1 - x0);
      return p0 + t * (p1 - p0);
    }
  }
  return 97;
}

const YEAR_TICKS = [2018, 2020, 2022, 2023, 2024, 2025, 2026];

export const EvolutionTimeline: React.FC<EvolutionTimelineProps> = ({
  selectedEra,
  onSelectEra,
  onSelectModel,
  compareIds,
}) => {
  const [activeFamilies, setActiveFamilies] = useState<FamilyId[]>(FAMILY_ORDER);
  const [openFilter, setOpenFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredModel, setHoveredModel] = useState<LLMVersion | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const toggleFamily = (fid: FamilyId) => {
    setActiveFamilies((prev) =>
      prev.includes(fid) ? (prev.length > 1 ? prev.filter((f) => f !== fid) : prev) : [...prev, fid]
    );
  };

  const resetFilters = () => {
    setActiveFamilies(FAMILY_ORDER);
    setOpenFilter('all');
    setSelectedTag(null);
    setSearchQuery('');
    onSelectEra('all');
  };

  const filteredIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return new Set(
      MODELS.filter((m) => {
        if (!activeFamilies.includes(m.familyId)) return false;
        if (selectedEra !== 'all' && m.eraId !== selectedEra) return false;
        if (openFilter === 'open' && !m.isOpenWeight) return false;
        if (openFilter === 'closed' && m.isOpenWeight) return false;
        if (selectedTag && !m.tags.includes(selectedTag)) return false;
        if (q) {
          const hay = `${m.name} ${m.oneLiner} ${m.architecture} ${m.tags.join(' ')} ${FAMILIES[m.familyId].cnName}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }).map((m) => m.id)
    );
  }, [activeFamilies, selectedEra, openFilter, selectedTag, searchQuery]);

  const scrollToYear = (year: number) => {
    if (!scrollRef.current) return;
    const pct = dateToPositionPercent(`${year}-01`) / 100;
    const target = Math.max(0, scrollRef.current.scrollWidth * pct - 180);
    scrollRef.current.scrollTo({ left: target, behavior: 'smooth' });
  };

  const isFiltered =
    activeFamilies.length !== FAMILY_ORDER.length ||
    openFilter !== 'all' ||
    selectedTag !== null ||
    searchQuery.trim() !== '' ||
    selectedEra !== 'all';

  return (
    <section id="timeline" className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300 mb-3">
            <Compass className="h-3.5 w-3.5" />
            INTERACTIVE CONSTELLATION MAP · 2018 — 2026
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            主流大模型多轨演进星图
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            七大前沿家族同屏并进。发光光环代表改变行业格局的里程碑版本，点击任意节点即可展开
            <span className="text-slate-200 font-medium">「版本深度档案与代际升级 Diff」</span>。
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-mono text-cyan-300 font-semibold">{filteredIds.size}</span>
          <span>/ {MODELS.length} 个版本高亮显示</span>
          {isFiltered && (
            <button
              onClick={resetFilters}
              className="ml-2 inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10 hover:text-white transition"
            >
              <RotateCcw className="h-3 w-3" /> 重置筛选
            </button>
          )}
        </div>
      </div>

      {/* Control & Filter Bar */}
      <div className="glass-panel rounded-2xl p-4 mb-6 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Family toggles */}
          <div className="flex flex-wrap items-center gap-1.5">
            {FAMILY_ORDER.map((fid) => {
              const fam = FAMILIES[fid];
              const active = activeFamilies.includes(fid);
              return (
                <button
                  key={fid}
                  onClick={() => toggleFamily(fid)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition border ${
                    active
                      ? 'text-white'
                      : 'border-white/5 bg-white/[0.02] text-slate-500 hover:text-slate-300'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: fam.softBg,
                          borderColor: fam.borderGlow,
                        }
                      : undefined
                  }
                >
                  <span
                    className="h-2 w-2 rounded-full transition-opacity"
                    style={{
                      backgroundColor: fam.color,
                      opacity: active ? 1 : 0.3,
                      boxShadow: active ? `0 0 8px ${fam.color}` : 'none',
                    }}
                  />
                  {fam.lab}
                </button>
              );
            })}
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索模型、架构或特性（如 MoE, R1）..."
              className="w-full rounded-xl border border-white/10 bg-black/40 pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-500/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5">
          {/* Open/Closed + Capability tags */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 mr-1">
              <Filter className="h-3 w-3" /> 筛选:
            </span>
            {(['all', 'open', 'closed'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setOpenFilter(mode)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium border transition ${
                  openFilter === mode
                    ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-white/5 bg-white/[0.03] text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode === 'open' && <Unlock className="h-3 w-3" />}
                {mode === 'closed' && <Lock className="h-3 w-3" />}
                {mode === 'all' ? '全部权重' : mode === 'open' ? '开源/开放权重' : '闭源前沿'}
              </button>
            ))}

            <span className="mx-1 text-white/15">|</span>

            {ALL_FILTER_TAGS.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(active ? null : tag)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-medium border transition ${
                    active
                      ? 'border-violet-400/50 bg-violet-500/20 text-violet-200'
                      : 'border-white/5 bg-white/[0.03] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          {/* Quick Year Jump */}
          <div className="flex items-center gap-1">
            <span className="text-[11px] text-slate-500 mr-1">跳转年份:</span>
            {[2018, 2023, 2024, 2025, 2026].map((yr) => (
              <button
                key={yr}
                onClick={() => scrollToYear(yr)}
                className="rounded-md bg-white/[0.04] hover:bg-white/10 px-2 py-0.5 font-mono text-[11px] text-slate-300 transition"
              >
                {yr}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Constellation Swimlane Canvas */}
      <div className="glass-panel rounded-3xl overflow-hidden relative">
        <div
          ref={scrollRef}
          className="overflow-x-auto pb-4 pt-2"
        >
          <div className="relative min-w-[1160px] px-6 py-4">
            {/* Year axis header + vertical reference lines */}
            <div className="relative ml-36 h-10 border-b border-white/10 mb-2">
              {YEAR_TICKS.map((yr) => {
                const left = dateToPositionPercent(`${yr}-01`);
                return (
                  <div
                    key={yr}
                    className="absolute top-0 bottom-0 flex flex-col items-start"
                    style={{ left: `${left}%` }}
                  >
                    <span className="font-mono text-xs font-bold text-slate-300 bg-[#0c101b] pr-2">
                      {yr}
                    </span>
                    <span className="mt-1 text-[10px] text-slate-500">
                      {yr === 2018
                        ? '奠基'
                        : yr === 2022
                        ? 'ChatGPT'
                        : yr === 2023
                        ? 'GPT-4'
                        : yr === 2024
                        ? '推理破晓'
                        : yr === 2025
                        ? '深度思考'
                        : yr === 2026
                        ? '智能体巅峰'
                        : ''}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Swimlanes */}
            <div className="relative space-y-1">
              {/* Vertical background year gridlines */}
              <div className="pointer-events-none absolute inset-y-0 left-36 right-0">
                {YEAR_TICKS.map((yr) => {
                  const left = dateToPositionPercent(`${yr}-01`);
                  return (
                    <div
                      key={yr}
                      className="absolute top-0 bottom-0 border-l border-dashed border-white/[0.06]"
                      style={{ left: `${left}%` }}
                    />
                  );
                })}
              </div>

              {FAMILY_ORDER.filter((fid) => activeFamilies.includes(fid)).map((fid) => {
                const family = FAMILIES[fid];
                const laneModels = MODELS.filter((m) => m.familyId === fid).sort((a, b) =>
                  a.releaseDate.localeCompare(b.releaseDate)
                );

                // Compute positioned nodes with mild anti-overlap stagger if two nodes are very close
                const positioned = laneModels.map((m, idx) => {
                  const rawX = dateToPositionPercent(m.releaseDate);
                  return { model: m, x: rawX, idx };
                });
                for (let i = 1; i < positioned.length; i++) {
                  if (positioned[i].x - positioned[i - 1].x < 5.6) {
                    positioned[i].x = Math.min(97.5, positioned[i - 1].x + 5.6);
                  }
                }

                const firstX = positioned[0]?.x ?? 0;
                const lastX = positioned[positioned.length - 1]?.x ?? 0;

                return (
                  <div
                    key={fid}
                    className="group relative flex items-center h-[74px] rounded-xl hover:bg-white/[0.025] transition-colors"
                  >
                    {/* Left sticky Lab Badge */}
                    <div className="sticky left-0 z-20 w-36 shrink-0 pr-3 pl-2 h-full flex items-center gap-2.5 bg-[#0b0f1b]/95 backdrop-blur-md border-r border-white/[0.06] rounded-l-xl">
                      <div
                        className="h-9 w-1 rounded-full shrink-0"
                        style={{
                          backgroundColor: family.color,
                          boxShadow: `0 0 12px ${family.color}`,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{family.lab}</div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {laneModels.length} 个核心迭代
                        </div>
                      </div>
                    </div>

                    {/* Track Line + Nodes */}
                    <div className="relative flex-1 h-full">
                      {/* Full dim track rail */}
                      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1px] bg-white/[0.06]" />

                      {/* Luminous active lineage segment */}
                      {positioned.length > 1 && (
                        <div
                          className="absolute top-1/2 -translate-y-1/2 h-[2.5px] rounded-full opacity-70"
                          style={{
                            left: `${firstX}%`,
                            width: `${Math.max(0, lastX - firstX)}%`,
                            background: `linear-gradient(90deg, ${family.color}44, ${family.color})`,
                            boxShadow: `0 0 10px ${family.color}66`,
                          }}
                        />
                      )}

                      {/* Model Nodes */}
                      {positioned.map(({ model, x }, idx) => {
                        const matched = filteredIds.has(model.id);
                        const isHovered = hoveredModel?.id === model.id;
                        const isCompared = compareIds.includes(model.id);
                        const labelBelow = idx % 2 === 1;

                        return (
                          <button
                            key={model.id}
                            onClick={() => onSelectModel(model)}
                            onMouseEnter={() => setHoveredModel(model)}
                            onMouseLeave={() => setHoveredModel((cur) => (cur?.id === model.id ? null : cur))}
                            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 focus:outline-none transition-all duration-300 ${
                              matched ? 'opacity-100 scale-100' : 'opacity-20 scale-75'
                            }`}
                            style={{ left: `${x}%` }}
                          >
                            {/* Landmark pulsing halo */}
                            {model.isLandmark && matched && (
                              <span
                                className="pointer-events-none absolute inset-0 -m-1.5 rounded-full animate-orbit-ring"
                                style={{ border: `1.5px solid ${family.color}` }}
                              />
                            )}

                            {/* Node core dot */}
                            <span
                              className={`relative flex items-center justify-center rounded-full transition-transform duration-200 ${
                                isHovered ? 'scale-[1.35]' : 'hover:scale-125'
                              } ${model.isLandmark ? 'h-4 w-4' : 'h-3 w-3'}`}
                              style={{
                                backgroundColor: model.isLandmark ? family.color : '#0a0f1c',
                                border: `2px solid ${family.color}`,
                                boxShadow:
                                  model.isLandmark || isHovered
                                    ? `0 0 14px ${family.color}`
                                    : isCompared
                                    ? '0 0 0 3px rgba(56,189,248,0.6)'
                                    : 'none',
                              }}
                            >
                              {model.isLandmark && (
                                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                              )}
                            </span>

                            {/* Short Version Pill Label */}
                            <span
                              className={`pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                                labelBelow ? 'top-5' : 'bottom-5'
                              } ${
                                isHovered
                                  ? 'bg-white text-slate-950 shadow-lg'
                                  : matched
                                  ? 'bg-[#090d18]/90 text-slate-200 border border-white/10'
                                  : 'text-slate-500'
                              }`}
                            >
                              {model.shortName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Live Inspector Preview Strip */}
        <div className="border-t border-white/10 bg-[#080c16]/95 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-h-[64px]">
          {hoveredModel ? (
            <>
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{
                    backgroundColor: FAMILIES[hoveredModel.familyId].color,
                    boxShadow: `0 0 10px ${FAMILIES[hoveredModel.familyId].color}`,
                  }}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-bold text-white">
                      {hoveredModel.name}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {hoveredModel.releaseDate}
                    </span>
                    <span className="rounded-full bg-cyan-500/15 border border-cyan-400/30 px-2 py-0.5 text-[10px] font-mono text-cyan-200">
                      ↑ {hoveredModel.upgradeFromPrev.bridgeTag}
                    </span>
                    <span className="rounded-full bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {hoveredModel.contextWindow}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 truncate mt-0.5">{hoveredModel.oneLiner}</p>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-cyan-300">
                点击查看完整升级档案 <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between w-full gap-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                <span>悬停星图节点速览版本突破，点击任意节点打开完整「代际升级档案抽屉」。</span>
              </div>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-cyan-400 ring-2 ring-cyan-400/40" />
                  脉冲光环 = 历史里程碑
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border-2 border-slate-400 bg-[#0a0f1c]" />
                  常规迭代版本
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Selected Era Context Banner (if an era filter is active) */}
      {selectedEra !== 'all' && (
        <div className="mt-4 rounded-xl border border-cyan-500/25 bg-cyan-500/[0.06] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          {(() => {
            const era = ERAS.find((e) => e.id === selectedEra)!;
            return (
              <>
                <div className="flex items-center gap-2 text-slate-200">
                  <span className="font-mono font-bold text-cyan-300">{era.years}</span>
                  <span className="font-semibold text-white">{era.title}：</span>
                  <span className="text-slate-300">{era.keyShift}</span>
                </div>
                <button
                  onClick={() => onSelectEra('all')}
                  className="text-cyan-300 hover:underline shrink-0"
                >
                  显示全部年代
                </button>
              </>
            );
          })()}
        </div>
      )}
    </section>
  );
};
