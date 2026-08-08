import React, {useState} from 'react';
import PlaygroundCard from '../PlaygroundCard';
import {Btn, BtnRow, Message, Stat, StatRow} from '../ui';
import styles from '../playground.module.css';

/**
 * 7.5 节：评测分数的误差棒。
 *
 * 把「一个分数」变成「一段区间」。全部用正态近似（Miller 2024 的口径）：
 *   SE(p) = sqrt(p(1-p)/n)，95% CI = p ± 1.96·SE
 *   差值：Var(A-B) = Var(A) + Var(B) - 2ρ·SE_A·SE_B
 *   配对设计（同一批题目考两个模型）取 ρ = 1/3，对应「方差降三分之一」的经验值。
 *   所需样本量：n = (z_{α/2} + z_β)² · V / δ²，双侧 α=0.05、power=80%。
 */

const Z95 = 1.96;
const Z80 = 0.8416; // 80% power
const RHO = 1 / 3; // 配对设计的典型相关系数

const N_MIN = 20;
const N_MAX = 5000;
const logMap = (t: number) => N_MIN * Math.pow(N_MAX / N_MIN, t / 100);
const logInv = (v: number) => (100 * Math.log(v / N_MIN)) / Math.log(N_MAX / N_MIN);

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const pp = (x: number) => `${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)} pp`;

