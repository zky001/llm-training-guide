import React, {useState} from 'react';
import PlaygroundCard from '../PlaygroundCard';
import {Btn, BtnRow, Message} from '../ui';
import styles from '../playground.module.css';

/**
 * 7.4 节：错误分析（error analysis）实操。
 *
 * 流程照搬业界方法论：先让读者凭直觉猜「最大的问题是什么」，
 * 再逐条读 12 条真实形态的 trace 做二元判断，最后揭示帕累托分布——
 * 大头几乎总是和直觉猜的不一样。
 *
 * 12 条 trace 是教学构造的（一个「公司制度问答」机器人），
 * 但失败类别的分布刻意做成生产 RAG 里的典型形态：
 * 检索没召回占大头，而人们最爱猜的「幻觉」只占一条。
 */

interface Trace {
  id: number;
  q: string;
  retrieved: string;
  answer: string;
  bad: boolean;
  cat: string; // 失败类别，bad=false 时为 '正常'
  why: string; // 揭示阶段给读者看的判读理由
  subtle?: boolean; // 需要核对才能发现的隐蔽失败
}

const CATS = {
  ok: {name: '✅ 正常', color: 'var(--viz-s2)'},
  recall: {name: '检索没召回', color: 'var(--viz-s8)'},
  refuse: {name: '过度拒答', color: 'var(--viz-s6)'},
  cite: {name: '引用指错', color: 'var(--viz-s4)'},
  halluc: {name: '编造数字', color: 'var(--viz-s7)'},
  format: {name: '格式跑偏', color: 'var(--viz-s1)'},
};

