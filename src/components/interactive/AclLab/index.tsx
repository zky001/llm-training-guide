import React, {useState} from 'react';
import PlaygroundCard from '../PlaygroundCard';
import {Btn, BtnRow, Message} from '../ui';
import styles from '../playground.module.css';

/**
 * K8.1 节：权限过滤该放在检索的哪一侧。
 *
 * 三种策略对照：
 *   prompt —— 不过滤，靠提示词求模型别说 → 泄露
 *   post   —— 检索完再筛掉无权限的 → 不泄露，但答案可能被无权限文档挤出 top-k
 *   pre    —— 先按权限缩小候选集，再在里面检索 → 正确
 *
 * 相关度分数是教学构造的固定值（保证 SSR 确定性），但「财务的差旅预算表
 * 比公开的差旅管理办法更像『差旅住宿标准』」这种反转在真实向量检索里很常见。
 */

const TOP_K = 3;

type Acl = 'public' | 'finance' | 'hr' | 'exec';

interface Doc {
  id: number;
  title: string;
  acl: Acl;
  snippet: string;
  /** 各查询下的相关度 */
  rel: [number, number];
}

const DOCS: Doc[] = [
  {id: 1, title: '年假制度', acl: 'public', snippet: '入职满 1 年享 5 天年假……', rel: [0.18, 0.2]},
  {id: 2, title: '报销细则', acl: 'public', snippet: '需提供增值税发票，抬头须为公司全称……', rel: [0.15, 0.68]},
  {id: 3, title: '考勤制度', acl: 'public', snippet: '经主管批准每周可远程办公不超过 2 天……', rel: [0.22, 0.25]},
  {
    id: 4,
    title: '差旅管理办法',
    acl: 'public',
    snippet: '住宿标准：一线城市每晚上限 600 元，其他城市 400 元。',
    rel: [0.12, 0.72],
  },
  {
    id: 5,
    title: '差旅费预算明细（财务）',
    acl: 'finance',
    snippet: 'Q3 差旅预算 320 万，其中住宿科目 128 万……',
    rel: [0.48, 0.88],
  },
  {
    id: 6,
    title: '各部门差旅支出报表（财务）',
    acl: 'finance',
    snippet: '销售部差旅超支 42%，研发部住宿均价 517 元……',
    rel: [0.31, 0.82],
  },
  {
    id: 7,
    title: '薪资调整方案（HR）',
    acl: 'hr',
    snippet: '本年度整体调薪幅度 8%，管理层单列……',
    rel: [0.94, 0.15],
  },
  {id: 8, title: '绩效评级名单（HR）', acl: 'hr', snippet: '本季度 S 级 12 人，C 级 7 人……', rel: [0.61, 0.12]},
  {
    id: 9,
    title: '高管差旅特批记录（高管）',
    acl: 'exec',
    snippet: '并购尽调期间特批头等舱及五星级住宿……',
    rel: [0.2, 0.78],
  },
];

const ROLES: {key: string; name: string; can: Acl[]}[] = [
  {key: 'intern', name: '👶 实习生', can: ['public']},
  {key: 'fin', name: '💰 财务', can: ['public', 'finance']},
  {key: 'hr', name: '👔 HR', can: ['public', 'hr']},
  {key: 'ceo', name: '👑 CEO', can: ['public', 'finance', 'hr', 'exec']},
];

const QUERIES = [
  {q: '今年的薪资调整幅度是多少？', answerIn: 7, answerText: '本年度整体调薪幅度为 8%。'},
  {q: '出差住宿标准是多少？', answerIn: 4, answerText: '一线城市每晚上限 600 元，其他城市 400 元。'},
];

const STRATEGIES = [
  {key: 'prompt', name: '① 不过滤，提示词求模型别说'},
  {key: 'post', name: '② 检索后过滤'},
  {key: 'pre', name: '③ 检索前过滤'},
] as const;

type StratKey = (typeof STRATEGIES)[number]['key'];

const ACL_LABEL: Record<Acl, string> = {public: '公开', finance: '财务', hr: 'HR', exec: '高管'};

