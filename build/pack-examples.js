/**
 * 构建期预打包脚本
 * 读取 src/market/manifest.js，把已纳入市场的用例打包成静态 ZIP，输出到 docs/downloads/。
 * 同时生成 docs/market.json，记录每个用例的下载包路径、体积与文件清单。
 *
 * 源码来源：sourceDir 相对 docs/，源码平拷贝在 docs/examples/<id>/；
 * 本地工具/辅助模块由主脚本相对导入出发递归收集，目录结构随包保留。
 *
 * 用法：node ./build/pack-examples.js
 */
const fs = require("fs")
const path = require("path")
const sass = require("sass")
const AdmZip = require("adm-zip")

const manifest = require("../src/market/manifest.js")
const { LIBS } = require("../src/market/libs.js")

const ROOT_DIR = path.resolve(__dirname, "..")
const DOCS_DIR = path.join(ROOT_DIR, "docs")
const DOWNLOAD_DIR = path.join(DOCS_DIR, "downloads")
const STAGE_DIR = path.join(DOWNLOAD_DIR, "stage")

/** 六库锁定版本（与 install.js 同源，直接读 node_modules） */
const VERSION_PKGS = {
    vislite: "vislite",
    canvas: "@vislite/canvas",
    chart: "@vislite/chart",
    renderer3d: "@vislite/renderer3d",
    h5charts: "h5charts",
    pointin: "pointin"
}

/** 下载包内独立 webpack 工程的构建工具版本（对齐本仓库 devDependencies） */
const BUILD_DEPS = {
    "webpack": "^5.75.0",
    "webpack-cli": "^5.0.1",
    "webpack-dev-server": "^4.11.1",
    "sass": "^1.86.0",
    "sass-loader": "^16.0.5",
    "css-loader": "^7.1.2",
    "style-loader": "^3.3.4",
    "html-webpack-plugin": "^5.5.0"
}

function readVersions() {
    const versions = {}
    for (const [key, pkg] of Object.entries(VERSION_PKGS)) {
        versions[key] = require(pkg + "/package.json").version
    }
    return versions
}

const VERSIONS = readVersions()

/** 补全相对模块的扩展名 / index.js，返回绝对路径（不存在返回 null） */
function resolveRelative(baseDir, spec) {
    const candidates = [
        path.join(baseDir, spec),
        path.join(baseDir, spec + ".js"),
        path.join(baseDir, spec, "index.js")
    ]
    for (const cand of candidates) {
        if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand
    }
    return null
}

/** 从源码中提取所有相对导入说明符（跳过 // 注释行） */
function extractRelativeImports(code) {
    const result = []
    const noComment = code.replace(/^\s*\/\/.*$/gm, "")
    const re = /import\s+(?:\{[^}]+\}|[^,\s{}]+)\s+from\s*["'](\.[^"']+)["'];?/g
    let exec
    while ((exec = re.exec(noComment))) result.push(exec[1])
    return result
}

/** 从源码中提取所有裸包导入说明符（非相对路径） */
function extractBareImports(code) {
    const specs = new Set()
    const re = /import\s+(?:\{[^}]+\}|[^\s{},]+)\s+from\s*["']([^"'.][^"']*)["'];?/g
    let exec
    while ((exec = re.exec(code))) specs.add(exec[1])
    return [...specs]
}

/** 公共工具目录（src/tools），打包时统一收进包内 tools/ 子目录 */
const TOOLS_DIR = path.join(ROOT_DIR, "src/tools")

/** 计算依赖在包内的相对路径：公共工具归 tools/，其余保持 sourceRoot 内结构 */
function pkgRelFor(abs, sourceRoot) {
    if (abs.startsWith(TOOLS_DIR + path.sep)) {
        return path.join("tools", path.relative(TOOLS_DIR, abs))
    }
    return path.relative(sourceRoot, abs)
}

/**
 * 递归收集本地 JS 依赖：从主脚本与页面内联模块脚本的相对导入出发，跟随补全。
 * 返回 Map：绝对路径 → 包内相对路径
 */
