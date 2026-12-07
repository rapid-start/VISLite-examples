/**
 * bigview 大屏模板核心（框架无关，原生 DOM 实现）
 *
 * 不依赖 Zipaper / Vue / React / zipaper，可在任意项目中通过挂载点接入：
 *
 *   import { mountBigView } from "./core.js";
 *   const view = mountBigView(containerEl, options);
 *   // 卸载：view.destroy();
 *   // 更新：view.update({ title: "新标题" });
 *
 * options 结构与 config.js 一致，额外支持：
 *   slots: { [panelId]: HTMLElement | string }  用自定义内容覆写面板 body
 */

const SVG_NS = "http://www.w3.org/2000/svg";

function createEl(tag, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
}

function applyPosition(style, pos) {
    if (!pos) return;
    ["left", "right", "top", "bottom", "width", "height"].forEach(key => {
        if (pos[key] != null) style[key] = pos[key];
    });
}

/** 迷你趋势线 */
function sparkline(points) {
    const w = 100, h = 36, max = Math.max(...points), min = Math.min(...points);
    const span = max - min || 1;
    const step = w / (points.length - 1);
    const coords = points.map((v, i) => {
        const x = +(i * step).toFixed(2);
        const y = +(h - 4 - ((v - min) / span) * (h - 8)).toFixed(2);
        return `${x},${y}`;
    });
    return `<svg viewBox="0 0 ${w} ${h}" class="bv-spark" preserveAspectRatio="none">
        <polyline points="${coords.join(" ")}" fill="none" stroke="#06b6d4" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    </svg>`;
}

/** 指标卡 */
function renderKpi(data) {
    return `
        <div class="bv-kpi">
            <div class="bv-kpi__value">${data.value}</div>
            <div class="bv-kpi__label">${data.label}</div>
            ${Array.isArray(data.trend) ? sparkline(data.trend) : ""}
        </div>`;
}

/** 横向条形 */
function renderBar(data) {
    const max = Math.max(...data.map(d => d.value), 1);
    const rows = data.map(d => `
        <div class="bv-bar">
            <span class="bv-bar__label">${d.label}</span>
            <div class="bv-bar__track">
                <div class="bv-bar__fill" style="width:${(d.value / max) * 100}%"></div>
            </div>
            <span class="bv-bar__value">${d.value}</span>
        </div>`).join("");
    return `<div class="bv-bar-list">${rows}</div>`;
}

/** 环形占比 */
function renderRing(data) {
    const r = 34, c = 2 * Math.PI * r;
    const total = data.reduce((s, d) => s + d.value, 0) || 1;
    let offset = 0;
    const arcs = data.map(d => {
        const len = (d.value / total) * c;
        const arc = `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${d.color}"
            stroke-width="12" stroke-dasharray="${len.toFixed(2)} ${(c - len).toFixed(2)}"
            stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 50 50)"/>`;
        offset += len;
        return arc;
    }).join("");
    const legend = data.map(d => `
        <li><i style="background:${d.color}"></i>${d.label}<span>${d.value}</span></li>`).join("");
    return `<div class="bv-ring">
        <svg viewBox="0 0 100 100">${arcs}</svg>
        <ul class="bv-ring__legend">${legend}</ul>
    </div>`;
}

/** 空插槽示意 */
function renderPlaceholder() {
    return `<div class="bv-placeholder">
        <span class="bv-placeholder__dot"></span>
        在此接入你的图表 / 业务内容
    </div>`;
}

function renderPanel(panel, slots) {
    const wrap = createEl("section", "bv-panel");
    applyPosition(wrap.style, panel.position);

    const header = createEl("header", "bv-panel__title");
    header.textContent = panel.title || "";

    const body = createEl("div", "bv-panel__body");

    const slot = slots && slots[panel.id];
    if (slot instanceof HTMLElement) {
        body.appendChild(slot);
    } else if (typeof slot === "string") {
        body.innerHTML = slot;
    } else {
        switch (panel.type) {
            case "kpi": body.innerHTML = renderKpi(panel.data || {}); break;
            case "bar": body.innerHTML = renderBar(panel.data || []); break;
            case "ring": body.innerHTML = renderRing(panel.data || []); break;
            default: body.innerHTML = renderPlaceholder();
        }
    }

    wrap.appendChild(header);
    wrap.appendChild(body);
    return wrap;
}

function mergeConfig(base, over) {
    return Object.assign({}, base, over, {
        panels: Array.isArray(over.panels) ? over.panels : base.panels,
        slots: Object.assign({}, base.slots, over.slots)
    });
}

export function mountBigView(container, options = {}) {
    if (!container) throw new Error("mountBigView: 缺少挂载容器");

    let cfg = mergeConfig({}, options);
    const stage = createEl("div", "bv-stage");

    const titleView = createEl("div", "bv-title-view");
    const titleEl = createEl("div", "bv-title");
    const subEl = createEl("div", "bv-subtitle");
    titleView.appendChild(titleEl);
    titleView.appendChild(subEl);
    stage.appendChild(titleView);

    const panelsBox = createEl("div", "bv-panels");
    stage.appendChild(panelsBox);
    container.appendChild(stage);

    function paint() {
        titleEl.textContent = cfg.title || "";
        subEl.textContent = cfg.subtitle || "";
        stage.style.width = cfg.designWidth + "px";
        stage.style.height = cfg.designHeight + "px";
        panelsBox.innerHTML = "";
        (cfg.panels || []).forEach(panel => panelsBox.appendChild(renderPanel(panel, cfg.slots)));
    }

    function relayout() {
        const scale = container.clientWidth / (cfg.designWidth || 1920);
        stage.style.transform = `scale(${scale})`;
    }

    paint();
    relayout();
    window.addEventListener("resize", relayout);

    return {
        destroy() {
            window.removeEventListener("resize", relayout);
            container.innerHTML = "";
        },
        update(next = {}) {
            cfg = mergeConfig(cfg, next);
            paint();
            relayout();
        }
    };
}

export default mountBigView;