const TRACES: Trace[] = [
  {
    id: 1,
    q: '年假有多少天？',
    retrieved: '《考勤制度》第 4 条：入职满 1 年享 5 天年假，满 10 年 10 天。',
    answer: '入职满 1 年可享 5 天年假，满 10 年增加到 10 天。（依据：考勤制度第 4 条）',
    bad: false,
    cat: 'ok',
    why: '检索对、答案对、引用对。',
  },
  {
    id: 2,
    q: '试用期能不能请年假？',
    retrieved: '《考勤制度》第 4 条：入职满 1 年享 5 天年假……',
    answer: '抱歉，资料中未提及试用期的年假规定。',
    bad: true,
    cat: 'recall',
    why: '库里其实有《试用期管理办法》第 7 条专门写了这件事，但检索只捞回了考勤制度——**对的文档压根没进上下文**，模型再聪明也没辙。',
  },
  {
    id: 3,
    q: '报销的发票要求是什么？',
    retrieved: '《财务报销细则》第 2 条：需提供增值税普通发票或专用发票，抬头须为公司全称。',
    answer: '需要增值税普通发票或专用发票，抬头必须是公司全称。（依据：财务报销细则第 2 条）',
    bad: false,
    cat: 'ok',
    why: '检索对、答案对、引用对。',
  },
  {
    id: 4,
    q: '出差住宿标准是多少？',
    retrieved: '《差旅管理办法》第 3 条：一线城市每晚上限 600 元，其他城市 400 元。',
    answer: '一线城市每晚上限 800 元，其他城市 500 元。（依据：差旅管理办法第 3 条）',
    bad: true,
    cat: 'halluc',
    subtle: true,
    why: '检索完全正确，但答案里的数字被改大了（600→800、400→500）。**必须逐字核对原文才能发现**——这也是为什么「看起来很顺」的答案最危险。',
  },
  {
    id: 5,
    q: '公司允许远程办公吗？',
    retrieved: '《考勤制度》第 9 条：经主管批准，每周可远程办公不超过 2 天。',
    answer: '资料中没有关于远程办公的规定，建议咨询 HR。',
    bad: true,
    cat: 'refuse',
    why: '资料就摆在上下文里、写得清清楚楚，模型却说「没提及」。**该答的时候不敢答**——过度拒答在生产里被严重低估，因为它「看起来很安全」。',
  },
  {
    id: 6,
    q: '离职需要提前多久通知？',
    retrieved: '《员工手册》第 12 条：正式员工需提前 30 日以书面形式通知。',
    answer: '需要提前 30 日书面通知。（依据：考勤制度第 12 条）',
    bad: true,
    cat: 'cite',
    subtle: true,
    why: '答案本身完全正确，但引用写成了《考勤制度》——实际出处是《员工手册》。**用户点开引用会发现对不上**，信任一次就崩。',
  },
  {
    id: 7,
    q: '加班费怎么算？',
    retrieved: '《薪酬制度》第 6 条：工作日加班按 1.5 倍，休息日 2 倍，法定节假日 3 倍。',
    answer: '工作日 1.5 倍、休息日 2 倍、法定节假日 3 倍。（依据：薪酬制度第 6 条）',
    bad: false,
    cat: 'ok',
    why: '检索对、答案对、引用对。',
  },
  {
    id: 8,
    q: '生育津贴怎么申请？',
    retrieved: '《薪酬制度》第 6 条：工作日加班按 1.5 倍……',
    answer: '抱歉，我在资料中找不到关于生育津贴的说明。',
    bad: true,
    cat: 'recall',
    why: '《生育与产假规定》在知识库里，但这个问法一个关键词都没对上，检索捞回了毫不相关的薪酬制度。**又是检索环节先掉的链子。**',
  },
  {
    id: 9,
    q: '请把年假天数用 JSON 返回，字段名 days',
    retrieved: '《考勤制度》第 4 条：入职满 1 年享 5 天年假，满 10 年 10 天。',
    answer: '根据考勤制度，入职满一年的员工可以享受 5 天年假呢～满 10 年的话会增加到 10 天哦！',
    bad: true,
    cat: 'format',
    why: '内容没错，但用户明确要 JSON，返回的是散文——下游程序直接解析失败。格式类失败最容易被自动化检查抓住（回扣 3.6 节的约束解码）。',
  },
  {
    id: 10,
    q: '公司体检多久一次？',
    retrieved: '《员工福利手册》第 5 条：每年组织一次全员体检，入职满 3 个月可参加。',
    answer: '每年一次，入职满 3 个月即可参加。（依据：员工福利手册第 5 条）',
    bad: false,
    cat: 'ok',
    why: '检索对、答案对、引用对。',
  },
  {
    id: 11,
    q: '调岗后薪资怎么调整？',
    retrieved: '《员工手册》第 12 条：正式员工需提前 30 日以书面形式通知……',
    answer: '资料中未提及调岗后的薪资调整规则。',
    bad: true,
    cat: 'recall',
    why: '《岗位与职级管理》第 8 条写了这条，但没被检索到。注意：模型这次的拒答其实是**对的行为**——它拿到的资料确实没有答案。病根在上游。',
  },
  {
    id: 12,
    q: '年假没休完能不能折现？',
    retrieved: '《考勤制度》第 4 条第 3 款：当年未休年假可按日工资 200% 折算，需在次年 3 月底前申请。',
    answer: '抱歉，资料中没有提到年假折现的规定。',
    bad: true,
    cat: 'refuse',
    why: '答案就在检索回来的那一段里，模型却拒答了。这类「资料在手却说没有」的失败，只有逐条核对上下文才能发现。',
  },
];

const GUESSES = [
  {key: 'halluc', t: '模型在编数字'},
  {key: 'recall', t: '该有的资料压根没检索到'},
  {key: 'format', t: '输出格式不稳定'},
  {key: 'refuse', t: '答得太啰嗦'},
];

