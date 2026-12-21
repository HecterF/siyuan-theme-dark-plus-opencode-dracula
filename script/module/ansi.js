/* ANSI 终端渲染 */

import { config } from './config.js';
import { renderANSIToHTML } from './../utils/ansi.js';
import { globalEventHandler } from './../utils/listener.js';
import {
    toolbarItemInit,
    toolbarItemChangeStatu,
} from './../utils/ui.js';

/* 渲染容器类名 */
const CLASS_RENDERED = 'ansi-render';
/* 渲染签名数据属性名 */
const DATA_SIGNATURE = 'ansiSig';

let rendering = false; // 渲染开关运行状态
let rendering_waiting = false; // 待渲染标记(requestAnimationFrame 节流)

/* 生成文本签名(长度 + djb2 哈希), 用于跳过重复渲染 */
function textSignature(text) {
    let hash = 5381;
    for (let i = 0; i < text.length; ++i) {
        hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
    }
    return `${text.length}-${hash}`;
}

/* 获取渲染选项 */
function renderOptions() {
    return {
        boldAsBright: config.theme.ansi.render.boldAsBright,
    };
}

/* 语言是否启用 ANSI 渲染 */
function isANSILanguage(language) {
    return config.theme.ansi.languages.includes((language ?? '').trim().toLowerCase());
}

/* 渲染指定容器(编辑器代码块正文/预览代码块) */
function renderContent(content) {
    const text = content.textContent;
    const signature = textSignature(text);
    if (content.dataset[DATA_SIGNATURE] === signature
        && content.querySelector('.' + CLASS_RENDERED)
    ) return; // 已渲染且文本未变化
    // 光标位于该容器内时跳过, 待失焦后再渲染
    if (content.contains(document.activeElement)) {
        delete content.dataset[DATA_SIGNATURE];
        return;
    }
    content.innerHTML = renderANSIToHTML(text, renderOptions());
    content.dataset[DATA_SIGNATURE] = signature;
}

/* 恢复指定容器为纯文本(textContent 不变) */
function restoreContent(content) {
    delete content.dataset[DATA_SIGNATURE];
    if (content.querySelector('.' + CLASS_RENDERED)) {
        content.textContent = content.textContent;
    }
}

/* 渲染编辑器中的 ANSI 代码块 */
function renderEditBlocks(root = document) {
    root.querySelectorAll('div[data-type="NodeCodeBlock"]').forEach(codeBlock => {
        const language = codeBlock.querySelector('.protyle-action__language')?.textContent;
        if (!isANSILanguage(language)) return;
        const content = codeBlock.querySelector('.hljs div[contenteditable="true"]');
        if (content) renderContent(content);
    });
}

/* 渲染预览区中的 ANSI 代码块 */
function renderPreviewBlocks(root = document) {
    root.querySelectorAll('pre.code-block[data-language]').forEach(pre => {
        if (!isANSILanguage(pre.dataset.language)) return;
        const code = pre.querySelector('code.hljs');
        if (code) renderContent(code);
    });
}

/* 渲染全部 ANSI 代码块 */
function renderAll(root = document) {
    renderEditBlocks(root);
    renderPreviewBlocks(root);
}

/* 恢复全部 ANSI 代码块为原始文本 */
function restoreAll(root = document) {
    root.querySelectorAll('.' + CLASS_RENDERED).forEach(node => {
        restoreContent(node.parentElement);
    });
}

/* 计算选区起点相对指定容器的字符偏移量 */
function characterOffset(root, range) {
    const preRange = document.createRange();
    preRange.selectNodeContents(root);
    preRange.setEnd(range.startContainer, range.startOffset);
    return preRange.toString().length;
}

/* 将光标设置到指定容器的字符偏移量处 */
function setCaretOffset(root, offset) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode()) !== null) {
        if (offset <= node.textContent.length) {
            const selection = window.getSelection();
            selection.removeAllRanges();
            const range = document.createRange();
            range.setStart(node, offset);
            range.collapse(true);
            selection.addRange(range);
            return;
        }
        offset -= node.textContent.length;
    }
}

/* 获得事件目标所在的 ANSI 代码块正文容器, 若不在其中返回 null */
function ansiEditContent(target) {
    let node = target;
    while (node && node !== document.body) {
        if (node.matches?.('div[contenteditable="true"]')) {
            const codeBlock = node.closest('div[data-type="NodeCodeBlock"]');
            if (codeBlock) {
                const language = codeBlock.querySelector('.protyle-action__language')?.textContent;
                if (isANSILanguage(language)) return node;
            }
            return null; // 其他可编辑容器(如编辑区整体)不再向上查找
        }
        node = node.parentElement;
    }
    return null;
}

/* ANSI 代码块获得焦点时恢复纯文本, 便于查看与编辑转义序列原文 */
function focusIn(event) {
    if (!rendering) return;
    const content = ansiEditContent(event.target);
    if (!content || !content.querySelector(':scope > .' + CLASS_RENDERED)) return;
    const selection = window.getSelection();
    const offset = (selection && selection.rangeCount > 0)
        ? characterOffset(content, selection.getRangeAt(0))
        : 0;
    restoreContent(content);
    if (offset > 0) setCaretOffset(content, offset);
}

/* ANSI 代码块失去焦点时重新渲染 */
function focusOut(event) {
    if (!rendering) return;
    const content = ansiEditContent(event.target);
    if (!content) return;
    renderContent(content);
}

/* 观察文档变化, 渲染新增与变更的 ANSI 代码块 */
function observe() {
    const observer = new MutationObserver(_ => {
        if (!rendering || rendering_waiting) return;
        rendering_waiting = true;
        requestAnimationFrame(() => {
            rendering_waiting = false;
            if (rendering) renderAll();
        });
    });
    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
    });
    window.theme.eventTarget.addEventListener('destroy', () => observer.disconnect());
}

/* 切换渲染状态 */
function changeRenderState() {
    rendering = !rendering;
    if (rendering) renderAll();
    else restoreAll();
    // 更新工具栏按钮状态
    toolbarItemChangeStatu(
        config.theme.ansi.toolbar.id,
        true,
        rendering,
        'BUTTON',
    );
    return rendering;
}

setTimeout(() => {
    try {
        if (config.theme.ansi.enable) {
            // 注册焦点监听器
            window.theme.addEventListener(document, 'focusin', focusIn, true);
            window.theme.addEventListener(document, 'focusout', focusOut, true);

            // 注册渲染开关按钮与快捷键(按钮默认状态由 custom.json 恢复)
            const Fn_ansiRender = toolbarItemInit(
                config.theme.ansi.toolbar,
                changeRenderState,
            );
            globalEventHandler.addEventHandler(
                'keyup',
                config.theme.hotkeys.ansi.render,
                _ => Fn_ansiRender(),
            );

            // 观察文档变化
            observe();
        }
    } catch (err) {
        console.error(err);
    }
}, 0);
