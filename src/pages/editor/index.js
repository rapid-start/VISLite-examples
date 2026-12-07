import { defineElement, ref } from "zipaper";
import template from "./index.html";
import style from "./index.scss";

import fetchData from "../../tools/fetchData";
import urlParse from "../../tools/urlParse";
import shader from "../../tools/shader";
import manifest from "../../market/manifest.js";

// 编辑器仅服务无站内路由、已打包的纯下载例；其余 id 直接提示地址错误，不发起 fetch
const PLAYABLE_IDS = new Set(manifest.filter(e => !e.runRoute && e.packaged).map(e => e.id));

const CDN = "https://cdn.jsdelivr.net/npm";

/**
 * UMD 库注册表（与 src/market/libs.js 保持一致）。
 * local 字段：有本地 cache 产物时，本地预览（needCache=false）优先走 ./cache/。
 */
const UMD_LIBS = {
    "@vislite/canvas": { global: "Canvas", versionKey: "canvas", local: "canvas.js" },
    "@vislite/chart": { global: "Chart", versionKey: "chart", kind: "global", local: "chart.js" },
    "@vislite/renderer3d": { global: "VISLiteRenderer3D", versionKey: "renderer3d", globalDefault: true, local: "renderer3d.js" },
    "@vislite/renderer3d/obj": { global: "VISLiteRenderer3DObj", versionKey: "renderer3d", kind: "global", local: "renderer3d-obj.js" },
    "h5charts": { global: "H5Charts", versionKey: "h5charts", local: "h5charts.js" },
    "pointin": { global: "PointIn", versionKey: "pointin", local: "pointin.js" }
};

/** vislite 全量 UMD 本地产物（renderer3d 的 peer 依赖） */
const VISLITE_UMD_LOCAL = "./cache/vislite/index.umd.min.js";

function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** 提取源码中所有裸包导入说明符（非相对路径） */
function bareImports(code) {
    const specs = new Set();
    const re = /import\s+(?:\{[^}]+\}|[^\s{},]+)\s+from\s*["']([^"'.][^"']*)["'];?/g;
    let m;
    while ((m = re.exec(code))) specs.add(m[1]);
    return [...specs];
}

/** 提取源码中所有相对导入说明符（./ 或 ../） */
function relativeImports(code) {
    const specs = new Set();
    const re = /import\s+(?:\{[^}]+\}|[^\s{},]+)\s+from\s*["'](\.[^"']+)["'];?/g;
    let m;
    while ((m = re.exec(code))) specs.add(m[1]);
    return [...specs];
}

/** 解析裸包名：先精确匹配子入口，再按主包前缀命中 */
function matchLib(spec) {
    if (UMD_LIBS[spec]) return { spec, meta: UMD_LIBS[spec] };
    for (const [lib, meta] of Object.entries(UMD_LIBS)) {
        if (spec.startsWith(lib + "/")) return { spec, meta };
    }
    return null;
}

/** 生成库 CDN 地址 */
function libCdn(spec, meta) {
    const v = window.version[meta.versionKey];
    switch (spec) {
        case "@vislite/renderer3d":
            return `${CDN}/@vislite/renderer3d@${v}/dist/renderer3d.min.js`;
        case "@vislite/renderer3d/obj":
            return `${CDN}/@vislite/renderer3d@${v}/dist/obj.min.js`;
        case "h5charts":
            return `${CDN}/h5charts@${v}/dist/H5Charts.min.js`;
        case "pointin":
            return `${CDN}/pointin@${v}/dist/PointIn.min.js`;
        case "@vislite/canvas":
            return `${CDN}/@vislite/canvas@${v}`;
        case "@vislite/chart":
            return `${CDN}/@vislite/chart@${v}`;
        default:
            return null;
    }
}

