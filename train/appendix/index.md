---
title: 附录 · 速查手册
description: 全部超参速查表、常见报错急救、工具与数据集地图、复现清单——训练时开着的那一页。
---

# 附录 · 速查手册

这一页是给**正在训练的你**准备的。按需查，不用通读。

## 📋 一、全流程超参速查

### 数据（T1）

| 参数 | nano | base | 出处 |
| --- | --- | --- | --- |
| 原始语料 | 2~3 GB | 200 GB | [T1.1](../01-data/01-collect.mdx) |
| 分片大小 | 200MB~1GB（zstd lvl 3） | 同左 | T1.1 |
| 清洗保留率 | ~40% | **25%~35%** | [T1.2](../01-data/02-clean.mdx) |
| 文档长度门槛 | 200 ~ 100,000 字符 | 同左 | T1.2 |
| MinHash | `num_perm=128, b=20, r=6, thr=0.75` | 同左 | [T1.3](../01-data/03-dedup.mdx) |
| 去污染 n-gram | 13 | 13 | T1.3 |
| `vocab_size` | 32000 | **64000** | [T1.4](../01-data/04-tokenizer.mdx) |
| 数字切分 | 逐位 | 逐位 | T1.4 |
| 特殊 token 预留 | 20~30 个 | 同左 | T1.4 |

### 模型（T2）

| 参数 | nano | base | scale（7B） |
| --- | --- | --- | --- |
| `n_layer` | 8 | 24 | 32 |
| `d_model` | 384 | 896 | 4096 |
| `n_head` / `n_kv_head` | 6 / 6 | 14 / 2 | 32 / 8 |
| `head_dim` | 64 | 64 | 128 |
| `ffn_hidden` | 1024 | 4864 | 11008 |
| `norm_eps` | 1e-6 | 1e-6 | 1e-5 |
| `rope_theta` | 10000 | 10000 | 500000 |
| `tie_embeddings` | true | true | false |
| 参数量 | ~48M | ~415M | ~7.0B |

### 预训练（T3~T4）

| 参数 | nano | base | 出处 |
| --- | --- | --- | --- |
| `block_size` | 512 | 2048 | [T3.1](../03-pretrain-loop/01-dataloader.mdx) |
| 全局批 token | 32,768 | 1,048,576 | [T3.3](../03-pretrain-loop/03-lr-schedule.mdx) |
| `micro_bs × accum × 卡数` | 16 × 4 × 1 | 8 × 8 × 8 | [T3.2](../03-pretrain-loop/02-train-loop.mdx) |
| `peak_lr` / `min_lr` | 1.5e-3 / 1.5e-4 | 3e-4 / 3e-5 | T3.3 |
| `warmup_steps` | 300 | 2000 | T3.3 |
| 调度 | cosine | cosine（或 WSD） | T3.3 |
| `betas` / `eps` / `wd` | (0.9,0.95) / 1e-8 / 0.1 | 同左 | [T3.4](../03-pretrain-loop/04-optimizer.mdx) |
| `grad_clip` | 1.0 | 1.0 | T3.2 |
| 精度 | bf16 | bf16 | [T3.5](../03-pretrain-loop/05-memory-speed.mdx) |
| 重计算 | 关 | 关 | T3.5 |
| 并行 | 单卡 | DDP × 8 | [T4.1](../04-scaling/01-ddp-fsdp.mdx) |
| `save_interval` | 2000 | 2000 | [T4.3](../04-scaling/03-checkpoint.mdx) |
| `eval_interval` | 200 | 1000（早期 100） | [T7.1](../07-eval/01-training-eval.mdx) |

### 中期与后训练（T5~T6）

