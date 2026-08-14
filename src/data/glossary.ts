/**
 * 全站术语表：正文中用 <Term id="xxx">显示文字</Term> 引用，
 * 附录术语表页面也由这份数据渲染。
 * 新增术语时保持 def 是「一句人话」，专业展开放到对应章节里。
 */
export interface GlossaryEntry {
  /** 唯一 id，小写英文/连字符 */
  id: string;
  /** 中文名 */
  zh: string;
  /** 英文名 */
  en: string;
  /** 一句话人话解释 */
  def: string;
  /** 首次出现的章（用于术语表分组），如 "0" "1" "4" */
  chapter?: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  // ---- 第 0 章 ----
  {id: 'machine-learning', zh: '机器学习', en: 'Machine Learning', def: '不靠人手写规则，而是让程序从大量数据里自动找规律（调参数）的方法。', chapter: '0'},
  {id: 'model', zh: '模型', en: 'Model', def: '一个带很多可调参数的数学函数：输入进去、答案出来。「训练」就是调这些参数。', chapter: '0'},
  {id: 'parameter', zh: '参数', en: 'Parameter', def: '模型内部可以调节的数字旋钮。大模型的「70 亿参数」就是 70 亿个这样的旋钮。', chapter: '0'},
  {id: 'vector', zh: '向量', en: 'Vector', def: '一串排好队的数字，可以看成高维空间中的一个点或一支箭头。', chapter: '0'},
  {id: 'matrix', zh: '矩阵', en: 'Matrix', def: '按行列排好的一表数字；乘一个向量相当于对空间做旋转、拉伸等变换。', chapter: '0'},
  {id: 'probability-distribution', zh: '概率分布', en: 'Probability Distribution', def: '给每种可能的结果各分配一个概率、加起来等于 1 的清单。', chapter: '0'},
  {id: 'loss', zh: '损失函数', en: 'Loss Function', def: '给模型「错得有多离谱」打分的函数：分数越低模型越好，训练就是让它变低。', chapter: '0'},
  {id: 'gradient', zh: '梯度', en: 'Gradient', def: '损失对每个参数的「坡度」：告诉你把参数往哪边调、调多少能让损失下降最快。', chapter: '0'},
  {id: 'gradient-descent', zh: '梯度下降', en: 'Gradient Descent', def: '沿着坡度反方向一小步一小步往下走、不断降低损失的训练算法，像蒙着眼下山。', chapter: '0'},
  {id: 'learning-rate', zh: '学习率', en: 'Learning Rate', def: '每一步往下走多大步。太小走不动，太大会直接飞出山谷。', chapter: '0'},
  {id: 'local-minimum', zh: '局部最低点', en: 'Local Minimum', def: '周围都比它高、但不一定是全场最低的「小山谷」；下山有可能困在这里。', chapter: '0'},

  // ---- 第 1 章 ----
  {id: 'language-model', zh: '语言模型', en: 'Language Model', def: '给定前文、预测下一个词（的概率分布）的模型。大模型本质上就是它的放大版。', chapter: '1'},
  {id: 'llm', zh: '大语言模型', en: 'Large Language Model (LLM)', def: '参数量达到数十亿以上、用海量文本训练出来的语言模型，如 GPT、Claude、Qwen。', chapter: '1'},
  {id: 'token', zh: '词元', en: 'Token', def: '模型处理文本的最小单位，可能是一个字、半个词或一个词组。文本先切成 token 再进模型。', chapter: '1'},
  {id: 'tokenization', zh: '分词', en: 'Tokenization', def: '把一段文本切成一串 token 的过程。', chapter: '1'},
  {id: 'bpe', zh: '字节对编码', en: 'Byte Pair Encoding (BPE)', def: '一种造 token 词表的算法：不断把语料里最常一起出现的相邻组合合并成新 token。', chapter: '1'},
  {id: 'vocabulary', zh: '词表', en: 'Vocabulary', def: '模型认识的全部 token 的清单，常见规模是几万到二十几万个。', chapter: '1'},
  {id: 'embedding', zh: '词向量 / 嵌入', en: 'Embedding', def: '把每个 token 变成一串数字（向量），让「意思相近」的词在空间里离得近。', chapter: '1'},
  {id: 'n-gram', zh: 'n 元语法', en: 'n-gram', def: '只看前 n−1 个词来统计下一个词概率的老式语言模型，简单但看不远。', chapter: '1'},
  {id: 'oov', zh: '未登录词', en: 'Out-of-Vocabulary (OOV)', def: '词表里没有的词。BPE 类分词法能把它拆成更小的碎片，避免模型完全不认识。', chapter: '1'},
  {id: 'perplexity', zh: '困惑度', en: 'Perplexity', def: '衡量语言模型好坏的指标：模型对真实文本有多「惊讶」，越低越好。', chapter: '1'},

  // ---- 第 2 章 ----
  {id: 'neural-network', zh: '神经网络', en: 'Neural Network', def: '由大量简单计算单元（神经元）分层连接而成的函数，能拟合非常复杂的规律。', chapter: '2'},
  {id: 'activation', zh: '激活函数', en: 'Activation Function', def: '神经元里的非线性开关（如 ReLU）；没有它，叠再多层也只是一条直线。', chapter: '2'},
  {id: 'backpropagation', zh: '反向传播', en: 'Backpropagation', def: '从输出端往回逐层计算每个参数梯度的算法，是训练神经网络的核心机制。', chapter: '2'},
  {id: 'sgd', zh: '随机梯度下降', en: 'SGD', def: '每次只用一小批数据估算梯度并更新参数的梯度下降，又快又省内存。', chapter: '2'},
  {id: 'batch', zh: '批 / 批大小', en: 'Batch / Batch Size', def: '一次参数更新所用的那一小撮训练样本及其数量。', chapter: '2'},

