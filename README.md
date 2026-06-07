# 全息展示柜视频共创平台

全息展示柜视频共创平台是一个面向创作者和运营团队的 Web 工作台，用于围绕实体模型制作适配 45 度亚克力全息展示柜的动态背景、氛围视频和图层组合。项目使用 Next.js、React、TypeScript、Vitest 和本地 JSON store 构建，默认可在没有真实 AI key 的情况下通过 stub provider 跑通完整流程。

## 项目定位

- 为全息展示柜内容制作提供从“项目创建、素材导入、AI 氛围生成、图层编排、预览输出、导出检查”的闭环工作流。
- 支持运营预设、创作者素材库和演示项目，便于快速验证展示柜视觉方案。
- 保留 live AI provider 接入点，同时默认使用本地 stub，避免开发和交付环境依赖真实外部服务。
- 使用本地 JSON 文件保存用户、会话、项目、素材、AI job 和 composition 数据，适合交付演示、私有化 PoC 和小规模单机部署。

## 技术栈

- Next.js 16
- React 19
- TypeScript
- Vitest
- ESLint
- PixiJS 8
- Docker
- 本地 JSON store

## 主要功能

### 创作者工作台

- 首页展示创作流入口、最近项目、我的素材、AI 氛围入口和运营预设。
- 演示项目可直接进入编辑器，用于快速 smoke 和功能验收。
- 项目列表、项目创建和项目详情 API 已具备基础能力。

### 编辑器

编辑器按三大区域组织：

- 素材与模板：素材库、上传/URL 导入、模板和 AI 助手入口。
- 预览输出：全息展示柜安全区、背景层、视频/图片素材、Pixi 氛围层和 CSS fallback。
- 调整：图层参数、模型校准、时间线片段、图层选择和 start/end 更新。

### AI 氛围生成

- 支持 `atmosphere-video` job。
- 无 key 时默认走 stub provider，生成可入库的模拟氛围素材。
- live 模式预留 Seedance video provider。
- job 模型支持 provider mode、idempotency key、input snapshot、output candidates、external job 状态、poll 和 cancel 能力。

### 文本 Provider

- 默认使用 stub text provider。
- live 模式支持 OpenAI-compatible text provider。
- W4 gateway resolver 通过环境变量启用。

### 素材管理

- 支持素材类型：
  - 运营预设模板
  - AI 生成图片
  - AI 生成视频
  - 用户上传图片
  - 用户上传视频
- 本地上传 API：`POST /api/assets/upload`。
- 上传文件保存到 `HOLO_DATA_DIR` 下的安全目录。
- 支持 PNG、JPG、WebP、MP4、WebM。
- 上传后自动创建 MaterialAsset 并返回素材信息。
- 具备 MIME、文件大小、用户归属和路径穿越防护。

### 认证与会话

- 支持注册、登录、退出和当前用户查询。
- 密码使用哈希存储。
- session token 存入本地 JSON store。
- cookie 名称为 `holo_session`。
- `COOKIE_SECURE` 可控制 cookie secure 行为。

## 目录结构

```text
.
├── src
│   ├── app                  # Next.js App Router 页面、API route、server actions
│   ├── components           # 通用组件、编辑器组件、导出组件
│   ├── data                 # 初始数据和演示数据
│   ├── lib                  # 类型、模板、时间线、预览、AI draft 等纯逻辑
│   └── server               # 本地 store、认证、素材、AI job/provider、HTTP 工具
├── docs                     # 设计文档、计划和交接资料
├── deploy                   # 部署相关目录
├── Dockerfile               # standalone 生产镜像
├── next.config.ts
├── package.json
├── vitest.config.ts
└── tsconfig.json
```

## 本地开发

### 环境要求

- Node.js 22 或兼容版本
- npm

### 安装依赖

```powershell
npm ci
```

### 启动开发服务器

```powershell
npm run dev
```

默认访问：

```text
http://127.0.0.1:3000/
```

常用页面：

```text
/
/projects
/projects/demo-rx-workbench/editor
/projects/demo-rx-workbench/export
```

## 环境变量

项目可以不配置任何真实 key 直接运行，默认走 stub provider。