| 参数 | 值 | 出处 |
| --- | --- | --- |
| CPT `peak_lr` | 预训练的 1/10（3e-5） | [T5.1](../05-midtrain/01-continued-pretrain.mdx) |
| CPT 回放配比 | 领域 : 通用 = 1 : 2 | T5.1 |
| 扩窗方案 | YaRN，`rope_theta` → 1e6 | [T5.2](../05-midtrain/02-long-context.mdx) |
| 扩窗数据量 | ~1 亿 token，长短 3:1 | T5.2 |
| SFT lr（全参 / LoRA） | 1e-5 / 2e-4 | [T6.2](../06-posttrain/02-sft-train.mdx) |
| SFT epoch | 3（存 3 个选最好） | T6.2 |
| SFT 总步数目标 | 2000 ~ 5000 | T6.2 |
| LoRA `r` / `alpha` / `dropout` | 16 / 32 / 0.05 | [T6.3](../06-posttrain/03-lora-qlora.mdx) |
| LoRA `target_modules` | 全部线性层 | T6.3 |
| RM lr / epoch / 准确率 | 9e-6 / 1 / 65%~75% | [T6.4](../06-posttrain/04-reward-model.mdx) |
| DPO `beta` / lr / epoch | 0.1 / 5e-7 / 1 | [T6.5](../06-posttrain/05-dpo.mdx) |
| GRPO `G` / `kl_coef` / temp / top_p | 8 / 0.04 / 1.0 / **1.0** | [T6.6](../06-posttrain/06-grpo.mdx) |

### 评测与部署（T7~T8）

| 参数 | 值 | 出处 |
| --- | --- | --- |
| 留出集 | 每域 500 万 token，文档级切分 | [T7.1](../07-eval/01-training-eval.mdx) |
| `eval_iters` | 40 | T7.1 |
| 显著性判据 | > 2 倍种子标准差 | [T7.2](../07-eval/02-ablation.mdx) |
| 评测题数 | 每任务 ≥ 500 | T7.2 |
| 种子数 | ≥ 3 | T7.2 |
| 量化 | AWQ 4bit，`group_size=128` | [T8.1](../08-ship/01-export.mdx) |
| vLLM `util` / `max-num-seqs` | 0.90 / 128~256 | [T8.2](../08-ship/02-serve-and-recipe.mdx) |

---

## 🚑 二、常见报错急救

### 显存类

| 现象 | 最可能的原因 | 处置 |
| --- | --- | --- |
| `CUDA out of memory` 一开始就爆 | 前三笔账（权重+梯度+优化器）就超了 | 上 ZeRO-2 或 LoRA（[T4.1](../04-scaling/01-ddp-fsdp.mdx)/[T6.3](../06-posttrain/03-lora-qlora.mdx)） |
| 跑几步后才 OOM | 激活值 + 碎片 | 降 `micro_batch_size`；`PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True` |
| 显存缓慢上涨最终 OOM | **内存泄漏**：把带梯度的 `loss` 存进了列表 | 所有记录用的张量 `.item()` 或 `.detach()`（[T4.4](../04-scaling/04-monitoring.mdx)） |
| 评测时 OOM | 忘了 `torch.no_grad()` | 加装饰器；评测批调小 |
| 只有 rank 0 OOM | 它额外承担日志/评测/存档 | 存档前 `empty_cache()` |

### 训练类

| 现象 | 最可能的原因 | 处置 |
| --- | --- | --- |
| 初始 loss ≠ `ln(vocab_size)` | 初始化或遮罩有问题 | 见 [T2.1](../02-model/01-minimal-gpt.mdx) 三项验收 |
| 单批过拟合训不到 0.1 | 模型有 bug | 逐层二分排查（[T2.1](../02-model/01-minimal-gpt.mdx)） |
| loss 卡在 6~7 不降 | 忘了 `loss = loss / grad_accum` | 把 `grad_accum` 设 1 验证（[T3.2](../03-pretrain-loop/02-train-loop.mdx)） |
| 前几百步 loss 飙升然后 NaN | warmup 太短 / 峰值 lr 太高 | warmup 加倍，峰值降一半（[T3.3](../03-pretrain-loop/03-lr-schedule.mdx)） |
| 训练中后期 loss 缓慢上升 | 归一化层被加了 weight decay | 检查参数分组（[T3.4](../03-pretrain-loop/04-optimizer.mdx)） |
| loss spike 后长期不恢复 | `beta2=0.999` 记住了坏梯度 | 回滚 + 跳数据 + `beta2` 降到 0.9（[T4.4](../04-scaling/04-monitoring.mdx)） |
| `grad_norm` 长期贴着裁剪阈值 | 学习率偏高 | 降峰值 lr |
| resume 后 loss 变低 | 数据加载器状态没恢复 | 保存/恢复采样器状态（[T4.3](../04-scaling/03-checkpoint.mdx)） |
| resume 后 loss 跳高 | 优化器状态没恢复 | 保存 `optimizer.state_dict()` |

