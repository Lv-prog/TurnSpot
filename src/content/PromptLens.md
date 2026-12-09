> 本地小模型的结构化输出调试器：实时可视化 Token 概率分布与 JSON Schema 约束采样路径。

## 背景

让小模型稳定地输出合法 JSON 一直是本地推理的痛点。常见的问题包括：

- 输出被截断，括号不闭合；
- 字段名“幻觉”，出现 Schema 中不存在的键；
- 枚举值偏离，例如把 `"high"` 写成 `"High"`。

这些问题如果只看最终输出，很难定位到底是 **prompt 的问题**、**采样参数的问题**，还是**约束本身的问题**。

## 工作原理

PromptLens 在推理过程中挂钩每一步采样：

1. 读取当前位置的 logits；
2. 根据 JSON Schema 编译出的有限状态机，计算合法 Token 掩码；
3. 记录掩码前后的概率分布，并推送到前端可视化。

```rust
let mask = fsm.allowed_tokens(state);
let probs = softmax(&logits);
let constrained = apply_mask(&probs, &mask);
trace.push(Step { probs, constrained, chosen });
```

### 概率热力图

每个 Token 的颜色深浅代表模型的“犹豫程度”。当一段输出颜色突然变浅时，通常意味着 prompt 中缺少足够的示例。

### 约束路径回放

可以逐步回放有限状态机的状态迁移，直观看到哪一步约束把模型“掰”回了正轨。

## 安装

```bash
cargo install promptlens
promptlens serve --model ./qwen2.5-1.5b-q4.gguf
```

## 支持的后端

| 后端       | 状态   |
| ---------- | ------ |
| llama.cpp  | ✅ 稳定 |
| MLX        | 🧪 实验 |
| ONNX       | 🚧 开发中 |

## 许可证

MIT
