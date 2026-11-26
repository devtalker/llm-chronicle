import React, { useEffect } from 'react';
import {
  X,
  ArrowRight,
  Sparkles,
  Cpu,
  Layers,
  GitCompare,
  Check,
  ChevronLeft,
  ChevronRight,
  Unlock,
  Lock,
  Trophy,
  Zap,
} from 'lucide-react';
import { LLMVersion } from '../data/types';
import { FAMILIES } from '../data/families';
import { MODELS } from '../data/models';
import { RadarChart } from './RadarChart';

interface ModelDetailModalProps {
  model: LLMVersion | null;
  onClose: () => void;
  onSelectModel: (model: LLMVersion) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
}

export const ModelDetailModal: React.FC<ModelDetailModalProps> = ({
  model,
  onClose,
  onSelectModel,
  compareIds,
  onToggleCompare,
}) => {
  useEffect(() => {
    if (!model) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [model, onClose]);

  if (!model) return null;

  const family = FAMILIES[model.familyId];
  const familyModels = MODELS.filter((m) => m.familyId === model.familyId).sort((a, b) =>
    a.releaseDate.localeCompare(b.releaseDate)
  );
  const currentIdx = familyModels.findIndex((m) => m.id === model.id);
  const prevInFamily = currentIdx > 0 ? familyModels[currentIdx - 1] : null;
  const nextInFamily = currentIdx < familyModels.length - 1 ? familyModels[currentIdx + 1] : null;
  const isComparing = compareIds.includes(model.id);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm transition-opacity"
      onClick={onClose}
    >
      <aside
        className="relative flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-white/10 bg-[#080b13]/95 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Luminous Accent Strip */}
        <div
          className="h-1 w-full shrink-0"
          style={{
            background: `linear-gradient(90deg, ${family.color}, #38BDF8, ${family.color})`,
          }}
        />

        {/* Sticky Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5 bg-[#0a0e19]/90 backdrop-blur-md">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: family.softBg,
                  color: family.color,
                  border: `1px solid ${family.borderGlow}`,
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: family.color }} />
                {family.lab}
              </span>
              <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                {model.releaseDate}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                  model.isOpenWeight
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-500/10 text-slate-300 border-white/10'
                }`}
              >
                {model.isOpenWeight ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                {model.isOpenWeight ? '开源 / 开放权重' : '闭源 API'}
              </span>
              {model.isLandmark && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/35 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                  <Sparkles className="h-3 w-3" /> 历史里程碑
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold text-white tracking-tight">
              {model.name}
            </h2>
            <p className="mt-1 text-sm text-slate-300 leading-relaxed">{model.oneLiner}</p>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-white transition"
            aria-label="关闭版本详情"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Action Row: Compare + Family Stepper */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => onToggleCompare(model.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition border ${
                isComparing
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
                  : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
              }`}
            >
              {isComparing ? <Check className="h-4 w-4" /> : <GitCompare className="h-4 w-4" />}
              {isComparing ? '已加入对比台' : '加入版本对比台'}
            </button>

            <div className="flex items-center gap-2">
              <button
                disabled={!prevInFamily}
                onClick={() => prevInFamily && onSelectModel(prevInFamily)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                {prevInFamily ? prevInFamily.shortName : '初代'}
              </button>
              <button
                disabled={!nextInFamily}
                onClick={() => nextInFamily && onSelectModel(nextInFamily)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition"
              >
                {nextInFamily ? nextInFamily.shortName : '最新代'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Technical Spec Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 uppercase tracking-wider">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" /> 底层架构与规模
              </div>
              <div className="mt-1.5 text-xs font-semibold text-white leading-snug">
                {model.architecture}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 uppercase tracking-wider">
                <Layers className="h-3.5 w-3.5 text-violet-400" /> 上下文窗口
              </div>
              <div className="mt-1.5 font-mono text-sm font-bold text-white">
                {model.contextWindow}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 uppercase tracking-wider">
                <Zap className="h-3.5 w-3.5 text-amber-400" /> 定位 / 模态
              </div>
              <div className="mt-1.5 text-xs font-medium text-slate-200">
                {model.modalities.join(' · ')}
              </div>
            </div>
          </div>

          {/* Upgrade Diff Section (相比上一代的升级跃迁) */}
          <div
            className="rounded-2xl p-5 border"
            style={{
              background: `linear-gradient(135deg, ${family.softBg}, rgba(15, 23, 42, 0.55))`,
              borderColor: family.borderGlow,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-xs font-bold text-black"
                  style={{ backgroundColor: family.color }}
                >
                  ↑
                </span>
                <h3 className="text-sm font-bold text-white">
                  {model.upgradeFromPrev.prevModelName
                    ? `相比 ${model.upgradeFromPrev.prevModelName} 的核心升级`
                    : '家族初代里程碑突破'}
                </h3>
              </div>
              <span className="rounded-full bg-black/40 border border-white/15 px-2.5 py-0.5 text-[11px] font-mono text-cyan-200">
                {model.upgradeFromPrev.bridgeTag}
              </span>
            </div>
            <p className="text-xs text-slate-200 mb-3.5 leading-relaxed">
              {model.upgradeFromPrev.headline}
            </p>
            <div className="space-y-2">
              {model.upgradeFromPrev.diffs.map((diff, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-[115px_1fr] items-center gap-2 rounded-xl bg-black/35 border border-white/10 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-medium text-slate-400">{diff.label}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-400 line-through decoration-slate-600">
                      {diff.before}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                    <span
                      className={`font-semibold ${
                        diff.highlight ? 'text-white' : 'text-slate-200'
                      }`}
                    >
                      {diff.after}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Highlights & Radar side-by-side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-400" /> 版本特点与关键突破
              </h3>
              <ul className="space-y-2.5">
                {model.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: family.color }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col items-center justify-center">
              <div className="text-xs font-semibold text-slate-300 mb-1 self-start">
                六维能力雷达图
              </div>
              <RadarChart
                size={250}
                series={[
                  {
                    id: model.id,
                    label: model.shortName,
                    color: family.color,
                    scores: model.capabilities,
                  },
                ]}
              />
            </div>
          </div>

          {/* Benchmarks Card */}
          {(model.benchmarks.arenaElo ||
            model.benchmarks.gpqaDiamond ||
            model.benchmarks.sweBench ||
            model.benchmarks.aime) && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-400" /> 核心权威基准表现
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {model.benchmarks.arenaElo !== undefined && (
                  <div className="rounded-xl bg-black/40 border border-white/10 p-3 text-center">
                    <div className="text-[11px] text-slate-400">Arena Elo</div>
                    <div className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                      {model.benchmarks.arenaElo}
                    </div>
                  </div>
                )}
                {model.benchmarks.gpqaDiamond !== undefined && (
                  <div className="rounded-xl bg-black/40 border border-white/10 p-3 text-center">
                    <div className="text-[11px] text-slate-400">GPQA Diamond</div>
                    <div className="mt-1 font-mono text-lg font-bold text-cyan-300 tabular-nums">
                      {model.benchmarks.gpqaDiamond}%
                    </div>
                  </div>
                )}
                {model.benchmarks.sweBench !== undefined && (
                  <div className="rounded-xl bg-black/40 border border-white/10 p-3 text-center">
                    <div className="text-[11px] text-slate-400">SWE-bench</div>
                    <div className="mt-1 font-mono text-lg font-bold text-emerald-300 tabular-nums">
                      {model.benchmarks.sweBench}%
                    </div>
                  </div>
                )}
                {model.benchmarks.aime !== undefined && (
                  <div className="rounded-xl bg-black/40 border border-white/10 p-3 text-center">
                    <div className="text-[11px] text-slate-400">AIME 数学</div>
                    <div className="mt-1 font-mono text-lg font-bold text-violet-300 tabular-nums">
                      {model.benchmarks.aime}%
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
