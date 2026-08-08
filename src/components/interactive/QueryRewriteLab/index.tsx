import React, {useState} from 'react';
import PlaygroundCard from '../PlaygroundCard';
import {Message} from '../ui';
import {RAG_PASSAGES, simFromPos, type Passage} from '@site/src/data/ragCorpus';
import styles from '../playground.module.css';

/**
 * K3.3 节：查询改写四种玩法。
 * 复用 K1/K3/K4 的共享语料（小网店知识库），坐标口径与 simFromPos 一致，
 * 让读者能把这里的结果和三路检索擂台对上。
 *
 * 四个场景刻意包含一个「改写把意思改坏了」的反例——改写不是免费的。
 */

const TOP_K = 3;

interface Variant {
  q: string;
  pos: [number, number];
}

interface Scene {
  key: string;
  tab: string;
  problem: string;
  original: Variant;
  strategy: string;
  rewritten: Variant[];
  /** 这条查询真正该命中的段落 */
  target: string[];
  good: boolean;
  note: string;
}

const SCENES: Scene[] = [
  {
    key: 'clarify',
    tab: '① 口语太省略',
    problem: '用户打字很省，「能退吗」三个字里一个可检索的词都没有——它离知识库里任何一段都不近，检索只能瞎排。',
    original: {q: '能退吗', pos: [1, 0]},
    strategy: '澄清改写：把口语补成完整、带关键词的检索式',
    rewritten: [{q: '七天无理由退货的条件和政策', pos: [-6.8, 5.2]}],
    target: ['p1'],
    good: true,
    note: '最基础也最有效的一种。补全的是**检索需要的词**，不是让问题变长——「七天」「无理由」「退货」「政策」每一个都在往正确的那片区域靠。',
  },
  {
    key: 'split',
    tab: '② 一句问两件事',
    problem: '「苹果多少钱、包邮吗」问了两件事：商品信息和运费规则。它们在知识库里是两段完全不相干的文字，单个查询点只能落在两者中间——哪边都够不着。',
    original: {q: '苹果多少钱包邮吗', pos: [0.2, 3.5]},
    strategy: '拆分：一个复合问题拆成多个子查询，各查各的再合并',
    rewritten: [
      {q: '冰糖心苹果 价格 规格', pos: [0, 7.6]},
      {q: '满多少包邮 运费规则', pos: [-5.5, -6.0]},
    ],
    target: ['p10', 'p4'],
    good: true,
    note: '复合问题是 RAG 的常见死法：**答案分散在多段里，而检索只给你一个查询点**。拆开之后各自命中，再把结果合并交给模型。这也是[中篇 K7.2](../07-frontier/02-agentic-rag.mdx) Agentic RAG 的雏形——只不过那里是让模型自己决定拆几次。',
  },
  {
    key: 'hyde',
    tab: '③ 问句 ≠ 答句',
    problem: '「攒的分有什么用」是个口语问句。而知识库里那段是陈述句：「每消费 1 元累计 1 积分，100 积分可抵 1 元」。**问句和答句的写法差得远，向量上未必挨得近。**',
    original: {q: '攒的分有什么用', pos: [2.0, 0.5]},
    strategy: 'HyDE：先让模型编一个「假答案」，拿假答案去检索',
    rewritten: [{q: '（假答案）消费可累计积分，积分能按比例抵扣现金使用。', pos: [7.0, -6.1]}],
    target: ['p8'],
    good: true,
    note: 'HyDE（Hypothetical Document Embeddings）的反直觉之处：**那个假答案的事实可以是错的，不影响效果**。它只负责把查询点挪到「答案该在的那片区域」——用答案去找答案，比用问题去找答案更准。',
  },
  {
    key: 'harm',
    tab: '④ 改坏了（反例）',
    problem: '「苹果什么时候发货」——用户问的是水果。这个问题本来就检索得很好，不需要改写。',
    original: {q: '苹果什么时候发货', pos: [0.3, 6.0]},
    strategy: '改写器自作聪明：把「苹果」补成了「苹果手机」',
    rewritten: [{q: '苹果手机 X9 Pro 发货时间', pos: [2.4, -8.0]}],
    target: ['p10'],
    good: false,
    note: '改写不是免费的。它多一次模型调用（**延迟和成本都上去了**），而且**它可能把对的问题改错**——这里一个「手机」二字就把查询从水果区拽到了配件区，原本排第一的答案彻底消失。所以改写要有开关、要能回退，也要进[评测](../06-evaluation/index.md)。',
  },
];