  // ---- 第 2 章（补充） ----
  {id: 'relu', zh: 'ReLU', en: 'Rectified Linear Unit', def: '最常用的激活函数：负数归零、正数原样通过。每个 ReLU 神经元给函数贡献一个「折角」。', chapter: '2'},
  {id: 'sigmoid', zh: 'Sigmoid 函数', en: 'Sigmoid', def: '把任意数字压进 0~1 之间的 S 形函数，常用来表示概率或「开关程度」。', chapter: '2'},
  {id: 'hidden-layer', zh: '隐藏层', en: 'Hidden Layer', def: '神经网络中夹在输入和输出之间的中间层，负责逐层加工特征。', chapter: '2'},
  {id: 'cross-entropy', zh: '交叉熵', en: 'Cross-Entropy', def: '分类和语言模型的标准损失：看模型给正确答案分配了多少概率，概率越小罚分越重。', chapter: '2'},
  {id: 'overfitting', zh: '过拟合', en: 'Overfitting', def: '模型把训练数据里的噪声也背了下来，导致在没见过的数据上反而表现变差。', chapter: '2'},
  {id: 'autograd', zh: '自动微分', en: 'Automatic Differentiation', def: '深度学习框架自动帮你算所有参数梯度的机制，反向传播就是它的核心算法。', chapter: '2'},

  // ---- 第 3 章 ----
  {id: 'transformer', zh: 'Transformer', en: 'Transformer', def: '2017 年提出的神经网络架构，靠注意力机制并行处理整段文本，是所有主流大模型的骨架。', chapter: '3'},
  {id: 'attention', zh: '注意力机制', en: 'Attention', def: '让每个词按「相关程度」加权参考句中其他词的机制，是 Transformer 的核心。', chapter: '3'},
  {id: 'multi-head', zh: '多头注意力', en: 'Multi-Head Attention', def: '同时运行多组注意力，每个「头」学会关注一种不同的关系（指代、语法、位置……）。', chapter: '3'},
  {id: 'positional-encoding', zh: '位置编码', en: 'Positional Encoding', def: '给每个位置发的「工牌」：注意力本身不分先后，位置信息要额外注入。', chapter: '3'},
  {id: 'causal-mask', zh: '因果遮罩', en: 'Causal Mask', def: '生成式模型的规则：每个词只准看它前面的词，不许偷看未来。', chapter: '3'},
  {id: 'residual', zh: '残差连接', en: 'Residual Connection', def: '每层的输出 = 输入 + 修正量。给梯度修了一条直达电梯，深层网络才训得动。', chapter: '3'},
  {id: 'layer-norm', zh: '层归一化', en: 'Layer Normalization', def: '每层把数值重新校准到稳定范围，防止信号越传越大或越传越小。', chapter: '3'},
  {id: 'feed-forward', zh: '前馈网络', en: 'Feed-Forward Network (FFN)', def: 'Transformer 块里注意力之后的小型多层网络，逐个位置加工信息，占了大头参数。', chapter: '3'},
  {id: 'logits', zh: '逻辑值', en: 'Logits', def: '模型输出层的原始打分（可正可负），过一次 softmax 才变成概率。', chapter: '3'},
  {id: 'softmax', zh: 'Softmax', en: 'Softmax', def: '把一组任意打分变成总和为 1 的概率分布的函数：分高的占大头，但谁都有份。', chapter: '3'},
  {id: 'context-window', zh: '上下文窗口', en: 'Context Window', def: '模型一次能「看在眼里」的最大 token 数，超出的部分它就不知道了。', chapter: '3'},
  {id: 'temperature', zh: '温度', en: 'Temperature', def: '控制生成随机性的旋钮：调低更保守稳定，调高更天马行空。', chapter: '3'},
  {id: 'top-k', zh: 'Top-k 采样', en: 'Top-k Sampling', def: '只在概率最高的 k 个候选词里抽签，把长尾里的怪词直接排除。', chapter: '3'},
  {id: 'top-p', zh: 'Top-p（核）采样', en: 'Top-p / Nucleus Sampling', def: '按概率从高到低累加，刚够 p（如 90%）就截断，在这批「核心候选」里抽签。', chapter: '3'},
  {id: 'constrained-decoding', zh: '约束解码', en: 'Constrained Decoding', def: '采样前把「会导致格式非法」的候选 token 直接屏蔽，让输出必然符合 JSON、正则或语法——保证格式，不保证内容。', chapter: '3'},
  {id: 'autoregressive', zh: '自回归', en: 'Autoregressive', def: '一次只生成一个词，把它拼回输入再生成下一个——大模型说话的基本循环。', chapter: '3'},

  // ---- 第 4 章 ----
  {id: 'pretraining', zh: '预训练', en: 'Pre-training', def: '用海量普通文本做「预测下一个词」训练，让模型学会语言和世界知识的阶段，占算力大头。', chapter: '4'},
  {id: 'scaling-laws', zh: '缩放定律', en: 'Scaling Laws', def: '模型能力随参数量、数据量、算力按可预测的规律提升的经验法则。', chapter: '4'},
  {id: 'data-mixture', zh: '数据配比', en: 'Data Mixture', def: '各数据源在训练语料里各占多少权重；它决定模型的强项分布，而且会随训练阶段变化。', chapter: '4'},
  {id: 'packing', zh: '序列打包', en: 'Sequence Packing', def: '把长短不一的文档首尾相接塞满定长训练序列，避免补白浪费算力；配文档级注意力隔断防止串味。', chapter: '4'},
  {id: 'knowledge-cutoff', zh: '知识截止日期', en: 'Knowledge Cutoff', def: '预训练语料快照的时间，模型对世界的了解大致停在这里——但它是个模糊的下界，不是保证。', chapter: '4'},
  {id: 'synthetic-data', zh: '合成数据', en: 'Synthetic Data', def: '用模型生成（改写、出题、蒸馏）而非人类原创的训练数据；能提升信息密度，但变不出新知识。', chapter: '4'},
  {id: 'annealing', zh: '退火', en: 'Annealing', def: '训练末段大幅提高优质数据比例、同时把学习率降到接近零的收尾阶段——对最终表现的影响远超其算力占比。', chapter: '4'},
  {id: 'gpu', zh: '图形处理器', en: 'GPU', def: '擅长同时做海量乘加运算的芯片，是训练大模型的主力硬件。', chapter: '4'},
  {id: 'checkpoint', zh: '检查点', en: 'Checkpoint', def: '训练过程中定期保存的模型参数快照，训练崩了可以从这里继续。', chapter: '4'},

