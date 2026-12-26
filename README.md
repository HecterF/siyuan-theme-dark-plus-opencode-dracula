<div align="center">
<img src="./icon.png" width="128" height="128" alt="Dark+ Dracula icon">

# dark+dracula

A SiYuan theme based on [Dark+](https://github.com/Zuoqiu-Yingyi/siyuan-theme-dark-plus), restyled with the OpenCode Dracula palette for Markdown rendering and code syntax highlighting.

![preview](./preview.png)

[简体中文](./README.zh-CN.md)

</div>

## Features

- OpenCode Dracula colors for Markdown: headings, links, emphasis, strong text, inline code, blockquotes, horizontal rules and list markers
- Code block syntax highlighting follows the Obsidian default dark theme editing-view (CodeMirror) palette, covering the full highlight.js syntax scope set
- Dark mode only
- Built on the Dark+ layout, list guides, heading numbering and other theme features
- ANSI terminal rendering is available when using the full repository (requires `theme.js`); the bazaar `package.zip` excludes `theme.js` per SiYuan bazaar rules

## Markdown Colors

| Element | Color |
| --- | --- |
| Normal text | `#dadada` |
| Headings (h1 / h2 / h3 / h4 / h5-h6) | `#3cd1b1` / `#61AFEF` / `#C1E8D8` / `#AAD2FC` / `#bd93f9` |
| Table header text | `#bd93f9` |
| Links / hover | `#ff79c6` / `#8be9fd` |
| Inline code | `#50fa7b` on `#232323` background |
| Bold text | `#ffb86c` |
| Emphasis | `#f1fa8c` |
| Blockquotes | `#6272a4`, italic |
| Horizontal rule / borders | `#6272a4` |
| Unordered / ordered list markers | `#bd93f9` / `#8be9fd` |
| Code block background | `#232323` |
| Code block normal text / punctuation | `#dadada` / `#b3b3b3` |
| Code block comments (upright) | `#666666` |
| Code block keywords | `#fa99cd` |
| Code block strings / regex | `#44cf6e` |
| Code block types / builtins / properties | `#e0de71` |
| Code block variables / parameters / links | `#53dfdd` |
| Code block numbers | `#a882ff` |
| Code block operators / tags | `#fb464c` |
| Code block definitions / literals | `#dadada` |

## Installation

### SiYuan Bazaar

Search for **dark+dracula** in the SiYuan community bazaar (after the package is listed).

### Manual Installation

Download `package.zip` from [Releases](https://github.com/HecterF/siyuan-theme-dark-plus-opencode-dracula/releases/latest) and extract it into:

- Newer SiYuan versions: `<workspace>/data/themes/dark+dracula/`
- Older SiYuan versions: `<workspace>/conf/appearance/themes/dark+dracula/`

The folder name must remain `dark+dracula`. Make sure `theme.json` and `theme.css` are directly inside that folder.

For local development with the optional `theme.js` functionality (including ANSI terminal rendering), clone the full repository into the same folder instead of using the release package:

```bash
git clone https://github.com/HecterF/siyuan-theme-dark-plus-opencode-dracula.git "<workspace>/data/themes/dark+dracula"
```

Then restart SiYuan, switch to dark mode, and choose **dark+dracula** under **Settings → Appearance → Dark Theme**.

## Building the Release Package

```bash
./package.sh
```

This creates `package.zip` at the repository root. It includes `theme.json`, `theme.css`, README files, icon/preview images and theme assets, while excluding `theme.js`, dotfiles and temporary files.

## Copyright & Credits

This theme is a derivative of [Dark+](https://github.com/Zuoqiu-Yingyi/siyuan-theme-dark-plus), originally created by **Zuoqiu Yingyi** ([@Zuoqiu-Yingyi](https://github.com/Zuoqiu-Yingyi)) and licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**. The original copyright, author attribution, and license notices are retained.

Modifications in this repository (OpenCode Dracula Markdown colors and syntax highlighting, ANSI terminal rendering, new icon, etc.) are maintained by **HecterF** and are distributed under the same AGPL-3.0 license. See [LICENSE](./LICENSE) for the full license text.

- Original project: <https://github.com/Zuoqiu-Yingyi/siyuan-theme-dark-plus>
- Original author: Zuoqiu Yingyi (<https://github.com/Zuoqiu-Yingyi>)
- License: [GNU Affero General Public License v3.0](./LICENSE)

## Feedback

Please report issues at <https://github.com/HecterF/siyuan-theme-dark-plus-opencode-dracula/issues>.
