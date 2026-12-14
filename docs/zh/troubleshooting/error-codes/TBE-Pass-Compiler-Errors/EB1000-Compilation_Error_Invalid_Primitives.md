# EB1000 Compilation\_Error\_Invalid\_Primitives

## 错误信息

报错格式如下，占位符%s表示报错原因：

```text
Primitives check failed. Reason: %s
```

报错示例如下：

```text
Primitives check failed. Reason: Input and output dtype mismatch: input is Float32, output is Int32.
```

## 可能原因

1. Primitives使用不当或未对齐。
2. 使用了错误的参数类型。
3. 未在对应的轴上使用正确的原语。

## 解决方法

检查schedule和compute语句，确保调度正确。