### 性能类

| 现象 | 最可能的原因 | 处置 |
| --- | --- | --- |
| MFU < 0.15 | 数据加载瓶颈 | bin 文件放本地 NVMe；开 `pin_memory`（[T3.1](../03-pretrain-loop/01-dataloader.mdx)） |
| GPU 利用率忽高忽低 | `log_interval` 太密（`.item()` 同步） | 指标累积在 GPU 张量里（[T4.4](../04-scaling/04-monitoring.mdx)） |
| 开了 SDPA 但速度没提升 | Flash 后端静默退回慢实现 | 用 `sdpa_kernel` 显式验证（[T3.5](../03-pretrain-loop/05-memory-speed.mdx)） |
| 8 卡加速比只有 4 倍 | 数据加载 / `grad_accum` 太小 / NCCL | 按 [T4.1](../04-scaling/01-ddp-fsdp.mdx) 的顺序排查 |
| `grad_accum > 1` 时多卡慢 | 没用 `no_sync` | 前 `accum-1` 个微批包 `model.no_sync()` |

### 分布式类

| 现象 | 最可能的原因 | 处置 |
| --- | --- | --- |
| 启动后卡死无输出 | NCCL 初始化失败 | `NCCL_DEBUG=INFO`；单机试 `NCCL_P2P_DISABLE=1` |
| 显存全挤在 0 号卡 | 忘了 `torch.cuda.set_device(local_rank)` | 放在所有 CUDA 操作之前 |
| 多卡 loss 与单卡差很多 | 每卡用了相同的数据种子 | `seed = base + rank` |
| FSDP 下参数分组失效 | 没开 `use_orig_params=True` | 开它（[T4.1](../04-scaling/01-ddp-fsdp.mdx)） |
| TP 跨机后慢几倍 | TP 每层通信 2~4 次，跨机延迟致命 | TP 度 ≤ 单机卡数（[T4.2](../04-scaling/02-3d-parallel.mdx)） |

### 后训练与部署类

| 现象 | 最可能的原因 | 处置 |
| --- | --- | --- |
| 模型回答完停不下来 | `<\|im_end\|>` 没算损失 | 见 [T6.1](../06-posttrain/01-sft-data.mdx) |
| 模型自问自答 | loss mask 写反了 | 解码「参与损失部分」核对 |
| LoRA 几乎学不到东西 | 学习率照搬了全参的 1e-5 | 用 1e-4 ~ 3e-4（[T6.3](../06-posttrain/03-lora-qlora.mdx)） |
| QLoRA 报 `does not require grad` | 忘了 `prepare_model_for_kbit_training` | 调用它 |
| DPO margin 涨但模型变差 | 「两边一起降」 | 监控 `chosen_reward`（[T6.5](../06-posttrain/05-dpo.mdx)） |
| GRPO 大量组优势为 0 | 题目全对或全错 | 调难度到正确率 30%~70%（[T6.6](../06-posttrain/06-grpo.mdx)） |
| 线上效果差于离线 | 模板/停止条件/采样参数不一致 | API 重跑评测套件（[T8.2](../08-ship/02-serve-and-recipe.mdx)） |
| 合并 LoRA 后效果下降 | 合并到了量化底座 | 合并到 bf16 原始底座（[T8.1](../08-ship/01-export.mdx)） |

---

## 🧰 三、工具地图