  // ---- 第 4 章（补充） ----
  {id: 'mixed-precision', zh: '混合精度训练', en: 'Mixed Precision', def: '用 16 位数字做大部分计算（快、省显存），关键部位保留 32 位副本保精度。', chapter: '4'},
  {id: 'gradient-clipping', zh: '梯度裁剪', en: 'Gradient Clipping', def: '给梯度装限速器：超过阈值就按比例缩小，防止一步大更新把训练带崩。', chapter: '4'},
  {id: 'loss-spike', zh: '损失尖峰', en: 'Loss Spike', def: '训练中损失突然飙升的事故，常见处置是回滚到上个检查点并跳过可疑数据。', chapter: '4'},
  {id: 'data-parallelism', zh: '数据并行', en: 'Data Parallelism (DP)', def: '每张卡放一份完整模型、各吃不同数据，每步结束后大家把梯度求平均。', chapter: '4'},
  {id: 'tensor-parallelism', zh: '张量并行', en: 'Tensor Parallelism (TP)', def: '把每一层的大矩阵切开分给多张卡，算每层时都要卡间通信，需要极快互联。', chapter: '4'},
  {id: 'pipeline-parallelism', zh: '流水线并行', en: 'Pipeline Parallelism (PP)', def: '把模型按层切段，每张卡管几层，数据像流水线一样逐段接力。', chapter: '4'},
  {id: 'zero', zh: 'ZeRO', en: 'ZeRO (Zero Redundancy Optimizer)', def: '数据并行的省显存版：把优化器状态、梯度甚至参数切片分摊到各卡，用时再临时拼装。', chapter: '4'},
  {id: 'mfu', zh: '算力利用率', en: 'MFU (Model FLOPs Utilization)', def: '实际有效算力占 GPU 理论峰值的比例，大规模训练能到四成左右就算优秀（2025 年）。', chapter: '4'},

  // ---- 第 5 章 ----
  {id: 'base-model', zh: '基座模型', en: 'Base Model', def: '只做过预训练的模型：最强「接话茬选手」，会续写但不会好好回答问题。', chapter: '5'},
  {id: 'sft', zh: '监督微调', en: 'Supervised Fine-Tuning (SFT)', def: '用人工写好的「问题 → 优质回答」示范数据继续训练，教会模型按指令对话。', chapter: '5'},
  {id: 'rlhf', zh: '基于人类反馈的强化学习', en: 'RLHF', def: '让人类比较模型的多个回答、训练一个奖励模型，再用强化学习让模型往高分方向改进。', chapter: '5'},
  {id: 'reward-model', zh: '奖励模型', en: 'Reward Model', def: '从大量人类偏好比较中学会「给回答打分」的模型，充当 RLHF 里的裁判。', chapter: '5'},
  {id: 'alignment', zh: '对齐', en: 'Alignment', def: '让模型的行为符合人类意图和价值观（有用、诚实、无害）的一系列技术。', chapter: '5'},
  {id: 'hallucination', zh: '幻觉', en: 'Hallucination', def: '模型一本正经地编造不真实内容的现象，源于它本质上是在「接最像的话」。', chapter: '5'},
  {id: 'preference-data', zh: '偏好数据', en: 'Preference Data', def: '「同一问题的两个回答，人类选了哪个」的记录，是训练奖励模型的原料。', chapter: '5'},
  {id: 'ppo', zh: '近端策略优化', en: 'PPO', def: 'RLHF 常用的强化学习算法：追求高奖励，但每步更新都被夹在安全范围内。', chapter: '5'},
  {id: 'kl-penalty', zh: 'KL 惩罚', en: 'KL Penalty', def: '拴在模型身上的橡皮筋：离原始模型的说话方式偏得越远，扣分越多。', chapter: '5'},
  {id: 'reward-hacking', zh: '奖励钻空子', en: 'Reward Hacking', def: '模型发现裁判的漏洞并疯狂利用（比如灌水凑长度），得了高分却没变好。', chapter: '5'},
  {id: 'dpo', zh: '直接偏好优化', en: 'DPO', def: '跳过奖励模型和强化学习，直接用偏好数据调整模型的简化对齐方法。', chapter: '5'},
  {id: 'grpo', zh: '组相对策略优化', en: 'GRPO', def: '让同一道题的一组回答互相比较当基线的强化学习算法，省掉价值模型。', chapter: '5'},
  {id: 'rlvr', zh: '可验证奖励强化学习', en: 'RLVR', def: '用能自动判对错的任务（数学、代码）当奖励来源做强化学习，不需要人类打分。', chapter: '5'},
  {id: 'sycophancy', zh: '谄媚', en: 'Sycophancy', def: '模型顺着用户说、明知不对也附和的倾向——讨好式回答在人类标注中常拿高分。', chapter: '5'},
  {id: 'chain-of-thought', zh: '思维链', en: 'Chain-of-Thought (CoT)', def: '让模型先写出推理过程再给答案；推理模型的「多想一会儿」就是加长版思维链。', chapter: '5'},
  {id: 'rejection-sampling', zh: '拒绝采样', en: 'Rejection Sampling / Best-of-N', def: '让模型对同一问题采样 N 份答案，用奖励模型或验证器挑出最好的当训练数据回炉——把「模型最好的一次」变成它的平均水平。', chapter: '5'},
  {id: 'data-flywheel', zh: '数据飞轮', en: 'Data Flywheel', def: '生产日志 → 错误分析 → 人工修正 → 回炉训练 + 进评测集的闭环；回流数据是定向的，单条价值远高于凭空造的。', chapter: '5'},
  {id: 'rlaif', zh: 'AI 反馈强化学习', en: 'RL from AI Feedback (RLAIF)', def: '让模型照着一组明文原则充当标注员、生成偏好数据，替代大部分人工比较标注。', chapter: '5'},
  {id: 'constitutional-ai', zh: '宪法式 AI', en: 'Constitutional AI (CAI)', def: '先写下一组自然语言原则（「宪法」），让模型据此自我批改回答、并据此做偏好判断的训练方法。', chapter: '5'},
  {id: 'peft', zh: '参数高效微调', en: 'Parameter-Efficient Fine-Tuning (PEFT)', def: '冻结绝大部分参数、只训练一小撮新增参数的微调方法家族，LoRA 是其中最流行的一种。', chapter: '5'},
  {id: 'lora', zh: '低秩适配', en: 'Low-Rank Adaptation (LoRA)', def: '冻结原权重、另训一张低秩的「修正贴纸」；可训练参数降到 0.1% 量级，训完还能合并回原模型。', chapter: '5'},
  {id: 'qlora', zh: 'QLoRA', en: 'QLoRA', def: '把冻结的底座量化到 4 位、便利贴仍用 16 位训练的 LoRA 变体，让单卡微调几十 B 的模型成为可能。', chapter: '5'},
  {id: 'catastrophic-forgetting', zh: '灾难性遗忘', en: 'Catastrophic Forgetting', def: '在窄数据上微调过头，模型学会了新任务却丢掉了原有的通用能力。', chapter: '5'},

