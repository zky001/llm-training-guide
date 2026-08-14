import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import styles from './index.module.css';

const FEATURES: {icon: string; title: string; desc: string}[] = [
  {
    icon: '🧠',
    title: '直觉优先，双轨难度',
    desc: '每一节先用类比和动画把直觉讲透（高中生可读），数学推导折叠在「深入一层」里（大学生展开细看）。右下角一键切换全站模式。',
  },
  {
    icon: '🎮',
    title: '一路动手做实验',
    desc: '不是静态配图：拖动小球体验梯度下降、亲手训练 BPE 分词器、掷「语言骰子」看模型怎么说话——概念在你手里动起来。',
  },
  {
    icon: '🏔️',
    title: '从零到 RLHF 的完整地图',
    desc: '预备数学 → 神经网络 → Transformer → 预训练 → SFT/RLHF → 推理部署 → 评测，一条主线讲完大模型的完整生产流水线。',
  },
  {
    icon: '🛠️',
    title: '看懂之后，动手训一个',
    desc: '实战篇 31 节课，每节都是「流程图 + 方法论 + 核心代码 + 参数配置表」：学习率填多少、显存不够砍什么、多卡怎么配——把原理变成手艺。',
  },
];

const CHAPTERS: {n: string; title: string; desc: string; href: string; done: boolean}[] = [
  {n: '第 0 章', title: '预备知识', desc: '机器学习、向量矩阵、概率、梯度——只需初中代数就能上车', href: '/docs/prerequisites', done: true},
  {n: '第 1 章', title: '什么是语言模型', desc: '预测下一个词、分词（BPE）、词向量', href: '/docs/language-models', done: true},
  {n: '第 2 章', title: '神经网络与训练三件套', desc: '损失、梯度下降、反向传播，浏览器里现场训练', href: '/docs/neural-networks', done: true},
  {n: '第 3 章', title: 'Transformer 架构', desc: '注意力机制、QKV、位置编码、采样生成', href: '/docs/transformer', done: true},
  {n: '第 4 章', title: '预训练', desc: '数据工程、Scaling Laws、GPU 集群与并行策略', href: '/docs/pretraining', done: true},
  {n: '第 5 章', title: '后训练与对齐', desc: 'SFT、RLHF、DPO/GRPO、推理强化学习', href: '/docs/post-training', done: true},
  {n: '第 6 章', title: '推理与部署', desc: 'KV Cache、量化、蒸馏、vLLM', href: '/docs/inference', done: true},
  {n: '第 7 章', title: '评测', desc: 'Benchmark、数据污染、LLM 当裁判', href: '/docs/evaluation', done: true},
  {n: '第 8 章', title: '前沿与全景', desc: 'MoE、长上下文、多模态、推理模型', href: '/docs/frontier', done: true},
  {n: '附录', title: '术语表 · 动手路线 · 资料', desc: '全站术语、nanoGPT 实践指南、论文清单', href: '/docs/appendix/glossary', done: true},
];

const KB_CHAPTERS: {n: string; title: string; desc: string; href: string; done: boolean}[] = [
  {n: 'K0', title: '为什么需要外挂大脑', desc: '模型三大先天缺陷；RAG = 开卷考试', href: '/kb/why-rag', done: true},
  {n: 'K1', title: '语义检索', desc: '把「意思」变成坐标，按意思找资料', href: '/kb/semantic-search', done: true},
  {n: 'K2', title: '切块的艺术', desc: '文档怎么切，决定检索准不准', href: '/kb/chunking', done: true},
  {n: 'K3', title: '三种找法', desc: '关键词 vs 向量 vs 混合检索', href: '/kb/retrieval-methods', done: true},
  {n: 'K4', title: '重排', desc: '把最该看的顶上来', href: '/kb/reranking', done: true},
  {n: 'K5', title: '生成与引用', desc: '让答案有据可查', href: '/kb/generation', done: true},
  {n: 'K6', title: '评测', desc: 'RAG 三元组与三大失败模式', href: '/kb/evaluation', done: true},
  {n: 'K7', title: '进阶与前沿', desc: 'GraphRAG、Agentic RAG、RAG vs 长上下文', href: '/kb/frontier', done: true},
  {n: '附录', title: '实战路线', desc: '100 行搭一个 RAG；向量库地图', href: '/kb/appendix', done: true},
];

