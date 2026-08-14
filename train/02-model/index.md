---
title: T2 · 模型实现
description: 手写一个能跑的 GPT，装上 2026 年主流的四个改装件，再学会一眼算出参数量、显存与 FLOPs。
---

# T2 · 模型实现

上篇[第 3 章](/docs/transformer)讲清了 Transformer 的原理。这一章把原理变成**你自己写的 `model.py`**——不到 300 行，能训、能推、能改。

为什么不直接 `from transformers import AutoModel`？因为后面 T3~T5 章要改的东西（RoPE 缩放、注意力实现、梯度重计算的粒度）全在这几百行里。**看不懂自己的模型，就调不动它的参数。**

| 小节 | 你会得到什么 | 关键产出 |
| --- | --- | --- |
| [T2.1 从零手写一个 GPT](./01-minimal-gpt.mdx) | config → 各层 → forward 的完整最小实现 | `model.py`（约 200 行） |
| [T2.2 现代改装件](./02-modern-parts.mdx) | RMSNorm / SwiGLU / RoPE / GQA 各自换掉了什么、参数怎么配 | 升级版 `model.py` |
| [T2.3 参数量、FLOPs 与配置表](./03-sizing.mdx) | 一眼算出参数量、算力需求与三档模型的完整配置 | `configs/` 下三份模型配置 |

:::tip 阅读提示
T2.1 建议**跟着敲一遍**而不是拷贝——这 200 行是整条流水线唯一需要你完全掌握的代码。
后面所有「加个并行」「换个注意力」的改动，都是在它上面动手术。
:::

从 [T2.1 从零手写一个 GPT](./01-minimal-gpt.mdx) 开始。
