# EB0000 Compilation\_Error

## 错误信息

报错格式如下，占位符%s的含义依次为错误消息、Python堆栈：

```text
Failed to compile the operator. Reason:%s, %s
```

报错示例如下：

```text
Failed to compile the operator. Reason: The axis argument of compute_align must be a root IterVar, but a leaf IterVar was provided.
```

## 可能原因

IR无效。

## 解决方法

检查Compute和Schedule API的使用是否正确，详情请参见《TBE自定义算子开发指南》。如果错误仍然存在，请获取Host日志并通过<https://www.hiascend.com/support>页面反馈问题。
