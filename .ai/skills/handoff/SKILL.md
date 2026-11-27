---
name: handoff
description: 会话压缩为交接文档，存 tmp/，供下一个 Agent 继续
---
# handoff

把当前会话压成交接文档，存 `tmp/handoff_YYYYMMDD.md`（规则 2）。

- 已在其他产物（PRD、计划、提交、diff）里的内容只给路径或链接，不重复抄。
- 隐去密钥、密码、身份信息。
- 用户传了参数 → 当作下一个会话的重点，据此调整内容。

## 模板

````markdown
# handoff_YYYYMMDD.md — {主题}

## 目标
本会话要解决什么。

## 已完成
改了什么、结论是什么（附文件路径）。

## 遗留 / 待确认
未完成项、阻塞点、要用户拍板的问题。

## 下一步
下一个会话从哪继续。

## suggested skills
建议调用的技能（如 verification-before-completion、systematic-debugging）。
````
