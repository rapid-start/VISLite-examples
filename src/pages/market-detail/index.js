import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import openBlank from "../../tools/openBlank"
import urlParse from "../../tools/urlParse"
import manifest from "../../market/manifest.js"
import { LIBS } from "../../market/libs.js"

const DETAIL_STORAGE_KEY = "vislite-market-detail"

function escapeHtml(text) {
    return String(text == null ? "" : text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
}

export default defineElement({
    template,
    style: {
        content: style
    },

    data() {
        return {
            entry: null,
            enrich: null // market.json 中的打包元信息（zip / sizeKB / files）
        }
    },

    created() {
        this.bindDelegation()
        this.bindActions()

        const up = urlParse()
        const id = up.router[1] || up.params.id || sessionStorage.getItem(DETAIL_STORAGE_KEY) || manifest[0].id
        // 框架回填 hash 时可能丢失路径段，这里把地址校正为路径式（不触发 popstate），保证可分享/刷新直达
        if (!up.router[1]) history.replaceState(null, "", "#/market-detail/" + id)
        // 拉取构建期生成的 market.json，补充下载包路径与体积；失败时退化为按规则拼路径
        fetch("./market.json").then(res => res.json()).then(list => {
            this.enrich = (list || []).find(item => item.id === id) || null
            this.renderEntry(id)
        }).catch(() => {
            this.enrich = null
            this.renderEntry(id)
        })
    },

    methods: {
        bindDelegation() {
            this.__el.addEventListener("click", event => {
                const back = event.target.closest("[data-act='back']")
                if (back) {
                    this.$goto("/market")
                    return
                }

                const related = event.target.closest(".related-card")
                if (related) {
                    const targetId = related.dataset.id
                    sessionStorage.setItem(DETAIL_STORAGE_KEY, targetId)
                    history.replaceState(null, "", "#/market-detail/" + targetId)
                    this.renderEntry(targetId)
                    window.scrollTo({ top: 0, behavior: "smooth" })
                }
            })

            this.__el.querySelector(".tabs").addEventListener("click", event => {
                const btn = event.target.closest("button[data-tab]")
                if (!btn) return
                const tab = btn.dataset.tab
                this.__el.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b === btn))
                this.__el.querySelector("#panel-overview").hidden = tab !== "overview"
                this.__el.querySelector("#panel-changelog").hidden = tab !== "changelog"
            })
        },

        bindActions() {
            const runBtn = this.__el.querySelector("#cta-run")
            const copyBtn = this.__el.querySelector("#cta-copy")
            const mask = this.__el.querySelector("#preview-mask")

            runBtn.onclick = () => {
                if (!this.entry) return
                if (this.entry.layout === "screen") {
                    // 全屏大屏：新页签独立打开
                    openBlank("#" + this.entry.runRoute)
                } else if (this.entry.runRoute) {
                    // 弹框形态：在当前详情页就地内嵌预览，不新开页、不绕首页
                    this.openPreviewModal(this.entry)
                } else if (this.entry.sourceDir) {
                    openBlank("#/editor?c=" + this.entry.id)
                }
            }

            copyBtn.onclick = () => {
                if (this.entry) openBlank("#/editor?c=" + this.entry.id)
            }

            this.__el.querySelector("#preview-close").onclick = () => this.closePreviewModal()
            mask.addEventListener("click", event => {
                if (event.target === mask) this.closePreviewModal()
            })
            document.addEventListener("keydown", event => {
                if (event.key === "Escape") this.closePreviewModal()
            })
        },

        openPreviewModal(entry) {
            const mask = this.__el.querySelector("#preview-mask")
            const frame = this.__el.querySelector("#preview-frame")
            const title = this.__el.querySelector("#preview-title")
            title.textContent = entry.title
            // plain=1 隐藏站内外壳与弹框标题栏，仅保留用例画布
            frame.src = "./#" + entry.runRoute + "?plain=1"
            mask.hidden = false
            document.body.style.overflow = "hidden"
        },

        closePreviewModal() {
            const mask = this.__el.querySelector("#preview-mask")
            const frame = this.__el.querySelector("#preview-frame")
            if (mask.hidden) return
            mask.hidden = true
            // 清空 src 停掉画布动画 / 资源占用
            frame.src = "about:blank"
            document.body.style.overflow = ""
        },

        renderEntry(id) {
            window.scrollTo(0, 0)
            const entry = manifest.find(item => item.id === id)
            this.entry = entry || null
            const empty = this.__el.querySelector("#detail-empty")
            const layout = this.__el.querySelector(".layout")

            if (!entry) {
                empty.hidden = false
                layout.hidden = true
                return
            }
            empty.hidden = true
            layout.hidden = false

            const enrich = this.enrich || {}
            const zip = enrich.zip || (entry.packaged ? `./downloads/${entry.id}-${entry.version}.zip` : null)
            const files = enrich.files && enrich.files.length ? enrich.files : null

            // 封面 / 标题 / 面包屑
            this.__el.querySelector("#detail-cover").src = entry.cover
            this.__el.querySelector("#bc-category").textContent = entry.category
            this.__el.querySelector("#bc-title").textContent = entry.title
            this.__el.querySelector("#side-title").textContent = entry.title
            this.__el.querySelector("#detail-desc").textContent = entry.desc

            // 状态徽章
            const status = this.__el.querySelector("#side-status")
            status.textContent = entry.packaged ? "可下载 ZIP" : "在线预览"
            status.className = `badge status ${entry.packaged ? "ok" : "preview"}`

            // 元信息
            const libLabels = entry.libs.map(lib => LIBS[lib] ? LIBS[lib].label : lib).join("、")
            const metaRows = [
                ["ID", entry.id],
                ["版本", entry.version],
                ["分类", entry.category],
                ["依赖库", libLabels]
            ]
            if (entry.packaged && enrich.sizeKB != null) {
                metaRows.push(["包体积", `${enrich.sizeKB} KB`])
            }
            this.__el.querySelector("#meta-list").innerHTML = metaRows.map(([k, v]) =>
                `<div class='meta-row'><dt>${k}</dt><dd>${escapeHtml(v)}</dd></div>`
            ).join("")

            // CTA
            const downloadBtn = this.__el.querySelector("#cta-download")
            downloadBtn.hidden = !entry.packaged
            if (entry.packaged) downloadBtn.href = zip

            const runBtn = this.__el.querySelector("#cta-run")
            runBtn.hidden = !(entry.runRoute || entry.sourceDir)

            const copyBtn = this.__el.querySelector("#cta-copy")
            copyBtn.hidden = !entry.sourceDir

            const notice = this.__el.querySelector("#side-notice")
            notice.hidden = entry.packaged
            if (!entry.packaged) {
                notice.textContent = "该用例暂未提供独立下载包，可在线预览；平拷贝源码补齐后将开放下载。"
            }

            // 文件清单
            const fileList = this.__el.querySelector("#file-list")
            if (files) {
                fileList.innerHTML = files.map(file =>
                    `<li><span class='file-name'>${escapeHtml(file.name)}</span><span class='file-size'>${file.sizeKB} KB</span></li>`
                ).join("")
            } else {
                fileList.innerHTML = "<li class='file-empty'>源码平拷贝补齐后，文件清单随下载包提供。</li>"
            }

            // 更新记录
            this.__el.querySelector("#changelog-list").innerHTML = entry.changelog.map(log => `
                <li class='log-item'>
                    <div class='log-head'><span class='log-version'>v${escapeHtml(log.version)}</span><span class='log-date'>${escapeHtml(log.date)}</span></div>
                    <ul>${log.notes.map(note => `<li>${escapeHtml(note)}</li>`).join("")}</ul>
                </li>
            `).join("")

            this.renderRelated(entry)
        },

        renderRelated(current) {
            const sameCategory = manifest.filter(item => item.id !== current.id && item.category === current.category)
            const others = manifest.filter(item => item.id !== current.id && item.category !== current.category)
            const related = [...sameCategory, ...others].slice(0, 6)

            this.__el.querySelector("#related-grid").innerHTML = related.map(item => `
                <article class='related-card' data-id='${escapeHtml(item.id)}' tabindex='0'>
                    <div class='related-cover' style='background-image:url("${escapeHtml(item.cover)}")'></div>
                    <div class='related-body'>
                        <h4>${escapeHtml(item.title)}</h4>
                        <p>${escapeHtml(item.desc)}</p>
                    </div>
                </article>
            `).join("")
        }
    }
})