export default defineElement({
    template,
    style: {
        content: style
    },
    data() {
        return {
            template: "",
            style: "",
            script: ref(""),
            exampleName: "",
            inlineDeps: {}
        }
    },
    created() {
        let exampleName = urlParse().params.c, _this = this;
        this.exampleName = exampleName;
        // 非法 / 无站内下载页的 id：直接提示，不发起任何 fetch
        if (!exampleName || !PLAYABLE_IDS.has(exampleName)) {
            const nf = document.getElementById("editor-notfound");
            nf && (nf.style.display = "flex");
            return;
        }
        // plain=1：封面截图用全屏纯画布模式，隐藏代码栏、返回按钮与站点标题栏
        if (urlParse().params.plain === "1") {
            const root = this.__el.classList.contains("editor")
                ? this.__el
                : this.__el.querySelector(".editor");
            root && root.classList.add("plain");
            const header = document.querySelector(".app-view > .header");
            if (header) header.style.display = "none";
            const appView = document.querySelector(".app-view");
            if (appView) appView.style.paddingTop = "0";
        }
        Promise.all([
            fetchData("./examples/" + exampleName + "/index.html"),
            fetchData("./examples/" + exampleName + "/index.scss"),
            fetchData("./examples/" + exampleName + "/index.js")
        ]).then(([template, style, script]) => {

            _this.template = template;
            _this.style = style;
            _this.script = script;

            _this.collectInlineDeps(script).then(() => _this.runExample());
        });
    },
    methods: {
        /** 拉取随例的着色器 / JSON 文本，供内联为常量；本地 JS 模块在改写时重指向 examples 目录 */
        collectInlineDeps(script) {
            const specs = relativeImports(script).filter(s => /\.(c|json)$/.test(s));
            const tasks = specs.map(spec =>
                fetchData("./examples/" + this.exampleName + "/" + spec.replace(/^\.\//, ""))
                    .then(text => { this.inlineDeps[spec] = text; })
                    .catch(() => {})
            );
            return Promise.all(tasks);
        },
        goback() {
            this.$goto("/market");
        },
        showExampleEditor() {
            document.getElementById("nav-editor-btn").setAttribute("class", "active");
            document.getElementById("nav-code-btn").setAttribute("class", "");

            document.getElementById("source-id").style.display = "";
            document.getElementById("code-id").style.display = "none";
        },
        showExampleCode() {
            document.getElementById("nav-editor-btn").setAttribute("class", "");
            document.getElementById("nav-code-btn").setAttribute("class", "active");

            document.getElementById("source-id").style.display = "none";
            document.getElementById("code-id").style.display = "";
        },
        runExample() {

            // 同步完整代码
            document.getElementById("code-id").innerHTML = "<pre tag='html'>" + this.getFullCode() + "</pre>";
            shader(document.getElementById("code-id"));

            // 同步运行效果
            let iframeWindow = document.getElementById('run-id').contentWindow;
            let iframeDocument = iframeWindow.document;

            iframeWindow.fetchData = function (dataName, callback) {
                var dataUrl = "./data/" + dataName + ".json";

                var cacheData = localStorage.getItem("cache://data/" + dataName);

                if (cacheData) {
                    callback(JSON.parse(cacheData));
                } else {

                    fetch(dataUrl, {
                        method: "GET"
                    }).then(function (res) {
                        return res.json();
                    }).then(function (result) {
                        callback(result);
                        localStorage.setItem("cache://data/" + dataName, JSON.stringify(result));
                    });

                }
            };

            iframeDocument.open();
            iframeDocument.write(this.getFullCode(this.getRunScript()));
            iframeDocument.close();

        },
        getFullCode(scriptObj) {
            return `${scriptObj ? scriptObj.tag : ""}<body>
${this.template}
</body>
<script type="module">
${("\n" + (scriptObj ? scriptObj.code : this.script)).replace(/\n/g, "\n    ")}
</script>
<style>
${("\n" + this.style).replace(/\n/g, "\n    ")}
</style>`;
        },
        getRunScript() {
            let code = this.script;
            const tags = [];
            const V = window.version;

            // VISLite 具名导出 → 按导出项拆分的独立 ESM 路径
            const visliteRe = /import\s*\{([^}]+)\}\s*from\s*(["'])vislite\2;?/g;
            code = code.replace(visliteRe, (whole, items) => {
                return items.trim().split(",").map(s => s.trim()).filter(Boolean)
                    .map(item => `import ${item} from '${CDN}/vislite@${V.vislite}/lib/${item}/index.es.js';`)
                    .join("\n");
            });

            // VISLite lib/<item>/... 默认导入 → 按导出项拆分的独立 ESM 路径
            const libDefaultRe = /import\s+([^\s{},]+)\s+from\s*(["'])vislite\/lib\/([^/]+)\/[^"']+\2;?/g;
            code = code.replace(libDefaultRe, (whole, local, q, item) =>
                `import ${local} from '${CDN}/vislite@${V.vislite}/lib/${item}/index.es.js';`);

            // 本地相对模块：.c/.json 内联为常量；.js 重指向 examples 目录，由浏览器原生递归加载
            const modBase = "./examples/" + this.exampleName + "/";
            const relPath = spec => modBase + spec.replace(/^\.\//, "");
            code = code.replace(/import\s+([^\s{},]+)\s+from\s*["'](\.[^"']+)["'];?/g, (whole, local, spec) => {
                if (this.inlineDeps[spec] != null) {
                    const val = /\.json$/.test(spec) ? this.inlineDeps[spec].trim() : JSON.stringify(this.inlineDeps[spec]);
                    return `const ${local} = ${val};`;
                }
                return `import ${local} from '${relPath(spec)}';`;
            });
            code = code.replace(/import\s*\{([^}]+)\}\s+from\s*["'](\.[^"']+)["'];?/g, (whole, items, spec) => {
                if (this.inlineDeps[spec] != null) {
                    const val = /\.json$/.test(spec) ? this.inlineDeps[spec].trim() : JSON.stringify(this.inlineDeps[spec]);
                    return `const { ${items.trim()} } = ${val};`;
                }
                return `import { ${items.trim()} } from '${relPath(spec)}';`;
            });

            // 运行时相对资源（./assets/...）重指向 examples 目录，适配 iframe 模块基准
            code = code.replace(/(["'])\.\/assets\//g, `$1./examples/${this.exampleName}/assets/`);

            const specs = bareImports(code);

            // renderer3d 的 peer 依赖：先于主包注入全量 vislite UMD（挂 window.VISLite）
            const usesRenderer3d = specs.some(s =>
                s === "@vislite/renderer3d" || s.startsWith("@vislite/renderer3d/")
            );
            if (usesRenderer3d) {
                tags.push(!window.needCache ? VISLITE_UMD_LOCAL : `${CDN}/vislite@${V.vislite}/lib/index.umd.min.js`);
            }

            for (const spec of specs) {
                const hit = matchLib(spec);
                if (!hit) continue;
                const meta = hit.meta;

                // 有本地 cache 产物的库，本地预览优先走 ./cache/
                let src;
                if (meta.local && !window.needCache) src = "./cache/" + meta.local;
                else src = libCdn(spec, meta);
                if (src) tags.push(src);

                const globalExpr = meta.globalDefault
                    ? `window.${meta.global}.default`
                    : `window.${meta.global}`;
                const specRe = escapeRegExp(spec);

                // 默认导出：import X from "<lib>"
                const defaultRe = new RegExp(`import\\s+([^\\s{},]+)\\s+from\\s*(["'])${specRe}\\2;?`);
                const def = defaultRe.exec(code);
                if (def) {
                    code = code.replace(def[0], `var ${def[1]} = ${globalExpr};`);
                    continue;
                }

                // 具名导出：import { A, B } from "<lib>"
                const namedRe = new RegExp(`import\\s*\\{([^}]+)\\}\\s*from\\s*(["'])${specRe}\\2;?`);
                const nm = namedRe.exec(code);
                if (nm) {
                    code = code.replace(nm[0], `var { ${nm[1].trim()} } = ${globalExpr};`);
                }
            }

            return {
                code,
                tag: tags.map(s => `<script src='${s}'></script>`).join("\n")
            };
        }
    }
})
