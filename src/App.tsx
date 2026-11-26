import React, { useState } from 'react';
import {
  Sparkles,
  ArrowDown,
  Trophy,
  Compass,
  GitBranch,
  GitCompare,
  Cpu,
  Layers,
  Zap,
  Globe,
} from 'lucide-react';
import { ERAS, FAMILY_ORDER } from './data/families';
import { MODELS } from './data/models';
import { EraId, LLMVersion } from './data/types';
import { NeuralCanvas } from './components/NeuralCanvas';
import { EvolutionTimeline } from './components/EvolutionTimeline';
import { DynamicLeaderboard } from './components/DynamicLeaderboard';
import { FamilyLineage } from './components/FamilyLineage';
import { ModelComparator } from './components/ModelComparator';
import { ModelDetailModal } from './components/ModelDetailModal';
import { ParadigmShifts } from './components/ParadigmShifts';

export const App: React.FC = () => {
  const [selectedEra, setSelectedEra] = useState<EraId | 'all'>('all');
  const [activeModel, setActiveModel] = useState<LLMVersion | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([
    'gemini-4',
    'claude-5.5',
    'gpt-6.2',
  ]);

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleSelectEraFromHero = (eraId: EraId) => {
    setSelectedEra((cur) => (cur === eraId ? 'all' : eraId));
    document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-grid-pattern text-slate-100 relative">
      {/* Sticky Translucent Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#05060b]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-2.5 group">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 shadow-lg shadow-cyan-500/25">
              <Cpu className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-display text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                CHRONO·LLM
                <span className="rounded-md bg-cyan-500/15 border border-cyan-400/30 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                  2017–2026
                </span>
              </div>
              <div className="text-[10px] text-slate-400 hidden sm:block">
                大模型演进星图与动态评测观测站
              </div>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
            {[
              { href: '#timeline', label: '演进星图', icon: Compass },
              { href: '#leaderboard', label: '动态评测榜', icon: Trophy },
              { href: '#lineage', label: '家族谱系', icon: GitBranch },
              { href: '#compare', label: '版本对比台', icon: GitCompare },
            ].map((nav) => {
              const Icon = nav.icon;
              return (
                <a
                  key={nav.href}
                  href={nav.href}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
                >
                  <Icon className="h-3.5 w-3.5 text-cyan-400" />
                  {nav.label}
                </a>
              );
            })}
          </nav>

          <a
            href="#compare"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 transition"
          >
            <GitCompare className="h-3.5 w-3.5" />
            对比台
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-400 font-mono text-[11px] font-bold text-slate-950">
              {compareIds.length}
            </span>
          </a>
        </div>
      </header>

      {/* CINEMATIC HERO */}
      <section id="top" className="relative overflow-hidden border-b border-white/[0.06]">
        <NeuralCanvas />

        {/* Radial ambient aurora halos */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full opacity-30 blur-[120px]"
          style={{
            background:
              'radial-gradient(circle, rgba(56,189,248,0.55) 0%, rgba(139,92,246,0.35) 50%, transparent 75%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-14 sm:pt-24 sm:pb-20">
          <div className="mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md mb-6">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              收录截至 2026 年 11 月最新前沿版本 · GPT-6.2 · Claude 5.5 · Gemini 4 · DeepSeek-V4 · Qwen4-Max
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] text-white">
              大模型
              <span className="text-gradient-aurora"> 十年演进星图</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              从 2017 年一篇 Transformer 论文，到 2026 年逼近 97% 博士级推理与百万上下文的自主智能体时代。
              全景呈现七大主流家族的每一次代际跃迁、核心架构突破与随时间激荡的权威评测榜单。
            </p>

            {/* Primary CTA Row */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="#leaderboard"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-600/25 hover:brightness-110 active:scale-[0.98] transition"
              >
                <Trophy className="h-4 w-4" />
                播放动态评测榜演进
              </a>
              <a
                href="#timeline"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/10 transition"
              >
                <Compass className="h-4 w-4 text-cyan-300" />
                探索多轨演进星图
                <ArrowDown className="h-4 w-4 text-slate-400" />
              </a>
            </div>
          </div>

          {/* 4 Monumental Metric Pillars */}
          <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                icon: Globe,
                value: `${FAMILY_ORDER.length} 大家族`,
                label: '全球主流模型谱系',
                sub: 'OpenAI · Claude · Gemini · DeepSeek · Qwen · Meta · Grok',
                accent: 'text-cyan-300',
              },
              {
                icon: Sparkles,
                value: `${MODELS.length} 个版本`,
                label: '核心里程碑深度档案',
                sub: '完整记录每代架构升级与 Before→After 跃迁',
                accent: 'text-violet-300',
              },
              {
                icon: Layers,
                value: '19,531×',
                label: '上下文窗口极限扩张',
                sub: '从 GPT-1 的 512 tokens 跃迁至 Llama 4 Scout 的 10M',
                accent: 'text-emerald-300',
              },
              {
                icon: Zap,
                value: '28% → 97%',
                label: '博士级科学推理跃升',
                sub: 'GPQA Diamond 4 年跨越人类博士专家均值线',
                accent: 'text-amber-300',
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-slate-400">{stat.label}</span>
                    <Icon className={`h-4 w-4 ${stat.accent}`} />
                  </div>
                  <div className={`font-mono text-2xl sm:text-3xl font-extrabold tracking-tight ${stat.accent} tabular-nums`}>
                    {stat.value}
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400 leading-snug">{stat.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Six Defining Eras Strip */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                六大演进纪元 · 点击筛选对应年代星图
              </span>
              {selectedEra !== 'all' && (
                <button
                  onClick={() => setSelectedEra('all')}
                  className="text-xs text-cyan-300 hover:underline"
                >
                  查看全部纪元
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {ERAS.map((era, idx) => {
                const active = selectedEra === era.id;
                return (
                  <button
                    key={era.id}
                    onClick={() => handleSelectEraFromHero(era.id)}
                    className={`group rounded-2xl p-3.5 text-left border transition ${
                      active
                        ? 'bg-white/10 border-cyan-400/60 shadow-lg shadow-cyan-500/10'
                        : 'bg-[#090d18]/75 border-white/[0.07] hover:border-white/20 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="font-mono text-[11px] font-bold"
                        style={{ color: era.accent }}
                      >
                        {era.years}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">0{idx + 1}</span>
                    </div>
                    <div className="text-xs font-bold text-white group-hover:text-cyan-200 transition-colors">
                      {era.title}
                    </div>
                    <div className="mt-1 text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                      {era.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Observatory Sections */}
      <main>
        <EvolutionTimeline
          selectedEra={selectedEra}
          onSelectEra={setSelectedEra}
          onSelectModel={setActiveModel}
          compareIds={compareIds}
        />

        <ParadigmShifts onSelectModel={setActiveModel} />

        <div className="mx-auto max-w-7xl px-6">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>

        <DynamicLeaderboard onSelectModel={setActiveModel} />

        <div className="mx-auto max-w-7xl px-6">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>

        <FamilyLineage
          onSelectModel={setActiveModel}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
        />

        <div className="mx-auto max-w-7xl px-6">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>

        <ModelComparator
          compareIds={compareIds}
          onSetCompareIds={setCompareIds}
          onSelectModel={setActiveModel}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#040509] py-10 mt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-white">CHRONO·LLM</span>
            <span>·</span>
            <span>大模型发展迭代星图与动态评测观测站 (2017–2026)</span>
          </div>
          <div className="text-[11px] text-slate-500">
            基准数据综合自 Arena (LMSYS)、GPQA Diamond、SWE-bench Verified、AIME 及各实验室官方技术报告
          </div>
        </div>
      </footer>

      {/* Glassmorphic Version Detail Drawer */}
      <ModelDetailModal
        model={activeModel}
        onClose={() => setActiveModel(null)}
        onSelectModel={setActiveModel}
        compareIds={compareIds}
        onToggleCompare={handleToggleCompare}
      />
    </div>
  );
};

export default App;