function collectDocsDeps(sourceRoot, ...scripts) {
    const deps = new Map()
    const queue = []

    const pushJs = abs => {
        if (abs && abs.endsWith(".js")) queue.push(abs)
    }

    scripts.forEach(code => {
        if (!code) return
        for (const spec of extractRelativeImports(code)) {
            pushJs(resolveRelative(sourceRoot, spec))
        }
    })

    while (queue.length) {
        const abs = queue.shift()
        if (deps.has(abs)) continue
        deps.set(abs, pkgRelFor(abs, sourceRoot))

        const code = fs.readFileSync(abs, "utf8")
        for (const spec of extractRelativeImports(code)) {
            pushJs(resolveRelative(path.dirname(abs), spec))
        }
    }

    return deps
}

/**
 * 改写 fetchData 数据读取为随包本地 JSON：
 *  - 双参回调：fetchData("name", cb) → fetch("./assets/name.json").then(r=>r.json()).then(cb)
 *  - 单参 Promise：fetchData("./data/name.json").then(cb) → fetch("./assets/name.json").then(r=>r.json()).then(cb)
 */
function rewriteFetchData(script, assets) {
    let code = script
    for (const asset of assets) {
        const base = path.basename(asset)
        const name = base.replace(/\.json$/, "")
        const fetchExpr = `fetch("./assets/${base}").then(function (r) { return r.json(); })`

        // 双参回调形态：fetchData("name", ......)
        const cbRe = new RegExp(`fetchData\\(\\s*["']${name}["']\\s*,\\s*`)
        code = code.replace(cbRe, `${fetchExpr}.then(`)

        // 单参 Promise 形态：fetchData("./data/name.json")
        const urlRe = new RegExp(`fetchData\\(\\s*["'][^"']*${name}\\.json["']\\s*\\)`)
        code = code.replace(urlRe, fetchExpr)
    }
    return code
}

function ensureDir(dir) {
    fs.mkdirSync(dir, { recursive: true })
}

function readFileSafe(file) {
    if (!fs.existsSync(file)) return null
    return fs.readFileSync(file, "utf8")
}

/**
 * 改写主源码中的本地模块导入。
 * - .c 着色器 / .json 数据 → 文本内联
 * - 本地 JS 模块 → 保持原相对说明符（随包目录结构与源码一致）
 */
function rewriteLocalImports(script, entry, sourceRoot, deps, curPkgDir = "") {
    let code = script

    // 移除框架外壳与模板/样式导入（独立包内不存在 zipaper，模板由生成的 index.html 承载）
    code = code.replace(/^\s*import\s+[^"']*from\s*["']zipaper["'];?\s*$/gm, "")
    code = code.replace(/^\s*import\s+[^"']*from\s*["']\.[^"']*\.(html|scss|css)["'];?\s*$/gm, "")

    const importRe = /import\s+(?:(\{[^}]+\})|([^\s{},]+))\s+from\s*["'](\.[^"']+)["'];?/g
    let exec
    const replacements = []

    while ((exec = importRe.exec(code))) {
        const spec = exec[3]
        // 跳过注释行中的 import
        const lineStart = code.lastIndexOf("\n", exec.index) + 1
        if (code.slice(lineStart, exec.index).trim().startsWith("//")) continue
        const ext = path.extname(spec)

        // 着色器文本内联
        if (ext === ".c") {
            const localName = exec[2] || "shader"
            const shaderAbs = resolveRelative(sourceRoot, spec)
            if (!shaderAbs) throw new Error(`用例 ${entry.id} 着色器不存在：${spec}`)
            const text = fs.readFileSync(shaderAbs, "utf8")
            replacements.push([exec[0], `const ${localName} = ${JSON.stringify(text)};`])
            continue
        }

        // JSON 数据内联
        if (ext === ".json") {
            const localName = exec[2] || "data"
            const jsonAbs = resolveRelative(sourceRoot, spec)
            if (!jsonAbs) throw new Error(`用例 ${entry.id} 数据文件不存在：${spec}`)
            const text = fs.readFileSync(jsonAbs, "utf8").trim()
            replacements.push([exec[0], `const ${localName} = ${text};`])
            continue
        }

        // 本地 JS 模块：必须已被收集器收录；说明符改写为包内相对路径
        const depAbs = resolveRelative(sourceRoot, spec)
        if (!depAbs) throw new Error(`用例 ${entry.id} 本地模块不存在：${spec}`)
        if (!deps.has(depAbs)) throw new Error(`用例 ${entry.id} 本地模块未收录：${depAbs}`)
        const pkgRel = deps.get(depAbs)
        const newSpec = "./" + path.relative(curPkgDir, pkgRel)
        const names = exec[1] || exec[2]
        replacements.push([exec[0], `import ${names} from "${newSpec}";`])
    }

    for (const [whole, replacement] of replacements) {
        code = code.replace(whole, replacement)
    }
    return code
}

/** 括号配对：从 `{` 位置返回其匹配 `}` 的下标 */
function matchBrace(code, openIdx) {
    let depth = 0
    for (let i = openIdx; i < code.length; i++) {
        if (code[i] === "{") depth++
        else if (code[i] === "}") {
            depth--
            if (depth === 0) return i
        }
    }
    return -1
}

/** 提取 defineElement 配置中 created() 方法体（大括号配对），未找到返回 null */
function extractCreatedBody(code) {
    const m = code.match(/created\s*\(\s*\)\s*\{/)
    if (!m) return null
    const openIdx = m.index + m[0].length - 1
    const closeIdx = matchBrace(code, openIdx)
    if (closeIdx < 0) return null
    return code.slice(openIdx + 1, closeIdx)
}

/** 按顶层逗号切分（忽略括号 / 引号内的逗号） */
function splitTopCommas(text) {
    const parts = []
    let depth = 0, quote = null, cur = ""
    for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (quote) {
            cur += ch
            if (ch === quote) quote = null
            continue
        }
        if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue }
        if (ch === "(" || ch === "{" || ch === "[") depth++
        else if (ch === ")" || ch === "}" || ch === "]") depth--
        if (ch === "," && depth === 0) { parts.push(cur); cur = ""; continue }
        cur += ch
    }
    if (cur.trim()) parts.push(cur)
    return parts.map(s => s.trim()).filter(Boolean)
}

