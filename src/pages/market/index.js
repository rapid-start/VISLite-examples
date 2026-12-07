import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import manifest from "../../market/manifest.js"
import { LIBS } from "../../market/libs.js"
import openBlank from "../../tools/openBlank"

const DETAIL_STORAGE_KEY = "vislite-market-detail"
const PAGE_SIZE = 16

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
            query: "",
            category: "全部",
            sort: "date",
            filters: new Set(),
            filtered: [],
            page: 1,
            mountedCount: 0,
            observer: null
        }
    },

    created() {
        this.renderChips()
        this.renderCats()
        this.bindEvents()
        this.applyFilter()
    },

    methods: {
        /** 顶部统计 chips：用例总数 / 可下载数 / 涉及库 */
        renderChips() {
            const root = this.__el.querySelector("#market-chips")
            const packagedCount = manifest.filter(item => item.packaged).length
            const libLabels = [...new Set(manifest.flatMap(item => item.libs))]
                .map(lib => LIBS[lib] ? LIBS[lib].label : lib)
            root.innerHTML = [
                `<span class='chip'>共 ${manifest.length} 个用例</span>`,
                `<span class='chip'>${packagedCount} 个可下载 ZIP</span>`,
                ...libLabels.map(label => `<span class='chip'>${escapeHtml(label)}</span>`)
            ].join("")
        },

        /** 分类标签栏 */
        renderCats() {
            const root = this.__el.querySelector("#market-cats")
            const cats = ["全部", ...new Set(manifest.map(item => item.category))]
            root.innerHTML = cats.map(cat =>
                `<button type='button' class='${cat === this.category ? "on" : ""}' data-cat='${escapeHtml(cat)}'>${escapeHtml(cat)}</button>`
            ).join("")
        },

        bindEvents() {
            const searchInput = this.__el.querySelector("#market-search")
            const searchBtn = this.__el.querySelector("#market-search-btn")

            searchInput.addEventListener("input", () => {
                this.query = searchInput.value.trim().toLowerCase()
                this.applyFilter()
            })
            searchBtn.addEventListener("click", () => this.applyFilter())

            this.__el.querySelector("#market-cats").addEventListener("click", event => {
                const btn = event.target.closest("button[data-cat]")
                if (!btn) return
                this.category = btn.dataset.cat
                this.renderCats()
                this.applyFilter()
            })

            this.__el.querySelector("#market-sort").addEventListener("click", event => {
                const btn = event.target.closest("button[data-sort]")
                if (!btn) return
                this.sort = btn.dataset.sort
                this.__el.querySelectorAll("#market-sort button").forEach(b => b.classList.toggle("on", b === btn))
                this.applyFilter()
            })

            this.__el.querySelectorAll("input[data-filter]").forEach(input => {
                input.addEventListener("change", () => {
                    const key = input.dataset.filter
                    if (input.checked) this.filters.add(key)
                    else this.filters.delete(key)
                    this.applyFilter()
                })
            })

            const grid = this.__el.querySelector("#market-grid")
            grid.addEventListener("click", event => {
                const card = event.target.closest(".card")
                if (card) this.openDetail(card.dataset.id)
            })
            grid.addEventListener("keydown", event => {
                const card = event.target.closest(".card")
                if (card && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault()
                    this.openDetail(card.dataset.id)
                }
            })
        },

        matchFilters(item) {
            if (this.filters.has("featured") && !item.featured) return false
            if (this.filters.has("packaged") && !item.packaged) return false
            if (this.filters.has("three-d") && item.category !== "3D 场景") return false
            return true
        },

        matchQuery(item) {
            if (!this.query) return true
            const haystack = [
                item.title, item.desc, item.category,
                item.libs.map(lib => LIBS[lib] ? LIBS[lib].label : lib),
                item.tags
            ].flat().join(" ").toLowerCase()
            return haystack.includes(this.query)
        },

        applyFilter() {
            let result = manifest.filter(item =>
                this.matchFilters(item) &&
                this.matchQuery(item) &&
                (this.category === "全部" || item.category === this.category)
            )

            this.filtered = result
            this.page = 1
            this.renderGrid(true)
            this.observeSentinel()
        },

        cardHTML(item) {
            const libBadges = item.libs.map(lib =>
                `<span class='lib'>${escapeHtml(LIBS[lib] ? LIBS[lib].label : lib)}</span>`
            ).join("")
            const tagChips = item.tags.map(tag => `<span class='tag'>${escapeHtml(tag)}</span>`).join("")
            const statusClass = item.packaged ? "ok" : "preview"
            const statusText = item.packaged ? "可下载 ZIP" : "在线预览"

            return `
            <article class='card' data-id='${escapeHtml(item.id)}' role='listitem' tabindex='0'>
                <div class='cover' style='background-image:url("${escapeHtml(item.cover)}")'>
                    ${item.featured ? "<span class='badge featured'>精选</span>" : ""}
                    <span class='badge status ${statusClass}'>${statusText}</span>
                </div>
                <div class='body'>
                    <h3 class='title'>${escapeHtml(item.title)}</h3>
                    <p class='desc'>${escapeHtml(item.desc)}</p>
                    <div class='meta'>${libBadges}${tagChips}</div>
                </div>
            </article>`
        },

        renderGrid(reset) {
            const grid = this.__el.querySelector("#market-grid")
            const empty = this.__el.querySelector("#market-empty")
            const count = this.__el.querySelector("#market-count")

            const visibleCount = Math.min(this.filtered.length, this.page * PAGE_SIZE)
            count.textContent = `显示 ${visibleCount} / ${this.filtered.length} 个`
            empty.hidden = this.filtered.length > 0

            if (!this.filtered.length) {
                grid.innerHTML = ""
                this.mountedCount = 0
                return
            }

            const visible = this.filtered.slice(0, this.page * PAGE_SIZE)
            if (reset) {
                grid.innerHTML = ""
                this.mountedCount = 0
            }

            const fresh = visible.slice(this.mountedCount)
            if (fresh.length) {
                grid.insertAdjacentHTML("beforeend", fresh.map(item => this.cardHTML(item)).join(""))
            }
            this.mountedCount = visible.length
        },

        observeSentinel() {
            if (this.observer) {
                this.observer.disconnect()
                this.observer = null
            }
            const sentinel = this.__el.querySelector("#market-sentinel")
            if (!sentinel) return

            const hasMore = this.filtered.length > this.page * PAGE_SIZE
            sentinel.hidden = !hasMore
            if (!hasMore) return

            this.observer = new IntersectionObserver(entries => {
                if (!entries.some(entry => entry.isIntersecting)) return
                if (this.filtered.length <= this.page * PAGE_SIZE) return
                this.page += 1
                this.renderGrid(false)
                this.observeSentinel()
            }, { rootMargin: "120px" })
            this.observer.observe(sentinel)
        },

        openDetail(id) {
            sessionStorage.setItem(DETAIL_STORAGE_KEY, id)
            // 新标签打开详情页，不覆盖当前市场列表；URL 直接携带路径 id
            openBlank("#/market-detail/" + id)
        }
    }
})
