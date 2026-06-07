# 新 Codex 窗口接手 Prompt：全息展示柜视频共创平台

下面这段可以直接复制到新的 Codex 窗口中使用。

---

你现在接手一个已经落地到本地仓库和线上服务器的「用户视频共创平台」项目。请先完整阅读本 prompt 和仓库文档，再开始任何代码修改。

## 当前项目背景

项目目标是做一个「用户视频共创平台」，用于全息展示柜的视频背景创作。展示柜通过 45 度亚克力板反射屏幕画面，形成类全息效果，主要展示高达/机甲手办等实体模型。平台帮助用户上传/描述自己的模型，并辅助生成、编辑、预览、导出适配展示柜的视频素材。

当前仓库路径：

`E:\resignation handover\交付文件\交付文件\共创平台`

当前线上地址：

`https://holostarcreator.qzz.io`

当前部署服务器：

- App root: `/srv/platform/apps/hologram-co-creation`
- Compose project: `hologram`
- Container: `hologram-web`
- Local upstream: `127.0.0.1:3101`
- Runtime data: `/srv/platform/apps/hologram-co-creation/data`
- Nginx + Docker + Certbot 已部署
- HTTPS 已启用
- `COOKIE_SECURE=true`

不要在代码或文档中写入任何服务器密码、Cloudflare token、AI key 或其他真实密钥。

## 当前代码状态

技术栈：

- Next.js 16 App Router
- React 19
- TypeScript
- Vitest
- ESLint flat config
- Docker standalone build
- 本地 JSON MVP 持久化，目录由 `HOLO_DATA_DIR` 控制

主要目录：

- `src/app`：页面、API routes、server actions
- `src/components`：UI 和编辑器组件
- `src/lib`：全息参数、标定、模板、AI stub、项目读取
- `src/server`：本地 JSON storage、auth、session、project store、HTTP helper
- `deploy`：Docker Compose、Nginx、部署说明
- `docs/superpowers/specs`：产品与技术规格
- `docs/superpowers/plans`：已有实施计划

当前已实现：

- 工作台首页
- 登录/注册
- HttpOnly session cookie
- 本地 JSON 用户和项目持久化
- 项目列表
- 新建项目
- 编辑器壳
- 图层面板
- 参数面板
- 时间轴
- 模型标定展示
- AI 辅助草案 stub
- 45 度全息预览壳
- 导出页壳
- Docker 部署和 HTTPS

当前验证命令：

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

已有验证基线：9 个测试文件，22 个测试通过。

## 新增产品方向

用户希望后续平台能调度类似 `gpt-image-2` 的生图模型和 `Seedance 2.0 / Seedance Pro` 的视频模型来辅助创作，并显著美化整体界面，参考 `https://www.ccw.site/` 那种自然、轻量、创作者社区感的界面，而不是冷冰冰的纯工程工具。

注意：`ccw.site` 是 ACGN / UGC / 创作者社区方向的参考，不要照搬品牌、Logo、文案或受保护视觉资产。只参考它的「自然、创作社区、低门槛、卡片化、作品流、创作者友好」气质。

## AI Provider 目标

必须采用 OpenAI-compatible 封装 + provider stub。

也就是说，所有真实 AI 服务都通过统一 Provider 接口调用；没有真实 key 时必须走 stub，仍然能跑完整流程，不能让页面崩掉。

Provider 规划：

- 图生图：即梦 i2i，未来也要兼容 `gpt-image-2` 类生图模型
- 图生视频：Seedance Pro / Seedance 2.0
- 分割：火山通用分割
- LLM：复用 W4 AI gateway
- 所有 provider 走 OpenAI-compatible request/response 适配层
- 所有 provider 都要有 stub implementation
- 没有 key 时，stub 返回可用的模拟结果、假任务状态、占位素材 URL 或本地占位素材

建议模块结构：

- `src/server/ai/providers/types.ts`
- `src/server/ai/providers/openai-compatible.ts`
- `src/server/ai/providers/stub.ts`
- `src/server/ai/providers/jimeng-i2i.ts`
- `src/server/ai/providers/seedance-video.ts`
- `src/server/ai/providers/volcano-segmentation.ts`
- `src/server/ai/providers/w4-gateway.ts`
- `src/server/ai/jobs.ts`
- `src/app/api/ai/*`

不要把 provider key 写死在代码里。只允许通过环境变量读取，例如：

- `AI_PROVIDER_MODE=stub|live`
- `W4_AI_BASE_URL`
- `W4_AI_API_KEY`
- `JIMENG_I2I_BASE_URL`
- `JIMENG_I2I_API_KEY`
- `SEEDANCE_BASE_URL`
- `SEEDANCE_API_KEY`
- `VOLCANO_SEGMENT_BASE_URL`
- `VOLCANO_SEGMENT_API_KEY`

## MVP 节奏

请按 W7 / W8 / W9 拆阶段，不要一次性堆所有复杂功能。

### W7：氛围模式

目标：W7 结束时，用户在浏览器里能看到一段动态背景生成/预览流程。

范围：

- 不抠图
- 不 inpaint
- 不后处理
- 不做 alpha 透明
- 用户输入描述或选择模板
- AI stub 或真实 provider 生成「氛围背景」任务
- 页面能显示任务状态
- 任务完成后进入「我的素材」
- 编辑器能把该视频/占位视频作为背景素材添加到项目中
- 浏览器里能看到动态背景与模型占位/模型照片叠加预览

W7 验收：

- 没有真实 key 时，stub 全流程可跑
- 有真实 key 时，可以通过环境变量切换 provider
- AI 任务有 `queued/running/completed/failed` 状态
- 生成结果自动落到「我的素材」
- 编辑器能使用「我的素材」中的视频作为背景图层

### W8：Halo 模式