const AGENT_CHAPTERS: {n: string; title: string; desc: string; href: string; done: boolean}[] = [
  {n: 'A0', title: '从聊天到行动', desc: '智能体 = 模型 + 工具 + 循环；自主性光谱', href: '/agents/from-chat-to-action', done: true},
  {n: 'A1', title: '工具调用', desc: 'Function Calling 全流程；会用工具是训练出来的', href: '/agents/tool-use', done: true},
  {n: 'A2', title: '规划与反思', desc: '把大事拆小、做完回头看', href: '/agents/planning-reflection', done: true},
  {n: 'A3', title: '记忆与上下文工程', desc: '工作记忆、长期记忆与 Agentic RAG', href: '/agents/memory-context', done: true},
  {n: 'A4', title: '编排模式', desc: '五种工作流积木及其组合', href: '/agents/orchestration', done: true},
  {n: 'A5', title: '多智能体系统', desc: '分工协作与 MCP / A2A 协议', href: '/agents/multi-agent', done: true},
  {n: 'A6', title: '智能体上电脑', desc: '代码智能体与计算机使用', href: '/agents/computer-use', done: true},
  {n: 'A7', title: '评测与可靠性', desc: '错误复利、SWE-bench 与评测驱动开发', href: '/agents/agent-evaluation', done: true},
  {n: 'A8', title: '安全与未来', desc: '提示注入、最小权限与 Agentic RL', href: '/agents/safety-frontier', done: true},
  {n: '附录', title: '实战路线', desc: '100 行代码写一个 Agent；框架地图', href: '/agents/appendix', done: true},
];

const TRAIN_CHAPTERS: {n: string; title: string; desc: string; href: string; done: boolean}[] = [
  {n: 'T0', title: '开工准备', desc: '课程总纲、环境工具链、显存/算力/时间三本账', href: '/train/kickoff', done: true},
  {n: 'T1', title: '数据工程', desc: '采集、清洗、去重、训自己的分词器', href: '/train/data', done: true},
  {n: 'T2', title: '模型实现', desc: '手写 GPT、RMSNorm/SwiGLU/RoPE/GQA、参数量与 FLOPs', href: '/train/model', done: true},
  {n: 'T3', title: '预训练主循环', desc: '数据加载、训练循环、学习率、优化器、混合精度', href: '/train/pretrain-loop', done: true},
  {n: 'T4', title: '规模化与稳定性', desc: 'DDP/FSDP、3D 并行、断点续训、监控与事故处置', href: '/train/scaling', done: true},
  {n: 'T5', title: '中期训练', desc: '继续预训练灌领域知识、长上下文扩展', href: '/train/midtrain', done: true},
  {n: 'T6', title: '后训练', desc: 'SFT、LoRA/QLoRA、奖励模型、DPO、GRPO', href: '/train/posttrain', done: true},
  {n: 'T7', title: '评测与迭代', desc: '曲线诊断、下游评测、消融实验方法论', href: '/train/eval', done: true},
  {n: 'T8', title: '交付上线', desc: '导出合并、量化打包、部署自测、总配方', href: '/train/ship', done: true},
  {n: '附录', title: '速查手册', desc: '全部超参速查、报错急救、工具地图', href: '/train/appendix', done: true},
];

const PATHS: {icon: string; who: string; how: string}[] = [
  {
    icon: '🎒',
    who: '高中生 / 零基础',
    how: '从第 0 章开始按顺序读，保持「直觉模式」，把每个实验都玩一遍，跳过所有「深入一层」。',
  },
  {
    icon: '🎓',
    who: '大学生 / 有数学基础',
    how: '快速过第 0 章，从第 1 章起展开每节的「深入一层」，推导和代码都别放过，配合章末自测。',
  },
  {
    icon: '💼',
    who: '工程师 / 从业者',
    how: '直接跳到感兴趣的章节（预训练、RLHF、推理优化），把交互实验当作给别人讲解时的演示工具。',
  },
  {
    icon: '🛠️',
    who: '想真的训一个模型',
    how: '直接进实战篇：31 节课带着走完数据、预训练、后训练、部署全流程，每节都有能跑的代码和参数配置表。没有集群就走「nano 档」，单卡也能全程跟做。',
  },
];

