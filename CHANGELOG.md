# Changelog

This repository is a derivative of [Dark+](https://github.com/Zuoqiu-Yingyi/siyuan-theme-dark-plus) by Zuoqiu Yingyi, licensed under AGPL-3.0. For historical Dark+ changes before this fork, see the [upstream changelog](https://github.com/Zuoqiu-Yingyi/siyuan-theme-dark-plus/blob/main/CHANGELOG.md).

## 3.1.22

- Hide separators inside slash/hint menus (`.hint--menu .b3-menu__separator`) in the theme CSS, so the separator no longer depends on a JavaScript snippet injecting a `<style>` element at runtime

## 3.1.21

- Fix the detached window title bar overlapping the tab bar: place `.toolbar__window` at the top with `position: static; order: -1` so it occupies its own height in the window flex column instead of relying on a fixed `margin-top` offset that can be shorter than the native/Window Controls Overlay title bar height

## 3.1.20

- Restore a full-width detached window title bar with `position: fixed`, so the whole top strip is draggable and double-clicking it maximizes/restores the window like Dark+
- Reserve title bar height above the detached window layout and keep window buttons as `no-drag`
- Keep the KDE left window control strip auto-sized so it does not overlap the title bar

## 3.1.19

- Fix detached window title bar dropping to the bottom of the window and becoming undraggable when `theme.js` is not loaded (e.g. the bazaar package): keep SiYuan's native `position: fixed` placement of `.toolbar__window` instead of overriding it with `position: initial`
- Preserve the native `.toolbar__window-drag` drag region and only set `no-drag` on window control buttons
- Stop forcing `padding-right: 0` on the detached window tab bar controls so the native spacing for window buttons is kept

## 3.1.18

- Recolor code blocks to match the Obsidian default dark theme editing-view (CodeMirror) palette: background `#232323`, normal `#dadada`, comments `#666666` (upright), keywords `#fa99cd`, functions/types/properties/builtins `#e0de71`, variables/parameters/links `#53dfdd`, numbers `#a882ff`, strings/regex/selectors `#44cf6e`, operators/tags `#fb464c`, punctuation `#b3b3b3`; definition names, literals and symbols stay at normal text color
- Cover the full highlight.js syntax scope set (including `char.escape_`, `meta-keyword`, `meta-string`, `pattern-match`, `typing`, `constructor`, `module`, `module-access`, `title.function_.invoke__`, `title.hljs-function`, `keyword.hljs-atrule`)
- Remove italic styling from code comments to match Obsidian's default theme
- Color inherited class names (`hljs-title.class_.inherited__`) as properties and CSS attribute selectors (`hljs-selector-attr`) as tags to match the Obsidian editing view
- Color Bash option flags (e.g. `-k`, `-X`, `--help`, `--version`) with a dedicated `.hljs-option` property cyan, keeping executable commands yellow in the optional JS snippet
- Keep Bash hexadecimal literals (e.g. `0x0a`) as plain text white instead of coloring only the leading `0` in the optional JS snippet
- Allow re-saving the optional JS snippet without a full app reload by replacing the highlight wrapper around the original function
- Keep the rest of the Dracula Markdown colors unchanged

## 3.1.16

- Hide the block gutter insert line and `+` button for task list items so clicking a task checkbox does not accidentally insert a new task

## 3.1.15

- Soften the active and pinned tab bar background with a dedicated subtle translucent gray
- Add dark-theme `color-icon` icon pack adaptation for the top toolbar, floating editor toolbar, breadcrumb items and actions, popup menus, list toggle arrows, and tab bar controls
- Replace `color-icon` filled triangle arrows with lightweight chevron masks for list toggles, menu submenu arrows, and the main menu dropdown
- Remove bold styling from completed task item text while restoring the original bold formatting when unchecked
- Exclude `color-icon` fallback icons (litheness `currentColor`), inline-path plugin icons, and the lock icon from inversion

## 3.1.14

- Compress `preview.png` (resized to 1360x727, palette-optimized, under 512KB) so the bazaar package check passes

## 3.1.13

- Update theme preview image to a real SiYuan workspace screenshot with the dark+dracula theme applied

## 3.1.12

- Keep mark text visible by default instead of hiding it until hover; text is only masked in `card__block--hidemark` review mode

## 3.1.11

- Hide empty block placeholder hints (e.g. "这里是空的") with `content: none` and `display: none`

## 3.1.10

- Integrate custom blockquote, callout text, task list, tab bar, document title and background image styles
- Update mark colors to `#41EF15` text / `#3575F07A` background
- Set table header text color to Dracula purple `#bd93f9`

## 3.1.9

- Change normal Markdown text color to `#dadada`

## 3.1.8

- Change display name to `dark+dracula`

## 3.1.7

- Limit the theme to dark mode only (`modes: ["dark"]`)
- Update documentation and metadata accordingly

## 3.1.6

- Rewrite README and theme metadata for the Dark+ Dracula fork
- Replace theme preview image with a Dracula Markdown/syntax preview
- Remove original author funding links from theme manifest
- Keep original copyright and attribution notices in README and LICENSE
- Exclude `theme.js` from bazaar `package.zip`

## 3.1.5

- Add OpenCode Dracula Markdown colors and highlight.js syntax highlighting
- Add ANSI terminal rendering support in theme source
- Replace theme icon with a Dracula bat icon

## 3.1.4 and earlier

- Upstream Dark+ base (see upstream changelog)
