import React, {useMemo, useState} from 'react';
import PlaygroundCard from '../PlaygroundCard';
import {Btn, BtnRow, Message, Stat, StatRow} from '../ui';
import styles from '../playground.module.css';

/**
 * 5.10 节：拒绝采样 / best-of-N。
 *
 * 让模型对同一道题采样 N 个答案，用一把「尺子」（奖励模型或验证器）挑最高分的那条，
 * 当作新的 SFT 数据。核心教学点有两个：
 *   ① 尺子准时，N 越大挑出来的越好——这就是「判断比创作容易」的杠杆；
 *   ② 尺子不准时，N 越大反而越糟——你挑中的是「最会骗尺子的」而不是「最好的」。
 *      这是 Goodhart 定律 / 奖励过优化在数据构造里的形态。
 *
 * 候选池由固定种子的线性同余发生器生成：完全确定，服务端与客户端结果一致（SSR 安全）。
 * 曲线是**精确期望**（对所有大小为 N 的子集求平均），不是单次抽样，所以平滑可读。
 */

const POOL_SIZE = 60;
const MAX_N = 40;
const SEED = 20260808;

interface Cand {
  q: number; // 真实质量 0~100
  n: [number, number, number]; // 三种精度的尺子各自的读数偏差
}

function buildPool(): Cand[] {
  let s = SEED;
  const rnd = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  const gauss = () => {
    let u = 0;
    let v = 0;
    while (u === 0) u = rnd();
    while (v === 0) v = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const out: Cand[] = [];
  for (let i = 0; i < POOL_SIZE; i++) {
    out.push({
      q: Math.max(8, Math.min(95, 50 + gauss() * 15)),
      n: [gauss() * 4, gauss() * 14, gauss() * 35],
    });
  }
  return out;
}

/** E[被选中那条的真实质量]，对所有大小为 N 的子集取平均（精确解） */
function expectedCurve(pool: Cand[], judge: number): number[] {
  const n = pool.length;
  const order = [...pool.keys()].sort((a, b) => pool[b].q + pool[b].n[judge] - (pool[a].q + pool[a].n[judge]));
  const lg = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) lg[i] = lg[i - 1] + Math.log(i);
  const logC = (a: number, b: number) => (b < 0 || b > a ? -Infinity : lg[a] - lg[b] - lg[a - b]);
  const out: number[] = [];
  for (let N = 1; N <= MAX_N; N++) {
    let e = 0;
    for (let r = 0; r < n; r++) {
      const lp = logC(n - r - 1, N - 1) - logC(n, N);
      if (lp > -Infinity) e += pool[order[r]].q * Math.exp(lp);
    }
    out.push(e);
  }
  return out;
}

const JUDGES = [
  {key: 0, name: '🎯 尺子很准', hint: '校准过的奖励模型，或可自动验证的任务（数学题验算、代码跑测试）'},
  {key: 1, name: '🙂 尺子一般', hint: '没怎么校准的奖励模型——大方向对，细节常看走眼'},
  {key: 2, name: '🙈 尺子很差', hint: '拿一个没校准的模型当裁判，或者用了个和任务不匹配的指标'},
];

const COLORS = ['var(--viz-s2)', 'var(--viz-s4)', 'var(--viz-s8)'];

const W = 520;
const H = 200;
const PAD_L = 38;
const PAD_B = 26;
const PAD_T = 10;

