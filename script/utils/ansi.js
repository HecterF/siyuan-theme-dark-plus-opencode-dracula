/* ANSI 终端转义序列渲染工具 */

export {
    renderANSIToHTML, // 将含 ANSI 转义序列的文本渲染为 HTML
    ANSI_PALETTE_NAMES, // ANSI 基础 8 色名称列表
};

/* ANSI 基础 8 色名称 */
const ANSI_PALETTE_NAMES = [
    'black', 'red', 'green', 'yellow',
    'blue', 'magenta', 'cyan', 'white',
];

/* 转义序列匹配正则:
 * 组 1: CSI 序列(ESC [ 参数 m 等)
 * 组 2: OSC 序列与其他转义序列
 * 组 3: 字面转义序列(\x1b[ \u001b[ \033[ 等)
 * REF https://en.wikipedia.org/wiki/ANSI_escape_code
 */
const REGEX_TOKEN = /(\x1b\[[0-9;?]*[a-zA-Z])|(\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)?|\x1b[@-Z\\-_])|(\\(?:x1[Bb]|u001[Bb]|033)\[[0-9;?]*[a-zA-Z])/g;

/* xterm 256 色立方体色阶 */
const CUBE_LEVELS = [0, 95, 135, 175, 215, 255];

/* 新建样式状态 */
function newState() {
    return {
        bold: false, // 粗体
        dim: false, // 暗淡
        italic: false, // 斜体
        underline: false, // 下划线
        strikethrough: false, // 删除线
        reverse: false, // 前景背景互换
        fg: null, // 前景色, null 表示默认色
        bg: null, // 背景色, null 表示默认色
    };
}

/* 转义 HTML 文本 */
function escapeHTML(text) {
    return text.replace(/[&<>"']/g, ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    })[ch]);
}

/* 解析扩展颜色参数(38/48;5;n 或 38/48;2;r;g;b), 返回颜色与消耗的参数个数 */
function parseExtColor(params, index) {
    const mode = parseInt(params[index + 1], 10);
    if (mode === 5) {
        // 256 色
        const number = parseInt(params[index + 2], 10);
        if (!isNaN(number) && number >= 0 && number <= 255) {
            return { color: { type: '256', number: number }, consumed: 2 };
        }
    }
    else if (mode === 2) {
        // RGB 真彩色
        const r = parseInt(params[index + 2], 10);
        const g = parseInt(params[index + 3], 10);
        const b = parseInt(params[index + 4], 10);
        if ([r, g, b].every(v => !isNaN(v) && v >= 0 && v <= 255)) {
            return { color: { type: 'rgb', r: r, g: g, b: b }, consumed: 4 };
        }
    }
    return null;
}

/* 应用 SGR(选择图形再现)参数, 更新样式状态 */
function applySGR(body, state) {
    const params = body.split(';');
    if (params.length === 1 && params[0] === '') params[0] = '0';
    for (let i = 0; i < params.length; ++i) {
        const p = parseInt(params[i], 10);
        if (isNaN(p)) continue;
        switch (p) {
            case 0: Object.assign(state, newState()); break; // 重置
            case 1: state.bold = true; break; // 粗体
            case 2: state.dim = true; break; // 暗淡
            case 3: state.italic = true; break; // 斜体
            case 4: state.underline = true; break; // 下划线
            case 7: state.reverse = true; break; // 前景背景互换
            case 9: state.strikethrough = true; break; // 删除线
            case 21: case 22: state.bold = false; state.dim = false; break; // 取消粗体与暗淡
            case 23: state.italic = false; break; // 取消斜体
            case 24: state.underline = false; break; // 取消下划线
            case 27: state.reverse = false; break; // 取消前景背景互换
            case 29: state.strikethrough = false; break; // 取消删除线
            case 39: state.fg = null; break; // 默认前景色
            case 49: state.bg = null; break; // 默认背景色
            default:
                if (p >= 30 && p <= 37) { // 标准前景色
                    state.fg = { type: 'palette', name: ANSI_PALETTE_NAMES[p - 30] };
                }
                else if (p === 38) { // 扩展前景色
                    const ext = parseExtColor(params, i);
                    if (ext) { state.fg = ext.color; i += ext.consumed; }
                }
                else if (p >= 40 && p <= 47) { // 标准背景色
                    state.bg = { type: 'palette', name: ANSI_PALETTE_NAMES[p - 40] };
                }
                else if (p === 48) { // 扩展背景色
                    const ext = parseExtColor(params, i);
                    if (ext) { state.bg = ext.color; i += ext.consumed; }
                }
                else if (p >= 90 && p <= 97) { // 高亮前景色
                    state.fg = { type: 'palette', name: `bright-${ANSI_PALETTE_NAMES[p - 90]}` };
                }
                else if (p >= 100 && p <= 107) { // 高亮背景色
                    state.bg = { type: 'palette', name: `bright-${ANSI_PALETTE_NAMES[p - 100]}` };
                }
                break; // 其余 SGR 码暂不处理
        }
    }
}

/* 256 色编号转 CSS 颜色值 */
function color256ToCss(number) {
    if (number < 16) {
        // 标准色映射到 16 色调色板变量
        const name = number < 8
            ? ANSI_PALETTE_NAMES[number]
            : `bright-${ANSI_PALETTE_NAMES[number - 8]}`;
        return `var(--custom-block-code-ansi-${name})`;
    }
    if (number < 232) {
        // 6 x 6 x 6 立方体色
        const i = number - 16;
        const r = CUBE_LEVELS[Math.floor(i / 36)];
        const g = CUBE_LEVELS[Math.floor(i / 6) % 6];
        const b = CUBE_LEVELS[i % 6];
        return `rgb(${r}, ${g}, ${b})`;
    }
    // 灰度色
    const gray = 8 + (number - 232) * 10;
    return `rgb(${gray}, ${gray}, ${gray})`;
}

/* 颜色对象转 CSS 颜色值 */
function colorToCss(color) {
    switch (color.type) {
        case 'palette': return `var(--custom-block-code-ansi-${color.name})`;
        case '256': return color256ToCss(color.number);
        case 'rgb': return `rgb(${color.r}, ${color.g}, ${color.b})`;
        default: return null;
    }
}

/* 按样式状态输出文本段 HTML */
function spanOf(state, text, options) {
    if (text.length === 0) return '';
    // 前景背景互换
    let fg = state.reverse ? state.bg : state.fg;
    let bg = state.reverse ? state.fg : state.bg;
    // 粗体文本使用高亮前景色
    if (options.boldAsBright && state.bold && fg?.type === 'palette' && !fg.name.startsWith('bright-')) {
        fg = { type: 'palette', name: `bright-${fg.name}` };
    }
    const classes = [];
    const styles = [];
    if (state.bold) classes.push('ansi-bold');
    if (state.dim) classes.push('ansi-dim');
    if (state.italic) classes.push('ansi-italic');
    if (state.underline) classes.push('ansi-underline');
    if (state.strikethrough) classes.push('ansi-strikethrough');
    if (fg?.type === 'palette') classes.push(`ansi-fg-${fg.name}`);
    else if (fg) styles.push(`color: ${colorToCss(fg)}`);
    if (bg?.type === 'palette') classes.push(`ansi-bg-${bg.name}`);
    else if (bg) styles.push(`background-color: ${colorToCss(bg)}`);
    const escaped = escapeHTML(text);
    if (classes.length === 0 && styles.length === 0) return escaped; // 无样式文本直接输出
    if (classes.length > 0 && styles.length > 0) {
        return `<span class="${classes.join(' ')}" style="${styles.join('; ')}">${escaped}</span>`;
    }
    if (classes.length > 0) {
        return `<span class="${classes.join(' ')}">${escaped}</span>`;
    }
    return `<span style="${styles.join('; ')}">${escaped}</span>`;
}

/**
 * 将含 ANSI 转义序列的文本渲染为 HTML
 * @param {string} text 含 ANSI 转义序列的文本
 * @param {object} options 渲染选项
 * @returns {string} HTML 片段, 其 textContent 与输入文本逐字符一致
 */
function renderANSIToHTML(text, options = {}) {
    const state = newState();
    const result = [];
    let lastIndex = 0;
    REGEX_TOKEN.lastIndex = 0;
    let match;
    while ((match = REGEX_TOKEN.exec(text)) !== null) {
        if (match.index > lastIndex) {
            result.push(spanOf(state, text.slice(lastIndex, match.index), options));
        }
        // SGR 序列(真 CSI 或字面转义序列)更新样式状态, 其余序列仅隐藏原文
        const sgr = match[1] ?? match[3];
        if (sgr !== undefined && sgr.endsWith('m')) {
            applySGR(sgr.replace(/^(\x1b\[|\\(?:x1[Bb]|u001[Bb]|033)\[)/, ''), state);
        }
        // 转义序列原文保留在隐藏容器中, 保证 textContent 与原文本一致
        result.push(`<span class="ansi-escape">${escapeHTML(match[0])}</span>`);
        lastIndex = REGEX_TOKEN.lastIndex;
    }
    if (lastIndex < text.length) {
        result.push(spanOf(state, text.slice(lastIndex), options));
    }
    return `<span class="ansi-render">${result.join('')}</span>`;
}