  // ---- 第 6 章 ----
  {id: 'inference', zh: '推理', en: 'Inference', def: '训练完成后实际使用模型生成结果的阶段（跟「逻辑推理」不是一个意思）。', chapter: '6'},
  {id: 'kv-cache', zh: 'KV 缓存', en: 'KV Cache', def: '把已算过的注意力中间结果存起来复用，让逐词生成不用每次从头重算。', chapter: '6'},
  {id: 'quantization', zh: '量化', en: 'Quantization', def: '把模型参数用更少的比特存储（如 16 位压到 4 位），牺牲一点精度换显存和速度。', chapter: '6'},
  {id: 'distillation', zh: '蒸馏', en: 'Distillation', def: '让小模型学习模仿大模型的输出，用小得多的体积保住大部分能力。', chapter: '6'},
  {id: 'prefill', zh: '预填充', en: 'Prefill', def: '推理的第一阶段：把整段提示词一次性并行算完——算力密集，决定「首字延迟」。', chapter: '6'},
  {id: 'decode', zh: '解码', en: 'Decode', def: '推理的第二阶段：一个 token 一个 token 往外蹦——受限于显存带宽，决定「出字速度」。', chapter: '6'},
  {id: 'latency', zh: '延迟', en: 'Latency', def: '从发出请求到看到回复的等待时间；聊天场景最在乎首字延迟。', chapter: '6'},
  {id: 'throughput', zh: '吞吐量', en: 'Throughput', def: '一套服务每秒能产出的总 token 数；面向大量用户时的核心指标，常与延迟互相牺牲。', chapter: '6'},
  {id: 'continuous-batching', zh: '连续批处理', en: 'Continuous Batching', def: '谁的请求生成完就立刻腾位置给新请求，不等整批一起结束——推理服务的关键提速技术。', chapter: '6'},
  {id: 'prompt-caching', zh: '前缀缓存', en: 'Prompt Caching / Prefix Caching', def: '把请求开头那段相同前缀的 KV 缓存存下来跨请求复用；要求从第 1 个 token 起逐字相同。', chapter: '6'},
  {id: 'speculative-decoding', zh: '投机解码', en: 'Speculative Decoding', def: '让小模型先猜几个 token 当草稿、大模型一趟并行验证的加速法；数学上保证输出分布不变，是无损加速。', chapter: '6'},
  {id: 'paged-attention', zh: '分页注意力', en: 'PagedAttention', def: 'vLLM 的核心技术：像操作系统管理内存一样按小块管理 KV 缓存，几乎消灭显存浪费。', chapter: '6'},

  // ---- 第 7 章 ----
  {id: 'benchmark', zh: '基准测试', en: 'Benchmark', def: '一套固定的考题加打分标准，用来横向比较不同模型的能力。', chapter: '7'},
  {id: 'data-contamination', zh: '数据污染', en: 'Data Contamination', def: '评测考题混进了训练数据——模型是「背过原题」而不是「会做」，分数就失真了。', chapter: '7'},
  {id: 'llm-as-judge', zh: '模型当裁判', en: 'LLM-as-Judge', def: '用一个强模型给其他模型的回答打分，便宜快速，但自带长度、自信、文风等偏差。', chapter: '7'},
  {id: 'error-analysis', zh: '错误分析', en: 'Error Analysis', def: '逐条读真实输出、把失败归类、数出哪一类最多——建评测体系的第一步，也是最不可替代的一步。', chapter: '7'},
  {id: 'criteria-drift', zh: '标准漂移', en: 'Criteria Drift', def: '你需要标准才能给输出打分，但恰恰是打分的过程才让你想清楚标准——所以评测标准必然要迭代几轮。', chapter: '7'},
  {id: 'confidence-interval', zh: '置信区间', en: 'Confidence Interval', def: '评测分数的误差棒：分数是抽样估计，这段区间表示真实水平大概落在哪个范围。', chapter: '7'},

  // ---- 第 8 章 ----
  {id: 'flash-attention', zh: 'FlashAttention', en: 'FlashAttention', def: '把注意力分块搬进 GPU 快缓存里算完、不让巨大的中间矩阵落到显存的实现方法；数学完全不变，只是更快更省显存。', chapter: '8'},
  {id: 'moe', zh: '专家混合', en: 'Mixture of Experts (MoE)', def: '把前馈网络换成一群「专家」，每个 token 只激活其中几个——参数可以巨大，计算量却不涨。', chapter: '8'},
  {id: 'multimodal', zh: '多模态', en: 'Multimodal', def: '让同一个模型看图、听声、读文字——把不同形式的信息都变成 token 序列处理。', chapter: '8'},
  {id: 'reasoning-model', zh: '推理模型', en: 'Reasoning Model', def: 'o1 / R1 一类先「多想一会儿」（生成长思维链）再作答的模型，用强化学习训练出来。', chapter: '8'},
  {id: 'agent', zh: '智能体', en: 'Agent', def: '会自己规划步骤、调用工具（搜索、写代码、操作软件）来完成任务的大模型应用形态。', chapter: '8'},

  // ---- 中篇 K0 ----
  {id: 'rag', zh: '检索增强生成', en: 'Retrieval-Augmented Generation (RAG)', def: '回答前先从知识库检索相关资料塞进上下文——给模型一场「开卷考试」，而不是让它硬背。', chapter: 'K0'},
  {id: 'knowledge-base', zh: '知识库', en: 'Knowledge Base', def: '你自己的、可被检索的资料集合（文档、网页、数据库），是 RAG 系统的「外挂大脑」。', chapter: 'K0'},
  {id: 'grounding', zh: '有据回答', en: 'Grounding', def: '让模型的每句话都由检索到的原文支撑，而不是凭记忆编造——RAG 抑制幻觉的核心。', chapter: 'K0'},

