# AI Workflow Board

一个纯 HTML/CSS/JS 的静态 AI 工作流看板 Demo，用来展示一个 AI 或 Agent 项目从需求到交付的协作流程。

## 功能

- 展示五个阶段：需求分析、任务拆解、Agent 执行、人工复核、交付归档。
- 点击任务可以查看目标、负责人、预期产出和复核备注。
- 支持把任务推进到下一阶段。
- 支持保存人工复核备注。
- 使用浏览器 `localStorage` 保存看板状态，存储 key 为 `ai-workflow-board:v1`。
- 不依赖后端、构建工具或外部 API。

## 使用方式

直接在浏览器打开 `index.html` 即可运行。

如果想恢复默认示例数据，点击页面右上角的“重置示例”。

## 项目用途

这个项目适合作为公开展示的 AI/Agent 工作流 Demo。它强调以下能力：

- 能把 AI 项目拆成可执行、可复核的阶段。
- 能展示 Agent 执行与人工复核之间的协作边界。
- 能用轻量静态页面表达一个完整产品想法。

## 文件结构

```text
.
├── index.html
├── styles.css
├── app.js
└── README.md
```

## 部署

这是静态项目，可以放到 GitHub Pages、Netlify、Vercel 或任意静态文件服务中。