export default function EvalStats() {
  const [n, setN] = useState(100);
  const [pa, setPa] = useState(0.72);
  const [pb, setPb] = useState(0.75);
  const [paired, setPaired] = useState(false);

  const N = Math.round(n);
  const seA = Math.sqrt((pa * (1 - pa)) / N);
  const seB = Math.sqrt((pb * (1 - pb)) / N);
  const d = pb - pa;

  const varD = paired ? seA * seA + seB * seB - 2 * RHO * seA * seB : seA * seA + seB * seB;
  const seD = Math.sqrt(Math.max(varD, 1e-12));
  const half = Z95 * seD;
  const sig = Math.abs(d) > half;

  // 要检出当前这个差距，需要多少题
  const vPer = paired
    ? pa * (1 - pa) + pb * (1 - pb) - 2 * RHO * Math.sqrt(pa * (1 - pa) * pb * (1 - pb))
    : pa * (1 - pa) + pb * (1 - pb);
  const nNeed = d === 0 ? Infinity : Math.ceil(((Z95 + Z80) ** 2 * vPer) / (d * d));

  // ---- 画误差棒 ----
  const W = 480;
  const H = 118;
  const padL = 46;
  const padR = 14;
  const lo = Math.max(0, Math.min(pa - 3 * seA, pb - 3 * seB));
  const hi = Math.min(1, Math.max(pa + 3 * seA, pb + 3 * seB));
  const span = Math.max(hi - lo, 0.02);
  const X = (p: number) => padL + ((p - lo) / span) * (W - padL - padR);

  const bar = (label: string, p: number, se: number, y: number, color: string) => (
    <g>
      <text x={0} y={y + 4} fontSize={12} fontWeight={700} fill="var(--viz-ink)">
        {label}
      </text>
      <line x1={X(Math.max(p - Z95 * se, lo))} y1={y} x2={X(Math.min(p + Z95 * se, hi))} y2={y} stroke={color} strokeWidth={3} />
      <line x1={X(Math.max(p - Z95 * se, lo))} y1={y - 6} x2={X(Math.max(p - Z95 * se, lo))} y2={y + 6} stroke={color} strokeWidth={2} />
      <line x1={X(Math.min(p + Z95 * se, hi))} y1={y - 6} x2={X(Math.min(p + Z95 * se, hi))} y2={y + 6} stroke={color} strokeWidth={2} />
      <circle cx={X(p)} cy={y} r={4.5} fill={color} />
      <text x={X(p)} y={y - 12} fontSize={11} textAnchor="middle" fill="var(--viz-ink-2)">
        {pct(p)}
      </text>
    </g>
  );

  const ticks = [lo, lo + span / 2, hi];

  return (
    <PlaygroundCard
      title="误差棒计算器：这个差距是真的吗"
      subtitle="两个模型在你的评测集上分别考了 72 分和 75 分。B 更好吗？拖动「题目数量」看看那两根误差棒什么时候才分得开。"
      footer={
        <>
          💡 要点：评测分数是<b>抽样估计</b>，不是精确测量。一个 100 题的评测集，95% 置信区间大约是 ±9 个百分点——两个模型差 3 分，在统计上什么都说明不了。
          <br />
          省样本最有效的一招是<b>配对设计</b>：让两个模型考同一批题，而不是各考各的。同一道题的难易对两边同时起作用，这部分波动在做差时被抵消掉，方差直接降约三分之一。
          <br />
          口径：正态近似，$SE=\sqrt{'{'}p(1-p)/n{'}'}$，95% 置信区间取 ±1.96·SE；所需样本量按双侧 α=0.05、把握度 80% 计；配对相关系数取 1/3。题目之间若成组（同一篇材料出多道题）还要用聚类标准误，实际区间会更宽。
        </>
      }
    >
      <label className={styles.sliderRow}>
        <span className={styles.sliderLabel}>题目数量 n</span>
        <input type="range" min={0} max={100} step={0.5} value={logInv(n)} onChange={(e) => setN(logMap(Number(e.target.value)))} />
        <span className={styles.sliderValue}>{N.toLocaleString()} 题</span>
      </label>
      <label className={styles.sliderRow}>
        <span className={styles.sliderLabel}>模型 A 得分</span>
        <input type="range" min={1} max={99} step={1} value={Math.round(pa * 100)} onChange={(e) => setPa(Number(e.target.value) / 100)} />
        <span className={styles.sliderValue}>{pct(pa)}</span>
      </label>
      <label className={styles.sliderRow}>
        <span className={styles.sliderLabel}>模型 B 得分</span>
        <input type="range" min={1} max={99} step={1} value={Math.round(pb * 100)} onChange={(e) => setPb(Number(e.target.value) / 100)} />
        <span className={styles.sliderValue}>{pct(pb)}</span>
      </label>

      <BtnRow>
        <Btn primary={!paired} onClick={() => setPaired(false)}>
          各考各的题
        </Btn>
        <Btn primary={paired} onClick={() => setPaired(true)}>
          配对：考同一批题
        </Btn>
        <Btn onClick={() => {setN(100); setPa(0.72); setPb(0.75); setPaired(false);}}>↺ 复位</Btn>
      </BtnRow>

      <div className={styles.svgWrap}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="两个模型得分的 95% 置信区间">
          {ticks.map((t, i) => (
            <g key={i}>
              <line x1={X(t)} y1={24} x2={X(t)} y2={78} stroke="var(--viz-grid)" strokeWidth={1} />
              <text x={X(t)} y={94} fontSize={10} textAnchor="middle" fill="var(--viz-muted)">
                {pct(t)}
              </text>
            </g>
          ))}
          {bar('模型 A', pa, seA, 40, 'var(--viz-s1)')}
          {bar('模型 B', pb, seB, 70, 'var(--viz-s6)')}
        </svg>
      </div>

      <StatRow>
        <Stat label="A 的 95% 区间" value={`±${(Z95 * seA * 100).toFixed(1)} pp`} />
        <Stat label="B 的 95% 区间" value={`±${(Z95 * seB * 100).toFixed(1)} pp`} />
        <Stat label="差值 B − A" value={pp(d)} />
        <Stat
          label="差值的 95% 区间"
          value={
            <span style={{color: sig ? 'var(--viz-good)' : 'var(--viz-bad)'}}>
              {pp(d - half)} ~ {pp(d + half)}
            </span>
          }
        />
      </StatRow>

      <Message>
        {sig ? (
          <>
            ✅ <b>差距站得住。</b>差值的 95% 置信区间是 {pp(d - half)} ~ {pp(d + half)}，<b>不跨过 0</b>——在这个题量下，可以说 B 确实{d > 0 ? '更好' : '更差'}。
          </>
        ) : (
          <>
            ⚠️ <b>这个差距说明不了什么。</b>差值的 95% 置信区间是 {pp(d - half)} ~ {pp(d + half)}，<b>跨过了 0</b>——意思是「B 更好」和「B 更差」这两种可能，现有数据都排除不掉。
            换一批题重测，名次很可能翻转。
            {Number.isFinite(nNeed) && (
              <>
                {' '}
                要让 {pp(d)} 这个差距达到统计显著（把握度 80%），你需要约 <b>{nNeed.toLocaleString()} 题</b>
                {!paired && <>；改成配对设计（两个模型考同一批题）能降到约 <b>{Math.ceil((nNeed * 2) / 3).toLocaleString()} 题</b></>}。
              </>
            )}
          </>
        )}
      </Message>
    </PlaygroundCard>
  );
}
