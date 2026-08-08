import React, {useState} from 'react';
import PlaygroundCard from '../PlaygroundCard';
import {Btn, BtnRow, Message} from '../ui';
import styles from '../playground.module.css';

/**
 * 5.9 节：微调选型向导。
 * 回答四个问题，落到「提示工程 → RAG → LoRA/QLoRA → 全参微调」这道阶梯的某一级。
 * 规则是教学化的经验法则，不是硬性标准——footer 已声明。
 */

type Goal = 'facts' | 'style' | 'skill';
type DataAmt = 'none' | 'some' | 'many';
type Churn = 'fast' | 'slow';
type Hw = 'api' | 'one' | 'many';

const RUNGS = [
  {key: 'prompt', name: '提示工程 + few-shot', cost: '几乎零成本', color: 'var(--viz-s5)'},
  {key: 'rag', name: 'RAG 外挂知识库', cost: '中篇讲的那一套', color: 'var(--viz-s1)'},
  {key: 'lora', name: 'LoRA / QLoRA 微调', cost: '一张卡 + 几小时', color: 'var(--viz-s4)'},
  {key: 'full', name: '全参微调 / 继续预训练', cost: '多卡 + 大数据', color: 'var(--viz-s8)'},
] as const;

type RungKey = (typeof RUNGS)[number]['key'];

const Q = {
  goal: {
    label: '① 你想让模型改变什么？',
    opts: [
      {v: 'facts' as Goal, t: '补充它不知道的事实', d: '公司文档、最新数据、内部条款'},
      {v: 'style' as Goal, t: '固定格式或语气', d: '只输出 JSON、客服口吻、行业术语习惯'},
      {v: 'skill' as Goal, t: '学会一种新任务', d: '特定分类、信息抽取、领域推理'},
    ],
  },
  data: {
    label: '② 手里有多少条标注好的示范？',
    opts: [
      {v: 'none' as DataAmt, t: '没有 / 几十条', d: '还没开始攒数据'},
      {v: 'some' as DataAmt, t: '几百 ~ 几千条', d: '够 LoRA 吃饱了'},
      {v: 'many' as DataAmt, t: '上万条以上', d: '数据不是瓶颈'},
    ],
  },
  churn: {
    label: '③ 这些资料多久变一次？',
    opts: [
      {v: 'fast' as Churn, t: '经常变', d: '每天/每周都有更新'},
      {v: 'slow' as Churn, t: '基本不变', d: '一年改不了几次'},
    ],
  },
  hw: {
    label: '④ 你有什么算力？',
    opts: [
      {v: 'api' as Hw, t: '只能调 API', d: '没有自己的 GPU'},
      {v: 'one' as Hw, t: '一张消费级卡', d: '24 GB 左右'},
      {v: 'many' as Hw, t: '多卡 / 集群', d: '80 GB 卡若干'},
    ],
  },
};

interface Verdict {
  rung: RungKey;
  second?: RungKey;
  why: string;
  avoid: string;
}

function decide(goal: Goal, data: DataAmt, churn: Churn, hw: Hw): Verdict {
  // 规则一（最重要）：要补事实，就该检索，不该微调
  if (goal === 'facts') {
    return {
      rung: 'rag',
      second: churn === 'slow' && data !== 'none' ? 'lora' : undefined,
      why:
        churn === 'fast'
          ? '你要的是「模型不知道的事实」，而且资料还经常变——这正是 RAG 的主场：改知识库比重训一次模型快几个数量级，改完立刻生效。'
          : '你要的是「模型不知道的事实」。即使资料稳定，检索也比微调更划算：答案可溯源、能引用、改错只要改一条文档。微调可以叠加在上面，但它负责的是语气和格式，不是记事实。',
      avoid:
        '别指望靠微调把事实「灌」进模型——2024 年的实证反而发现：在模型没见过的新知识上微调，会让它更容易一本正经地编（幻觉变多）。事实交给检索。',
    };
  }

  // 规则二：数据还没攒够，先把提示词榨干
  if (data === 'none') {
    return {
      rung: 'prompt',
      second: 'rag',
      why:
        '几十条示范喂不饱任何微调——但正好够当 few-shot 例子写进提示词。先把提示工程做到位：说清格式、给三五个范例、必要时上结构化输出约束。这一步免费、当天见效，而且它产出的好样本正是你将来微调的训练数据。',
      avoid: '别拿几十条数据硬做 LoRA：样本太少极易过拟合，模型会把这几十条背下来，换个问法就崩。',
    };
  }

  // 规则三：只能调 API
  if (hw === 'api') {
    return {
      rung: 'prompt',
      second: 'lora',
      why:
        '没有自己的卡，本地微调这条路先关上。好消息是提示工程 + few-shot 通常能吃掉大半需求；真的不够，各家云厂商都提供托管的 LoRA 微调服务——你只上传数据，卡是他们的。',
      avoid: '别为了微调去租一堆卡，除非你已经确认提示工程真的做到头了——大多数「必须微调」的需求，最后都被一个写好的提示词解决了。',
    };
  }

  // 规则四：数据管够 + 有集群，才值得考虑全参
  if (data === 'many' && hw === 'many' && goal === 'skill') {
    return {
      rung: 'full',
      second: 'lora',
      why:
        '上万条数据 + 多卡集群 + 要教一整套新任务能力——这是少数几种全参微调真正能跑赢 LoRA 的情形：任务离底座原本的分布较远时，全参的表达空间确实更大。',
      avoid:
        '即便如此，也建议先用 LoRA 跑一版当基线。很多团队做完 A/B 才发现两者差距不到一个点，而 LoRA 的成本只有零头。别跳过这一步。',
    };
  }

  // 默认：LoRA / QLoRA
  const qlora = hw === 'one';
  return {
    rung: 'lora',
    second: goal === 'skill' && data === 'many' ? 'full' : 'prompt',
    why:
      (goal === 'style'
        ? '要固定格式和语气——这是微调最擅长的事：它改的正是模型的「行为习惯」，而不是知识。'
        : '要教一种新任务，而且数据量够——微调能把任务模式压进参数里，比每次在提示词里解释一遍稳定得多。') +
      (qlora
        ? ' 你只有一张消费级卡，那就走 QLoRA：底座压到 4 位，一张 24 GB 卡微调 7B 绰绰有余。'
        : ' 你有多卡，直接上 bf16 底座的 LoRA，省掉量化那点精度损失。'),
    avoid:
      '别一上来就调秩 r。先用 r = 8 ~ 16 跑通全流程、建好评测集，再回头调参——没有评测集的调参是在碰运气。',
  };
}

