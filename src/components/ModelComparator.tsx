import React from 'react';
import { GitCompare, Plus, X, Crown, Sparkles } from 'lucide-react';
import { FAMILIES } from '../data/families';
import { MODEL_MAP, MODELS } from '../data/models';
import { LLMVersion } from '../data/types';
import { RadarChart } from './RadarChart';

interface ModelComparatorProps {
  compareIds: string[];
  onSetCompareIds: (ids: string[]) => void;
  onSelectModel: (model: LLMVersion) => void;
}

const PRESETS: { label: string; desc: string; ids: string[] }[] = [
  {
    label: '2026 巅峰三强',
    desc: 'Gemini 4 vs Claude 5.5 vs GPT-6.2',
    ids: ['gemini-4', 'claude-5.5', 'gpt-6.2'],
  },
  {
    label: '跨时代降维打击',
    desc: 'ChatGPT → o1 → GPT-6.2',
    ids: ['gpt-3.5', 'openai-o1', 'gpt-6.2'],
  },
  {
    label: '开源逆袭三部曲',
    desc: 'LLaMA 1 → DeepSeek-R1 → DeepSeek-V4',
    ids: ['llama-1', 'deepseek-r1', 'deepseek-v4'],
  },
  {
    label: '中国双雄 2026',
    desc: 'DeepSeek-V4 vs Qwen4-Max vs Gemini 4',
    ids: ['deepseek-v4', 'qwen-4-max', 'gemini-4'],
  },
];

// Logarithmic scale for context window bars (512 -> 10M)
function contextLogPct(tokens: number): number {
  const minLog = Math.log10(512);
  const maxLog = Math.log10(10_000_000);
  const curLog = Math.log10(Math.max(512, tokens));
  return Math.max(6, Math.min(100, ((curLog - minLog) / (maxLog - minLog)) * 100));
}