目标：在 W7 的氛围背景基础上，增加围绕实体模型的 Halo 效果。

范围：

- 抠图：火山通用分割
- Inpaint：用于补背景或处理模型周边区域
- 后处理：使用 P1
- 屏幕假设：展示柜屏幕当作 LCD，黑色不等于真黑
- 不上 alpha 透明
- P1 后处理 = 黑色屏蔽 + 羽化
- Halo 应该服务于全息展示柜效果，而不是普通视频滤镜

W8 验收：

- 用户能触发分割 stub/真实 provider
- 能生成模型 mask 或占位 mask
- 能看到 Halo 后处理预览
- 黑色屏蔽 + 羽化参数可调
- 输出仍然是适配 LCD 的黑底高对比视频/预览，不依赖 alpha

### W9：付费与配额

当前不做付费和配额。

到 W9 再做：

- 每个用户每月 N 次生成限制
- 用量记录
- 失败任务是否扣次数
- 管理员调整用户额度

现在不要实现计费，不要接支付。

## 素材库规则

第一版素材库只做两类：

- 运营预制模板
- 用户自己生成过的视频，即「我的素材」

不要做素材市场、用户公开分享、交易、收藏、评分等复杂功能。

「我的素材」必须自动落盘：

- AI 生成完成后写入素材记录
- 素材归属于用户
- 素材可以被项目编辑器引用
- 没有对象存储前可以沿用本地 JSON + 本地/占位 URL
- 后续再迁移 PostgreSQL + S3/MinIO

## UI / UX 方向

当前 UI 是明亮机甲工作台风格，但还偏工程感。下一阶段需要更自然、更像创作者社区和创作工作台融合体。

参考 `ccw.site` 的方向：

- 创作者友好
- 自然、轻量、有作品流
- 卡片化素材和项目入口
- 降低使用门槛
- 不要做成冷冰冰的参数后台
- 不要照搬任何品牌、Logo、IP、文案

新的界面目标：

- 第一屏仍然直接进入工作台或创作入口
- 首页有项目、模板、我的素材、AI 创作入口
- 编辑器保留专业调参能力，但视觉更柔和、更自然
- 素材库要像创作者资源面板，不像数据库列表
- AI 生成流程要有明确的进度和结果卡片
- 移动端至少不能文字重叠、按钮溢出、画布错位

## 推荐下一步任务

请优先做 W7，而不是直接做 W8。

建议执行顺序：

1. 阅读现有规格和计划：
   - `docs/superpowers/specs/2026-06-05-hologram-co-creation-platform-design.md`
   - `docs/superpowers/plans/2026-06-05-hologram-platform-mvp-foundation.md`
   - `docs/superpowers/plans/2026-06-05-hologram-platform-auth-project-api.md`
   - `deploy/README.md`
2. 写 W7 规格文档：
   - provider abstraction
   - AI job model
   - material library model
   - editor integration
   - UI changes
   - stub behavior
   - verification criteria
3. 写 W7 实施计划。
4. 按 TDD 做 provider stub、job 状态机、素材库 store。
5. 实现 API routes。
6. 实现素材库 UI 和编辑器接入。
7. 美化首页/工作台/素材面板。
8. 跑验证命令。
9. 如要部署，重新构建 Docker 并部署到 `https://holostarcreator.qzz.io`。

## W7 建议数据模型

可以先用本地 JSON store，保持后续可迁移。

`AiGenerationJob`：

- `id`
- `userId`
- `projectId?`
- `kind`: `image-to-image | image-to-video | atmosphere-video | segmentation`
- `provider`: `stub | jimeng-i2i | seedance-pro | volcano-segmentation | w4-gateway`
- `status`: `queued | running | completed | failed`
- `prompt`
- `inputAssetId?`
- `outputAssetId?`
- `progress`
- `errorMessage?`
- `paramsJson`
- `createdAt`
- `updatedAt`

`MaterialAsset`：

- `id`
- `userId`
- `projectId?`
- `kind`: `preset-template | generated-video | generated-image | uploaded-image`
- `title`
- `description`
- `source`: `operator-preset | user-generated | user-uploaded`
- `url`
- `thumbnailUrl`
- `durationMs?`
- `width?`
- `height?`
- `metadataJson`
- `createdAt`

## W7 建议 API

- `GET /api/materials`
- `POST /api/materials`
- `POST /api/ai/atmosphere-video`
- `GET /api/ai/jobs/:jobId`
- `POST /api/projects/:projectId/layers/from-material`

没有真实 key 时：

- `POST /api/ai/atmosphere-video` 创建 stub job
- stub job 可以立即完成，或用短时间模拟 running
- 输出一个本地占位动态素材或 CSS/Canvas 可渲染的占位 video descriptor
- 自动写入「我的素材」

## W7 验证标准

必须运行：

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

还要手动或脚本验证：

- 未登录不能创建 AI job
- 登录后能创建 stub AI job
- job 完成后能在「我的素材」看到结果
- 素材能添加到编辑器图层
- 编辑器预览非空
- 桌面端布局无明显重叠
- 移动端核心页面不溢出

## 约束

- 不要默认提供高达、Gundam、RX-78、万代等受版权保护 IP 素材或命名。
- 不要硬编码任何真实 API key。
- 没有真实 key 时必须 stub 可跑全流程。
- 不要先做付费、配额、素材市场。
- 不要破坏当前线上部署。
- 不要复用其它未来项目的端口；当前项目固定使用 `3101`。
- 如果部署，使用现有隔离规则和 `deploy/README.md`。

## 接手后的第一句话建议

请先回复：你会先阅读仓库和现有文档，然后输出 W7 规格和实施计划；在用户确认前不直接改代码。如果用户明确要求直接推进 W7，再开始实现。

