# EB3000 Compilation\_Error

## 错误信息

报错格式如下，占位符%s表示报错原因：

```text
Memory allocation check failed. Reason: %s
```

报错示例如下：

```text
Memory allocation check failed. Reason: Invaild input stride: negative stride detected.
```

## 可能原因

申请的内存超出允许范围。

## 解决方法

检查指定内存的大小计算是否错误。