  // ---- 中篇 K1 ----
  {id: 'semantic-search', zh: '语义检索', en: 'Semantic Search', def: '按「意思」而非「字面」找资料：把查询和文档都变成向量，比谁离得近。', chapter: 'K1'},
  {id: 'vector-db', zh: '向量数据库', en: 'Vector Database', def: '专门存储向量并能极快找出「最近邻」的数据库，是语义检索的引擎。', chapter: 'K1'},
  {id: 'ann', zh: '近似最近邻', en: 'Approximate Nearest Neighbor (ANN)', def: '在亿级向量里「几乎最近」地快速找相似项的算法——用一点点精度换巨大的速度。', chapter: 'K1'},
  {id: 'cosine-similarity', zh: '余弦相似度', en: 'Cosine Similarity', def: '衡量两个向量方向有多接近的常用指标：越接近 1 越相似，是语义检索的标尺。', chapter: 'K1'},

  // ---- 中篇 K2 ----
  {id: 'chunking', zh: '切块', en: 'Chunking', def: '把长文档切成一段段小块再入库——切得好坏直接决定检索能不能命中要点。', chapter: 'K2'},
  {id: 'chunk', zh: '文档块', en: 'Chunk', def: '文档被切分后的一小段，是检索和入库的基本单位。', chapter: 'K2'},

  // ---- 中篇 K3 ----
  {id: 'bm25', zh: 'BM25', en: 'BM25', def: '经典的关键词检索算法：按「查询词在文档里出现得多不多、稀不稀有」打分，精确匹配的老将。', chapter: 'K3'},
  {id: 'keyword-search', zh: '关键词检索', en: 'Keyword / Lexical Search', def: '按字面匹配找文档：查询词一个不差地出现在文档里才算命中，擅长型号、专名等精确匹配。', chapter: 'K3'},
  {id: 'hybrid-search', zh: '混合检索', en: 'Hybrid Search', def: '关键词检索和语义检索一起上，各补对方的盲区，再把两路结果融合——生产 RAG 的标配。', chapter: 'K3'},
  {id: 'query-rewriting', zh: '查询改写', en: 'Query Rewriting', def: '检索之前先把用户的原话改成更适合检索的形式：补关键词、消解代词、拆分复合问题。', chapter: 'K3'},
  {id: 'hyde', zh: 'HyDE（假设性文档嵌入）', en: 'Hypothetical Document Embeddings', def: '先让模型编一个「假答案」，用假答案的向量去检索——用答案找答案，跨过「问句和答句写法不像」的鸿沟。', chapter: 'K3'},
  {id: 'rrf', zh: '倒数排名融合', en: 'Reciprocal Rank Fusion (RRF)', def: '把两路检索结果合并的简单妙招：只看每条在各路里排第几名，名次越靠前加分越多，绕开了分数不可比的难题。', chapter: 'K3'},

  // ---- 中篇 K4 ----
  {id: 'reranking', zh: '重排', en: 'Reranking', def: '先粗召回一批候选，再用更精细（也更慢）的模型给它们重新打分排序，把最相关的顶到最前。', chapter: 'K4'},
  {id: 'cross-encoder', zh: '交叉编码器', en: 'Cross-Encoder', def: '把查询和文档拼在一起送进模型细读、直接输出相关分——比双编码器准得多，但慢，只用于精排少量候选。', chapter: 'K4'},
  {id: 'two-stage-retrieval', zh: '召回-精排两阶段', en: 'Retrieve-then-Rerank', def: '检索的黄金结构：第一阶段快而粗地召回几十条，第二阶段慢而精地重排选出前几名。', chapter: 'K4'},
  {id: 'colbert', zh: 'ColBERT / 多向量', en: 'ColBERT / Late Interaction', def: '给每个 token 各存一个向量、检索时做「细粒度对齐」的方法，兼顾双编码器的快和交叉编码器的准。', chapter: 'K4'},

  // ---- 中篇 K5 ----
  {id: 'context-augmentation', zh: '上下文拼装', en: 'Context Augmentation', def: '把检索到的块按一定格式拼进提示词，连同问题一起交给模型——RAG 的「增强」这一步。', chapter: 'K5'},
  {id: 'citation', zh: '引用标注', en: 'Citation', def: '让模型在答案里标明每句话出自哪个来源，把「答案」变成「可核对的答案」。', chapter: 'K5'},

  // ---- 中篇 K6 ----
  {id: 'rag-triad', zh: 'RAG 三元组', en: 'RAG Triad', def: '评测 RAG 的三个体检项：上下文相关性（检索对不对）、有据性（答案有没有依据）、答案相关性（有没有答到点）。', chapter: 'K6'},
  {id: 'context-relevance', zh: '上下文相关性', en: 'Context Relevance', def: '检索回来的资料到底和问题相不相关——RAG 三元组的第一环，管「检索这一步做得好不好」。', chapter: 'K6'},
  {id: 'groundedness', zh: '有据性', en: 'Groundedness / Faithfulness', def: '答案里的每句话是不是真的由检索资料支撑——查幻觉的主要指标，也叫忠实度。', chapter: 'K6'},
  {id: 'answer-relevance', zh: '答案相关性', en: 'Answer Relevance', def: '答案到底有没有正面回答用户的问题——资料对、也有据，但答非所问照样是失败。', chapter: 'K6'},

  // ---- 中篇 K7 ----
  {id: 'graphrag', zh: 'GraphRAG', en: 'GraphRAG', def: '把知识组织成「实体+关系」的图谱再检索，能回答「顺着关系一跳跳推出来」的多跳问题。', chapter: 'K7'},
  {id: 'multi-hop', zh: '多跳推理', en: 'Multi-hop Reasoning', def: '答案要串起好几段资料才能推出来（A→B、B→C，所以 A→C）——普通 RAG 的软肋。', chapter: 'K7'},
  {id: 'agentic-rag', zh: '智能体式 RAG', en: 'Agentic RAG', def: '让模型自己决定查什么、查几轮、够不够——把检索从「固定前置一步」升级成模型自主使用的工具。', chapter: 'K7'},
  {id: 'multimodal-rag', zh: '多模态 RAG', en: 'Multimodal RAG', def: '让图表、扫描件、图片也能被检索——把非文字内容也变成可查的知识。', chapter: 'K7'},

  // ---- K8 章 ----
  {id: 'pre-filter', zh: '检索前过滤', en: 'Pre-filter', def: '把权限等条件作为候选集的边界带进检索，让向量库在找最近邻时就只看允许的范围。', chapter: 'K8'},
  {id: 'post-filter', zh: '检索后过滤', en: 'Post-filter', def: '先照常检索再丢掉无权限结果；会让有权限的答案被无权限文档挤出 top-k，是常见的错误做法。', chapter: 'K8'},
  {id: 'reindex', zh: '重建索引', en: 'Reindex', def: '把整个知识库重新切块并重新嵌入；换嵌入模型或改切块策略时无法避免，通常靠双写切换做到不停服。', chapter: 'K8'},
  {id: 'data-poisoning', zh: '知识库投毒', en: 'Data Poisoning', def: '往知识库里放入含恶意指令、抢排名的垃圾词或错误事实的文档，借检索通道影响模型的每一次回答。', chapter: 'K8'},

