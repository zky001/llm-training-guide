import React, {useState} from 'react';
import PlaygroundCard from '../PlaygroundCard';
import {Btn, BtnRow, Message, Stat, StatRow} from '../ui';
import styles from '../playground.module.css';

/**
 * 5.7 / 5.8 节：LoRA 与 QLoRA 的账本计算器。
 *
 * 可训练参数：每个被改造的 d×k 矩阵引入 r(d+k) 个参数（B 是 d×r，A 是 r×k）。
 * 显存口径（AdamW 混合精度，与 ZeRO 论文的 16 字节/参数一致）：
 *   全参微调 = N×2（bf16 权重）+ N×2（bf16 梯度）+ N×12（fp32 主权重 + m + v） = N×16
 *   LoRA     = N×（底座精度字节）+ 可训练参数×16
 * 激活与临时开销按「开梯度检查点、batch=1、序列 2K」粗估为 1.0 + 0.2×N(B) GB。
 * 全部为量级估算，footer 里已声明口径。
 */

interface ModelSpec {
  key: string;
  name: string;
  n: number; // 总参数量
  d: number; // 隐藏维度
  layers: number;
  ffn: number; // FFN 中间维度
}

// 维度取自各家公开的模型配置（2023-2024 年的代表尺寸）
const MODELS: ModelSpec[] = [
  {key: 'xs', name: '1.5B（小模型）', n: 1.5e9, d: 1536, layers: 28, ffn: 8960},
  {key: 's', name: '7B（最常见）', n: 6.7e9, d: 4096, layers: 32, ffn: 11008},
  {key: 'm', name: '13B', n: 13e9, d: 5120, layers: 40, ffn: 13824},
  {key: 'l', name: '70B（旗舰级）', n: 70e9, d: 8192, layers: 80, ffn: 28672},
];

type TargetKey = 'qv' | 'attn' | 'all';

const TARGETS: {key: TargetKey; name: string; note: string}[] = [
  {key: 'qv', name: '只改 Q、V', note: 'LoRA 原论文的默认配置：只给注意力的 Q 和 V 两个投影贴便利贴，最省。'},
  {key: 'attn', name: '整个注意力', note: 'Q、K、V、O 四个投影都贴。比只改 Q、V 表达力强一些，仍然很省。'},
  {key: 'all', name: '所有线性层', note: '注意力 + FFN 全贴。2024 年后的常见做法：效果最接近全参微调，可训练参数也最多。'},
];

type BaseKey = 'full' | 'bf16' | 'int8' | 'nf4';

const BASES: {key: BaseKey; name: string; bytes: number; tag: string}[] = [
  {key: 'full', name: '全参微调（基准）', bytes: 2, tag: '不冻结，全部参数都训'},
  {key: 'bf16', name: 'LoRA（底座 bf16）', bytes: 2, tag: '冻结底座，只训便利贴'},
  {key: 'int8', name: 'LoRA（底座 int8）', bytes: 1, tag: '底座再压一半'},
  {key: 'nf4', name: 'QLoRA（底座 NF4 4 位）', bytes: 0.5, tag: '底座压到 1/4，便利贴仍是 bf16'},
];

const RANKS = [1, 2, 4, 8, 16, 32, 64, 128, 256];

const CARDS = [
  {gb: 8, name: '8 GB 入门独显'},
  {gb: 16, name: '16 GB 显卡'},
  {gb: 24, name: '24 GB 消费旗舰卡'},
  {gb: 48, name: '48 GB 专业卡'},
  {gb: 80, name: '80 GB 数据中心卡'},
];

function fmtParams(p: number): string {
  if (p >= 1e9) return `${(p / 1e9).toFixed(2)} B`;
  if (p >= 1e6) return `${(p / 1e6).toFixed(1)} M`;
  if (p >= 1e3) return `${(p / 1e3).toFixed(0)} K`;
  return `${p.toFixed(0)}`;
}

function fmtGB(gb: number): string {
  if (gb >= 100) return `${gb.toFixed(0)} GB`;
  if (gb >= 10) return `${gb.toFixed(1)} GB`;
  return `${gb.toFixed(2)} GB`;
}

