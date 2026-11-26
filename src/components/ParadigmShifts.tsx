import React from 'react';
import { Atom, ArrowUpRight } from 'lucide-react';
import { MODEL_MAP } from '../data/models';
import { LLMVersion } from '../data/types';

interface ParadigmShiftsProps {
  onSelectModel: (model: LLMVersion) => void;
}

const PARADIGMS = [
  {
    year: '2017–2018',
    tag: '架构起点',
    title: 'Transformer 自注意力革命',
    metric: '并行训练 × 全局依赖',
    desc: '抛弃串行循环神经网络（RNN），纯自注意力机制解锁千亿参数规模扩展的可能。',
    accent: '#94A3B8',
    modelId: 'gpt-1',
  },
  {
    year: '2022',
    tag: '交互觉醒',
    title: 'RLHF 人类意图对齐',
    metric: '2 个月破 1 亿月活',
    desc: '用人类偏好强化学习驯化基座模型，让 AI 从文本续写引擎蜕变为通用对话助手。',
    accent: '#10B981',
    modelId: 'gpt-3.5',
  },
  {
    year: '2024',
    tag: '空间扩张',
    title: 'MLA 压缩与百万上下文',
    metric: 'KV 显存 -93% · 2M 窗口',
    desc: 'Gemini 1.5 突破百万 Token 处理整小时视频，DeepSeek-V2 以 MLA 引爆成本革命。',
    accent: '#3B82F6',
    modelId: 'gemini-1.5-pro',
  },
  {
    year: '2024 Q3',
    tag: '第二定律',
    title: 'Test-Time Compute 慢思考',
    metric: 'AIME 26% → 83%',
    desc: 'OpenAI o1 证明“增加推理思考时间”同样服从缩放定律，首次击穿博士级科学防线。',
    accent: '#A855F7',
    modelId: 'openai-o1',
  },
  {
    year: '2025 Q1',
    tag: '开源震荡',
    title: 'GRPO 纯强化学习开源平权',
    metric: '推理成本直降 1/27',
    desc: 'DeepSeek-R1 以纯 RL 涌现“顿悟时刻”并采用 MIT 协议开源，彻底重塑全球 AI 格局。',
    accent: '#6366F1',
    modelId: 'deepseek-r1',
  },
  {
    year: '2026',
    tag: '前沿范式',
    title: '持久化记忆与自主智能体',
    metric: 'GPQA 97% · SWE 93%',
    desc: 'Gemini 4、GPT-6.2、Claude 5.5 与 DeepSeek-V4 将长程自主执行与记忆架构推至新高度。',
    accent: '#F97316',
    modelId: 'gemini-4',
  },
];

export const ParadigmShifts: React.FC<ParadigmShiftsProps> = ({ onSelectModel }) => {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-12">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Atom className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
            驱动跃迁的六大底层技术范式拐点
          </h3>
        </div>
        <span className="text-xs text-slate-500 hidden sm:inline">点击拐点直达代表模型档案</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {PARADIGMS.map((p, idx) => {
          const target = MODEL_MAP[p.modelId];
          return (
            <button
              key={p.title}
              onClick={() => target && onSelectModel(target)}
              className="group glass-card rounded-2xl p-4 text-left relative overflow-hidden"
            >
              <div
                className="absolute top-0 left-0 h-full w-[3px] opacity-80"
                style={{ backgroundColor: p.accent }}
              />
              <div className="flex items-center justify-between gap-2 mb-2 pl-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-slate-400">
                    0{idx + 1} · {p.year}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: `${p.accent}20`,
                      color: p.accent,
                    }}
                  >
                    {p.tag}
                  </span>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-cyan-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div className="pl-2">
                <h4 className="font-display text-sm font-bold text-white group-hover:text-cyan-100 transition-colors">
                  {p.title}
                </h4>
                <div className="mt-1 font-mono text-[11px] font-semibold text-cyan-300">
                  {p.metric}
                </div>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