  // ---- 下篇 A0 ----
  {id: 'agent-loop', zh: '行动循环', en: 'Agent Loop', def: '智能体的心跳：思考 → 行动（调工具）→ 观察结果 → 再思考，循环直到任务完成。', chapter: 'A0'},
  {id: 'trace', zh: '轨迹', en: 'Trace', def: '智能体完成一次任务的全过程记录（每一步的思考、工具调用和结果），排错和评测都靠它。', chapter: 'A0'},
  {id: 'workflow', zh: '工作流', en: 'Workflow', def: '由人预先编排好步骤、LLM 只负责各步内容的系统；与「模型自己决定下一步」的智能体相对。', chapter: 'A0'},
  {id: 'react', zh: 'ReAct', en: 'ReAct (Reason + Act)', def: '「思考一句、行动一步、看看结果」交替进行的经典智能体范式（2022 年提出）。', chapter: 'A0'},

  // ---- 下篇 A1 ----
  {id: 'function-calling', zh: '工具调用', en: 'Function Calling / Tool Use', def: '模型按照工具的参数说明书输出一个结构化调用请求，由外部程序真正执行后把结果喂回来。', chapter: 'A1'},
  {id: 'tool-schema', zh: '工具描述', en: 'Tool Schema', def: '告诉模型「这个工具是干嘛的、参数怎么填」的说明书（JSON Schema），写得好坏直接决定模型会不会用。', chapter: 'A1'},

  // ---- 下篇 A2 ----
  {id: 'task-decomposition', zh: '任务分解', en: 'Task Decomposition', def: '把大任务拆成一串可执行的小步骤——规划的第一步，也是智能体可靠性的地基。', chapter: 'A2'},
  {id: 'reflection', zh: '反思', en: 'Reflection', def: '让模型回头检查自己的输出并修正——用额外的计算换可靠性的经典模式。', chapter: 'A2'},

  // ---- 下篇 A3 ----
  {id: 'context-engineering', zh: '上下文工程', en: 'Context Engineering', def: '决定「什么信息进上下文、以什么形式、留多久」的工程学——智能体时代对提示工程的升级。', chapter: 'A3'},
  {id: 'compaction', zh: '上下文压缩', en: 'Compaction', def: '把旧对话压缩成摘要腾出空间，让长任务跑得下去又不至于失忆的常用手段。', chapter: 'A3'},
  {id: 'long-term-memory', zh: '长期记忆', en: 'Long-term Memory', def: '上下文之外的持久存储（文件、数据库、向量库），让智能体跨任务、跨会话记住事实与经验。', chapter: 'A3'},

  // ---- 下篇 A4 ----
  {id: 'prompt-chaining', zh: '提示链', en: 'Prompt Chaining', def: '固定顺序的多次模型调用，每步输出喂给下一步——最朴素也最常用的工作流积木。', chapter: 'A4'},
  {id: 'routing', zh: '路由', en: 'Routing', def: '先判断输入属于哪一类，再交给对应的专门分支处理——分诊台模式。', chapter: 'A4'},
  {id: 'parallelization', zh: '并行', en: 'Parallelization', def: '同一任务多路同时做：或分片各管一段，或投票互相校验。', chapter: 'A4'},
  {id: 'orchestrator-worker', zh: '编排者-工人', en: 'Orchestrator-Workers', def: '一个中枢动态拆解任务、派发给多个工人、最后汇总成品的模式。', chapter: 'A4'},
  {id: 'evaluator-optimizer', zh: '评估者-优化者', en: 'Evaluator-Optimizer', def: '一个负责生成、一个负责挑毛病，循环到达标为止——反思模式的双角色版。', chapter: 'A4'},

  // ---- 下篇 A5 ----
  {id: 'mcp', zh: 'MCP 协议', en: 'Model Context Protocol', def: '连接模型与工具、数据源的开放标准——「AI 应用的 USB-C 接口」，一次接入处处可用（2024 年提出）。', chapter: 'A5'},
  {id: 'a2a', zh: 'A2A 协议', en: 'Agent2Agent Protocol', def: '让不同家的智能体互相发现、对话与协作的开放协议（2025 年提出）。', chapter: 'A5'},
  {id: 'sub-agent', zh: '子智能体', en: 'Sub-agent', def: '被主智能体派去干专项活的下属：用自己的独立上下文工作，干完只交结论不交过程。', chapter: 'A5'},
  {id: 'context-isolation', zh: '上下文隔离', en: 'Context Isolation', def: '每个子智能体各用各的上下文，中间过程互不污染——多智能体系统的核心收益之一。', chapter: 'A5'},

  // ---- 下篇 A6 ----
  {id: 'sandbox', zh: '沙箱', en: 'Sandbox', def: '给智能体圈出的隔离操作环境：代码、文件随便折腾，坏了也伤不到真实系统。', chapter: 'A6'},
  {id: 'computer-use', zh: '计算机使用', en: 'Computer Use', def: '让智能体像人一样操作电脑：看屏幕截图、移动鼠标、敲键盘——不需要对方提供 API。', chapter: 'A6'},

  // ---- 下篇 A7 ----
  {id: 'error-compounding', zh: '错误复利', en: 'Error Compounding', def: '多步任务的残酷算术：每步 95% 的成功率，二十步连乘后只剩三分之一。', chapter: 'A7'},
  {id: 'pass-k', zh: 'pass^k', en: 'pass^k', def: '衡量稳定性的指标：连跑 k 次全部成功的概率——对「偶尔灵」和「次次灵」的智能体区别对待。', chapter: 'A7'},