| 环节 | 主流选择（2026 年） | 备注 |
| --- | --- | --- |
| 正文抽取 | `trafilatura` | HTML → 纯文本 |
| 去重 | `datasketch`（MinHash） | 大规模用 Spark / Ray |
| 分词器 | HuggingFace `tokenizers` | 字节级 BPE |
| 训练框架 | PyTorch + `accelerate` / DeepSpeed | 3D 并行用 Megatron-LM |
| 高效注意力 | PyTorch SDPA / `flash-attn` | 装不上就用内建 |
| PEFT | `peft` + `bitsandbytes` | LoRA / QLoRA |
| 后训练 | `trl` | SFT / DPO / GRPO |
| 监控 | `wandb` / TensorBoard | — |
| 评测 | `lm-evaluation-harness` | 自建集用自己的脚本 |
| 量化 | AutoAWQ / AutoGPTQ / llama.cpp | GPU 用前两个，CPU 用 GGUF |
| 部署 | vLLM / SGLang / llama.cpp | GPU 服务首选 vLLM |

## 📚 四、数据集地图

按类别列出可用于训练的**公开**数据类型（具体数据集请自行核对许可与合规要求）：

| 类别 | 常见来源类型 | 注意 |
| --- | --- | --- |
| 中文网页 | 公开中文网页语料集 | 质量参差，清洗强度要大 |
| 中文书籍/百科 | 公开百科、公版书 | 质量高但量有限 |
| 英文网页 | 公开网页语料集（已清洗版本） | 直接用已清洗版能省很多事 |
| 代码 | 明确许可的开源代码集合 | **务必核对许可证** |
| 数学 | 公开数学文本与题解集合 | 与推理能力强相关 |
| 指令数据 | 公开指令微调集 | 质量差异极大，必须人工抽检 |
| 偏好数据 | 公开偏好比较集 | 注意长度偏差 |

:::caution 合规提醒
公开可下载 ≠ 可用于训练。使用前确认：许可证是否允许训练、是否允许商用、是否要求署名。个人学习自用与对外发布模型的要求完全不同。涉及自有业务数据时还要处理 PII（[T1.2](../01-data/02-clean.mdx)）。
:::

---

## ✅ 五、复现清单

准备发布模型时，逐项确认：

**训练侧**

- [ ] `requirements.lock` 与硬件型号已记录
- [ ] 各阶段完整配置文件已归档（预训练 / CPT / 扩窗 / SFT / DPO）
- [ ] 数据来源、各步保留率、最终 token 数与配比已记录
- [ ] 去污染已执行并记录重叠情况
- [ ] `TRAINING_LOG.md` 记录了所有人工干预（回滚、跳数据、改参数）

**模型侧**

- [ ] `config.json` 的 `rope_theta` 与 `max_position_embeddings` 是扩窗后的值
- [ ] `tokenizer_config.json` 含 `chat_template` 且渲染结果已验证
- [ ] `generation_config.json` 含正确的 `eos_token_id` 与默认采样参数
- [ ] 导出前后 logits 一致性已验证
- [ ] 权重用 safetensors 格式

**评测侧**

- [ ] 评测协议（few-shot、模板、解析方式）已写明
- [ ] 分数带误差棒
- [ ] 种子方差基线已测
- [ ] 人工抽检 30 条已完成
- [ ] 失败案例已收录进报告

**部署侧**

- [ ] 上线自检 12 项全过（[T8.2](../08-ship/02-serve-and-recipe.mdx)）
- [ ] 服务侧评测与离线评测差异 < 2%
- [ ] 模型卡片含已知局限与许可说明

---

## 🔗 相关资源

- [实战篇导读](../intro.md)——课程地图与主线项目设定
- [上篇 · 大模型是怎么炼成的](/docs/intro)——原理侧完整地图
- [中篇 · RAG](/kb/intro)——给模型接上你的知识
- [下篇 · 智能体](/agents/intro)——让模型自己办事
- [全站术语表](/docs/appendix/glossary)——含本篇 T0~T8 全部新增词条
