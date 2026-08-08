import React, {useState} from 'react';
import PlaygroundCard from '../PlaygroundCard';
import {Message, Stat, StatRow} from '../ui';
import styles from '../playground.module.css';

/**
 * K8.2 节：知识库变更的代价表。
 *
 * 核心教学点是**不对称**：有些变更只动一份文档，有些变更要把整个库推平重建。
 * 口径（2026 年量级估算，footer 已声明）：
 *   每块约 400 token；嵌入价格 ¥0.5 / 百万 token；批量嵌入吞吐约 500 块/秒。
 */

const TOK_PER_BLOCK = 400;
const PRICE_PER_MTOK = 0.5; // 元 / 百万 token
const BLOCKS_PER_SEC = 500;
const BLOCKS_PER_DOC = 20;

const B_MIN = 1e3;
const B_MAX = 1e7;
const logMap = (t: number) => B_MIN * Math.pow(B_MAX / B_MIN, t / 100);
const logInv = (v: number) => (100 * Math.log(v / B_MIN)) / Math.log(B_MAX / B_MIN);

interface Change {
  key: string;
  name: string;
  /** 需要重新嵌入的块数，给定全库块数 */
  blocks: (total: number) => number;
  vector: string;
  keyword: string;
  citation: string;
  during: string;
  note: string;
  tone: 'good' | 'warn' | 'bad';
}

const CHANGES: Change[] = [
  {
    key: 'add',
    name: '新增一份文档',
    blocks: () => BLOCKS_PER_DOC,
    vector: '插入新向量',
    keyword: '插入新词条',
    citation: '不受影响',
    during: '✅ 无感——增量写入，写完即可查',
    note: '最便宜的一类变更。只要两套索引都写到了，几秒钟就生效。',
    tone: 'good',
  },
  {
    key: 'edit',
    name: '改一份文档里的一句话',
    blocks: () => BLOCKS_PER_DOC,
    vector: '删旧向量 + 插新向量',
    keyword: '删旧词条 + 插新词条',
    citation: '该文档的引用位置可能位移',
    during: '✅ 基本无感（单文档粒度）',
    note: '注意：不能只重嵌「被改的那一块」。改一句话会让后面所有块的边界整体位移（回扣 K2 的切块），所以要把这份文档的全部块重切重嵌。',
    tone: 'good',
  },
  {
    key: 'delete',
    name: '删除一份文档',
    blocks: () => 0,
    vector: '删除向量',
    keyword: '删除词条',
    citation: '指向它的历史引用全部失效',
    during: '✅ 无感，但有合规风险',
    note: '不用花一分钱嵌入，却是最容易出事的一类：两套索引（向量 + 倒排）必须同时删干净。漏删一处，已经「删掉」的内容还会被检索出来——在处理离职员工资料、撤稿文件、用户删除请求时，这就是实打实的合规事故。',
    tone: 'warn',
  },
  {
    key: 'meta',
    name: '改权限标签 / 元数据',
    blocks: () => 0,
    vector: '只更新 metadata 字段',
    keyword: '只更新 metadata 字段',
    citation: '不受影响',
    during: '✅ 无感，近乎免费',
    note: '最容易被误判的一类。很多人以为改了标签就得重建索引——不用。向量本身没变，改的只是挂在它旁边的字段。某人换了部门、某份文档升级为机密，都属于这一类（回扣 K8.1：权限就是靠这些字段过滤的）。',
    tone: 'good',
  },
  {
    key: 'embed',
    name: '换嵌入模型',
    blocks: (t) => t,
    vector: '全库重建',
    keyword: '不受影响',
    citation: '不受影响',
    during: '⚠️ 必须双写或停服——见下方说明',
    note: '最贵的一类，而且没有折中办法：新旧模型的向量根本不在同一个空间里，余弦相似度算出来是垃圾。**不能只嵌新文档、老文档留着旧向量**——那样整个库的距离都失真了。要换就得全库重嵌。',
    tone: 'bad',
  },
  {
    key: 'chunk',
    name: '改切块策略 / 块大小',
    blocks: (t) => t,
    vector: '全库重建',
    keyword: '全库重建',
    citation: '全部失效，需重新映射',
    during: '⚠️ 必须双写或停服',
    note: '和换模型一样贵，还多一层麻烦：块的边界全变了，历史引用（「见第 3 块」）全部对不上，评测集里记录的「正确块 id」也全部失效——你的 K6 评测基线要跟着重建。',
    tone: 'bad',
  },
];

function fmtNum(n: number): string {
  if (n >= 1e8) return `${(n / 1e8).toFixed(2)} 亿`;
  if (n >= 1e4) return `${(n / 1e4).toFixed(1)} 万`;
  return n.toLocaleString();
}

function fmtTime(sec: number): string {
  if (sec < 1) return '< 1 秒';
  if (sec < 60) return `${sec.toFixed(0)} 秒`;
  if (sec < 3600) return `${(sec / 60).toFixed(0)} 分钟`;
  if (sec < 86400) return `${(sec / 3600).toFixed(1)} 小时`;
  return `${(sec / 86400).toFixed(1)} 天`;
}

function fmtMoney(y: number): string {
  if (y < 0.01) return '≈ 0 元';
  if (y >= 1e4) return `${(y / 1e4).toFixed(1)} 万元`;
  if (y >= 1) return `${y.toFixed(0)} 元`;
  return `${y.toFixed(2)} 元`;
}

