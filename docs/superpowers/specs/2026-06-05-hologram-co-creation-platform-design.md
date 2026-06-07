# 用户视频共创平台 MVP 产品与技术规划

日期：2026-06-05

## 1. 项目定位

本项目是一个面向全息展示柜的视频背景共创平台。展示柜通过 45 度亚克力板反射屏幕画面，在实体模型前方形成类全息视觉效果。平台的核心目标不是制作通用短视频，而是帮助用户围绕自己的实体模型创作适配展示柜的视频背景、光效和互动型视觉元素。

首个 MVP 面向横屏 16:9 展示柜，支持用户账号、云端项目、模型照片上传、手动标定、参数化模板编辑、45 度全息预览和 MP4/H.264 导出。

视觉方向采用明亮机甲工作台风格：白色、蓝色、红色、黄色为主，结合高对比 HUD、机库灯条、警示线和粒子光效。平台不默认提供任何受版权保护的机甲 IP 名称、Logo、角色造型或图片素材，只提供通用机甲科幻风格模板。

## 2. 已确认产品约束

- 账号与云端项目：MVP 一开始支持登录、云端保存和云端项目管理。
- 目标比例：MVP 优先横屏 16:9。
- 默认导出：1920x1080、30fps、MP4/H.264。
- 模型识别：MVP 接受手动标定模型位置和互动锚点。
- AI 能力：MVP 只做辅助分镜、模板推荐和参数草案，不强依赖付费 AI 视频生成服务。
- UI 风格：面向反复创作、调参和导出，不做纯展示型官网。
- 版权策略：鼓励用户上传自有模型照片、自有素材或授权素材。

## 3. 产品子系统拆解

### 3.1 账号与权限系统

职责：

- 用户注册、登录、登出。
- 云端项目归属校验。
- 上传素材归属校验。
- 导出任务归属校验。

MVP 范围：

- 邮箱和密码登录。
- Session 或 JWT 鉴权。
- 所有项目和素材必须绑定用户。

后续增强：

- 手机号登录。
- 微信或第三方 OAuth。
- 团队空间与协作权限。

### 3.2 项目管理系统

职责：

- 创建、读取、更新、删除项目。
- 保存最近编辑时间、缩略图、项目状态。
- 支持云端项目列表和项目恢复。

MVP 范围：

- 项目列表。
- 新建项目向导。
- 项目编辑入口。
- 项目删除与重命名。

后续增强：

- 项目复制。
- 版本历史。
- 项目模板。
- 项目分享链接。

### 3.3 展示柜配置系统

职责：

- 管理屏幕参数和展示柜物理参数。
- 为全息预览和导出提供映射信息。

MVP 参数：

- 屏幕比例：固定优先 16:9。
- 分辨率：默认 1920x1080，可选 1280x720、2560x1440。
- 帧率：默认 30fps，可选 24fps、60fps。
- 屏幕物理宽高：单位 mm。
- 展示柜宽高深：单位 mm。
- 亚克力角度：默认 45 度，可微调。
- 镜像方向：无、水平、垂直、水平 + 垂直。
- 黑底阈值：0 到 1。
- 反射亮度系数：0 到 1。
- 中心安全区：按百分比或像素定义。

### 3.4 模型资产与标定系统

职责：

- 上传用户模型照片。
- 记录模型尺寸和摆放信息。
- 标定模型主体、安全区和互动锚点。

MVP 标定点：

- `modelBounds`：模型主体矩形。
- `modelCenter`：模型视觉中心。
- `groundAnchor`：脚底或底座中心。
- `headAnchor`：头部或上半身锁定点。
- `weaponAnchor`：武器、炮口或发光点。
- `safeArea`：模型不可遮挡区域。

MVP 标定方式：

- 用户在图片或编辑器画布上拖拽矩形和锚点。
- 所有点位以归一化坐标保存，范围为 0 到 1。
- 模板使用锚点时必须显式绑定，避免依赖隐式猜测。

后续增强：

- 自动主体分割。
- 自动识别头部、武器、底座。
- 多照片辅助标定。
- 相机拍摄标定。

### 3.5 模板创作系统

职责：

