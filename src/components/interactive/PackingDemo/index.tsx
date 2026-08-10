import React, {useState} from 'react';
import PlaygroundCard from '../PlaygroundCard';
import {Btn, BtnRow, Message, Stat, StatRow} from '../ui';
import styles from '../playground.module.css';

/**
 * 4.2 节：序列打包（packing）。
 *
 * 三种策略对照：
 *   pad   —— 一篇一条、不足补 padding：算力大量浪费在无意义的填充上
 *   pack  —— 首尾相接塞满，用 EOS 分隔：不浪费，但同一条序列里前后两篇文档会「串味」
 *   mask  —— 打包 + 文档级注意力隔断：不浪费，也不串味（现代主流）
 *
 * 文档长度是教学构造的固定值（保证 SSR 确定性），分布形态照着真实语料
 * 「大量短文 + 少量长文」的样子做。
 */

const SEQ_LEN = 2048;

// 一批文档的 token 长度：多数很短，偶尔一篇很长
const DOCS = [1180, 240, 2600, 90, 760, 1520, 310, 55, 940, 3400, 180, 620];

interface Slot {
  docIdx: number;
  len: number;
  /** 该片段是同一篇文档被切开后的第几段 */
  part?: number;
}

interface Seq {
  slots: Slot[];
  used: number;
}

function buildPad(): Seq[] {
  // 一篇一条；超长的截断到 SEQ_LEN
  return DOCS.map((len, i) => {
    const used = Math.min(len, SEQ_LEN);
    return {slots: [{docIdx: i, len: used}], used};
  });
}

function buildPacked(): Seq[] {
  const seqs: Seq[] = [];
  let cur: Seq = {slots: [], used: 0};
  DOCS.forEach((len, i) => {
    let remain = len;
    let part = 0;
    while (remain > 0) {
      const room = SEQ_LEN - cur.used;
      if (room === 0) {
        seqs.push(cur);
        cur = {slots: [], used: 0};
        continue;
      }
      const take = Math.min(room, remain);
      cur.slots.push({docIdx: i, len: take, part: len > SEQ_LEN ? part : undefined});
      cur.used += take;
      remain -= take;
      part++;
    }
  });
  if (cur.slots.length) seqs.push(cur);
  return seqs;
}

const COLORS = [
  'var(--viz-s1)', 'var(--viz-s2)', 'var(--viz-s4)', 'var(--viz-s5)',
  'var(--viz-s6)', 'var(--viz-s7)', 'var(--viz-s3)', 'var(--viz-s8)',
];

type Mode = 'pad' | 'pack' | 'mask';

const MODES: {key: Mode; name: string}[] = [
  {key: 'pad', name: '① 一篇一条 + 补白'},
  {key: 'pack', name: '② 打包塞满'},
  {key: 'mask', name: '③ 打包 + 文档隔断'},
];

const W = 520;
const ROW_H = 22;