function fmtSize(bytes: number): string {
  const mb = bytes / 1024 / 1024;
  if (mb >= 1024) return `${(mb / 1024).toFixed(2)} GB`;
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${(mb * 1024).toFixed(0)} KB`;
}

export default function LoraLab() {
  const [modelKey, setModelKey] = useState('s');
  const [rank, setRank] = useState(8);
  const [target, setTarget] = useState<TargetKey>('attn');
  const [baseKey, setBaseKey] = useState<BaseKey>('bf16');

  const m = MODELS.find((x) => x.key === modelKey)!;
  const base = BASES.find((x) => x.key === baseKey)!;
  const tgt = TARGETS.find((x) => x.key === target)!;
  const isFull = baseKey === 'full';

  // ---- 可训练参数量 ----
  // 每个 d×k 矩阵改造后引入 r(d+k) 个参数
  const attnPerLayer = (n: number) => n * rank * (m.d + m.d); // n 个 d×d 投影
  const ffnPerLayer = 3 * rank * (m.d + m.ffn); // gate / up / down 三个矩阵
  let loraPerLayer = 0;
  if (target === 'qv') loraPerLayer = attnPerLayer(2);
  else if (target === 'attn') loraPerLayer = attnPerLayer(4);
  else loraPerLayer = attnPerLayer(4) + ffnPerLayer;
  const loraParams = loraPerLayer * m.layers;

  const trainable = isFull ? m.n : loraParams;
  const pct = (trainable / m.n) * 100;

  // ---- 显存分解（GB，与全书一致取十进制：1 GB = 10^9 字节） ----
  const GB = 1e9;
  const frozenGB = isFull ? 0 : (m.n * base.bytes) / GB;
  // 全参：N×16 已含权重本身；LoRA：可训练参数×16
  const trainStateGB = (trainable * 16) / GB;
  const actGB = 1.0 + 0.2 * (m.n / 1e9);
  const totalGB = frozenGB + trainStateGB + actGB;

  // 全参基准，用于算「省了几倍」
  const fullTotal = (m.n * 16) / GB + actGB;
  const saving = fullTotal / totalGB;

  const adapterBytes = loraParams * 2; // bf16 存一份便利贴
  const fitCard = CARDS.find((c) => c.gb >= totalGB);

  const segs = [
    {label: '冻结的底座权重', gb: frozenGB, color: 'var(--viz-s7)'},
    {label: isFull ? '权重 + 梯度 + 优化器状态' : '便利贴的权重/梯度/优化器', gb: trainStateGB, color: 'var(--viz-s6)'},
    {label: '激活与临时开销', gb: actGB, color: 'var(--viz-s4)'},
  ].filter((s) => s.gb > 0);

  // 条形图刻度：以全参基准为满格，保证切换方式时的对比一目了然
  const scale = Math.max(fullTotal, totalGB);
  const W = 500;
  const barH = 34;

  const bar = (label: string, parts: {label: string; gb: number; color: string}[], sum: number, dim: boolean) => {
    let x = 0;
    return (
      <g>
        <text x={0} y={12} fontSize={11} fill="var(--viz-ink-2)">
          {label}
        </text>
        {parts.map((p, i) => {
          const w = (p.gb / scale) * W;
          const rect = (
            <rect
              key={i}
              x={x}
              y={18}
              width={Math.max(w, 0)}
              height={barH}
              fill={p.color}
              opacity={dim ? 0.35 : 1}
              rx={2}
            >
              <title>{`${p.label}：${fmtGB(p.gb)}`}</title>
            </rect>
          );
          x += w;
          return rect;
        })}
        <text x={Math.min(x + 8, W - 60)} y={18 + barH / 2 + 4} fontSize={12} fontWeight={700} fill="var(--viz-ink)">
          {fmtGB(sum)}
        </text>
      </g>
    );
  };

  return (
    <PlaygroundCard
      title="LoRA 账本：便利贴到底省了什么"
      subtitle="左边选模型和训练方式，右边看三笔账：要训多少参数、要占多少显存、存下来的文件有多大。先用默认配置对比「全参微调」和「LoRA」，再把底座精度一路压到 NF4。"
      footer={
        <>
          💡 要点：LoRA 省的<b>不是底座权重</b>（冻结的底座照样要整个装进显存），而是<b>梯度和优化器状态</b>——它们按可训练参数收费，而可训练参数被砍掉了三个数量级。所以 LoRA 把显存从「16 字节/参数」压到「2 字节/参数 + 一点点」，QLoRA 再把那个 2 压到 0.5。
          <br />
          数字为量级估算（口径：AdamW 混合精度，全参 = 16 字节/参数，即 bf16 权重 2 + bf16 梯度 2 + fp32 主权重与 m、v 共 12；激活按「开梯度检查点、batch=1、序列 2K」粗估）。为教学简化，K/V 投影按 d×d 计——真实模型用 GQA 会更小。
        </>
      }
    >
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6}}>
        {MODELS.map((x) => (
          <button
            key={x.key}
            type="button"
            className={styles.btn}
            style={x.key === modelKey ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'} : {}}
            onClick={() => setModelKey(x.key)}
          >
            {x.name}
          </button>
        ))}
      </div>

      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6}}>
        {BASES.map((x) => (
          <button
            key={x.key}
            type="button"
            className={styles.btn}
            style={x.key === baseKey ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'} : {}}
            onClick={() => setBaseKey(x.key)}
          >
            {x.name}
          </button>
        ))}
      </div>

      <div style={{opacity: isFull ? 0.4 : 1, pointerEvents: isFull ? 'none' : 'auto'}}>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6}}>
          {TARGETS.map((x) => (
            <button
              key={x.key}
              type="button"
              className={styles.btn}
              style={x.key === target ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'} : {}}
              onClick={() => setTarget(x.key)}
            >
              {x.name}
            </button>
          ))}
        </div>

        <label className={styles.sliderRow}>
          <span className={styles.sliderLabel}>秩 r</span>
          <input
            type="range"
            min={0}
            max={RANKS.length - 1}
            step={1}
            value={RANKS.indexOf(rank)}
            onChange={(e) => setRank(RANKS[Number(e.target.value)])}
          />
          <span className={styles.sliderValue}>{rank}</span>
        </label>
      </div>

      <StatRow>
        <Stat label="可训练参数" value={fmtParams(trainable)} />
        <Stat
          label="占全部参数"
          value={<span style={{color: pct < 1 ? 'var(--viz-good)' : 'inherit'}}>{pct < 0.01 ? pct.toFixed(3) : pct.toFixed(2)}%</span>}
        />
        <Stat label="训练显存" value={<span style={{color: totalGB > 80 ? 'var(--viz-bad)' : 'inherit'}}>{fmtGB(totalGB)}</span>} />
        <Stat label={isFull ? '要存的检查点' : '适配器文件'} value={isFull ? fmtSize(m.n * 2) : fmtSize(adapterBytes)} />
      </StatRow>

      <div className={styles.svgWrap}>
        <svg viewBox={`0 0 ${W + 70} 130`} width="100%" role="img" aria-label="训练显存分解对比">
          <g transform="translate(4, 8)">
            {bar(
              '全参微调（基准）',
              [
                {label: '权重 + 梯度 + 优化器状态', gb: (m.n * 16) / GB, color: 'var(--viz-s6)'},
                {label: '激活与临时开销', gb: actGB, color: 'var(--viz-s4)'},
              ],
              fullTotal,
              !isFull,
            )}
          </g>
          <g transform="translate(4, 72)">{bar(`当前方案：${base.name}`, segs, totalGB, false)}</g>
        </svg>
      </div>

      <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: '0.78rem', color: 'var(--viz-ink-2)', margin: '2px 0 8px'}}>
        {[
          {c: 'var(--viz-s7)', t: '冻结底座'},
          {c: 'var(--viz-s6)', t: '可训练状态（权重/梯度/优化器）'},
          {c: 'var(--viz-s4)', t: '激活与临时'},
        ].map((l) => (
          <span key={l.t} style={{display: 'inline-flex', alignItems: 'center', gap: 4}}>
            <span style={{width: 10, height: 10, borderRadius: 2, background: l.c, display: 'inline-block'}} />
            {l.t}
          </span>
        ))}
      </div>

      <Message>
        {isFull ? (
          <>
            <b>全参微调</b>：{m.name} 的全部 {fmtParams(m.n)} 个参数都要训。每个参数除了自己的 bf16 权重，还要背着 bf16 梯度和
            fp32 的主权重与两份 Adam 状态——合计 <b>16 字节/参数</b>，于是 {fmtGB(totalGB)} 起步。
            {totalGB > 80 ? '单卡装不下，必须上多卡切分（4.4 节）。' : ''} 换成 LoRA 试试。
          </>
        ) : (
          <>
            <b>{base.name}</b>：{tgt.note} 秩 r = {rank} 时只训 {fmtParams(trainable)} 个参数（{pct < 0.01 ? pct.toFixed(3) : pct.toFixed(2)}%），
            显存 {fmtGB(totalGB)}——比全参微调省 <b>{saving.toFixed(1)} 倍</b>
            {fitCard ? `，一张${fitCard.name}就够了` : '，仍需多卡'}。 训完只需保存 <b>{fmtSize(adapterBytes)}</b> 的适配器，底座原封不动。
          </>
        )}
      </Message>
    </PlaygroundCard>
  );
}