- 提供可参数化的视频模板。
- 区分背景型素材和互动型素材。
- 同时支持实时预览和服务端导出。

MVP 模板：

- `BrightHangar`：明亮机库背景，适合常驻背景。
- `StartupScan`：启动扫描线，经过模型主体。
- `CombatHUD`：战斗 HUD，包含锁定框、状态线、网格。
- `EnergyRing`：能量环，围绕模型中心或脚底扩散。
- `ParticleField`：粒子光场，提供空间感和亮点。
- `WeaponBeam`：武器光束，从 weaponAnchor 发出。

增强模板：

- `ImpactWave`：爆炸冲击波。
- `DoorOpening`：背景机库门打开。
- `LaunchSequence`：机甲出场启动序列。
- `ShieldField`：护盾或力场。
- `WarningAlarm`：红黄警戒灯效。

### 3.6 创作编辑器系统

职责：

- 提供面向反复调参的专业工作台。
- 管理画布、图层、时间轴、模板参数、模型标定和预览。

MVP 能力：

- 实时播放和暂停。
- 添加模板图层。
- 图层显示/隐藏。
- 图层排序。
- 调整图层起止时间。
- 编辑模板参数。
- 绑定模板到模型锚点。
- 切换屏幕视图和全息展示视图。

后续增强：

- 关键帧曲线。
- 复制图层。
- 图层混合模式。
- 音频轨道。
- 素材裁切和转场。

### 3.7 全息预览系统

职责：

- 模拟屏幕画面经过 45 度亚克力板反射后的观看效果。
- 帮助用户判断视频是否适合展示柜实际播放。

MVP 不做真实物理光学仿真，而做工程近似：

- 镜像或翻转。
- 透视压缩。
- 亮度衰减。
- 高对比增强。
- 黑底阈值压黑。
- 模型占位叠加。
- 安全区叠加。
- 屏幕边界和反射区域提示。

### 3.8 导出系统

职责：

- 根据项目配置生成最终视频文件。
- 支持后台导出任务和状态查询。

MVP 导出：

- MP4/H.264。
- 1920x1080。
- 30fps。
- 黑底。
- 镜像/翻转。
- 高对比处理。
- 下载链接。

后续增强：

- WebM。
- ProRes 或高码率中间格式。
- 批量导出不同镜像版本。
- 导出参数模板。
- 队列优先级。

### 3.9 AI 辅助创作系统

职责：

- 降低用户从创意到模板组合的门槛。
- 生成分镜、提示词、模板组合和参数草案。

MVP 采用可插拔 Provider：

- 默认 `RuleBasedProvider`：本地规则，不依赖付费服务。
- 可选 `OpenAIProvider`：通过环境变量启用。
- 可选 `CompatibleProvider`：支持 OpenAI-compatible API。
- 可选 `ComfyUIProvider`：后续接入本地图像/视频生成工作流。

MVP AI 输出：

- 场景摘要。
- 分镜列表。
- 推荐模板。
- 模板参数初稿。
- 导出建议。

## 4. MVP 功能范围

### 4.1 必须做

- 用户注册、登录、登出。
- 云端项目列表。
- 新建项目向导。
- 展示柜参数配置。
- 上传模型照片。
- 手动模型标定。
- 参数化模板库。
- 创作编辑器。
- 图层和时间轴基础能力。
- 16:9 实时画布预览。
- 45 度全息模拟预览。
- MP4/H.264 后台导出。
- 导出任务状态和下载。
- 本地规则版 AI 辅助创作。

### 4.2 后续增强

- 自动模型识别。
- 多模型互动。
- 用户素材库高级管理。
- AI 视频生成。
- 素材市场。
- 移动端完整编辑器。
- 实体展示柜相机校准。
- 云端协作。
- 项目版本历史。

### 4.3 暂不做

- 默认提供侵权 IP 素材。
- 复杂 3D 建模和重建。
- 高精度光学仿真。
- 多租户企业权限。
- 付费订阅和支付。
- 商业素材交易。

## 5. 用户工作流

### 5.1 新用户工作流