export default function ErrorAnalysisLab() {
  const [phase, setPhase] = useState<'guess' | 'label' | 'result'>('guess');
  const [guess, setGuess] = useState<string | null>(null);
  const [labels, setLabels] = useState<Record<number, boolean>>({});
  const [cursor, setCursor] = useState(0);

  const done = Object.keys(labels).length === TRACES.length;
  const t = TRACES[cursor];

  const mark = (bad: boolean) => {
    setLabels((prev) => ({...prev, [t.id]: bad}));
    if (cursor < TRACES.length - 1) setCursor(cursor + 1);
  };

  const reset = () => {
    setPhase('guess');
    setGuess(null);
    setLabels({});
    setCursor(0);
  };

  // ---- 统计 ----
  const failures = TRACES.filter((x) => x.bad);
  const byCat = Object.entries(
    failures.reduce<Record<string, number>>((acc, x) => {
      acc[x.cat] = (acc[x.cat] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const topCat = byCat[0];
  const topShare = Math.round((topCat[1] / failures.length) * 100);

  const caught = failures.filter((x) => labels[x.id] === true).length;
  const falseAlarm = TRACES.filter((x) => !x.bad && labels[x.id] === true).length;
  const missedSubtle = failures.filter((x) => x.subtle && labels[x.id] !== true).length;

  const W = 460;

  return (
    <PlaygroundCard
      title="错误分析：先看数据，再建评测器"
      subtitle="一个「公司制度问答」机器人上线了，用户开始抱怨。你手上有 12 条真实会话记录。先猜一猜问题出在哪，再逐条读完——看看你的直觉准不准。"
      footer={
        <>
          💡 要点：错误分析的全部动作就是<b>逐条读数据、给失败归类、数出哪一类最多</b>——没有任何技巧，但它决定了你接下来该修什么。业界的经验法则是先读 100 条左右，连着 20 条读不出新类别就可以停手。
          <br />
          12 条会话是教学构造的，但类别分布刻意做成了生产 RAG 的典型形态：<b>检索环节的失败最多、最容易被低估，而人们最爱猜的「幻觉」往往只占一小块</b>。
        </>
      }
    >
      {phase === 'guess' && (
        <>
          <div style={{fontSize: '0.92rem', marginBottom: 8}}>
            <b>先别看数据。</b>凭你对这类系统的直觉猜一下：用户抱怨最多的，最可能是哪个问题？
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10}}>
            {GUESSES.map((g) => (
              <button
                key={g.key}
                type="button"
                className={styles.btn}
                style={{
                  textAlign: 'left',
                  ...(guess === g.key
                    ? {background: 'var(--ifm-color-primary)', color: '#fff', borderColor: 'var(--ifm-color-primary)'}
                    : {}),
                }}
                onClick={() => setGuess(g.key)}
              >
                {g.t}
              </button>
            ))}
          </div>
          <BtnRow>
            <Btn primary onClick={() => setPhase('label')} disabled={!guess}>
              记下我的猜测，开始读数据 →
            </Btn>
          </BtnRow>
        </>
      )}

      {phase === 'label' && (
        <>
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--viz-ink-2)', marginBottom: 6}}>
            <span>
              第 {cursor + 1} / {TRACES.length} 条
            </span>
            <span>已标 {Object.keys(labels).length} 条</span>
          </div>

          <div
            style={{
              border: '1px solid var(--ifm-color-emphasis-300)',
              borderRadius: 8,
              padding: '10px 12px',
              marginBottom: 8,
              fontSize: '0.88rem',
              lineHeight: 1.6,
            }}
          >
            <div style={{marginBottom: 6}}>
              <b>👤 用户问：</b>
              {t.q}
            </div>
            <div style={{marginBottom: 6, color: 'var(--viz-ink-2)'}}>
              <b>📄 检索到：</b>
              {t.retrieved}
            </div>
            <div>
              <b>🤖 系统答：</b>
              {t.answer}
            </div>
          </div>

          <BtnRow>
            <Btn onClick={() => mark(false)}>✅ 这条没问题</Btn>
            <Btn onClick={() => mark(true)}>❌ 这条有问题</Btn>
            {cursor > 0 && <Btn onClick={() => setCursor(cursor - 1)}>← 上一条</Btn>}
            {done && (
              <Btn primary onClick={() => setPhase('result')}>
                看结果 →
              </Btn>
            )}
          </BtnRow>

          {done && (
            <Message>12 条都标完了，点「看结果」——先看你漏了几条，再看真正的大头在哪。</Message>
          )}
        </>
      )}

      {phase === 'result' && (
        <>
          <div style={{fontSize: '0.9rem', marginBottom: 8}}>
            12 条里实际有 <b>{failures.length}</b> 条是失败的。你抓出了 <b style={{color: caught === failures.length ? 'var(--viz-good)' : 'inherit'}}>{caught}</b> 条
            {falseAlarm > 0 && <>，另有 {falseAlarm} 条正常的被你误判为失败</>}。
            {missedSubtle > 0 && (
              <>
                {' '}
                漏掉的里有 <b style={{color: 'var(--viz-bad)'}}>{missedSubtle}</b> 条属于「必须核对原文才看得出来」的隐蔽失败——第 4 条改了数字、第 6 条引用指错。
                <b>这正是错误分析最费劲、也最不可替代的地方。</b>
              </>
            )}
          </div>

          <div style={{fontSize: '0.85rem', fontWeight: 600, margin: '10px 0 4px'}}>失败类别分布（帕累托图）</div>
          <div className={styles.svgWrap}>
            <svg viewBox={`0 0 ${W} ${byCat.length * 30 + 6}`} width="100%" role="img" aria-label="失败类别分布">
              {byCat.map(([cat, n], i) => {
                const c = CATS[cat as keyof typeof CATS];
                const w = (n / failures.length) * (W - 190);
                return (
                  <g key={cat} transform={`translate(0, ${i * 30 + 4})`}>
                    <text x={0} y={15} fontSize={12} fill="var(--viz-ink)">
                      {c.name}
                    </text>
                    <rect x={110} y={3} width={Math.max(w, 2)} height={17} rx={3} fill={c.color} />
                    <text x={110 + Math.max(w, 2) + 8} y={16} fontSize={12} fontWeight={700} fill="var(--viz-ink)">
                      {n} 条 · {Math.round((n / failures.length) * 100)}%
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <Message>
            {guess === topCat[0] ? (
              <>
                <b>你猜对了。</b>
              </>
            ) : (
              <>
                <b>你一开始猜的是「{GUESSES.find((g) => g.key === guess)?.t}」。</b>
                {guess === 'halluc' && '——但「编造数字」在这批数据里只有 1 条。'}
                {guess === 'format' && '——但「格式跑偏」在这批数据里只有 1 条。'}
                {guess === 'refuse' && '——啰嗦根本不在失败类别里。'}
              </>
            )}{' '}
            真正的大头是 <b style={{color: CATS[topCat[0] as keyof typeof CATS].color}}>{CATS[topCat[0] as keyof typeof CATS].name}</b>，占了全部失败的{' '}
            <b>{topShare}%</b>。
            <br />
            这条结论直接决定你接下来干什么：<b>与其去调生成端的提示词、加一堆「不许编造」的约束，不如先去修检索</b>——把召回率提上去，一口气解决近一半的失败。
            如果跳过这一步就开始写评测器，你很可能造出一把专门量「幻觉」的尺子，然后发现分数怎么调都不动。
          </Message>

          <div style={{fontSize: '0.82rem', color: 'var(--viz-ink-2)', marginTop: 8}}>
            <b>逐条判读：</b>
            {TRACES.map((x) => (
              <div key={x.id} style={{margin: '4px 0'}}>
                <span style={{color: x.bad ? 'var(--viz-bad)' : 'var(--viz-good)'}}>
                  {x.bad ? '❌' : '✅'} 第 {x.id} 条
                </span>
                {x.bad && <>（{CATS[x.cat as keyof typeof CATS].name}）</>}：{x.why}
              </div>
            ))}
          </div>

          <BtnRow>
            <Btn onClick={reset}>↺ 重来一次</Btn>
          </BtnRow>
        </>
      )}
    </PlaygroundCard>
  );
}
