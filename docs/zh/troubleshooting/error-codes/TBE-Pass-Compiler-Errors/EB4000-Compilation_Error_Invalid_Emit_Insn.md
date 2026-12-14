# EB4000 Compilation\_Error\_Invalid\_Emit\_Insn

## 错误信息

报错格式如下，占位符%s表示报错原因：

```text
Insn check failed. Reason: %s
```

报错示例如下：

```text
Insn check failed. Reason: intrinsic rule must always return vaild Expr.
```

## 可能原因

命令参数不正确。

## 解决方法

检查指令映射的偏移地址是否对齐，以及是否选择了正确的指令。