export const ModelComparator: React.FC<ModelComparatorProps> = ({
  compareIds,
  onSetCompareIds,
  onSelectModel,
}) => {
  const selectedModels = compareIds
    .map((id) => MODEL_MAP[id])
    .filter((m): m is LLMVersion => Boolean(m));

  // Use distinct slot colors when two or more selected models share the same lab
  const hasDuplicateLab =
    new Set(selectedModels.map((m) => m.familyId)).size < selectedModels.length;
  const SLOT_PALETTE = ['#38BDF8', '#F59E0B', '#EC4899'];
  const getSlotColor = (m: LLMVersion, idx: number) =>
    hasDuplicateLab ? SLOT_PALETTE[idx % SLOT_PALETTE.length] : FAMILIES[m.familyId].color;

  const handleReplaceSlot = (slotIdx: number, newId: string) => {
    const next = [...compareIds];
    next[slotIdx] = newId;
    // Deduplicate while keeping order
    onSetCompareIds(Array.from(new Set(next)).slice(0, 3));
  };

  const handleRemoveSlot = (id: string) => {
    if (compareIds.length <= 1) return;
    onSetCompareIds(compareIds.filter((x) => x !== id));
  };

  const handleAddSlot = () => {
    if (compareIds.length >= 3) return;
    const candidate = MODELS.find((m) => !compareIds.includes(m.id) && m.year === 2026) || MODELS[0];
    onSetCompareIds([...compareIds, candidate.id]);
  };

  const bestArena = Math.max(...selectedModels.map((m) => m.benchmarks.arenaElo ?? 0));
  const bestGpqa = Math.max(...selectedModels.map((m) => m.benchmarks.gpqaDiamond ?? 0));
  const bestSwe = Math.max(...selectedModels.map((m) => m.benchmarks.sweBench ?? 0));
  const bestAime = Math.max(...selectedModels.map((m) => m.benchmarks.aime ?? 0));
  const bestCtx = Math.max(...selectedModels.map((m) => m.contextTokens));

  return (
    <section id="compare" className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 mb-3">
            <GitCompare className="h-3.5 w-3.5" />
            CROSS-GENERATION COMPARATOR
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            跨代 / 跨家族版本对比台
          </h2>
          <p className="mt-2 text-sm text-slate-400 max-w-2xl">
            任选最多 3 个不同年代或不同家族的大模型，以叠加六维雷达图与对数上下文标尺直观感受十年智力的指数级跃迁。
          </p>
        </div>

        {/* Preset Matchups */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => onSetCompareIds(p.ids)}
              className="rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/10 hover:border-cyan-400/40 px-3 py-2 text-left transition"
            >
              <div className="text-xs font-bold text-white flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-cyan-400" />
                {p.label}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{p.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Comparison Surface */}
      <div className="glass-panel rounded-3xl p-5 sm:p-7">
        {/* Model Slot Pickers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {selectedModels.map((model, idx) => {
            const slotColor = getSlotColor(model, idx);
            return (
              <div
                key={`${model.id}-${idx}`}
                className="relative rounded-2xl border p-4 bg-[#0b101d]/90"
                style={{ borderColor: `${slotColor}70` }}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: slotColor, boxShadow: `0 0 8px ${slotColor}` }}
                    />
                    对比位 #{idx + 1}
                  </span>
                  {selectedModels.length > 1 && (
                    <button
                      onClick={() => handleRemoveSlot(model.id)}
                      className="rounded-lg p-1 text-slate-500 hover:bg-white/10 hover:text-white transition"
                      aria-label="移除对比模型"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={model.id}
                  onChange={(e) => handleReplaceSlot(idx, e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs font-bold text-white focus:border-cyan-400 focus:outline-none"
                >
                  {MODELS.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-[#0b101d] text-white">
                      [{FAMILIES[opt.familyId].lab}] {opt.name} ({opt.releaseDate})
                    </option>
                  ))}
                </select>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-mono">{model.releaseDate}</span>
                  <button
                    onClick={() => onSelectModel(model)}
                    className="text-cyan-300 hover:underline"
                  >
                    查看档案 →
                  </button>
                </div>
              </div>
            );
          })}

          {selectedModels.length < 3 && (
            <button
              onClick={handleAddSlot}
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] hover:bg-white/[0.05] hover:border-cyan-400/40 p-6 text-slate-400 hover:text-cyan-200 transition"
            >
              <Plus className="h-6 w-6" />
              <span className="text-xs font-semibold">添加第 {selectedModels.length + 1} 个对比模型</span>
            </button>
          )}
        </div>

        {/* Visual Comparison Grid: Radar + Metrics Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          {/* Overlaid Radar */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/30 p-5">
            <div className="text-xs font-bold text-slate-300 mb-2 self-start">
              六维综合能力叠加雷达图
            </div>
            <RadarChart
              size={300}
              series={selectedModels.map((m, idx) => ({
                id: m.id,
                label: m.shortName,
                color: getSlotColor(m, idx),
                scores: m.capabilities,
              }))}
            />
          </div>

          {/* Detailed Diff Matrix */}
          <div className="lg:col-span-7 space-y-4">
            {/* Context Window Logarithmic Bars */}
            <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-white">上下文窗口容量（对数尺）</span>
                <span className="font-mono text-[10px] text-slate-500">512 → 10M tokens</span>
              </div>
              <div className="space-y-2.5">
                {selectedModels.map((m, idx) => {
                  const slotColor = getSlotColor(m, idx);
                  const isBest = m.contextTokens === bestCtx && selectedModels.length > 1;
                  return (
                    <div key={m.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-200">{m.name}</span>
                        <span className="font-mono font-bold text-white flex items-center gap-1">
                          {isBest && <Crown className="h-3.5 w-3.5 text-amber-400" />}
                          {m.contextWindow}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${contextLogPct(m.contextTokens)}%`,
                            backgroundColor: slotColor,
                            boxShadow: `0 0 12px ${slotColor}88`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Structured Benchmark & Spec Table */}
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/30">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.03]">
                    <th className="py-3 px-4 font-semibold text-slate-400 w-32">维度</th>
                    {selectedModels.map((m, idx) => (
                      <th key={m.id} className="py-3 px-4 font-bold text-white">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: getSlotColor(m, idx) }}
                          />
                          <span className="truncate">{m.shortName}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">发布时间</td>
                    {selectedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 font-mono text-slate-200">
                        {m.releaseDate}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">底层架构</td>
                    {selectedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 text-slate-200">
                        {m.architecture}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">权重策略</td>
                    {selectedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            m.isOpenWeight
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {m.isOpenWeight ? '开源 / 开放权重' : '闭源 API'}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">Arena Elo</td>
                    {selectedModels.map((m) => {
                      const val = m.benchmarks.arenaElo;
                      const win = val && val === bestArena && selectedModels.length > 1;
                      return (
                        <td
                          key={m.id}
                          className={`py-2.5 px-4 font-mono tabular-nums ${
                            win ? 'font-extrabold text-amber-300' : 'text-slate-200'
                          }`}
                        >
                          {val ?? '—'} {win && '👑'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">GPQA Diamond</td>
                    {selectedModels.map((m) => {
                      const val = m.benchmarks.gpqaDiamond;
                      const win = val && val === bestGpqa && selectedModels.length > 1;
                      return (
                        <td
                          key={m.id}
                          className={`py-2.5 px-4 font-mono tabular-nums ${
                            win ? 'font-extrabold text-cyan-300' : 'text-slate-200'
                          }`}
                        >
                          {val !== undefined ? `${val}%` : '—'} {win && '👑'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">SWE-bench</td>
                    {selectedModels.map((m) => {
                      const val = m.benchmarks.sweBench;
                      const win = val && val === bestSwe && selectedModels.length > 1;
                      return (
                        <td
                          key={m.id}
                          className={`py-2.5 px-4 font-mono tabular-nums ${
                            win ? 'font-extrabold text-emerald-300' : 'text-slate-200'
                          }`}
                        >
                          {val !== undefined ? `${val}%` : '—'} {win && '👑'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">AIME 数学</td>
                    {selectedModels.map((m) => {
                      const val = m.benchmarks.aime;
                      const win = val && val === bestAime && selectedModels.length > 1;
                      return (
                        <td
                          key={m.id}
                          className={`py-2.5 px-4 font-mono tabular-nums ${
                            win ? 'font-extrabold text-violet-300' : 'text-slate-200'
                          }`}
                        >
                          {val !== undefined ? `${val}%` : '—'} {win && '👑'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 text-slate-400">标志性升级</td>
                    {selectedModels.map((m) => (
                      <td key={m.id} className="py-2.5 px-4 text-cyan-200 font-medium">
                        {m.upgradeFromPrev.bridgeTag}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