```bash
# 本地数据目录，默认是项目根目录下的 .holo-data
HOLO_DATA_DIR=.holo-data

# 生产环境 cookie secure 控制
# true: 强制 secure
# false: 强制非 secure
# 未设置: 根据 NODE_ENV 自动判断
COOKIE_SECURE=false

# AI provider 模式
# stub: 使用本地 stub
# live: 当对应 base url 和 api key 存在时使用 live provider
AI_PROVIDER_MODE=stub

# Seedance video provider，占位示例，不要提交真实 key
SEEDANCE_BASE_URL=https://example.com/v1
SEEDANCE_API_KEY=replace-with-your-key

# W4/OpenAI-compatible text provider，占位示例，不要提交真实 key
W4_AI_BASE_URL=https://example.com/v1
W4_AI_API_KEY=replace-with-your-key
W4_AI_MODEL=default
```

建议将真实配置放在未纳入 Git 的 `.env.local` 或部署环境变量中。

## 本地数据

默认数据目录：

```text
.holo-data/
```

该目录用于存储：

- 用户与 session
- 项目
- composition 图层
- 素材记录
- AI job
- 上传文件

`.holo-data/` 已在 `.gitignore` 中排除，不应提交到仓库。

## 常用命令

```powershell
# 单元测试和组件/API 测试
npm run test

# TypeScript 类型检查
npm run typecheck

# ESLint
npm run lint

# 生产构建
npm run build
```

项目当前使用 standalone 输出，生产启动命令为：

```powershell
npm run build
$env:PORT="3000"; npm run start
```

`npm run start` 实际执行：

```text
node .next/standalone/server.js
```

## 测试覆盖重点

测试文件分布在 `src/**/*.test.ts` 和 `src/**/*.test.tsx`，重点覆盖：

- AI draft 和 provider 选择
- Seedance provider create/poll/cancel 行为
- W4/OpenAI-compatible text provider 选择
- 上传素材 API 与文件安全校验
- 素材 store、项目 store、composition store、auth store
- password hash 和 session
- 编辑器素材导入、素材库、时间线、预览画布
- runtime config，防止 standalone 模式误用 `next start`

## API 概览

### 认证

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### 项目

- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/[projectId]`
- `PATCH /api/projects/[projectId]/layers/[layerId]`
- `POST /api/projects/[projectId]/layers/from-material`

### 素材

- `GET /api/materials`
- `POST /api/materials`
- `POST /api/assets/upload`
- `GET /api/assets/[userId]/[fileName]`

### AI

- `POST /api/ai/atmosphere-video`
- `GET /api/ai/jobs/[jobId]`

## Docker

构建镜像：

```powershell
docker build -t hologram-co-creation-platform .
```

运行容器：

```powershell
docker run --rm -p 3000:3000 `
  -e NODE_ENV=production `
  -e HOLO_DATA_DIR=/app/.holo-data `
  hologram-co-creation-platform
```

Dockerfile 使用多阶段构建：

- `deps`：安装依赖
- `builder`：执行 `npm run build`
- `runner`：复制 `.next/standalone` 和 `.next/static`，使用非 root 用户运行

## 安全注意事项

- 不要提交 `.env`、`.env.local`、真实 API key、token、password。
- 不要提交 `.holo-data/`，其中可能包含用户、会话和上传文件。
- 上传 API 已限制 MIME、大小、路径和用户归属，但生产环境仍建议接入对象存储、病毒扫描和访问审计。
- 当前本地 JSON store 适合演示和 PoC，不适合作为高并发生产数据库。
- 生产环境建议使用 HTTPS，并设置 `COOKIE_SECURE=true`。

## 部署说明

本项目的 Next.js 配置为：

```ts
output: "standalone"
```

因此裸机或 PM2 等方式启动时，应使用：

```bash
PORT=3000 npm run start
```

不要使用 `next start` 直接启动 standalone 输出。项目已包含回归测试防止该问题再次出现。

## 验收建议

每批功能迭代后建议执行：

```powershell
npm run test
npm run typecheck
npm run lint
npm run build
```

然后做本地 smoke：

```text
GET /
GET /projects
GET /projects/demo-rx-workbench/editor
GET /projects/demo-rx-workbench/export
GET /api/auth/me
```

预期未登录 API 返回 401，页面返回 200 并加载编辑器和导出内容。

## 后续优化方向

- 素材库继续增强 tabs、search、预览、复制提示词、添加到背景。
- 上传 API 稳定后再接入 Uppy 或 tus 断点续传。
- 时间线继续增强片段拖拽、边界调整和多图层编辑体验。
- Provider job 继续完善 live poll/cancel 和失败重试。
- PixiJS 预览继续根据风格名增加轻量粒子、灯带和 HUD 动效。
- 若要引入 Remotion、Yjs 等重型依赖，应先做 license、商业风险和持久化模型评估。