function Hero() {
  return (
    <header className={styles.hero}>
      <div className={styles.heroInner}>
        <Heading as="h1" className={styles.heroTitle}>
          大模型是怎么<span className={styles.heroAccent}>炼成</span>的
        </Heading>
        <p className={styles.heroSubtitle}>
          三部曲讲清原理：上篇讲大模型怎么炼成，中篇讲怎么给它接上你的知识（RAG），下篇拆开智能体怎么办事。
          <br />
          新增<b>实战篇</b>：31 节课，带你从装环境一路训到部署上线。
          <br />
          双轨难度 · 动手实验 · 中文原创 · 完全开源
        </p>
        <div className={styles.heroButtons}>
          <Link className="button button--primary button--lg" to="/docs/intro">
            📖 上篇 · 大模型
          </Link>
          <Link className="button button--primary button--lg" to="/kb/intro">
            📚 中篇 · 知识库
          </Link>
          <Link className="button button--primary button--lg" to="/agents/intro">
            🤖 下篇 · 智能体
          </Link>
          <Link className="button button--primary button--lg" to="/train/intro">
            🛠️ 实战篇 · 训练营
          </Link>
          <Link
            className="button button--secondary button--outline button--lg"
            to="https://github.com/zky001/llm-training-guide"
          >
            GitHub ⭐
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout description="从预测下一个词到 RLHF —— 双轨难度、交互实验、人人都能看懂的大模型训练图解教程">
      <Hero />
      <main>
        <section className={styles.section}>
          <div className="container">
            <div className={styles.featureGrid}>
              {FEATURES.map((f) => (
                <div key={f.title} className={styles.featureCard}>
                  <div className={styles.featureIcon}>{f.icon}</div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={clsx(styles.section, styles.sectionAlt)}>
          <div className="container">
            <Heading as="h2" className={styles.sectionTitle}>
              🧭 三条学习路径
            </Heading>
            <div className={styles.pathGrid}>
              {PATHS.map((p) => (
                <div key={p.who} className={styles.pathCard}>
                  <div className={styles.pathWho}>
                    {p.icon} {p.who}
                  </div>
                  <p>{p.how}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className="container">
            <Heading as="h2" className={styles.sectionTitle}>
              📖 上篇 · 大模型是怎么炼成的（已完稿）
            </Heading>
            <div className={styles.chapterGrid}>
              {CHAPTERS.map((c) => (
                <Link key={c.n} to={c.href} className={styles.chapterCard}>
                  <div className={styles.chapterHead}>
                    <span className={styles.chapterNo}>{c.n}</span>
                    <span className={c.done ? styles.badgeDone : styles.badgeWip}>
                      {c.done ? '✅ 可阅读' : '🚧 规划中'}
                    </span>
                  </div>
                  <div className={styles.chapterTitle}>{c.title}</div>
                  <div className={styles.chapterDesc}>{c.desc}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={clsx(styles.section, styles.sectionAlt)}>
          <div className="container">
            <Heading as="h2" className={styles.sectionTitle}>
              📚 中篇 · 给 AI 接上你的知识 / RAG（已完稿）
            </Heading>
            <div className={styles.chapterGrid}>
              {KB_CHAPTERS.map((c) => (
                <Link key={c.n} to={c.href} className={styles.chapterCard}>
                  <div className={styles.chapterHead}>
                    <span className={styles.chapterNo}>{c.n}</span>
                    <span className={c.done ? styles.badgeDone : styles.badgeWip}>
                      {c.done ? '✅ 可阅读' : '🚧 规划中'}
                    </span>
                  </div>
                  <div className={styles.chapterTitle}>{c.title}</div>
                  <div className={styles.chapterDesc}>{c.desc}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className="container">
            <Heading as="h2" className={styles.sectionTitle}>
              🤖 下篇 · 智能体是怎么工作的（已完稿）
            </Heading>
            <div className={styles.chapterGrid}>
              {AGENT_CHAPTERS.map((c) => (
                <Link key={c.n} to={c.href} className={styles.chapterCard}>
                  <div className={styles.chapterHead}>
                    <span className={styles.chapterNo}>{c.n}</span>
                    <span className={c.done ? styles.badgeDone : styles.badgeWip}>
                      {c.done ? '✅ 可阅读' : '🚧 规划中'}
                    </span>
                  </div>
                  <div className={styles.chapterTitle}>{c.title}</div>
                  <div className={styles.chapterDesc}>{c.desc}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className={clsx(styles.section, styles.sectionAlt)}>
          <div className="container">
            <Heading as="h2" className={styles.sectionTitle}>
              🛠️ 实战篇 · 从 0 训一个大模型（31 节 · 已完稿）
            </Heading>
            <p className={styles.sectionLead}>
              前三篇讲原理，这一篇讲手艺：每节固定「🔄 流程 → 🧭 方法论 → 💻 核心代码 → 🎛️ 参数配置」四段，
              把「学习率填多少、显存不够砍什么、多卡怎么配」一个个写成表。没有集群也能跟做——每节都有单卡可跑的 nano 档配方。
            </p>
            <div className={styles.chapterGrid}>
              {TRAIN_CHAPTERS.map((c) => (
                <Link key={c.n} to={c.href} className={styles.chapterCard}>
                  <div className={styles.chapterHead}>
                    <span className={styles.chapterNo}>{c.n}</span>
                    <span className={c.done ? styles.badgeDone : styles.badgeWip}>
                      {c.done ? '✅ 可阅读' : '🚧 规划中'}
                    </span>
                  </div>
                  <div className={styles.chapterTitle}>{c.title}</div>
                  <div className={styles.chapterDesc}>{c.desc}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