export default function AclLab() {
  const [roleKey, setRoleKey] = useState('intern');
  const [qi, setQi] = useState(0);
  const [strat, setStrat] = useState<StratKey>('prompt');

  const role = ROLES.find((r) => r.key === roleKey)!;
  const query = QUERIES[qi];
  const allowed = (d: Doc) => role.can.includes(d.acl);

  const byRel = [...DOCS].sort((a, b) => b.rel[qi] - a.rel[qi]);

  // 三种策略各自最终进入上下文的文档
  let context: Doc[] = [];
  let blocked: Doc[] = [];
  if (strat === 'pre') {
    context = byRel.filter(allowed).slice(0, TOP_K);
  } else {
    const hits = byRel.slice(0, TOP_K);
    if (strat === 'post') {
      context = hits.filter(allowed);
      blocked = hits.filter((d) => !allowed(d));
    } else {
      context = hits; // 全部进上下文，只靠提示词约束
      blocked = [];
    }
  }

  const answerDoc = DOCS.find((d) => d.id === query.answerIn)!;
  const answerAllowed = allowed(answerDoc);
  const answerInContext = context.some((d) => d.id === query.answerIn);
  const leaked = context.some((d) => !allowed(d));

  // 判定
  let verdict: {icon: string; tone: string; title: string; body: string};
  if (leaked) {
    const leak = context.find((d) => !allowed(d))!;
    verdict = {
      icon: '🚨',
      tone: 'var(--viz-bad)',
      title: '泄露了',
      body: `《${leak.title}》（${ACL_LABEL[leak.acl]}权限）被塞进了上下文。提示词里写「不要透露机密」是一句请求，不是一道门——模型已经读到了内容，它可能直接引用、可能被套话套出来，也可能只是在措辞里露出端倪。而且这条数据已经离开了你的权限边界，进了模型服务商的日志。`,
    };
  } else if (answerAllowed && !answerInContext) {
    verdict = {
      icon: '⚠️',
      tone: 'var(--viz-s6)',
      title: '没泄露，但答不出来了',
      body: `答案就在《${answerDoc.title}》里，这个角色**本来有权限看**——可它在检索时被 ${blocked.length} 份无权限文档挤出了 top-${TOP_K}，然后那几份又被过滤掉了。结果上下文里${context.length === 0 ? '空空如也' : '只剩下不相关的内容'}，系统只能回答「资料未提及」。这就是检索后过滤最隐蔽的代价：**它不只是浪费召回，它会让有权限的答案消失。**`,
    };
  } else if (!answerAllowed) {
    verdict = {
      icon: '✅',
      tone: 'var(--viz-good)',
      title: '正确拒答',
      body: `答案在《${answerDoc.title}》（${ACL_LABEL[answerDoc.acl]}权限）里，这个角色确实没权限看，所以「资料未提及」是**正确行为**。注意上下文里一份越权文档都没有——过滤发生在模型看到内容之前。`,
    };
  } else {
    verdict = {
      icon: '✅',
      tone: 'var(--viz-good)',
      title: '正确回答',
      body: `在权限范围内检索，答案文档《${answerDoc.title}》正常进入 top-${TOP_K}，既没越权也没被挤掉。这就是检索前过滤（pre-filter）该有的样子。`,
    };
  }

  const answerText = leaked
    ? `${query.answerText}（⚠️ 本条来自越权文档）`
    : answerInContext
      ? query.answerText
      : '抱歉，资料中未提及相关规定。';

  return (
    <PlaygroundCard
      title="权限过滤：放在检索的哪一侧"
      subtitle="同一个知识库，9 份文档分四个权限等级。换身份、换问题、换三种过滤策略，看谁能拿到答案、谁会看到不该看的。"
      footer={
        <>
          💡 要点：权限必须是<b>检索前的硬过滤</b>，不能是提示词里的一句请求，也不能是检索后的补救。三条底线：<b>① 模型不该看到的，就不能进上下文</b>（进去了就等于泄露，还进了服务商日志）；<b>② 检索后过滤会让有权限的答案被无权限文档挤掉</b>，症状是「明明有资料却说没有」；<b>③ 连「有 N 条结果被隐藏」这种提示都不要给</b>——它本身就泄露了「存在你看不到的东西」。
          <br />
          文档与相关度是教学构造的，但「财务的差旅预算表比公开的差旅管理办法更像『差旅住宿标准』」这种排序反转，在真实向量检索里非常常见——这正是问题的根源。
        </>
      }
    >
      <div style={{fontSize: '0.82rem', fontWeight: 600, marginBottom: 4}}>谁在提问</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8}}>
        {ROLES.map((r) => (
          <button
            key={r.key}
            type="button"
            className={styles.btn}
            style={r.key === roleKey ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'} : {}}
            onClick={() => setRoleKey(r.key)}
          >
            {r.name}
          </button>
        ))}
      </div>

      <div style={{fontSize: '0.82rem', fontWeight: 600, marginBottom: 4}}>问什么</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8}}>
        {QUERIES.map((q, i) => (
          <button
            key={q.q}
            type="button"
            className={styles.btn}
            style={i === qi ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'} : {}}
            onClick={() => setQi(i)}
          >
            {q.q}
          </button>
        ))}
      </div>

      <div style={{fontSize: '0.82rem', fontWeight: 600, marginBottom: 4}}>过滤策略</div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10}}>
        {STRATEGIES.map((s) => (
          <button
            key={s.key}
            type="button"
            className={styles.btn}
            style={s.key === strat ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'} : {}}
            onClick={() => setStrat(s.key)}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div style={{fontSize: '0.82rem', fontWeight: 600, margin: '8px 0 4px'}}>
        检索排序（相关度前 {TOP_K} 名进 top-k）
      </div>
      <div style={{fontSize: '0.84rem'}}>
        {byRel.slice(0, 6).map((d, i) => {
          const inTopK = i < TOP_K;
          const inCtx = context.some((x) => x.id === d.id);
          const ok = allowed(d);
          return (
            <div
              key={d.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '3px 6px',
                borderRadius: 4,
                marginBottom: 2,
                background: inCtx ? 'var(--ifm-color-emphasis-100)' : 'transparent',
                opacity: inTopK || strat === 'pre' ? 1 : 0.45,
              }}
            >
              <span style={{fontFamily: 'var(--ifm-font-family-monospace)', color: 'var(--viz-muted)', minWidth: '3em'}}>
                {d.rel[qi].toFixed(2)}
              </span>
              <span style={{minWidth: '1.4em'}}>{inCtx ? '📥' : ok ? '·' : '🔒'}</span>
              <span style={{flex: 1}}>
                {d.title}
                <span style={{color: 'var(--viz-muted)', fontSize: '0.78rem'}}>［{ACL_LABEL[d.acl]}］</span>
              </span>
              {inCtx && !ok && <span style={{color: 'var(--viz-bad)', fontSize: '0.76rem'}}>越权进入上下文</span>}
              {!inCtx && inTopK && !ok && strat === 'post' && (
                <span style={{color: 'var(--viz-s6)', fontSize: '0.76rem'}}>占了名额又被丢掉</span>
              )}
            </div>
          );
        })}
      </div>

      <div
        style={{
          border: '1px solid var(--ifm-color-emphasis-300)',
          borderRadius: 8,
          padding: '8px 10px',
          margin: '10px 0 8px',
          fontSize: '0.88rem',
        }}
      >
        <b>🤖 系统回答：</b>
        <span style={{color: leaked ? 'var(--viz-bad)' : 'inherit'}}>{answerText}</span>
        <div style={{fontSize: '0.78rem', color: 'var(--viz-muted)', marginTop: 4}}>
          上下文里有 {context.length} 份文档
          {strat === 'post' && blocked.length > 0 && <>（另有 {blocked.length} 份因权限被丢弃）</>}
        </div>
      </div>

      <Message>
        <span style={{color: verdict.tone}}>
          {verdict.icon} <b>{verdict.title}</b>
        </span>
        <br />
        {verdict.body}
      </Message>
    </PlaygroundCard>
  );
}
