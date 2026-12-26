/*
 * Minimal prototype: enhance highlight.js code highlighting in SiYuan so
 * common languages expose the same tokens as Obsidian's editing view
 * (CodeMirror), letting the dark+dracula (Obsidian-style) code block palette
 * color identifiers, operators, properties, etc.
 *
 * Supported: C / C++ / Python / JavaScript / TypeScript / Bash (incl. shell)
 *            / Go / Ruby / Lua, plus small fixes for JSON and CSS.
 *
 * Usage: SiYuan Settings -> Appearance -> Code Snippets -> JS, paste this
 * file, enable it, then reload the app (or re-open the note) once.
 */
(function () {
  "use strict";

  var NORMAL_COLOR = "var(--custom-code-normal, #dadada)";
  var STRING_COLOR = "var(--custom-code-string, #44cf6e)";

  var GRAMMAR_KINDS = {
    "C": "c",
    "C++": "c",
    "Python": "python",
    "JavaScript": "js",
    "TypeScript": "js",
    "Bash": "bash",
    "Shell Session": "bash",
    "Go": "go",
    "Ruby": "ruby",
    "Lua": "lua",
    "JSON": "json",
    "CSS": "css"
  };

  var C_OPERATORS = "(?:>>=|<<=|->\\*|->|::|<<|>>|<=|>=|==|!=|\\+\\+|--|&&|\\|\\||[+\\-*\\/%=!<>&|^~?:])+";
  var PY_OPERATORS = "(?::=|->|\\*\\*|\\/\\/|<<|>>|<=|>=|==|!=|\\+=|-=|\\*=|\\/=|%=|&=|\\|=|\\^=|>>=|<<=|&&|\\|\\||[+\\-*\\/%=!<>&|^~])+";
  var JS_OPERATORS = "(?:\\.\\.\\.|===|!==|>>>|\\?\\?\\.|\\?\\?=|=>|\\?\\?|\\?\\.|==|!=|<=|>=|&&|\\|\\||\\+\\+|--|\\+=|-=|\\*=|\\/=|%=|\\*\\*|<<=|>>=|<<|>>|[+\\-*\\/%=!<>&|^~?])+";
  var SHELL_OPERATORS = "(?:<<|[+=])";
  var GO_OPERATORS = "(?:<<=|>>=|<<|>>|==|!=|<=|>=|&&|\\|\\||\\+=|-=|\\*=|\\/=|%=|&=|\\|=|\\^=|[+\\-*\\/%=!<>&|^~])+";
  var RUBY_OPERATORS = "(?:<=>|===|==|!=|<=|>=|=~|!~|&&|\\|\\||<<|>>|\\+=|-=|\\*=|\\/=|%=|\\*\\*|[<>=!&|^~+\\-*\\/%])+";

  var SHELL_KEYWORDS = toSet("if then do else elif while until for in esac fi fin fil done exit set unset export function");
  var SHELL_BUILTINS = toSet("ab awk bash beep cat cc cd chown chmod chroot clear cp curl cut diff echo find gawk gcc get git grep hg kill killall ln ls make mkdir openssl mv nc nl node npm ping ps restart rm rmdir sed service sh shopt shred source sort sleep ssh start stop su sudo svn tee telnet top touch vi vim wall wc wget who write yes zsh");
  var SHELL_ATOMS = toSet("true false");

  function toSet(words) {
    var set = Object.create(null);
    words.split(" ").forEach(function (word) {
      set[word] = 1;
    });
    return set;
  }

  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function collectKeywords(grammar) {
    var set = Object.create(null);
    var keywords = grammar && grammar.keywords;
    if (!keywords) {
      return set;
    }
    var addWords = function (value) {
      if (Array.isArray(value)) {
        value.forEach(addWords);
      } else if (typeof value === "string") {
        value.split(/\s+/).forEach(function (item) {
          if (item) set[item] = 1;
        });
      }
    };
    Object.keys(keywords).forEach(function (key) {
      addWords(keywords[key]);
    });
    return set;
  }

  function lineOf(prefix) {
    var index = prefix.lastIndexOf("\n");
    return index < 0 ? prefix : prefix.slice(index + 1);
  }

  function unwrap(element) {
    var parent = element.parentNode;
    if (!parent) {
      return;
    }
    while (element.firstChild) {
      parent.insertBefore(element.firstChild, element);
    }
    parent.removeChild(element);
  }

  function replaceTextNode(node, html) {
    var template = document.createElement("template");
    template.innerHTML = html;
    node.parentNode.replaceChild(template.content, node);
  }

  function mergeAdjacentText(node) {
    var child = node.firstChild;
    while (child) {
      if (child.nodeType === 1) {
        mergeAdjacentText(child);
      } else if (child.nodeType === 3 && child.nextSibling && child.nextSibling.nodeType === 3) {
        child.nodeValue += child.nextSibling.nodeValue;
        node.removeChild(child.nextSibling);
        continue;
      }
      child = child.nextSibling;
    }
  }

  function absorbShellOptionSpans(root) {
    var spans = Array.prototype.slice.call(
      root.querySelectorAll(".hljs-built_in, .hljs-keyword, .hljs-literal")
    );
    spans.forEach(function (span) {
      var prev = span.previousSibling;
      if (!prev || prev.nodeType !== 3) {
        return;
      }
      var text = prev.nodeValue;
      var match = /(-{1,2})$/.exec(text);
      if (!match) {
        return;
      }
      var hyphens = match[1];
      var cut = text.length - hyphens.length;
      if (cut > 0 && /[A-Za-z0-9_-]/.test(text.charAt(cut - 1))) {
        return;
      }
      prev.nodeValue = text.slice(0, cut);
      var option = document.createElement("span");
      option.className = "hljs-option";
      option.textContent = hyphens + span.textContent;
      span.parentNode.replaceChild(option, span);
    });
  }

  function scanPlainText(text, prefix, options) {
    var out = "";
    var index = 0;
    var identRe = /[A-Za-z_][A-Za-z0-9_]*/y;
    var hexRe = /0[xX][0-9A-Fa-f]*/y;
    var numberRe = /\d+(?:\.\d+)?/y;
    var optionRe = /-{1,2}[A-Za-z0-9][A-Za-z0-9_-]*/y;
    var operatorRe = options.operatorSource ? new RegExp(options.operatorSource, "y") : null;
    while (index < text.length) {
      var ch = text.charAt(index);
      var before = prefix + text.slice(0, index);
      var match;
      if (options.matchAttribute && ch === "-") {
        var prevChar = index > 0 ? text.charAt(index - 1) : prefix.slice(-1);
        if (!/[A-Za-z0-9_-]/.test(prevChar)) {
          optionRe.lastIndex = index;
          match = optionRe.exec(text);
          if (match) {
            out += '<span class="' + (options.attributeClass || "hljs-attr") + '">' +
              escapeHtml(match[0]) + "</span>";
            index = optionRe.lastIndex;
            continue;
          }
        }
      }
      if (/[A-Za-z_]/.test(ch)) {
        identRe.lastIndex = index;
        match = identRe.exec(text);
        if (match) {
          var word = match[0];
          var className = options.classifyIdent(word, index, text, before, prefix);
          out += className
            ? '<span class="' + className + '">' + escapeHtml(word) + "</span>"
            : escapeHtml(word);
          index = identRe.lastIndex;
          continue;
        }
      }
      if (operatorRe) {
        operatorRe.lastIndex = index;
        match = operatorRe.exec(text);
        if (match && match[0].length) {
          out += '<span class="hljs-operator">' + escapeHtml(match[0]) + "</span>";
          index = operatorRe.lastIndex;
          continue;
        }
      }
      if (options.skipHex && ch === "0" && /[xX]/.test(text.charAt(index + 1))) {
        var prevHexChar = index > 0 ? text.charAt(index - 1) : prefix.slice(-1);
        if (!/[A-Za-z0-9_$.]/.test(prevHexChar)) {
          hexRe.lastIndex = index;
          match = hexRe.exec(text);
          if (match) {
            out += escapeHtml(match[0]);
            index = hexRe.lastIndex;
            continue;
          }
        }
      }
      if (options.wrapNumbers && /\d/.test(ch)) {
        var prevNumberChar = index > 0 ? text.charAt(index - 1) : prefix.slice(-1);
        if (!/[A-Za-z0-9_$.]/.test(prevNumberChar)) {
          numberRe.lastIndex = index;
          match = numberRe.exec(text);
          if (match) {
            out += '<span class="hljs-number">' + escapeHtml(match[0]) + "</span>";
            index = numberRe.lastIndex;
            continue;
          }
        }
      }
      out += escapeHtml(ch);
      index += 1;
    }
    return out;
  }

  function renderTextNode(node, prefix, options) {
    var text = node.nodeValue;
    if (!text || !/[A-Za-z0-9_+\-*\/%=!<>&|^~?:$@-]/.test(text)) {
      return;
    }
    var html = scanPlainText(text, prefix, options);
    if (html !== escapeHtml(text)) {
      replaceTextNode(node, html);
    }
  }

  function walkCode(root, handler) {
    var prefix = "";
    function isSkipped(element) {
      var cls = element.classList;
      return cls.contains("hljs-comment") || cls.contains("hljs-quote") ||
        cls.contains("hljs-meta") || cls.contains("hljs-doctag");
    }
    function visitElement(element, inParams, inSubst) {
      if (isSkipped(element)) {
        prefix += element.textContent;
        return;
      }
      if (handler.onElement) {
        handler.onElement(element, prefix, { inParams: inParams, inSubst: inSubst });
      }
      var cls = element.classList;
      var isContainer = cls.contains("hljs-params") || cls.contains("hljs-subst") ||
        cls.contains("hljs-class") || cls.contains("hljs-function");
      var nextInParams = inParams || cls.contains("hljs-params");
      var nextInSubst = inSubst || cls.contains("hljs-subst");
      var children = Array.prototype.slice.call(element.childNodes);
      children.forEach(function (child) {
        if (child.nodeType === 3) {
          var raw = child.nodeValue;
          if (isContainer && handler.onText) {
            handler.onText(child, prefix, { inParams: nextInParams, inSubst: nextInSubst });
          }
          prefix += raw;
        } else if (child.nodeType === 1) {
          visitElement(child, nextInParams, nextInSubst);
        }
      });
    }
    var children = Array.prototype.slice.call(root.childNodes);
    children.forEach(function (child) {
      if (child.nodeType === 3) {
        var raw = child.nodeValue;
        if (handler.onText) {
          handler.onText(child, prefix, { inParams: false, inSubst: false });
        }
        prefix += raw;
      } else if (child.nodeType === 1) {
        visitElement(child, false, false);
      }
    });
  }

  function prepare(root, grammar, kind) {
    // Neutral container colors so wrapped children and punctuation match Obsidian.
    Array.prototype.forEach.call(root.querySelectorAll(".hljs-params"), function (element) {
      element.style.color = NORMAL_COLOR;
    });
    Array.prototype.forEach.call(root.querySelectorAll(".hljs-subst"), function (element) {
      element.style.color = NORMAL_COLOR;
    });

    if (kind === "python") {
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-literal"), function (element) {
        element.classList.remove("hljs-literal");
        element.classList.add("hljs-keyword");
      });
    } else if (kind === "bash") {
      absorbShellOptionSpans(root);
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-built_in"), function (element) {
        var word = element.textContent;
        if (SHELL_KEYWORDS[word]) {
          element.className = "hljs-keyword";
        } else if (SHELL_ATOMS[word]) {
          element.className = "hljs-literal";
        } else if (!SHELL_BUILTINS[word]) {
          unwrap(element);
        }
      });
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-keyword"), function (element) {
        var word = element.textContent;
        if (!SHELL_KEYWORDS[word]) {
          if (SHELL_BUILTINS[word]) {
            element.className = "hljs-built_in";
          } else {
            unwrap(element);
          }
        }
      });
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-variable"), function (element) {
        element.style.color = NORMAL_COLOR;
      });
      // hljs may split a hex literal like 0x0a into <span class="hljs-number">0</span>x0a;
      // unwrap the leading zero so the whole literal stays plain white.
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-number"), function (element) {
        if (element.textContent !== "0") {
          return;
        }
        var next = element.nextSibling;
        if (next && next.nodeType === 3 && /^[xX][0-9A-Fa-f]/.test(next.nodeValue)) {
          unwrap(element);
        }
      });
    } else if (kind === "ruby") {
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-title.class_"), function (element) {
        element.className = "hljs-tag";
      });
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-subst"), function (element) {
        element.style.color = STRING_COLOR;
      });
    } else if (kind === "js") {
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-subst"), function (element) {
        element.style.color = STRING_COLOR;
      });
    } else if (kind === "go" || kind === "lua") {
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-title"), function (element) {
        element.className = "hljs-variable";
      });
    } else if (kind === "json") {
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-punctuation"), function (element) {
        element.style.color = NORMAL_COLOR;
      });
    } else if (kind === "css") {
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-keyword"), function (element) {
        if (element.textContent.trim().charAt(0) === "@") {
          element.style.color = NORMAL_COLOR;
        }
      });
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-number"), function (element) {
        if (element.textContent.trim().charAt(0) === "#") {
          element.style.color = NORMAL_COLOR;
        }
      });
      Array.prototype.forEach.call(root.querySelectorAll(".hljs-built_in"), function (element) {
        if (element.textContent.trim() === "url") {
          element.className = "hljs-variable";
        }
      });
    }
    mergeAdjacentText(root);
  }

  function jsDefContext(line) {
    return /\b(?:const|let|var|function|class)\s*\{?\s*$/.test(line) ||
      /\b(?:const|let|var)\s*\{[^}]*$/.test(line) ||
      /\bimport\s*\{[^}]*$/.test(line) ||
      /\bimport\s*$/.test(line);
  }

  function makeHandler(grammar, kind) {
    var keywords = collectKeywords(grammar);
    var handler = {};

    if (kind === "c") {
      handler.onText = function (node, prefix) {
        renderTextNode(node, prefix, {
          operatorSource: C_OPERATORS,
          classifyIdent: function (word) {
            return keywords[word] ? null : "hljs-variable";
          }
        });
      };
    } else if (kind === "python") {
      handler.onText = function (node, prefix) {
        renderTextNode(node, prefix, {
          operatorSource: PY_OPERATORS,
          classifyIdent: function (word, index, text, before) {
            if (keywords[word]) return null;
            return before.charAt(before.length - 1) === "." ? "hljs-property" : "hljs-variable";
          }
        });
      };
    } else if (kind === "js") {
      handler.onElement = function (element, prefix, ctx) {
        var cls = element.classList;
        if (cls.contains("hljs-variable") && cls.contains("language_")) {
          var text = element.textContent;
          if (text === "this") {
            element.className = "hljs-keyword";
          } else if (text === "super") {
            element.style.color = NORMAL_COLOR;
          }
        } else if (cls.contains("hljs-title") && cls.contains("function_")) {
          var line = lineOf(prefix);
          if (!/\bfunction\s*(?:\*\s*)?$/.test(line) &&
              !/\b(?:const|let|var)\s+(?:async\s+)?$/.test(line)) {
            element.className = "hljs-property";
          }
        } else if (cls.contains("hljs-title") && cls.contains("class_")) {
          var classLine = lineOf(prefix);
          var trimmed = classLine.replace(/\s+$/, "");
          if (/\bnew\s*$/.test(trimmed)) {
            element.className = "hljs-variable";
          } else if (grammar.name === "TypeScript" &&
                     (trimmed.charAt(trimmed.length - 1) === ":" || /^\s*type\s/.test(classLine))) {
            element.className = "hljs-type";
          }
        } else if (grammar.name === "TypeScript" && cls.contains("hljs-attr")) {
          var attrLine = lineOf(prefix);
          if (ctx.inParams || jsDefContext(attrLine)) {
            element.style.color = NORMAL_COLOR;
          }
        }
      };
      handler.onText = function (node, prefix, ctx) {
        renderTextNode(node, prefix, {
          operatorSource: JS_OPERATORS,
          wrapNumbers: true,
          classifyIdent: function (word, index, text, before) {
            if (keywords[word]) return null;
            var line = lineOf(before);
            if (ctx.inParams) return null;
            if (before.charAt(before.length - 1) === ".") return "hljs-property";
            if (ctx.inSubst) return "hljs-variable";
            if (grammar.name === "TypeScript" && /^\s*type\s/.test(line) && line.indexOf(";") < 0) {
              return "hljs-type";
            }
            if (jsDefContext(line)) return null;
            return "hljs-variable";
          }
        });
      };
    } else if (kind === "bash") {
      handler.onText = function (node, prefix) {
        renderTextNode(node, prefix, {
          operatorSource: SHELL_OPERATORS,
          wrapNumbers: true,
          skipHex: true,
          matchAttribute: true,
          attributeClass: "hljs-option",
          classifyIdent: function (word) {
            if (SHELL_KEYWORDS[word]) return "hljs-keyword";
            if (SHELL_BUILTINS[word]) return "hljs-built_in";
            if (SHELL_ATOMS[word]) return "hljs-literal";
            return null;
          }
        });
      };
    } else if (kind === "go") {
      handler.onText = function (node, prefix) {
        renderTextNode(node, prefix, {
          operatorSource: GO_OPERATORS,
          wrapNumbers: true,
          classifyIdent: function (word) {
            return keywords[word] ? null : "hljs-variable";
          }
        });
      };
    } else if (kind === "ruby") {
      handler.onText = function (node, prefix) {
        renderTextNode(node, prefix, {
          operatorSource: RUBY_OPERATORS,
          wrapNumbers: true,
          classifyIdent: function (word) {
            return keywords[word] ? null : "hljs-variable";
          }
        });
      };
    } else if (kind === "lua") {
      handler.onText = function (node, prefix) {
        renderTextNode(node, prefix, {
          wrapNumbers: true,
          classifyIdent: function (word) {
            return keywords[word] ? null : "hljs-variable";
          }
        });
      };
    }
    return handler;
  }

  function enhanceHtml(html, grammar) {
    var kind = GRAMMAR_KINDS[grammar.name];
    if (!kind) {
      return html;
    }
    var template = document.createElement("template");
    template.innerHTML = html;
    prepare(template.content, grammar, kind);
    walkCode(template.content, makeHandler(grammar, kind));
    return template.innerHTML;
  }

  function patchHljs(hljs) {
    if (!hljs) {
      return;
    }
    // Keep a single reference to the original highlighter so re-saving the
    // snippet in SiYuan replaces the wrapper instead of skipping or nesting it.
    var originalHighlight = hljs.__siyuanCodeOriginalHighlight || hljs.highlight;
    hljs.__siyuanCodeOriginalHighlight = originalHighlight;
    hljs.__siyuanCodeEnhanced = true;
    hljs.highlight = function (code, options) {
      var actualOptions = options;
      var grammar = options && options.language ? this.getLanguage(options.language) : null;
      // SiYuan/highlight.js maps "shell" to "Shell Session"; Obsidian treats
      // shell/bash/sh/zsh as a shell script, so use the Bash grammar instead.
      if (grammar && grammar.name === "Shell Session") {
        grammar = this.getLanguage("bash");
        actualOptions = Object.assign({}, options, { language: "bash" });
      }
      var result = originalHighlight.call(this, code, actualOptions);
      try {
        if (result && typeof result.value === "string" && grammar && GRAMMAR_KINDS[grammar.name]) {
          result.value = enhanceHtml(result.value, grammar);
        }
      } catch (error) {
        console.warn("[obsidian-code-highlight] enhance failed:", error);
      }
      return result;
    };
    rerenderExistingBlocks(hljs);
  }

  function rerenderExistingBlocks(hljs) {
    if (!document.body) {
      return;
    }
    var blocks = document.querySelectorAll(
      ".protyle-wysiwyg .code-block, .b3-typography .code-block"
    );
    blocks.forEach(function (block) {
      if (block.contains(document.activeElement)) {
        return;
      }
      var action = block.querySelector(".protyle-action__language");
      var language = action ? action.textContent.trim() : (block.getAttribute("data-language") || "");
      if (!language) {
        return;
      }
      var grammar = hljs.getLanguage(language);
      if (!grammar || !GRAMMAR_KINDS[grammar.name]) {
        return;
      }
      var codeElement = block.querySelector(".hljs");
      if (!codeElement) {
        return;
      }
      var target = codeElement.querySelector('[contenteditable="true"]');
      if (!target) {
        target = codeElement.tagName === "CODE" ? codeElement : codeElement.lastElementChild;
      }
      if (!target || target.querySelector("wbr")) {
        return;
      }
      var source = target.textContent;
      try {
        target.innerHTML = hljs.highlight(source, {
          language: language,
          ignoreIllegals: true
        }).value;
      } catch (error) {
        console.warn("[obsidian-code-highlight] rerender failed:", error);
      }
    });
  }

  function whenHljsReady(callback) {
    if (window.hljs) {
      callback(window.hljs);
      return;
    }
    var stored;
    try {
      Object.defineProperty(window, "hljs", {
        configurable: true,
        enumerable: true,
        get: function () {
          return stored;
        },
        set: function (value) {
          stored = value;
          if (value) {
            callback(value);
          }
        }
      });
    } catch (error) {
      var timer = window.setInterval(function () {
        if (window.hljs) {
          window.clearInterval(timer);
          callback(window.hljs);
        }
      }, 50);
    }
  }

  whenHljsReady(patchHljs);
})();