function topK(pos: [number, number]): {p: Passage; s: number}[] {
  return RAG_PASSAGES.map((p) => ({p, s: simFromPos(pos, p.pos)}))
    .sort((a, b) => b.s - a.s)
    .slice(0, TOP_K);
}

/** 多路查询：按最大相似度合并 */
function mergeTopK(vs: Variant[]): {p: Passage; s: number}[] {
  const best = new Map<string, number>();
  for (const v of vs) {
    for (const p of RAG_PASSAGES) {
      const s = simFromPos(v.pos, p.pos);
      if (s > (best.get(p.id) ?? -1)) best.set(p.id, s);
    }
  }
  return RAG_PASSAGES.map((p) => ({p, s: best.get(p.id)!}))
    .sort((a, b) => b.s - a.s)
    .slice(0, TOP_K);
}

const W = 300;
const SPAN = 11; // 坐标范围约 -11~11
const X = (v: number) => ((v + SPAN) / (2 * SPAN)) * W;
const Y = (v: number) => ((SPAN - v) / (2 * SPAN)) * W;

export default function QueryRewriteLab() {
  const [sk, setSk] = useState('clarify');
  const sc = SCENES.find((s) => s.key === sk)!;

  const before = topK(sc.original.pos);
  const after = mergeTopK(sc.rewritten);

  const hitBefore = sc.target.filter((t) => before.some((r) => r.p.id === t));
  const hitAfter = sc.target.filter((t) => after.some((r) => r.p.id === t));

  const list = (rows: {p: Passage; s: number}[], label: string) => (
    <div style={{flex: 1, minWidth: 200}}>
      <div style={{fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, color: 'var(--viz-ink-2)'}}>{label}</div>
      {rows.map((r, i) => {
        const isTarget = sc.target.includes(r.p.id);
        return (
          <div
            key={r.p.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.82rem',
              padding: '2px 4px',
              borderRadius: 4,
              background: isTarget ? 'var(--ifm-color-emphasis-100)' : 'transparent',
            }}
          >
            <span style={{color: 'var(--viz-muted)', minWidth: '1.2em'}}>{i + 1}</span>
            <span style={{flex: 1, fontWeight: isTarget ? 700 : 400}}>
              {isTarget && '🎯 '}
              {r.p.title}
            </span>
            <span style={{fontFamily: 'var(--ifm-font-family-monospace)', color: 'var(--viz-muted)'}}>
              {(r.s * 100).toFixed(0)}%
            </span>
          </div>
        );
      })}
    </div>
  );

  return (
    <PlaygroundCard
      title="查询改写：先把问题问对"
      subtitle="前两节都在优化「怎么找」。这一节换个思路：用户递过来的那句话，本身可能就不适合拿去检索。四个场景，逐个点开看改写前后的差别。"
      footer={
        <>
          💡 要点：检索的质量上限，一半取决于**查询本身**。用户的原话是说给人听的，不是写给检索器的——中间加一步改写，往往比换更好的嵌入模型见效快。
          <br />
          但它不免费：每次改写都要多调一次模型（延迟 + 成本），而且**改写器自己也会犯错**（场景 ④）。所以它要有开关、要能回退、要进评测——别当成无脑加分项。
          <br />
          语料和坐标沿用 [K1/K3/K4](./01-keyword-search.mdx) 的同一套小网店知识库，两维「语义坐标」是真实高维空间的概念缩影。
        </>
      }
    >
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10}}>
        {SCENES.map((s) => (
          <button
            key={s.key}
            type="button"
            className={styles.btn}
            style={s.key === sk ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'} : {}}
            onClick={() => setSk(s.key)}
          >
            {s.tab}
          </button>
        ))}
      </div>

      <div style={{fontSize: '0.86rem', marginBottom: 8}}>{sc.problem}</div>

      <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-start'}}>
        <div className={styles.svgWrap} style={{flex: '0 0 auto', maxWidth: 320}}>
          <svg viewBox={`0 0 ${W} ${W}`} width="100%" role="img" aria-label="查询在语义空间里的位置变化">
            {RAG_PASSAGES.map((p) => {
              const isTarget = sc.target.includes(p.id);
              return (
                <circle
                  key={p.id}
                  cx={X(p.pos[0])}
                  cy={Y(p.pos[1])}
                  r={isTarget ? 6 : 4}
                  fill={isTarget ? 'var(--viz-s2)' : 'var(--viz-grid)'}
                  stroke={isTarget ? 'var(--viz-s2)' : 'none'}
                >
                  <title>{`${p.title}：${p.text}`}</title>
                </circle>
              );
            })}
            {sc.rewritten.map((v, i) => (
              <line
                key={i}
                x1={X(sc.original.pos[0])}
                y1={Y(sc.original.pos[1])}
                x2={X(v.pos[0])}
                y2={Y(v.pos[1])}
                stroke={sc.good ? 'var(--viz-s1)' : 'var(--viz-bad)'}
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
            ))}
            <circle
              cx={X(sc.original.pos[0])}
              cy={Y(sc.original.pos[1])}
              r={6}
              fill="none"
              stroke="var(--viz-muted)"
              strokeWidth={2}
            />
            <text x={X(sc.original.pos[0]) + 9} y={Y(sc.original.pos[1]) + 4} fontSize={10} fill="var(--viz-muted)">
              原始
            </text>
            {sc.rewritten.map((v, i) => (
              <g key={i}>
                <circle cx={X(v.pos[0])} cy={Y(v.pos[1])} r={6} fill={sc.good ? 'var(--viz-s1)' : 'var(--viz-bad)'} />
                <text
                  x={X(v.pos[0]) + 9}
                  y={Y(v.pos[1]) + 4}
                  fontSize={10}
                  fill={sc.good ? 'var(--viz-s1)' : 'var(--viz-bad)'}
                >
                  改写{sc.rewritten.length > 1 ? ` ${i + 1}` : ''}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div style={{flex: 1, minWidth: 240}}>
          <div style={{fontSize: '0.8rem', color: 'var(--viz-ink-2)', marginBottom: 6}}>
            <b>策略：</b>
            {sc.strategy}
          </div>
          <div style={{marginBottom: 6, fontSize: '0.82rem'}}>
            <span style={{color: 'var(--viz-muted)'}}>原始：</span>「{sc.original.q}」
            <br />
            {sc.rewritten.map((v, i) => (
              <span key={i}>
                <span style={{color: sc.good ? 'var(--viz-s1)' : 'var(--viz-bad)'}}>
                  改写{sc.rewritten.length > 1 ? ` ${i + 1}` : ''}：
                </span>
                「{v.q}」
                <br />
              </span>
            ))}
          </div>
          <div style={{display: 'flex', gap: 14, flexWrap: 'wrap'}}>
            {list(before, `改写前 top-${TOP_K}`)}
            {list(after, `改写后 top-${TOP_K}`)}
          </div>
        </div>
      </div>

      <Message>
        {sc.good ? (
          <>
            <span style={{color: 'var(--viz-good)'}}>
              ✅ 目标段落：改写前命中 {hitBefore.length}/{sc.target.length}，改写后命中 {hitAfter.length}/{sc.target.length}
            </span>
            <br />
          </>
        ) : (
          <>
            <span style={{color: 'var(--viz-bad)'}}>
              ❌ 改写前本来命中 {hitBefore.length}/{sc.target.length}，改写后只剩 {hitAfter.length}/{sc.target.length}
            </span>
            <br />
          </>
        )}
        {sc.note}
      </Message>
    </PlaygroundCard>
  );
}
