<div align="center">
<img src="./icon.png" width="128" height="128" alt="Dark+ Dracula 图标">

# dark+dracula

基于 [Dark+](https://github.com/Zuoqiu-Yingyi/siyuan-theme-dark-plus) 修改的思源笔记主题，采用 OpenCode Dracula 配色渲染 Markdown 文本与代码语法高亮。

![preview](./preview.png)

[English](./README.md)

</div>

## 特性

- OpenCode Dracula 风格 Markdown 配色：标题、链接、斜体、加粗、行内代码、引述块、水平分隔线、列表标记
- OpenCode Dracula 代码块语法高亮调色板（highlight.js）
- 仅支持深色模式
- 基于 Dark+ 的布局、列表辅助线、标题编号等主题功能
- ANSI 终端渲染可在完整仓库中使用（依赖 `theme.js`）；集市上架的 `package.zip` 按思源集市规则排除了 `theme.js`

## Markdown 配色

| 元素 | 颜色 |
| --- | --- |
| 普通文本 | `#dadada` |
| 标题（h1 / h2 / h3 / h4 / h5-h6） | `#3cd1b1` / `#61AFEF` / `#C1E8D8` / `#AAD2FC` / `#bd93f9` |
| 表格表头文字 | `#bd93f9` |
| 链接 / 悬浮 | `#ff79c6` / `#8be9fd` |
| 行内代码 | `#50fa7b`（`#232323` 背景） |
| 加粗文本 | `#ffb86c` |
| 斜体文本 | `#f1fa8c` |
| 引述块 | `#6272a4`，斜体 |
| 水平分隔线 / 边框 | `#6272a4` |
| 无序 / 有序列表标记 | `#bd93f9` / `#8be9fd` |
| 代码块背景 | `#232323` |
| 代码块普通文本 / 标点 | `#dadada` / `#b3b3b3` |
| 代码块注释（正体） | `#666666` |
| 代码块关键字 | `#fa99cd` |
| 代码块字符串 / 正则 | `#44cf6e` |
| 代码块类型 / 内置对象 / 属性 | `#e0de71` |
| 代码块变量 / 参数 / 链接 | `#53dfdd` |
| 代码块数字 | `#a882ff` |
| 代码块运算符 / 标签 | `#fb464c` |
| 代码块定义名 / 字面量 | `#dadada` |

## 安装

### 思源社区集市

上架后可在思源社区集市中搜索 **dark+dracula** 安装。

### 手动安装

从 [Releases](https://github.com/HecterF/siyuan-theme-dark-plus-opencode-dracula/releases/latest) 下载 `package.zip` 并解压到：

- 新版思源：`<工作空间>/data/themes/dark+dracula/`
- 旧版思源：`<工作空间>/conf/appearance/themes/dark+dracula/`

主题文件夹名必须保持为 `dark+dracula`，并确保 `theme.json`、`theme.css` 直接位于该目录下。

如需在本地体验包含 `theme.js` 的完整功能（包括 ANSI 终端渲染），请将完整仓库克隆到该目录，而不是使用 Release 包：

```bash
git clone https://github.com/HecterF/siyuan-theme-dark-plus-opencode-dracula.git "<工作空间>/data/themes/dark+dracula"
```

然后重启思源，切换到深色模式，在 **设置 → 外观 → 深色主题** 中选择 **dark+dracula**。

## 打包发布

```bash
./package.sh
```

会在仓库根目录生成 `package.zip`，包含 `theme.json`、`theme.css`、README、图标/预览图及主题资源，并排除 `theme.js`、点文件和临时文件。

## 版权说明

本主题基于 **Zuoqiu Yingyi（[@Zuoqiu-Yingyi](https://github.com/Zuoqiu-Yingyi)）** 创作的 [Dark+](https://github.com/Zuoqiu-Yingyi/siyuan-theme-dark-plus) 修改而来，原项目采用 **GNU Affero General Public License v3.0（AGPL-3.0）** 许可。原始版权、作者署名及许可证声明均予以保留。

本仓库的修改内容（OpenCode Dracula Markdown 配色与语法高亮、ANSI 终端渲染、新图标等）由 **HecterF** 维护，并沿用同一 AGPL-3.0 许可证发布。完整许可证文本见 [LICENSE](./LICENSE)。

- 原项目：<https://github.com/Zuoqiu-Yingyi/siyuan-theme-dark-plus>
- 原作者：Zuoqiu Yingyi（<https://github.com/Zuoqiu-Yingyi>）
- 许可证：[GNU Affero General Public License v3.0](./LICENSE)

## 反馈

请在 <https://github.com/HecterF/siyuan-theme-dark-plus-opencode-dracula/issues> 提交问题或建议。
