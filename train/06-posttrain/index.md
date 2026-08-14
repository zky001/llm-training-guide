---
title: T6 · 后训练
description: 从「会接话」到「会好好答话」：SFT、LoRA/QLoRA、奖励模型、DPO、GRPO 的完整实操与参数配置。
---

# T6 · 后训练

跑完 T3~T5，你手上是一个<Term id="base-model">基座模型</Term>：它会接话，但不会回答问题——上篇 [5.1 节](/docs/post-training/base-vs-chat)详细讲过这个区别。

这一章是本课**最实用**的一章。原因很现实：绝大多数人不会从零预训练，但几乎所有人都会做后训练。六节课覆盖从最简单到最前沿的完整谱系。

| 小节 | 你会得到什么 | 关键产出 |
| --- | --- | --- |
| [T6.1 SFT 数据：模板与 loss mask](./01-sft-data.mdx) | 对话模板怎么定、哪些 token 该算 loss、多轮怎么摆 | 带 mask 的训练样本 |
| [T6.2 SFT 训练配置](./02-sft-train.mdx) | epoch / 学习率 / packing 怎么设，全参和 LoRA 怎么选 | `sft.py` + 参数配方 |
| [T6.3 LoRA / QLoRA 实操](./03-lora-qlora.mdx) | `r` / `alpha` / `target_modules` / NF4 每个参数的实际影响 | 单卡微调脚本 |
| [T6.4 偏好数据与奖励模型](./04-reward-model.mdx) | 偏好对怎么造、RM 怎么训、怎么判断 RM 训好了 | 一个可用的奖励模型 |
| [T6.5 DPO 实操](./05-dpo.mdx) | `beta` 怎么调、参考模型怎么处理、常见的三种翻车 | DPO 训练脚本 |
| [T6.6 GRPO / RLVR](./06-grpo.mdx) | 可验证奖励怎么设计、rollout 参数怎么配 | 推理能力强化脚本 |

```mermaid
flowchart LR
    A["基座模型"] --> B["T6.1-6.2<br/>SFT"]
    B --> C["T6.4<br/>奖励模型"]
    C --> D["T6.5 DPO<br/>或 PPO"]
    B --> E["T6.6 GRPO<br/>可验证奖励"]
    D --> F["对齐后的模型"]
    E --> F
```

:::tip 阅读提示
六节课不必全做。**最短可用路径是 T6.1 → T6.2 → T6.3**（SFT + LoRA），一张卡几小时就能出一个能用的对话模型。
T6.4~T6.6 是想再上一个台阶时才需要的。
:::

从 [T6.1 SFT 数据](./01-sft-data.mdx) 开始。