export default function RejectionSamplingLab() {
  const [n, setN] = useState(8);
  const [judge, setJudge] = useState(0);

  const pool = useMemo(buildPool, []);
  const curves = useMemo(() => [0, 1, 2].map((j) => expectedCurve(pool, j)), [pool]);

  const baseline = curves[0][0]; // N=1 就是「随便选一个」，三条曲线起点相同
  const poolBest = Math.max(...pool.map((c) => c.q));
  const cur = curves[judge][n - 1];
  const gain = cur - baseline;

  const yMin = 30;
  const yMax = 92;
  const X = (i: number) => PAD_L + (i / (MAX_N - 1)) * (W - PAD_L - 12);
  const Y = (v: number) => PAD_T + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD_T - PAD_B);

  return (
    <PlaygroundCard
      title="拒绝采样：让模型自己写 N 份，挑最好的那份"
      subtitle="同一道题让模型采样 N 个答案，用一把「尺子」给它们打分，只留最高分的那条当训练数据。拖动 N，再换换尺子的精度——注意第三把尺子会发生什么。"
      footer={
        <>
          💡 要点：拒绝采样把 [5.3 节](./03-rlhf.mdx)那个杠杆又用了一次——<b>判断比创作容易</b>。模型「运气好那一次」的水平，明显高于它的平均水平；有一把尺子能把那一次挑出来，就等于凭空造出了比模型平均水准更好的训练数据，再拿去回炉训练。
          <br />
          但这条杠杆<b>完全架在尺子的可靠性上</b>。尺子不准时，N 越大，你挑中的越是「最会骗尺子的那条」而不是「最好的那条」——曲线会掉到连随便选一个都不如。这就是 [5.4 节](./04-ppo.mdx) reward hacking 在数据构造里的形态。
          <br />
          候选池与打分偏差是固定种子生成的教学构造；曲线是<b>精确期望</b>（对所有大小为 N 的子集求平均），不是单次抽样。
        </>
      }
    >
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8}}>
        {JUDGES.map((j) => (
          <button
            key={j.key}
            type="button"
            className={styles.btn}
            style={j.key === judge ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'} : {}}
            onClick={() => setJudge(j.key)}
          >
            {j.name}
          </button>
        ))}
      </div>
      <div style={{fontSize: '0.78rem', color: 'var(--viz-muted)', marginBottom: 8}}>{JUDGES[judge].hint}</div>

      <label className={styles.sliderRow}>
        <span className={styles.sliderLabel}>采样份数 N</span>
        <input type="range" min={1} max={MAX_N} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} />
        <span className={styles.sliderValue}>{n} 份</span>
      </label>

      <StatRow>
        <Stat label="选中答案的真实质量" value={<span style={{color: COLORS[judge]}}>{cur.toFixed(1)}</span>} />
        <Stat
          label="比「随便选一份」"
          value={
            <span style={{color: gain > 0 ? 'var(--viz-good)' : 'var(--viz-bad)'}}>
              {gain >= 0 ? '+' : ''}
              {gain.toFixed(1)}
            </span>
          }
        />
        <Stat label="采样成本" value={`${n} 倍`} />
        <Stat label="池中最好的那份" value={poolBest.toFixed(1)} />
      </StatRow>

      <div className={styles.svgWrap}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="best-of-N 曲线：选中答案的真实质量随 N 变化">
          {[30, 45, 60, 75, 90].map((v) => (
            <g key={v}>
              <line x1={PAD_L} y1={Y(v)} x2={W - 12} y2={Y(v)} stroke="var(--viz-grid)" strokeWidth={1} />
              <text x={PAD_L - 6} y={Y(v) + 4} fontSize={10} textAnchor="end" fill="var(--viz-muted)">
                {v}
              </text>
            </g>
          ))}
          {/* 「随便选一份」基线 */}
          <line x1={PAD_L} y1={Y(baseline)} x2={W - 12} y2={Y(baseline)} stroke="var(--viz-muted)" strokeWidth={1.5} strokeDasharray="5 4" />
          <text x={W - 14} y={Y(baseline) - 5} fontSize={10} textAnchor="end" fill="var(--viz-muted)">
            随便选一份（{baseline.toFixed(0)}）
          </text>

          {curves.map((c, j) => (
            <polyline
              key={j}
              points={c.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}
              fill="none"
              stroke={COLORS[j]}
              strokeWidth={j === judge ? 2.6 : 1.2}
              opacity={j === judge ? 1 : 0.3}
            />
          ))}
          <circle cx={X(n - 1)} cy={Y(cur)} r={5} fill={COLORS[judge]} />

          {[1, 10, 20, 30, 40].map((v) => (
            <text key={v} x={X(v - 1)} y={H - 8} fontSize={10} textAnchor="middle" fill="var(--viz-muted)">
              {v}
            </text>
          ))}
          <text x={(W + PAD_L) / 2} y={H - 0} fontSize={10} textAnchor="middle" fill="var(--viz-muted)">
            采样份数 N
          </text>
        </svg>
      </div>

      <Message>
        {judge === 0 && (
          <>
            <b>尺子很准时，这是一台印钞机。</b>N 从 1 加到 {MAX_N}，选中答案的真实质量从 {baseline.toFixed(1)} 涨到{' '}
            {curves[0][MAX_N - 1].toFixed(1)}——<b>模型本身一个参数都没变</b>，你只是把它「运气好那一次」筛了出来。
            把这些筛出来的答案当作新的示范数据回炉训练，模型的平均水平就被拉到了接近它「最好那一次」的位置。
            数学和代码之所以是这套方法的主场，正因为它们的尺子几乎完美：答案能验算、代码能跑测试（[5.5 节](./05-dpo-grpo.mdx)的 RLVR 同源）。
          </>
        )}
        {judge === 1 && (
          <>
            <b>尺子一般时，杠杆还在，但打了折。</b>同样的 N，选出来的质量比用准尺子低一截——中间那些「看着不错实则一般」的答案会混进来。
            实践中这意味着：<b>与其把算力砸在加大 N 上，不如先花力气把尺子校准</b>（[7.5 节](../07-evaluation/05-llm-judge.mdx)讲的那套裁判校准，在这里同样适用）。
          </>
        )}
        {judge === 2 && (
          <>
            <span style={{color: 'var(--viz-bad)'}}>
              <b>⚠️ 看这条红线：它先涨了一点，然后一路掉到基线以下。</b>
            </span>
            <br />
            N = {n} 时选中答案的真实质量是 <b>{cur.toFixed(1)}</b>，而「闭着眼随便选一份」是 {baseline.toFixed(1)}——
            <b style={{color: 'var(--viz-bad)'}}>你花了 {n} 倍的采样成本，得到的东西比不筛还差。</b>
            <br />
            原因不难理解：N 越大，你越有机会遇到「真实质量平平、但恰好把尺子骗得很高」的那一条。**尺子的噪声越大，这种样本越容易在竞争中胜出**。
            这就是古德哈特定律——一旦某个指标被当成筛选目标，它就不再是个好指标。
            <br />
            实践含义很硬：<b>没有可靠的尺子，就别做拒绝采样</b>。宁可用小 N，也不要用大 N 配一把烂尺子——后者是在系统性地往训练数据里掺毒。
          </>
        )}
      </Message>
    </PlaygroundCard>
  );
}