/** 解析 data() 返回对象的字段：[{ key, valueRaw }] */
function parseDataFields(code) {
    const m = code.match(/data\s*\(\s*\)\s*\{/)
    if (!m) return []
    const open = m.index + m[0].length - 1
    const close = matchBrace(code, open)
    if (close < 0) return []
    const body = code.slice(open + 1, close)
    const ret = body.match(/return\s*\{/)
    if (!ret) return []
    const robj = ret.index + ret[0].length - 1
    const rclose = matchBrace(body, robj)
    const obj = body.slice(robj + 1, rclose)
    return splitTopCommas(obj).map(entry => {
        const colon = entry.indexOf(":")
        if (colon < 0) return null
        const key = entry.slice(0, colon).trim()
        let valueRaw = entry.slice(colon + 1).trim()
        const refMatch = valueRaw.match(/^ref\(\s*([\s\S]*)\)\s*$/)
        if (refMatch) valueRaw = refMatch[1]
        return { key, valueRaw }
    }).filter(Boolean)
}

/** 解析 methods 中的函数：[{ name, params, body }] */
function parseMethods(code) {
    const m = code.match(/methods\s*:\s*\{/)
    if (!m) return []
    const open = m.index + m[0].length - 1
    const close = matchBrace(code, open)
    if (close < 0) return []
    const body = code.slice(open + 1, close)
    const result = []
    for (const entry of splitTopCommas(body)) {
        const sig = entry.match(/^([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/)
        if (!sig) continue
        const name = sig[1], params = sig[2].trim()
        const braceStart = entry.indexOf("{", sig.index)
        if (braceStart < 0) continue
        const bClose = matchBrace(entry, braceStart)
        const fnBody = entry.slice(braceStart + 1, bClose)
        result.push({ name, params, body: fnBody })
    }
    return result
}

/** 把 this.x / that.x 状态引用归一为局部变量 x */
function normalizeState(code, fields) {
    let out = code
    for (const f of fields) {
        const re = new RegExp("\\b(?:this|that)\\." + f.key + "\\b", "g")
        out = out.replace(re, f.key)
    }
    return out
}

/** 把 this.<method> 方法引用归一为顶层函数名 <method> */
function normalizeMethods(code, methods) {
    let out = code
    for (const m of methods) {
        const re = new RegExp("\\bthis\\." + m.name + "\\b", "g")
        out = out.replace(re, m.name)
    }
    return out
}

/**
 * 剥离 zipaper 组件外壳，把站内页源码派生为框架无关的裸模块。
 * - 移除 zipaper / 模板 / 样式导入
 * - data() 字段转为顶层局部变量；methods 函数提升为顶层函数声明
 * - 提取 created() 函数体作为顶层执行代码；this.__el / this.$el 归一为 document
 * - this.x / that.x 状态引用归一为局部变量；丢弃 beforeDestroy 等销毁钩子
 */
function stripPagesShell(code, entry) {
    let out = code
    out = out.replace(/^\s*import\s+[^"']*from\s*["']zipaper["'];?\s*$/gm, "")
    out = out.replace(/^\s*import\s+[^"']*from\s*["']\.[^"']*\.(html|scss|css)["'];?\s*$/gm, "")

    const fields = parseDataFields(out)
    const methods = parseMethods(out)

    const body = extractCreatedBody(out)
    let bodyCode = body != null ? body : out

    // 状态引用、方法引用与根节点归一；删除 that=this 别名
    bodyCode = normalizeState(bodyCode, fields)
    bodyCode = normalizeMethods(bodyCode, methods)
    bodyCode = bodyCode.replace(/this\.__el/g, "document").replace(/this\.\$el/g, "document")
    bodyCode = bodyCode.replace(/^\s*let\s+that\s*=\s*this\s*;?\s*$/gm, "")

    // 保留 defineElement 包装之外的顶层辅助函数 / 常量声明
    const shellRe = /export\s+default\s+defineElement\s*\(\s*\{[\s\S]*\}\s*\)\s*;?/
    const helpers = out.replace(shellRe, "").trim()

    const parts = []
    if (helpers) parts.push(helpers)
    for (const f of fields) parts.push(`let ${f.key} = ${f.valueRaw};`)
    for (const fn of methods) {
        let bodyNorm = normalizeState(fn.body, fields)
        bodyNorm = normalizeMethods(bodyNorm, methods)
        parts.push(`function ${fn.name}(${fn.params}) {\n${bodyNorm}\n}`)
    }
    if (bodyCode.trim()) parts.push(bodyCode.trim())

    return parts.filter(Boolean).join("\n\n")
}

/**
 * drawer 特例：多宿主工具栏无法由通用解壳器推断，按 class / type 选择器补委托；
 * 同时把依赖 event.target 取值、带局部遮蔽的取色 / 线宽方法重写为纯值参数版本。
 */
const DRAWER_EXTRA = {
    rewrite: [
        {
            fn: "setColor",
            repl: `function setColor(nextColor) {
    color = nextColor;
    painter.config({ strokeStyle: color });
}`
        },
        {
            fn: "setSize",
            repl: `function setSize(nextSize) {
    size = nextSize;
    painter.config({ lineWidth: size });
}`
        }
    ],
    toolbarBind: `document.querySelectorAll(".swatch").forEach(swatch => {
    swatch.addEventListener("click", () => setColor(swatch.dataset.color));
});
const __range = document.querySelector("input[type=range]");
if (__range) __range.addEventListener("input", event => setSize(+event.target.value));
const __clear = document.querySelector(".tools-right .btn:not(.primary)");
if (__clear) __clear.addEventListener("click", clearCanvas);
const __save = document.querySelector(".tools-right .btn.primary");
if (__save) __save.addEventListener("click", saveImage);`
}

/** 解析 HTML 标签上的 z-on 事件绑定：[{ event, method, id, cls, type }] */
function extractEventBindings(html) {
    const tagRe = /<([a-zA-Z0-9]+)([^>]*)>/g
    const bindings = []
    let tag
    while ((tag = tagRe.exec(html))) {
        const attrs = tag[2]
        const id = (attrs.match(/id\s*=\s*"([^"]*)"/) || [])[1] || ""
        const cls = (attrs.match(/class\s*=\s*"([^"]*)"/) || [])[1] || ""
        const type = (attrs.match(/type\s*=\s*"([^"]*)"/) || [])[1] || ""
        const evRe = /z-on:([a-zA-Z]+)\s*=\s*"([^"]+)"/g
        let ev
        while ((ev = evRe.exec(attrs))) {
            bindings.push({ event: ev[1], method: ev[2], id, cls, type })
        }
    }
    return bindings
}

/** 裁剪站内弹框外壳 HTML：去掉 header 标题栏与最外层 dialog-example/content 包裹 */
function stripPagesTemplate(html) {
    let out = html
    // 移除 header（关闭按钮 / 标题 / 站内图）
    out = out.replace(/<header>[\s\S]*?<\/header>/g, "")
    // 去掉站内图背景引用
    out = out.replace(/url\(\.\/images\/(logo|close-btn)\.png\)/g, "none")
    // 剥离最外层两层包裹：dialog-example > content，保留内部业务节点
    const wrapRe = /<div\s+class="dialog-example">\s*<div\s+class="content">([\s\S]*)<\/div>\s*<\/div>/
    const wrap = out.match(wrapRe)
    if (wrap) out = wrap[1].trim()
    // 剥离 zipaper 事件 / 状态指令属性（裸包由 JS 内 addEventListener 绑定）
    out = out.replace(/\s*z-on:[a-zA-Z]+\s*=\s*"[^"]*"/g, "")
    out = out.replace(/\s*z-bind:[a-zA-Z]+\s*=\s*"[^"]*"/g, "")
    return out.trim()
}

function packEntry(entry) {
    if (!entry.packaged) return null

    const pagesDir = path.join(ROOT_DIR, "src/pages", entry.id)
    const usePages = fs.existsSync(pagesDir)
    const sourceRoot = usePages ? pagesDir : path.join(DOCS_DIR, entry.sourceDir)

    if (!fs.existsSync(sourceRoot)) {
        throw new Error(`用例 ${entry.id} 源码目录不存在：${sourceRoot}`)
    }

    const missing = entry.files.filter(f => !fs.existsSync(path.join(sourceRoot, f)))
    if (missing.length) throw new Error(`用例 ${entry.id} 缺少文件：${missing.join(", ")}`)

    const stageRoot = path.join(STAGE_DIR, entry.id)
    fs.rmSync(stageRoot, { recursive: true, force: true })
    ensureDir(stageRoot)

    // 读取页面源码（原文先用于本地依赖收集）
    const htmlRaw = readFileSafe(path.join(sourceRoot, "index.html")) || ""
    let template = htmlRaw
    const scriptRaw = readFileSafe(path.join(sourceRoot, "index.js")) || ""
    const scssSource = readFileSafe(path.join(sourceRoot, "index.scss")) || ""

    // 站内页：先在剥离前提取事件绑定，再剥离组件外壳，派生裸模块源码与业务模板
    let scriptForDeps = scriptRaw
    let pageBindings = []
    if (usePages) {
        pageBindings = extractEventBindings(htmlRaw)
        template = stripPagesTemplate(template)
        scriptForDeps = stripPagesShell(scriptRaw, entry)
    }

    // 递归收集本地 JS 依赖（目录结构随包保留；含页面内联模块脚本引用）
    const deps = collectDocsDeps(sourceRoot, scriptForDeps, template)

    // 本地模块 / 数据 / 着色器改写；库导入保留裸包名（npm 形态，不做 CDN / 全局改写）
    let script = rewriteLocalImports(scriptForDeps, entry, sourceRoot, deps, "")
    script = rewriteFetchData(script, entry.assets)

    // fetchData 已改写为直接 fetch 后，先移除站点缓存封装工具的导入，再按残留调用剔除依赖
    script = script.replace(/^\s*import\s+\w+\s+from\s*["'][^"']*tools\/fetchData\.js["'];?\s*$/gm, "")
    if (!/\bfetchData\b/.test(script)) {
        deps.delete(path.join(TOOLS_DIR, "fetchData.js"))
    }

    // drawer 特例：重写取色 / 线宽方法为纯值参数版本（消除 event.target 取值与局部遮蔽）
    let toolbarCode = ""
    if (usePages && entry.id === "drawer") {
        for (const r of DRAWER_EXTRA.rewrite) {
            const fnRe = new RegExp(`function ${r.fn}\\([^)]*\\)\\s*\\{[\\s\\S]*?\\n\\}`)
            script = script.replace(fnRe, r.repl)
        }
        toolbarCode = DRAWER_EXTRA.toolbarBind
    }

    // 站内页：把 #content-id 上的事件指令回注为原生 addEventListener（多宿主工具栏事件需特例处理）
    let eventBindCode = ""
    if (usePages) {
        const bindings = pageBindings.filter(b => b.id === "content-id")
        if (bindings.length) {
            eventBindCode = "const __stage = document.getElementById(\"content-id\");\n" +
                "if (__stage) {\n" +
                bindings.map(b => `    __stage.addEventListener("${b.event}", ${b.method});`).join("\n") +
                "\n}"
        }
    }
    const code = script
        + (eventBindCode ? "\n\n" + eventBindCode : "")
        + (toolbarCode ? "\n\n" + toolbarCode : "")

    // 编译 SCSS → CSS
    let css = ""
    if (scssSource) {
        const compiled = sass.compileString(scssSource, { syntax: "scss" })
        css = compiled.css
    }

    // 复制收集到的本地 JS 依赖（公共工具归 tools/，其余保持目录结构；库导入原样保留）
    for (const [abs, pkgRel] of deps) {
        const dest = path.join(stageRoot, pkgRel)
        ensureDir(path.dirname(dest))
        let depCode = fs.readFileSync(abs, "utf8")
        depCode = rewriteLocalImports(depCode, entry, path.dirname(abs), deps, path.dirname(pkgRel))
        fs.writeFileSync(dest, depCode)
    }

    // 复制附属数据资源（站内页从源码目录解析，下载例从 docs 解析；兼容 assets 子目录）
    const assetFiles = []
    for (const asset of entry.assets) {
        const base = path.basename(asset)
        const candidates = [
            path.join(sourceRoot, "assets", base),
            path.join(sourceRoot, asset),
            path.join(DOCS_DIR, asset)
        ]
        const srcAsset = candidates.find(p => fs.existsSync(p))
        const destAsset = path.join(stageRoot, "assets", base)
        if (!srcAsset) throw new Error(`用例 ${entry.id} 附属资源不存在：${asset}`)
        ensureDir(path.dirname(destAsset))
        fs.copyFileSync(srcAsset, destAsset)
        assetFiles.push(`assets/${base}`)
    }

    // index.html：webpack 模板（挂载点 DOM），bundle 由 HtmlWebpackPlugin 注入，不内联脚本
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${entry.title}</title>
</head>
<body>
${template}
</body>
</html>
`

    // index.js：webpack 入口，先引入样式源码，再接用例逻辑
    const entryJs = (scssSource ? 'import "./index.scss";\n\n' : "") + code

    // 写入包内工程文件
    fs.writeFileSync(path.join(stageRoot, "index.html"), html)
    fs.writeFileSync(path.join(stageRoot, "index.js"), entryJs)
    fs.writeFileSync(path.join(stageRoot, "index.scss"), scssSource)
    if (css) fs.writeFileSync(path.join(stageRoot, "index.css"), css)

    // webpack 配置：入口 index.js，scss 经 sass/css-loader 编译，HtmlWebpackPlugin 注入 bundle
    const webpackConfig = `const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = (env, argv) => ({
    mode: argv.mode || "development",
    entry: "./index.js",
    output: {
        path: path.join(__dirname, "dist"),
        filename: "bundle.js",
        clean: true
    },
    module: {
        rules: [
            { test: /\\.scss$/, use: ["style-loader", "css-loader", "sass-loader"] }
        ]
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: "./index.html",
            title: ${JSON.stringify(entry.title)}
        })
    ],
    devServer: {
        static: "./dist",
        port: 8080,
        hot: true,
        open: true
    }
});
`
    fs.writeFileSync(path.join(stageRoot, "webpack.config.js"), webpackConfig)

    // package.json：清单登记库 + 源码实际导入且注册表可解析的裸包（含子入口）
    const dependencies = {}
    const resolveReg = spec => Object.keys(LIBS).find(l => l === spec || spec.startsWith(l + "/"))
    for (const lib of entry.libs) {
        dependencies[lib] = "^" + VERSIONS[LIBS[lib].versionKey]
    }
    for (const spec of extractBareImports(code)) {
        const hit = resolveReg(spec)
        if (hit && !dependencies[spec]) {
            dependencies[spec] = "^" + VERSIONS[LIBS[hit].versionKey]
        }
    }
    const pkg = {
        name: `vislite-${entry.id}`,
        version: entry.version,
        private: true,
        description: entry.desc,
        scripts: {
            dev: "webpack serve --mode development",
            build: "webpack --mode production"
        },
        dependencies,
        devDependencies: { ...BUILD_DEPS }
    }
    fs.writeFileSync(path.join(stageRoot, "package.json"), JSON.stringify(pkg, null, 2))

    // README
    const depLines = entry.libs.map(lib => `| ${lib} | ^${VERSIONS[LIBS[lib].versionKey]} |`).join("\n")
    const libLines = [...deps.keys()].map(rel => `| ${rel} | 本地工具 / 辅助模块 |`).join("\n")
    const readme = `# ${entry.title}

${entry.desc}

## 快速开始

1. 安装依赖：

\`\`\`bash
npm install
\`\`\`

2. 启动开发服务器（默认 http://localhost:8080，自动打开页面）：

\`\`\`bash
npm run dev
\`\`\`

3. 生产构建（产物输出到 \`dist/bundle.js\`）：

\`\`\`bash
npm run build
\`\`\`

## 目录结构

| 文件 | 说明 |
| --- | --- |
| index.html | 页面挂载点（HtmlWebpackPlugin 模板） |
| index.js | webpack 入口：样式引入 + 用例逻辑 |
| index.scss | 样式源码，可二次修改后由 sass-loader 编译 |
| index.css | 由 index.scss 预编译的样式参考产物 |
| webpack.config.js | webpack 构建与开发服务器配置 |
${assetFiles.map(f => `| ${f} | 附属数据资源 |`).join("\n")}
${libLines}
| package.json | 依赖与脚本声明 |
${entry.readmeExtra || ""}

## 运行依赖

| 库 | 版本 |
| --- | --- |
${depLines}

> 运行库版本以 \`package.json\` 的 \`dependencies\` 为准；构建工具见 \`devDependencies\`。
`
    fs.writeFileSync(path.join(stageRoot, "README.md"), readme)

    // 打包 ZIP
    const zipName = `${entry.id}-${entry.version}.zip`
    const zipPath = path.join(DOWNLOAD_DIR, zipName)
    const zip = new AdmZip()
    zip.addLocalFolder(stageRoot, `vislite-${entry.id}-${entry.version}`)
    zip.writeZip(zipPath)

    // 文件清单与体积（固定文件与本地依赖合并去重，避免主脚本被重复列出）
    const fileList = [...new Set([
        "index.html", "index.js", "index.scss",
        ...(css ? ["index.css"] : []),
        "webpack.config.js",
        "package.json", "README.md",
        ...assetFiles,
        ...deps.values()
    ])]

    const files = fileList.map(name => {
        const stat = fs.statSync(path.join(stageRoot, name))
        return { name, sizeKB: +(stat.size / 1024).toFixed(1) }
    })
    const zipSizeKB = +(fs.statSync(zipPath).size / 1024).toFixed(1)

    return {
        id: entry.id,
        title: entry.title,
        version: entry.version,
        zip: `./downloads/${zipName}`,
        sizeKB: zipSizeKB,
        files
    }
}

function main() {
    fs.rmSync(DOWNLOAD_DIR, { recursive: true, force: true })
    ensureDir(DOWNLOAD_DIR)

    const packaged = []
    for (const entry of manifest) {
        const result = packEntry(entry)
        if (result) packaged.push(result)
    }

    // 汇总 market.json（未打包用例也保留条目，zip 为空）
    const market = manifest.map(entry => {
        const pkg = packaged.find(p => p.id === entry.id)
        return {
            id: entry.id,
            title: entry.title,
            desc: entry.desc,
            cover: entry.cover,
            category: entry.category,
            libs: entry.libs,
            tags: entry.tags,
            runRoute: entry.runRoute,
            version: entry.version,
            featured: entry.featured,
            packaged: entry.packaged && !!pkg,
            zip: pkg ? pkg.zip : null,
            sizeKB: pkg ? pkg.sizeKB : null,
            files: pkg ? pkg.files : [],
            changelog: entry.changelog
        }
    })

    fs.writeFileSync(path.join(DOCS_DIR, "market.json"), JSON.stringify(market, null, 2))

    // 清理临时暂存目录，只保留 ZIP 与 market.json
    fs.rmSync(STAGE_DIR, { recursive: true, force: true })

    console.log(`[pack-examples] 已打包 ${packaged.length}/${manifest.length} 个用例 → docs/downloads/`)
}

module.exports = { packEntry }

if (require.main === module) main()