  // ---- 下篇 A8 ----
  {id: 'prompt-injection', zh: '提示注入', en: 'Prompt Injection', def: '把恶意指令藏进智能体会读到的内容里（网页、邮件、文档），骗它执行攻击者的命令。', chapter: 'A8'},
  {id: 'lethal-trifecta', zh: '致命三角', en: 'Lethal Trifecta', def: '私有数据 + 不可信内容 + 对外发送通道——三者凑齐，注入攻击就能偷走数据；拆掉任何一角攻击即不成立。', chapter: 'A8'},
  {id: 'human-in-the-loop', zh: '人在环中', en: 'Human-in-the-Loop', def: '高风险动作执行前停下来请人确认——把人设计成流程里的一个正式节点。', chapter: 'A8'},
  {id: 'agentic-rl', zh: '智能体强化学习', en: 'Agentic RL', def: '不再只训练「回答」，而是把整条多步任务轨迹（含工具调用）端到端地用强化学习优化。', chapter: 'A8'},

  // ---- 实战篇 T0 ----
  {id: 'training-recipe', zh: '训练配方', en: 'Training Recipe', def: '一次训练用到的全部超参、数据配比与流程步骤的完整记录——别人照着它能把你的结果重跑一遍。', chapter: 'T0'},
  {id: 'vram-budget', zh: '显存预算', en: 'VRAM Budget', def: '把一次训练要占的显存拆成权重、梯度、优化器状态、激活值四笔账逐项估算，开工前就知道装不装得下。', chapter: 'T0'},
  {id: 'compute-budget', zh: '算力预算', en: 'Compute Budget', def: '整次训练需要的浮点运算总量（常用 6ND 估算），除以卡的有效算力就得到「要跑多久」。', chapter: 'T0'},
  {id: 'seed', zh: '随机种子', en: 'Random Seed', def: '决定初始化、数据打乱、dropout 等随机行为的起点数字；固定它才能让两次实验可比。', chapter: 'T0'},

  // ---- 实战篇 T1 ----
  {id: 'jsonl', zh: 'JSONL', en: 'JSON Lines', def: '一行一个 JSON 对象的文本格式；可流式读取、可断点续处理，是语料落盘的事实标准。', chapter: 'T1'},
  {id: 'quality-filter', zh: '质量过滤', en: 'Quality Filtering', def: '用启发式规则和分类器把导航栏、乱码、机翻等低质文本筛掉——预训练数据清洗中丢弃量最大的一步。', chapter: 'T1'},
  {id: 'exact-dedup', zh: '精确去重', en: 'Exact Deduplication', def: '按内容哈希删掉一字不差的重复文档，或删掉反复出现的长子串；便宜、无损、必做。', chapter: 'T1'},
  {id: 'minhash', zh: 'MinHash 去重', en: 'MinHash / LSH Deduplication', def: '用一小把哈希值给文档做「指纹」，快速找出改了几个字的近似重复——亿级语料去重的标准做法。', chapter: 'T1'},
  {id: 'pii', zh: '个人可识别信息', en: 'PII', def: '手机号、身份证、邮箱、家庭住址等能定位到具体个人的信息，入库前应当脱敏或删除。', chapter: 'T1'},
  {id: 'compression-ratio', zh: '分词压缩率', en: 'Compression Ratio', def: '平均每个 token 能装下多少字符；压缩率越高，同样的算力能读进越多文本，是评价分词器的第一指标。', chapter: 'T1'},

  // ---- 实战篇 T2 ----
  {id: 'rmsnorm', zh: 'RMSNorm', en: 'Root Mean Square Normalization', def: 'LayerNorm 的简化版：只按均方根缩放、不减均值也不加偏置，效果相当但更快更省。', chapter: 'T2'},
  {id: 'swiglu', zh: 'SwiGLU', en: 'SwiGLU', def: '带门控的前馈层激活：一路算内容、一路算「开关」，两者相乘；比 ReLU 效果好，代价是多一个矩阵。', chapter: 'T2'},
  {id: 'rope', zh: '旋转位置编码', en: 'Rotary Position Embedding (RoPE)', def: '把位置信息编码成对 Q、K 向量的旋转角度，让注意力天然只看「相对距离」，也是长上下文扩展的抓手。', chapter: 'T2'},
  {id: 'gqa', zh: '分组查询注意力', en: 'Grouped-Query Attention (GQA)', def: '多个查询头共用一组 K/V 头，把推理时的 KV 缓存砍掉几倍，几乎不掉效果——2026 年的默认配置。', chapter: 'T2'},
  {id: 'weight-tying', zh: '权重绑定', en: 'Weight Tying', def: '让输入词嵌入和输出预测层共用同一张权重表，省下一大块参数，小模型上尤其划算。', chapter: 'T2'},
  {id: 'init-std', zh: '初始化标准差', en: 'Initialization Std', def: '权重随机初始化时的分布宽度（常见 0.02）；配合按层数缩放残差分支，决定深层网络训得稳不稳。', chapter: 'T2'},

  // ---- 实战篇 T3 ----
  {id: 'memmap', zh: '内存映射', en: 'Memory Mapping (memmap)', def: '把磁盘上的大文件当数组直接按下标读取，不必整个装进内存——训练数据加载的标准姿势。', chapter: 'T3'},
  {id: 'gradient-accumulation', zh: '梯度累积', en: 'Gradient Accumulation', def: '连算好几个小批的梯度攒在一起再更新一次参数，用时间换显存，等效于一个大批。', chapter: 'T3'},
  {id: 'global-batch-size', zh: '全局批大小', en: 'Global Batch Size', def: '一次参数更新真正吃进的 token 总数 = 微批 × 梯度累积 × 卡数 × 序列长；调学习率时该盯的是它。', chapter: 'T3'},
  {id: 'critical-batch-size', zh: '临界批大小', en: 'Critical Batch Size', def: '批大小再往上加，收敛就不再变快的那个拐点；超过它等于白烧算力。', chapter: 'T3'},
  {id: 'warmup', zh: '学习率预热', en: 'Warmup', def: '训练最初几百到几千步把学习率从接近 0 线性拉到峰值，避免刚开始的大步更新把模型带崩。', chapter: 'T3'},
  {id: 'cosine-schedule', zh: '余弦退火调度', en: 'Cosine Schedule', def: '预热之后让学习率沿余弦曲线平滑降到峰值的十分之一左右，是预训练最常用的学习率曲线。', chapter: 'T3'},
  {id: 'adamw', zh: 'AdamW', en: 'AdamW', def: '大模型训练的默认优化器：Adam 的自适应步长 + 与梯度解耦的权重衰减。', chapter: 'T3'},
  {id: 'weight-decay', zh: '权重衰减', en: 'Weight Decay', def: '每步把参数轻微往 0 拉一点的正则手段；归一化层和偏置通常要排除在外。', chapter: 'T3'},
  {id: 'bf16', zh: 'bf16', en: 'bfloat16', def: '16 位浮点格式，指数位和 fp32 一样宽、精度更低；不会溢出，是 2026 年大模型训练的默认精度。', chapter: 'T3'},
  {id: 'activation-checkpointing', zh: '激活重计算', en: 'Activation Checkpointing', def: '前向时只留少量中间结果，反向时按需重算——典型能省一半以上显存，代价是多约三成计算。', chapter: 'T3'},