1. 用户进入首页工作台。
2. 未登录用户点击新建项目时进入登录/注册。
3. 登录后创建项目。
4. 选择横屏 16:9 预设。
5. 输入展示柜和屏幕参数。
6. 上传模型照片。
7. 手动标定模型位置和锚点。
8. 进入编辑器选择模板。
9. 调整模板参数并预览。
10. 切换全息视图检查实际效果。
11. 导出 MP4。
12. 下载视频并放入展示柜播放。

### 5.2 老用户工作流

1. 登录后进入项目工作台。
2. 打开最近项目。
3. 修改模型标定或模板参数。
4. 预览展示柜效果。
5. 重新导出。

### 5.3 AI 辅助工作流

1. 用户输入创作描述。
2. 系统分析关键词，例如机库、启动、扫描、光束、能量环。
3. 系统生成 3 到 5 个分镜段落。
4. 系统推荐模板组合。
5. 系统生成模板参数初稿。
6. 用户点击应用到时间轴。
7. 用户手动微调。

示例描述：

> 白色机甲站在明亮机库里，蓝色扫描线从头到脚扫过，随后右手发出蓝色光束，背景 HUD 锁定目标。

示例输出：

- 0s-2s：机库灯条依次点亮。
- 2s-4s：蓝色扫描线经过模型主体。
- 4s-6s：HUD 锁定模型头部和武器点。
- 6s-8s：武器锚点发射蓝色光束。

## 6. 页面结构

### 6.1 工作台首页 `/`

第一屏目标：直接进入可用创作体验。

模块：

- 新建全息视频项目。
- 最近项目。
- 快速模板入口。
- 默认展示柜参数入口。
- 导出任务状态提示。

### 6.2 登录页 `/login`

模块：

- 邮箱输入。
- 密码输入。
- 注册/登录切换。
- 错误提示。

### 6.3 项目列表 `/projects`

模块：

- 项目网格。
- 搜索。
- 最近编辑排序。
- 删除和重命名。
- 项目缩略图。

### 6.4 新建项目 `/projects/new`

步骤：

- 项目名称。
- 屏幕预设。
- 展示柜尺寸。
- 亚克力角度。
- 模型基础信息。
- 上传模型照片。

### 6.5 创作编辑器 `/projects/[id]/editor`

布局：

- 顶栏：项目名、保存状态、预览模式、导出按钮。
- 左栏：模板库和素材库。
- 中央：主画布和全息预览。
- 右栏：模板参数、模型标定、AI 助手。
- 底部：时间轴和图层片段。

### 6.6 导出页 `/projects/[id]/export`

模块：

- 最终预览。
- 导出参数。
- 导出任务状态。
- 下载历史。
- 参数快照。

### 6.7 设置页 `/settings`

模块：

- 默认展示柜参数。
- AI Provider 配置。
- 导出默认参数。
- 账号设置。

## 7. 核心前端组件设计

### 7.1 页面级组件

- `WorkbenchHome`：工作台首页。
- `ProjectListPage`：项目列表。
- `NewProjectWizard`：新建项目向导。
- `EditorShell`：编辑器总布局。
- `ExportPage`：导出页。

### 7.2 编辑器组件

- `PreviewCanvas`：PixiJS 主画布。
- `HologramPreview`：全息模拟预览。
- `PlaybackControls`：播放、暂停、回到起点。
- `TimelinePanel`：时间轴。
- `LayerPanel`：图层列表。
- `LayerClip`：时间轴上的图层片段。
- `TemplateLibraryPanel`：模板库。
- `TemplateParamsPanel`：模板参数。
- `ModelCalibrationPanel`：模型标定。
- `AnchorPointEditor`：锚点编辑。
- `SafeAreaOverlay`：安全区显示。
- `AiAssistantPanel`：AI 辅助创作。
- `ExportSettingsPanel`：导出设置。

### 7.3 通用组件

- `ColorPickerField`。
- `SliderField`。
- `SelectField`。
- `NumberField`。
- `SegmentedControl`。
- `StatusBadge`。
- `AsyncJobStatus`。
- `FileUploadDropzone`。

## 8. 技术架构

### 8.1 推荐技术栈

前端：

- Next.js App Router。
- React。
- TypeScript。
- Tailwind CSS。
- PixiJS。
- Zustand。
- Zod。