export default function PackingDemo() {
  const [mode, setMode] = useState<Mode>('pad');

  const seqs = mode === 'pad' ? buildPad() : buildPacked();
  const totalTok = DOCS.reduce((a, b) => a + b, 0);
  const capacity = seqs.length * SEQ_LEN;
  const realTok = seqs.reduce((a, s) => a + s.used, 0);
  const wasted = capacity - realTok;
  const util = (realTok / capacity) * 100;

  // 「串味」的序列数：一条序列里含 2 篇及以上不同文档
  const contaminated = seqs.filter((s) => new Set(s.slots.map((x) => x.docIdx)).size > 1).length;

  return (
    <PlaygroundCard
      title="打包：12 篇长短不一的文档，怎么塞进定长格子"
      subtitle={`模型每一步只吃固定长度的序列（这里设为 ${SEQ_LEN} token）。可真实文档从几十字到几千字都有——中间这一步怎么填，直接决定你有多少算力花在了废话上。`}
      footer={
        <>
          💡 要点：<b>训练时模型吃的不是「一篇文档」，而是一条定长序列</b>。一篇一条地补白最直观，也最浪费——真实语料里短文占绝大多数，补白能吃掉大半算力。所以生产上一律<b>打包</b>：文档首尾相接塞满，用 EOS 分隔，超长的切段续到下一条。
          <br />
          代价是同一条序列里会挤进好几篇不相干的文档，注意力能看到前面那篇——这叫<b>跨文档污染</b>。现代做法是打包的同时加一层<b>文档级注意力隔断</b>，两头的好处都要。
          <br />
          文档长度为教学构造，但「大量短文 + 少量长文」的分布形态照着真实语料做；真实实现还会做长度分桶、best-fit 装箱等优化，这里只演示核心权衡。
        </>
      }
    >
      <BtnRow>
        {MODES.map((m) => (
          <Btn key={m.key} primary={mode === m.key} onClick={() => setMode(m.key)}>
            {m.name}
          </Btn>
        ))}
      </BtnRow>

      <StatRow>
        <Stat label="序列条数" value={`${seqs.length} 条`} />
        <Stat
          label="算力利用率"
          value={<span style={{color: util > 90 ? 'var(--viz-good)' : 'var(--viz-bad)'}}>{util.toFixed(1)}%</span>}
        />
        <Stat
          label="浪费在补白上"
          value={<span style={{color: wasted > 0 ? 'var(--viz-bad)' : 'var(--viz-good)'}}>{wasted.toLocaleString()} token</span>}
        />
        <Stat
          label="会串味的序列"
          value={
            <span style={{color: mode === 'pack' && contaminated > 0 ? 'var(--viz-bad)' : 'var(--viz-good)'}}>
              {mode === 'pack' ? `${contaminated} 条` : '0 条'}
            </span>
          }
        />
      </StatRow>

      <div className={styles.svgWrap}>
        <svg viewBox={`0 0 ${W} ${seqs.length * ROW_H + 8}`} width="100%" role="img" aria-label="文档打包成定长序列">
          {seqs.map((s, si) => {
            let x = 0;
            const y = si * ROW_H + 4;
            return (
              <g key={si}>
                {s.slots.map((sl, i) => {
                  const w = (sl.len / SEQ_LEN) * W;
                  const el = (
                    <g key={i}>
                      <rect x={x} y={y} width={Math.max(w, 1)} height={ROW_H - 5} fill={COLORS[sl.docIdx % COLORS.length]} rx={2}>
                        <title>{`文档 #${sl.docIdx + 1}（${DOCS[sl.docIdx]} token）${sl.part !== undefined ? ` 第 ${sl.part + 1} 段` : ''}`}</title>
                      </rect>
                      {mode === 'mask' && i > 0 && (
                        <line x1={x} y1={y - 1} x2={x} y2={y + ROW_H - 4} stroke="var(--viz-ink)" strokeWidth={2} />
                      )}
                    </g>
                  );
                  x += w;
                  return el;
                })}
                {s.used < SEQ_LEN && (
                  <rect
                    x={x}
                    y={y}
                    width={((SEQ_LEN - s.used) / SEQ_LEN) * W}
                    height={ROW_H - 5}
                    fill="var(--viz-grid)"
                    rx={2}
                  >
                    <title>{`补白 ${SEQ_LEN - s.used} token —— 这部分算力完全浪费`}</title>
                  </rect>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: '0.78rem', color: 'var(--viz-ink-2)', margin: '2px 0 8px'}}>
        <span style={{display: 'inline-flex', alignItems: 'center', gap: 4}}>
          <span style={{width: 10, height: 10, borderRadius: 2, background: 'var(--viz-s1)'}} />
          各色 = 不同文档
        </span>
        <span style={{display: 'inline-flex', alignItems: 'center', gap: 4}}>
          <span style={{width: 10, height: 10, borderRadius: 2, background: 'var(--viz-grid)'}} />
          灰 = 补白（纯浪费）
        </span>
        {mode === 'mask' && (
          <span style={{display: 'inline-flex', alignItems: 'center', gap: 4}}>
            <span style={{width: 2, height: 12, background: 'var(--viz-ink)'}} />
            黑竖线 = 注意力隔断
          </span>
        )}
      </div>

      <Message>
        {mode === 'pad' && (
          <>
            <b>一篇一条 + 补白。</b>每篇文档单独占一条序列，不够 {SEQ_LEN} 就用无意义的 padding 填满。看那一大片灰色——
            <b style={{color: 'var(--viz-bad)'}}>利用率只有 {util.toFixed(1)}%</b>，也就是说你买的 GPU 有大半时间在计算「什么都不是」的填充符。
            真实语料里短文占绝大多数，这个比例只会更难看。
          </>
        )}
        {mode === 'pack' && (
          <>
            <b>打包塞满。</b>文档首尾相接，用一个 EOS 分隔符隔开，装不下的切段续到下一条（看 #3、#10 那两篇长文被拆成了两段）。
            利用率冲到 <b style={{color: 'var(--viz-good)'}}>{util.toFixed(1)}%</b>，序列条数从 {DOCS.length} 降到 {seqs.length}。
            <br />
            但引入了新问题：<b style={{color: 'var(--viz-bad)'}}>{contaminated} 条序列里挤着不止一篇文档</b>。注意力默认能看到同一条序列里的全部内容——
            模型在预测「菜谱」的下一个词时，会去看前面那篇毫不相干的「财报」。这叫<b>跨文档污染</b>。
          </>
        )}
        {mode === 'mask' && (
          <>
            <b>打包 + 文档隔断。</b>装填方式和 ② 完全一样（利用率同为 {util.toFixed(1)}%），但在每个文档边界加一道
            <b>注意力隔断</b>（图中的黑竖线）：每个 token 只允许看到<b>自己这篇文档内</b>的前文，看不到隔壁。
            <br />
            这样两头的好处都拿到了：算力不浪费，语义也不串味。代价是注意力掩码要按文档边界逐条构造，实现上麻烦一点——
            这是 2023 年后的主流做法。
          </>
        )}
      </Message>
    </PlaygroundCard>
  );
}