export default function FinetuneDecider() {
  const [goal, setGoal] = useState<Goal>('facts');
  const [data, setData] = useState<DataAmt>('some');
  const [churn, setChurn] = useState<Churn>('fast');
  const [hw, setHw] = useState<Hw>('one');

  const v = decide(goal, data, churn, hw);
  const idx = RUNGS.findIndex((r) => r.key === v.rung);
  const secondIdx = v.second ? RUNGS.findIndex((r) => r.key === v.second) : -1;

  const row = <T,>(
    label: string,
    opts: {v: T; t: string; d: string}[],
    cur: T,
    set: (x: T) => void,
  ) => (
    <div style={{marginBottom: 10}}>
      <div style={{fontSize: '0.85rem', fontWeight: 600, marginBottom: 4}}>{label}</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6}}>
        {opts.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            className={styles.btn}
            style={
              o.v === cur
                ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)', textAlign: 'left'}
                : {textAlign: 'left'}
            }
            onClick={() => set(o.v)}
            title={o.d}
          >
            {o.t}
          </button>
        ))}
      </div>
    </div>
  );

  const W = 520;
  const rungH = 40;

  return (
    <PlaygroundCard
      title="该不该微调？四个问题定路线"
      subtitle="这道阶梯从下到上，成本一级比一级高。回答四个问题，看你应该停在哪一级——多数人以为自己需要第 3 级，其实第 1、2 级就够了。"
      footer={
        <>
          💡 要点：这道阶梯的顺序不是随便排的——<b>永远从最便宜的一级开始，确认它不够用了再往上爬</b>。最常见的错误是跳过前两级直接微调：花了几天训出一个模型，才发现问题出在提示词没写清楚，或者根本该用检索。
          <br />
          规则是教学化的经验法则，真实项目还要看延迟预算、数据合规、团队维护能力等因素，别当硬性标准用。
        </>
      }
    >
      {row(Q.goal.label, Q.goal.opts, goal, setGoal)}
      {row(Q.data.label, Q.data.opts, data, setData)}
      {row(Q.churn.label, Q.churn.opts, churn, setChurn)}
      {row(Q.hw.label, Q.hw.opts, hw, setHw)}

      <div className={styles.svgWrap}>
        <svg viewBox={`0 0 ${W} ${RUNGS.length * (rungH + 6) + 6}`} width="100%" role="img" aria-label="微调选型阶梯">
          {[...RUNGS].reverse().map((r, i) => {
            const realIdx = RUNGS.length - 1 - i;
            const isPick = realIdx === idx;
            const isSecond = realIdx === secondIdx;
            const y = i * (rungH + 6) + 3;
            const w = 150 + realIdx * 110;
            return (
              <g key={r.key}>
                <rect
                  x={4}
                  y={y}
                  width={w}
                  height={rungH}
                  rx={5}
                  fill={r.color}
                  opacity={isPick ? 1 : isSecond ? 0.55 : 0.18}
                  stroke={isPick ? 'var(--viz-ink)' : 'none'}
                  strokeWidth={2}
                />
                <text x={16} y={y + 17} fontSize={13} fontWeight={700} fill={isPick || isSecond ? '#fff' : 'var(--viz-ink-2)'}>
                  {realIdx + 1}. {r.name}
                </text>
                <text x={16} y={y + 32} fontSize={10.5} fill={isPick || isSecond ? '#fff' : 'var(--viz-muted)'}>
                  {r.cost}
                </text>
                {isPick && (
                  <text x={w + 14} y={y + rungH / 2 + 5} fontSize={13} fontWeight={700} fill="var(--viz-ink)">
                    ← 你在这里
                  </text>
                )}
                {isSecond && (
                  <text x={w + 14} y={y + rungH / 2 + 5} fontSize={11} fill="var(--viz-ink-2)">
                    ← 可以叠加
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <Message>
        <b>建议：{RUNGS[idx].name}</b>
        <br />
        {v.why}
        <br />
        <span style={{color: 'var(--viz-bad)'}}>⚠️ 常见错误：</span>
        {v.avoid}
      </Message>
    </PlaygroundCard>
  );
}