const TONE: Record<string, string> = {good: 'var(--viz-good)', warn: 'var(--viz-s6)', bad: 'var(--viz-bad)'};

export default function ReindexCost() {
  const [total, setTotal] = useState(2e5);
  const [ck, setCk] = useState('add');

  const c = CHANGES.find((x) => x.key === ck)!;
  const T = Math.round(total);
  const blocks = Math.min(c.blocks(T), T);
  const tokens = blocks * TOK_PER_BLOCK;
  const cost = (tokens / 1e6) * PRICE_PER_MTOK;
  const sec = blocks / BLOCKS_PER_SEC;
  const share = T > 0 ? (blocks / T) * 100 : 0;

  return (
    <PlaygroundCard
      title="知识库变更的代价表"
      subtitle="RAG 最大的卖点是「改知识库比重训模型快几个数量级」。但「改」有六种，彼此的代价能差出四五个数量级——先拖一个库的规模，再逐个点开看。"
      footer={
        <>
          💡 要点：变更代价极不对称。<b>改权限标签几乎免费、删文档不花一分钱嵌入费，而换嵌入模型要把整个库推平重建。</b>做技术选型时这条最值钱：嵌入模型一旦上线就有了迁移成本，库越大越难换——所以选嵌入模型要比选对话模型更谨慎。
          <br />
          另一条容易吃亏的：<b>删除不花钱，但最容易出合规事故</b>——向量库和倒排索引是两套东西，必须同时删干净。
          <br />
          数字为量级估算（2026 年口径：每块约 400 token、嵌入价 ¥0.5/百万 token、批量吞吐约 500 块/秒），实际随模型与服务商差异较大。
        </>
      }
    >
      <label className={styles.sliderRow}>
        <span className={styles.sliderLabel}>知识库规模</span>
        <input type="range" min={0} max={100} step={0.5} value={logInv(total)} onChange={(e) => setTotal(logMap(Number(e.target.value)))} />
        <span className={styles.sliderValue} style={{minWidth: '6.5em'}}>
          {fmtNum(T)} 块
        </span>
      </label>
      <div style={{fontSize: '0.76rem', color: 'var(--viz-muted)', marginBottom: 8}}>
        约 {fmtNum(Math.round(T / BLOCKS_PER_DOC))} 份文档（按每份 {BLOCKS_PER_DOC} 块估）
      </div>

      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10}}>
        {CHANGES.map((x) => (
          <button
            key={x.key}
            type="button"
            className={styles.btn}
            style={x.key === ck ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'} : {}}
            onClick={() => setCk(x.key)}
          >
            {x.name}
          </button>
        ))}
      </div>

      <StatRow>
        <Stat
          label="要重嵌的块"
          value={
            <span style={{color: TONE[c.tone]}}>
              {blocks === 0 ? '0' : fmtNum(blocks)}
              <span style={{fontSize: '0.7em', color: 'var(--viz-muted)'}}>
                {' '}
                ({share < 0.1 && share > 0 ? '<0.1' : share.toFixed(share < 10 ? 1 : 0)}%)
              </span>
            </span>
          }
        />
        <Stat label="嵌入费用" value={fmtMoney(cost)} />
        <Stat label="耗时" value={fmtTime(sec)} />
      </StatRow>

      <div style={{fontSize: '0.84rem', marginTop: 6}}>
        {[
          {k: '向量索引', v: c.vector},
          {k: '倒排索引（混合检索用）', v: c.keyword},
          {k: '历史引用', v: c.citation},
        ].map((row) => (
          <div key={row.k} style={{display: 'flex', gap: 8, padding: '2px 0'}}>
            <span style={{minWidth: '11em', color: 'var(--viz-ink-2)'}}>{row.k}</span>
            <span
              style={{
                color: row.v.includes('全库') || row.v.includes('全部失效') ? 'var(--viz-bad)' : 'inherit',
                fontWeight: row.v.includes('全库') ? 600 : 400,
              }}
            >
              {row.v}
            </span>
          </div>
        ))}
        <div style={{display: 'flex', gap: 8, padding: '2px 0'}}>
          <span style={{minWidth: '11em', color: 'var(--viz-ink-2)'}}>这期间用户看到</span>
          <span>{c.during}</span>
        </div>
      </div>

      <Message>
        <b>{c.name}：</b>
        {c.note}
        {(ck === 'embed' || ck === 'chunk') && (
          <>
            <br />
            <br />
            <b>全库重建怎么做到不停服？</b>标准做法是<b>双写切换</b>：新建一份索引，在后台慢慢灌；灌完跑一遍 [K6](../06-evaluation/index.md) 的评测确认不比旧的差；然后把流量一次切过去，旧索引留几天以便回滚。代价是这段时间要**同时养两份索引**（存储翻倍），但用户完全无感。
            {T >= 1e6 && (
              <>
                {' '}
                你现在这个规模（{fmtNum(T)} 块）重建一次要 {fmtTime(sec)}——这已经不是「跑个脚本」，而是要排期、要监控、要准备回滚方案的一次工程行动。
              </>
            )}
          </>
        )}
      </Message>
    </PlaygroundCard>
  );
}