后端：

- Next.js Route Handlers。
- Prisma。
- PostgreSQL。
- Redis，后续用于队列和任务状态。
- FFmpeg。

存储：

- PostgreSQL 存结构化数据。
- S3 兼容对象存储存图片、视频和导出文件。
- 本地开发可使用 MinIO。

AI：

- Provider 抽象层。
- 默认本地规则 Provider。
- 可选外部模型 Provider，通过环境变量启用。

### 8.2 部署形态

MVP 本地开发：

- Next.js dev server。
- PostgreSQL Docker 容器。
- MinIO Docker 容器。
- FFmpeg 本机安装或容器内安装。

MVP 云端部署：

- Web 应用部署到支持 Node.js 的服务器。
- PostgreSQL 托管或自建。
- S3 兼容对象存储。
- 导出 Worker 部署在同一服务器或独立进程。

不建议 MVP 将视频导出完全放在 Serverless 上，因为 FFmpeg 属于长耗时、CPU 密集型任务。

### 8.3 模块边界

- `apps/web`：Next.js 应用。
- `packages/db`：Prisma schema 和数据库访问。
- `packages/templates`：模板定义、参数 schema、预览 renderer 注册。
- `packages/render-core`：合成模型、时间轴、坐标转换。
- `packages/ai`：AI Provider 抽象和规则实现。
- `workers/exporter`：FFmpeg 导出 Worker。

如果为了 MVP 简化，也可以先放在单个 Next.js 项目中，但代码结构仍按上述模块目录划分，方便后续拆包。

## 9. 数据模型设计

### 9.1 User

字段：

- `id`
- `email`
- `passwordHash`
- `displayName`
- `createdAt`
- `updatedAt`

### 9.2 Project

字段：

- `id`
- `userId`
- `name`
- `description`
- `thumbnailAssetId`
- `status`
- `createdAt`
- `updatedAt`
- `lastOpenedAt`

### 9.3 HologramProfile

字段：

- `id`
- `projectId`
- `aspectRatio`
- `resolutionWidth`
- `resolutionHeight`
- `fps`
- `screenWidthMm`
- `screenHeightMm`
- `cabinetWidthMm`
- `cabinetHeightMm`
- `cabinetDepthMm`
- `acrylicAngleDeg`
- `mirrorMode`
- `blackThreshold`
- `brightnessFactor`
- `contrastFactor`
- `safeAreaJson`

### 9.4 MediaAsset

字段：

- `id`
- `userId`
- `projectId`
- `kind`
- `filename`
- `mimeType`
- `sizeBytes`
- `storageKey`
- `publicUrl`
- `width`
- `height`
- `durationMs`
- `createdAt`

### 9.5 ModelProfile

字段：

- `id`
- `projectId`
- `name`
- `photoAssetId`
- `modelHeightMm`
- `modelWidthMm`
- `modelDepthMm`
- `notes`

### 9.6 Calibration

字段：

- `id`
- `modelProfileId`
- `modelBoundsJson`
- `modelCenterJson`
- `groundAnchorJson`
- `headAnchorJson`
- `weaponAnchorJson`
- `extraAnchorsJson`
- `safeAreaJson`
- `updatedAt`

### 9.7 Composition

字段：

- `id`
- `projectId`
- `durationMs`
- `backgroundColor`
- `fps`
- `createdAt`
- `updatedAt`

### 9.8 Layer

字段：

- `id`
- `compositionId`
- `name`
- `type`
- `templateId`
- `startMs`
- `endMs`
- `zIndex`
- `visible`
- `locked`
- `paramsJson`
- `anchorBindingJson`

### 9.9 TemplatePreset

字段：

- `id`
- `name`
- `category`
- `type`
- `description`
- `thumbnailAssetId`
- `paramsSchemaJson`
- `defaultParamsJson`
- `requiredAnchorsJson`
- `createdAt`

### 9.10 ExportJob

字段：

- `id`
- `projectId`
- `userId`
- `status`
- `progress`
- `settingsJson`
- `compositionSnapshotJson`
- `outputAssetId`
- `errorMessage`
- `createdAt`
- `startedAt`
- `finishedAt`

