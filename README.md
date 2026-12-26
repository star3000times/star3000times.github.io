# Xinyu Liu — Personal Website (`star3000times.github.io`)

线上地址：https://star3000times.github.io/

采用 **风格 A（杂志质感 + 3D 交互 + 视频作品流）** 构建的纯静态零依赖个人主页，专注于 **强化学习（Reinforcement Learning）、机器人（Robotics）与基于学习的控制（Learning-Based Control）**。

## 核心特性

- **纯粹黑白杂志排版（明暗双主题）**：全站仅使用黑白灰无彩色层级（纯白浅色模式 `#ffffff` 与纯黑暗夜模式 `#0a0a0a`），去除多余彩色干扰，突出内容与动态交互。
- **中 / 英双语瞬时切换**：内置零闪烁 `zh-CN` / `en` 双语引擎，兼顾国内与国际机器人学术/工业界交流。
- **首屏 Three.js 3D 灵巧操作闭环沙盒（`sandbox3d.js`）**：
  - 本地内置 `assets/vendor/three.global.min.js`，无需依赖外部 CDN，支持直接双击 `index.html`（`file://`）或线上秒开。
  - 支持 **手内姿态重排（Reorient）**、**光标逆运动学追踪（Cursor IK）** 与 **脉冲抗扰恢复（Stabilize / Perturb）** 三种实时交互模式，支持鼠标/触屏 360° 拖拽视角与触觉接触高亮反馈。
- **视口懒加载视频作品流（`Highlights` + `Work & Explorations`）**：
  - 基于 `IntersectionObserver` 仅在进入视口时加载并静音循环播放 `.mp4` 视频，离开视口自动暂停，支持分类筛选与点击弹窗高清预览（`<dialog>`）。

## 目录结构

```text
.
├── index.html                      # 双语语义化主页结构
├── style.css                       # 杂志排版、双主题变量与响应式样式
├── script.js                       # 主题/语言切换、筛选器、视频懒加载与弹窗
├── sandbox3d.js                    # 首屏 Three.js 3D 多指灵巧控制交互场景
└── assets/
    ├── favicon.svg                 # 站点图标
    ├── vendor/
    │   └── three.global.min.js     # 本地化 Three.js r170 (支持 file:// 与 https://)
    └── media/                      # 视频流素材与封面图（可直接替换为最新实机/仿真视频）
        ├── dexformer2_real.{mp4,jpg}   # DexFormer 2.0 实机零样本抓取预览（黑白化）
        ├── dexformer2_sim.{mp4,jpg}    # DexFormer 2.0 跨构型灵巧抓取预览（黑白化）
        ├── dex_reorient.{mp4,jpg}
        ├── closed_loop_ctrl.{mp4,jpg}
        ├── edge_vision.{mp4,jpg}
        └── gauge_snapshot.jpg
```

## 如何替换或新增你自己的实机 / 仿真视频

1. 将新的 `.mp4`（建议 H.264 `avc1` 编码，16:10 或 16:9，静音）与首帧封面 `.jpg` 放入 `assets/media/`。
2. 在 `index.html` 的 `#highlights` 或 `#stream-list` 中复制任一 `<article class="hl-card">` 或 `<li class="stream-item">`，修改 `poster`、`data-src` 与中英文标题描述即可。
3. 推送到 `main` 分支后由 GitHub Pages 自动发布（包含 `.nojekyll`，零构建步骤）。

## 内容说明

- 个人信息依据 `https://github.com/star3000times` 公开简介（Xinyu Liu，BrainCo，Shenzhen，关注强化学习、机器人与基于学习的控制）整理。
- 学术论文条目依据 `https://arxiv.org/abs/2611.20273` 与项目主页 `https://davidlxu.github.io/dexformer2-web/`（*DexFormer 2.0: Towards a Cross-Embodiment Foundation Policy for Dexterous Grasping*，Xinyu Liu 为共同第一作者）整理，预览视频取自项目公开演示并转为纯黑白风格。
- 边缘视觉项目依据公开仓库 `https://github.com/star3000times/-` 整理；其余物理仿真片段与 3D 沙盒均明确标注为研究方向物理仿真与控制闭环示意。
