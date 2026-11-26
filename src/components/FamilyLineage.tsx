import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  GitBranch,
  Sparkles,
  Unlock,
  Lock,
  GitCompare,
  Check,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { FAMILIES, FAMILY_ORDER } from '../data/families';
import { MODELS } from '../data/models';
import { FamilyId, LLMVersion } from '../data/types';

interface FamilyLineageProps {
  onSelectModel: (model: LLMVersion) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
}

export const FamilyLineage: React.FC<FamilyLineageProps> = ({
  onSelectModel,
  compareIds,
  onToggleCompare,
}) => {
  const [activeFamily, setActiveFamily] = useState<FamilyId>('openai');

  const family = FAMILIES[activeFamily];
  const lineage = useMemo(
    () =>
      MODELS.filter((m) => m.familyId === activeFamily).sort((a, b) =>
        a.releaseDate.localeCompare(b.releaseDate)
      ),
    [activeFamily]
  );

  return (
    <section id="lineage" className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300 mb-3">
          <GitBranch className="h-3.5 w-3.5" />
          GENERATIONAL UPGRADE SPINE
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
          各大主流家族迭代谱系与代际升级
        </h2>
        <p className="mt-2 text-sm text-slate-400 max-w-2xl">
          深入单一实验室的技术演进主干，清晰查看<span className="text-slate-200 font-medium">每一代模型相较上一代的具体架构变更、参数跃迁与核心能力突破</span>。
        </p>
      </div>

      {/* 7-Family Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 mb-6">
        {FAMILY_ORDER.map((fid) => {
          const fam = FAMILIES[fid];
          const count = MODELS.filter((m) => m.familyId === fid).length;
          const isActive = activeFamily === fid;
          return (
            <button
              key={fid}
              onClick={() => setActiveFamily(fid)}
              className={`group relative rounded-2xl p-3.5 text-left transition border overflow-hidden ${
                isActive
                  ? 'bg-[#0e1424]'
                  : 'bg-[#090d18]/75 border-white/[0.07] hover:border-white/20 hover:bg-[#0d1220]'
              }`}
              style={
                isActive
                  ? {
                      borderColor: fam.borderGlow,
                      boxShadow: `0 0 28px -8px ${fam.color}88`,
                    }
                  : undefined
              }
            >
              {isActive && (
                <div
                  className="absolute inset-x-0 top-0 h-0.5"
                  style={{ backgroundColor: fam.color }}
                />
              )}
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: fam.color,
                    boxShadow: isActive ? `0 0 10px ${fam.color}` : 'none',
                  }}
                />
                <span className="font-mono text-[10px] text-slate-400">{count} 代</span>
              </div>
              <div className="font-display text-sm font-bold text-white truncate">{fam.lab}</div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">
                {fam.openStrategy === 'open'
                  ? '全面开源'
                  : fam.openStrategy === 'hybrid'
                  ? '开源 + 旗舰云'
                  : '闭源前沿'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Family Philosophy Banner */}
      <div
        className="rounded-3xl p-6 mb-8 border relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${family.softBg} 0%, rgba(10, 14, 24, 0.92) 65%)`,
          borderColor: family.borderGlow,
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <h3 className="font-display text-2xl font-bold text-white">{family.cnName}</h3>
              <span className="rounded-full bg-black/40 border border-white/15 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                Since {family.foundedYear}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-100">{family.tagline}</p>
            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{family.philosophy}</p>
          </div>

          <div className="flex flex-wrap gap-2 lg:max-w-sm lg:justify-end">
            {family.signatureInnovations.map((inv) => (
              <span
                key={inv}
                className="rounded-xl bg-black/45 border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-200"
              >
                ✦ {inv}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Vertical Generational Spine */}
      <div className="relative space-y-5">
        {/* Continuous vertical rail on desktop */}
        <div
          className="hidden md:block absolute left-[27px] top-6 bottom-6 w-[2px] rounded-full opacity-55"
          style={{
            background: `linear-gradient(180deg, ${family.color}40, ${family.color}, ${family.color}60)`,
          }}
        />

        {lineage.map((model, idx) => {
          const isCompared = compareIds.includes(model.id);
          return (
            <div key={model.id} className="relative md:pl-16">
              {/* Spine Generation Node */}
              <div className="hidden md:flex absolute left-0 top-6 flex-col items-center">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-2xl border bg-[#090d18] font-mono text-xs font-bold text-white shadow-lg"
                  style={{
                    borderColor: model.isLandmark ? family.color : 'rgba(255,255,255,0.14)',
                    boxShadow: model.isLandmark ? `0 0 22px -4px ${family.color}aa` : undefined,
                  }}
                >
                  v{idx + 1}
                </div>
              </div>

              {/* Upgrade Bridge Pill between versions */}
              {idx > 0 && (
                <div className="mb-2.5 flex items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-mono font-semibold border"
                    style={{
                      backgroundColor: family.softBg,
                      borderColor: family.borderGlow,
                      color: '#fff',
                    }}
                  >
                    ↑ 跃迁升级 · {model.upgradeFromPrev.bridgeTag}
                  </span>
                  <span className="text-xs text-slate-400 truncate">
                    {model.upgradeFromPrev.headline}
                  </span>
                </div>
              )}

              {/* Version Card */}
              <div className="glass-card rounded-2xl p-5 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  {/* Left: Identity & Highlights */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-mono text-xs font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 rounded-md px-2 py-0.5">
                        {model.releaseDate}
                      </span>
                      <h4 className="font-display text-xl font-bold text-white">{model.name}</h4>
                      {model.isLandmark && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                          <Sparkles className="h-3 w-3" /> 里程碑
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium border ${
                          model.isOpenWeight
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : 'bg-white/5 text-slate-400 border-white/10'
                        }`}
                      >
                        {model.isOpenWeight ? (
                          <Unlock className="h-2.5 w-2.5" />
                        ) : (
                          <Lock className="h-2.5 w-2.5" />
                        )}
                        {model.isOpenWeight ? '开源权重' : '闭源'}
                      </span>
                    </div>

                    <p className="text-sm text-slate-200 leading-relaxed mb-3.5">{model.oneLiner}</p>

                    {/* Specs chips */}
                    <div className="flex flex-wrap items-center gap-2 mb-4 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-1 text-slate-300">
                        <Layers className="h-3 w-3 text-violet-400" />
                        上下文: <strong className="font-mono text-white">{model.contextWindow}</strong>
                      </span>
                      <span className="rounded-lg bg-white/[0.04] border border-white/10 px-2.5 py-1 text-slate-300">
                        架构: <strong className="text-slate-100">{model.architecture}</strong>
                      </span>
                      {model.benchmarks.arenaElo && (
                        <span className="rounded-lg bg-amber-500/10 border border-amber-400/25 px-2.5 py-1 font-mono text-amber-200">
                          Arena {model.benchmarks.arenaElo}
                        </span>
                      )}
                      {model.benchmarks.gpqaDiamond && (
                        <span className="rounded-lg bg-cyan-500/10 border border-cyan-400/25 px-2.5 py-1 font-mono text-cyan-200">
                          GPQA {model.benchmarks.gpqaDiamond}%
                        </span>
                      )}
                    </div>

                    {/* Key Features bullets */}
                    <ul className="space-y-1.5">
                      {model.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: family.color }}
                          />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right: Compact Upgrade Diff Box + Buttons */}
                  <div className="lg:w-[340px] shrink-0 flex flex-col justify-between gap-3">
                    <div className="rounded-xl bg-black/35 border border-white/10 p-3.5 space-y-2">
                      <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                        <span>核心代际升级 Diff</span>
                        {model.upgradeFromPrev.prevModelName && (
                          <span className="font-mono text-[10px] text-slate-500">
                            vs {model.upgradeFromPrev.prevModelName}
                          </span>
                        )}
                      </div>
                      {model.upgradeFromPrev.diffs.slice(0, 3).map((d, i) => (
                        <div key={i} className="text-[11px] rounded-lg bg-white/[0.03] px-2.5 py-1.5">
                          <div className="text-slate-400 text-[10px]">{d.label}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span className="text-slate-500 line-through">{d.before}</span>
                            <ArrowRight className="h-3 w-3 text-cyan-400 shrink-0" />
                            <span className="font-semibold text-white">{d.after}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onSelectModel(model)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-2 text-xs font-semibold text-white transition"
                      >
                        完整档案 <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onToggleCompare(model.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition ${
                          isCompared
                            ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {isCompared ? <Check className="h-3.5 w-3.5" /> : <GitCompare className="h-3.5 w-3.5" />}
                        {isCompared ? '已选' : '对比'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