### 9.11 AiDraft

字段：

- `id`
- `projectId`
- `userId`
- `inputText`
- `storyboardJson`
- `recommendedTemplatesJson`
- `generatedParamsJson`
- `applied`
- `createdAt`

## 10. API 设计

### 10.1 Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### 10.2 Projects

- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:projectId`
- `PATCH /api/projects/:projectId`
- `DELETE /api/projects/:projectId`
- `POST /api/projects/:projectId/opened`

### 10.3 Assets

- `POST /api/assets/upload`
- `GET /api/assets/:assetId`
- `DELETE /api/assets/:assetId`

### 10.4 Hologram Profile

- `GET /api/projects/:projectId/hologram-profile`
- `PUT /api/projects/:projectId/hologram-profile`

### 10.5 Model Calibration

- `GET /api/projects/:projectId/model-profile`
- `PUT /api/projects/:projectId/model-profile`
- `GET /api/projects/:projectId/calibration`
- `PUT /api/projects/:projectId/calibration`

### 10.6 Templates

- `GET /api/templates`
- `GET /api/templates/:templateId`

### 10.7 Composition

- `GET /api/projects/:projectId/composition`
- `PUT /api/projects/:projectId/composition`
- `POST /api/projects/:projectId/layers`
- `PATCH /api/projects/:projectId/layers/:layerId`
- `DELETE /api/projects/:projectId/layers/:layerId`

### 10.8 AI

- `POST /api/ai/draft`
- `POST /api/ai/apply-draft`

### 10.9 Export

- `POST /api/projects/:projectId/export-jobs`
- `GET /api/projects/:projectId/export-jobs`
- `GET /api/export-jobs/:jobId`
- `POST /api/export-jobs/:jobId/cancel`
- `GET /api/export-jobs/:jobId/download`

## 11. 视频模板系统实现方案

### 11.1 模板定义

每个模板包含：

- `id`
- `name`
- `type`: `background` 或 `interactive`
- `category`
- `durationMs`
- `paramsSchema`
- `defaultParams`
- `requiredAnchors`
- `previewRenderer`
- `exportRenderer`

### 11.2 背景型模板

背景型模板不依赖模型锚点，适合铺满画布。

示例：

- 明亮机库背景。
- 粒子光场。
- 背景警戒灯。
- 网格空间。

### 11.3 互动型模板

互动型模板必须绑定模型标定信息。

示例：

- 武器光束绑定 `weaponAnchor`。
- 能量环绑定 `modelCenter` 或 `groundAnchor`。
- HUD 锁定绑定 `headAnchor` 或 `modelBounds`。
- 扫描线绑定 `modelBounds`。

### 11.4 预览与导出一致性

MVP 采用同一份模板参数驱动两套 renderer：

- 浏览器端 PixiJS renderer 用于实时预览。
- 服务端导出 renderer 用于生成帧或 FFmpeg 滤镜。

验收要求：

- 同一个模板在预览和导出中位置、颜色、时间大体一致。
- 不要求像素级完全一致。
- 不允许导出结果完全偏离预览。

## 12. 45 度折射预览实现方案

### 12.1 坐标空间

系统定义三个坐标空间：

- `compositionSpace`：原始 1920x1080 视频画布。
- `screenSpace`：实际屏幕播放视图。
- `hologramSpace`：亚克力反射后的观察视图。

### 12.2 变换流程

1. 将 composition 渲染到离屏纹理。
2. 根据镜像模式做水平或垂直翻转。
3. 根据亚克力角度做近似透视压缩。
4. 应用亮度衰减。
5. 应用对比度增强。
6. 根据黑底阈值压黑暗部。
7. 叠加模型照片或模型安全区。
8. 显示屏幕边界、中心线、反射边界。

### 12.3 MVP 限制

- 不模拟真实折射率。
- 不模拟亚克力厚度导致的双影。
- 不模拟环境光。
- 不模拟用户实际观看角度变化。

这些限制需要在 UI 中用“模拟预览，实际效果以设备为准”的提示说明。

## 13. 模型照片标定实现方案

### 13.1 标定画布

标定画布显示用户上传照片和 16:9 输出区域。用户可以拖动矩形和锚点。

### 13.2 标定数据保存

所有坐标保存为归一化坐标：

- `x`: 0 到 1。
- `y`: 0 到 1。
- `width`: 0 到 1。
- `height`: 0 到 1。

这样可以适配不同分辨率导出。

### 13.3 安全区生成

MVP 安全区规则：

- 默认由 `modelBounds` 向外扩展 5% 到 10%。
- 用户可手动调整。
- 互动型光效可以跨过安全区，但关键文字和 HUD 不应覆盖安全区。

### 13.4 锚点绑定

模板添加时，如果需要锚点：

- 如果存在匹配锚点，自动绑定。
- 如果缺少锚点，提示用户进入标定。
- 用户可手动切换绑定锚点。

## 14. 导出实现方案

### 14.1 导出任务生命周期

状态：

- `queued`
- `running`
- `completed`
- `failed`
- `cancelled`

流程：

1. 用户点击导出。
2. API 创建 `ExportJob`。
3. Worker 获取任务。
4. Worker 加载项目快照。
5. Worker 渲染视频。
6. Worker 调用 FFmpeg 编码。
7. 输出文件上传对象存储。
8. 数据库更新任务状态。

### 14.2 编码参数

MVP 默认：

- 容器：MP4。
- 视频编码：H.264。
- 分辨率：1920x1080。
- 帧率：30fps。
- 像素格式：yuv420p。
- 背景色：黑色。
- 质量预设：standard。

导出选项：

- `resolution`
- `fps`
- `mirrorMode`
- `blackThreshold`
- `brightnessFactor`
- `contrastFactor`
- `quality`

### 14.3 导出验证

完成后系统需要：

- 检查文件存在。
- 检查文件大小大于 0。
- 使用 FFprobe 读取时长、分辨率、帧率。
- 在前端提供可播放预览。

## 15. AI 辅助创作方案

### 15.1 Provider 接口

AI Provider 需要支持：

- `generateStoryboard(input, context)`
- `recommendTemplates(input, context)`
- `generateTemplateParams(input, templates, context)`

### 15.2 本地规则 Provider

规则示例：

- 描述包含“机库”时推荐 `BrightHangar`。
- 描述包含“扫描”时推荐 `StartupScan`。
- 描述包含“锁定”“HUD”时推荐 `CombatHUD`。
- 描述包含“能量”“环绕”时推荐 `EnergyRing`。
- 描述包含“光束”“炮”时推荐 `WeaponBeam`。
- 描述包含“粒子”“光点”时推荐 `ParticleField`。

### 15.3 可选外部 Provider

通过环境变量启用：

- `AI_PROVIDER`
- `AI_API_KEY`
- `AI_BASE_URL`
- `AI_MODEL`

未配置时系统必须可正常运行。

## 16. UI 视觉方向

### 16.1 设计原则

- 明亮、工程化、机甲工作台感。
- 优先可用性，不做纯展示页。
- 编辑器密度适中，适合长时间调参。
- 明确显示保存状态、导出状态、预览模式。

### 16.2 色彩建议

- 主背景：浅灰白或冷白。
- 主色：高饱和蓝。
- 强调色：红色和黄色，用于警示、锁定和状态提示。
- 辅助色：深灰、钢蓝、浅青。
- 画布区：黑底，突出全息素材真实效果。

### 16.3 版权边界

UI 可以采用通用机甲科幻语言，但不能：

- 使用高达、Gundam、RX-78 等受保护名称作为默认模板名。
- 使用真实 IP Logo。
- 提供仿制角色图片。
- 暗示平台官方支持某个受版权保护 IP。

## 17. 阶段实施计划

### 阶段 0：规格固化

目标：

- 固化产品范围、MVP、技术架构和验收标准。

任务：

- 编写本规划文档。
- 用户确认关键问题。
- 输出实施任务清单。

验收：

- 用户明确同意进入实现阶段。

### 阶段 1：项目初始化与基础设施

目标：

- 搭建可运行的全栈应用基础。

任务：

- 初始化 Next.js + TypeScript。
- 配置 Tailwind CSS。
- 配置 Prisma。
- 配置 PostgreSQL。
- 配置对象存储抽象。
- 配置环境变量模板。
- 配置 lint、类型检查、测试框架。

验收：

- 本地应用可启动。
- 数据库迁移可执行。
- 环境变量缺失时有明确错误或降级提示。

### 阶段 2：账号与云端项目

目标：

- 支持用户登录和云端项目管理。

任务：

- 实现注册、登录、登出。
- 实现用户会话。
- 实现项目 CRUD。
- 实现项目工作台首页。
- 实现项目列表。

验收：

- 未登录用户不能访问私有项目。
- 登录用户只能看到自己的项目。
- 创建项目后能在项目列表看到。

### 阶段 3：展示柜配置和新建项目向导

目标：

- 用户能创建适配 16:9 展示柜的项目。

任务：

- 实现新建项目向导。
- 实现 1920x1080/30fps 默认配置。
- 实现展示柜尺寸录入。
- 实现亚克力角度和镜像设置。
- 保存 `HologramProfile`。

验收：

- 新建项目后自动生成默认 Composition。
- 项目详情能读取展示柜配置。

### 阶段 4：素材上传和模型标定

目标：

- 用户能上传模型照片并手动标定。

任务：

- 实现图片上传。
- 保存 MediaAsset。
- 实现模型照片显示。
- 实现矩形框标定。
- 实现中心点、脚底点、头部点、武器点拖拽。
- 保存 Calibration。

验收：

- 上传照片后能刷新页面继续显示。
- 标定点保存后能恢复。
- 坐标在不同画布尺寸下仍能正确映射。

### 阶段 5：编辑器基础

目标：

- 搭建可预览的创作编辑器。

任务：

- 实现 EditorShell。
- 接入 PixiJS 画布。
- 实现播放时钟。
- 实现图层列表。
- 实现时间轴基础交互。
- 实现模板参数面板。
- 实现自动保存或手动保存。

验收：

- 画布渲染非空。
- 播放按钮能驱动时间变化。
- 图层开关能影响画布。
- 参数修改能实时反映。

### 阶段 6：MVP 模板开发

目标：

- 交付可实际创作的视频模板。

任务：

- 实现 BrightHangar。
- 实现 StartupScan。
- 实现 CombatHUD。
- 实现 EnergyRing。
- 实现 ParticleField。
- 实现 WeaponBeam。
- 定义每个模板参数 schema。
- 支持锚点绑定。

验收：

- 每个模板可添加到时间轴。
- 背景型模板不依赖锚点。
- 互动型模板能绑定模型锚点。
- 模板参数可调并实时预览。

### 阶段 7：全息预览

目标：

- 用户能判断展示柜内近似效果。

任务：

- 实现屏幕视图。
- 实现全息展示视图。
- 实现镜像模式。
- 实现亮度衰减。
- 实现黑底阈值。
- 实现安全区叠加。
- 实现模型占位叠加。

验收：

- 切换镜像后预览方向变化。
- 调整黑底阈值后暗部变化。
- 安全区和模型位置显示正确。

### 阶段 8：导出系统

目标：

- 用户能导出可播放 MP4。

任务：

- 实现 ExportJob。
- 实现导出 API。
- 实现 Worker。
- 接入 FFmpeg。
- 实现导出状态轮询。
- 实现下载。
- 实现 FFprobe 验证。

验收：

- 导出任务能从 queued 到 completed。
- 输出 MP4 文件大小大于 0。
- 输出视频可播放。
- 分辨率和帧率符合设置。

### 阶段 9：AI 辅助

目标：

- 用户能通过描述快速得到模板组合。

任务：

- 实现本地规则 Provider。
- 实现描述输入。
- 实现分镜生成。
- 实现模板推荐。
- 实现参数草案。
- 实现一键应用到时间轴。

验收：

- 未配置外部 API 时功能可用。
- 输入“机库、扫描、光束”等关键词能得到合理模板组合。
- 应用后时间轴出现对应图层。

### 阶段 10：验证与打磨

目标：

- 达到可本地运行和演示的 MVP 质量。

任务：

- 运行 lint。
- 运行类型检查。
- 运行测试。
- 本地启动验证。
- 检查桌面端布局。
- 检查移动端基础布局。
- 检查 Canvas 非空渲染。
- 检查导出文件可播放。
- 检查版权提示和素材上传说明。

验收：

- 没有阻塞级 lint/type/test 错误。
- 主要页面无文字重叠、按钮溢出、画布错位。
- 导出结果可播放。

## 18. 核心功能验收标准

### 18.1 账号

- 用户能注册。
- 用户能登录。
- 用户能登出。
- 未登录不能访问项目数据。
- 用户不能访问其他用户项目。

### 18.2 项目

- 用户能创建项目。
- 用户能保存项目。
- 用户能重新打开项目。
- 项目列表按最近编辑排序。

### 18.3 模型标定

- 用户能上传模型照片。
- 用户能拖拽模型框。
- 用户能拖拽至少 4 个锚点。
- 标定保存后刷新不丢失。

### 18.4 编辑器

- 第一屏进入工作台或最近项目。
- 编辑器不是静态展示页。
- 画布可播放。
- 图层可开关。
- 参数可调。
- 时间轴可反映图层时长。

### 18.5 模板

- 至少 6 个模板可用。
- 至少 3 个背景型模板。
- 至少 3 个互动型模板。
- 互动型模板使用锚点驱动。

### 18.6 全息预览

- 支持屏幕视图和展示柜视图。
- 支持镜像选项。
- 支持黑底阈值。
- 支持安全区叠加。
- 预览渲染非空。

### 18.7 导出

- 能创建导出任务。
- 能看到导出进度或状态。
- 能下载 MP4。
- MP4 可播放。
- 输出分辨率符合设置。

### 18.8 AI 辅助

- 不配置付费 API 时可运行。
- 能根据描述生成分镜。
- 能推荐模板。
- 能生成参数草案。
- 能应用到时间轴。

## 19. 风险与应对

### 19.1 预览与导出不一致

风险：

- 浏览器端 PixiJS 和服务端 FFmpeg/帧渲染可能存在差异。

应对：

- 模板参数使用统一数据模型。
- MVP 接受视觉近似一致，不追求像素级一致。
- 对每个模板建立预览和导出快照测试。

### 19.2 视频导出性能不足

风险：

- 服务端渲染和编码耗时较长。

应对：

- MVP 限制默认时长。
- 使用后台任务。
- 提供草稿质量。
- 队列化导出任务。

### 19.3 模型标定门槛

风险：

- 用户不理解锚点用途。

应对：

- 提供示例图。
- 在模板缺少锚点时引导补充。
- 锚点使用清晰标签。

### 19.4 版权风险

风险：

- 用户可能上传或平台可能暗示使用受版权保护素材。

应对：

- 默认模板使用通用命名。
- 上传页提示用户使用自有或授权素材。
- 不提供真实 IP 素材。

### 19.5 45 度预览不等于真实设备

风险：

- 实际亚克力、亮度、环境光会影响效果。

应对：

- UI 明确标注模拟预览。
- 提供亮度、对比度、黑底阈值调节。
- 后续支持设备校准。

## 20. 需要进一步确认的问题

进入实现计划前仍建议确认：

- MVP 登录是否确定为邮箱 + 密码。
- 云端存储是否接受 PostgreSQL + MinIO/S3 兼容存储。
- 单个项目 MVP 默认视频时长上限是否设为 10 秒或 15 秒。
- 是否需要提供一套内置演示项目，方便首次打开直接体验。
- 导出任务是否允许同一用户同时只能运行 1 个，避免本地机器资源被耗尽。

## 21. 推荐默认决策

如果没有额外约束，建议采用以下默认值：

- 登录方式：邮箱 + 密码。
- 数据库：PostgreSQL。
- 对象存储：MinIO 本地开发，S3 兼容云端部署。
- 视频时长：MVP 默认 8 秒，上限 15 秒。
- 默认分辨率：1920x1080。
- 默认帧率：30fps。
- 默认导出格式：MP4/H.264。
- 默认亚克力角度：45 度。
- 默认镜像：水平镜像。
- 默认黑底阈值：0.08。
- 默认亮度系数：0.65。
- 默认对比度系数：1.2。
- 默认内置演示项目：需要。