  // ---- 实战篇 T4 ----
  {id: 'ddp', zh: '分布式数据并行', en: 'Distributed Data Parallel (DDP)', def: 'PyTorch 的标准多卡方案：每张卡一份完整模型各吃不同数据，反向时自动把梯度求平均。', chapter: 'T4'},
  {id: 'fsdp', zh: '完全分片数据并行', en: 'Fully Sharded Data Parallel (FSDP)', def: 'PyTorch 原生的 ZeRO：把参数、梯度、优化器状态都切片存在各卡上，用到某层时临时拼回来。', chapter: 'T4'},
  {id: 'micro-batch', zh: '微批', en: 'Micro-batch', def: '一次前向反向真正送进 GPU 的那一小撮样本；它决定显存峰值，全局批大小则由它乘出来。', chapter: 'T4'},
  {id: 'sequence-parallelism', zh: '序列并行', en: 'Sequence Parallelism (SP)', def: '把一条长序列按位置切给多张卡，专治长上下文训练时激活值撑爆显存的问题。', chapter: 'T4'},
  {id: 'pipeline-bubble', zh: '流水线气泡', en: 'Pipeline Bubble', def: '流水线并行里各段互相等待造成的空转时间；靠切更多微批把它摊薄。', chapter: 'T4'},
  {id: 'nccl', zh: 'NCCL', en: 'NVIDIA Collective Communications Library', def: '英伟达的多卡通信库，负责 all-reduce 等集合操作；多机训练的绝大多数玄学报错都出在它这里。', chapter: 'T4'},

  // ---- 实战篇 T5 ----
  {id: 'continued-pretraining', zh: '继续预训练', en: 'Continued Pre-training (CPT)', def: '拿一个现成基座、用自己的领域语料接着做下一词预测；比从零训便宜两三个数量级。', chapter: 'T5'},
  {id: 'replay-data', zh: '回放数据', en: 'Replay Data', def: '继续预训练时掺回去的一部分通用语料，用来把模型「拽住」，防止它学会新领域却忘了原有能力。', chapter: 'T5'},
  {id: 'rope-scaling', zh: 'RoPE 缩放', en: 'RoPE Scaling', def: '通过改动旋转位置编码的频率，让只训过短序列的模型也能处理更长的上下文。', chapter: 'T5'},
  {id: 'yarn', zh: 'YaRN', en: 'YaRN', def: '一种分频段的 RoPE 缩放方案：高频段几乎不动、低频段大幅拉伸，用极少量长文本续训就能把窗口撑大好几倍。', chapter: 'T5'},

  // ---- 实战篇 T6 ----
  {id: 'chat-template', zh: '对话模板', en: 'Chat Template', def: '把「系统提示 / 用户 / 助手」这些角色拼成一串 token 的固定格式；训练和推理必须用同一套，否则模型会答非所问。', chapter: 'T6'},
  {id: 'loss-mask', zh: '损失掩码', en: 'Loss Mask', def: '标记哪些 token 参与算损失的开关；SFT 里只对助手回答算损失，问题部分不算。', chapter: 'T6'},
  {id: 'bradley-terry', zh: 'Bradley-Terry 模型', en: 'Bradley-Terry Model', def: '把「A 比 B 好」这类两两比较换算成各自分数的经典统计模型，是奖励模型训练目标的来源。', chapter: 'T6'},
  {id: 'nf4', zh: 'NF4 量化', en: '4-bit NormalFloat (NF4)', def: 'QLoRA 用的 4 位数据类型：按正态分布切分刻度，比均匀量化更贴合权重的真实分布。', chapter: 'T6'},
  {id: 'reference-model', zh: '参考模型', en: 'Reference Model', def: 'DPO / PPO 里冻结不动的那份初始模型，用来度量「现在的模型跑偏了多远」。', chapter: 'T6'},
  {id: 'rollout', zh: '采样轨迹', en: 'Rollout', def: '强化学习阶段让当前模型对一批问题现场生成的答案；它们是这一步训练的原料，也是最耗时的一环。', chapter: 'T6'},

  // ---- 实战篇 T7 ----
  {id: 'held-out-loss', zh: '留出集损失', en: 'Held-out Loss', def: '在训练中从未见过的一小撮数据上算的损失；它比训练损失更能说明模型是不是真的在变好。', chapter: 'T7'},
  {id: 'ablation', zh: '消融实验', en: 'Ablation Study', def: '一次只改一个变量、其余全部固定，用来判断某个改动到底有没有用的对照实验。', chapter: 'T7'},
  {id: 'seed-variance', zh: '种子方差', en: 'Seed Variance', def: '只换随机种子、其它完全不变时分数的波动范围；比它小的差异一律不能算作「提升」。', chapter: 'T7'},
  {id: 'eval-harness', zh: '评测框架', en: 'Evaluation Harness', def: '统一负责加载题目、拼提示词、跑模型、算分的工具；换框架会让同一个模型的分数变化好几个点。', chapter: 'T7'},

  // ---- 实战篇 T8 ----
  {id: 'safetensors', zh: 'safetensors', en: 'safetensors', def: '存模型权重的安全格式：加载时不执行任何代码、支持零拷贝，已取代 pickle 成为默认选择。', chapter: 'T8'},
  {id: 'merge-adapter', zh: '适配器合并', en: 'Adapter Merging', def: '把训好的 LoRA 便利贴按公式加回底座权重，得到一个结构与原模型完全相同、推理零额外开销的新模型。', chapter: 'T8'},
  {id: 'awq', zh: 'AWQ', en: 'Activation-aware Weight Quantization', def: '量化前先看哪些权重通道对激活影响大、给它们更多精度的 4 位量化方法，是部署侧的常用选择。', chapter: 'T8'},
  {id: 'gguf', zh: 'GGUF', en: 'GGUF', def: 'llama.cpp 生态的单文件模型格式，自带量化与元信息，主打在 CPU 和消费级设备上跑起来。', chapter: 'T8'},
];
