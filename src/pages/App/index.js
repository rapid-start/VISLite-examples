import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"
import urlParse from "../../tools/urlParse"

const THEME_KEY = "vislite-theme";
const THEME_MODES = ["dark", "light", "system"];

export default defineElement({
    template,
    data() {
        return {
            theme: "system"
        }
    },
    created() {
        const saved = localStorage.getItem(THEME_KEY);
        this.applyTheme(THEME_MODES.includes(saved) ? saved : "system");

        // system 模式下的可视化差异由 CSS media query 处理；
        // 这里仅保留监听器占位，便于后续扩展跟随系统时的状态同步
        this.media = window.matchMedia("(prefers-color-scheme: light)");

        // plain=1：封面截图模式，隐藏站点头部与 dialog 外壳，画布铺满
        if (urlParse().params.plain === "1") this.applyPlain();
    },
    mounted() {
        this.syncThemeActive();
    },
    methods: {
        applyPlain() {
            const header = document.querySelector(".app-view > .header");
            if (header) header.style.display = "none";
            const appView = document.querySelector(".app-view");
            if (appView) appView.style.paddingTop = "0";
            if (document.getElementById("plain-cover-style")) return;
            const st = document.createElement("style");
            st.id = "plain-cover-style";
            st.textContent = [
                ".dialog-example{background:transparent!important;position:static!important;width:100vw!important;height:100vh!important}",
                ".dialog-example>.content{position:static!important;transform:none!important;background:transparent!important;border-radius:0!important;width:100vw!important;height:100vh!important;display:flex!important;align-items:center!important;justify-content:center!important}",
                ".dialog-example>.content>header{display:none!important}"
            ].join("\n");
            document.head.appendChild(st);
        },
        applyTheme(mode) {
            this.theme = mode;
            document.documentElement.dataset.theme = mode;
            localStorage.setItem(THEME_KEY, mode);
            this.syncThemeActive();
        },
        syncThemeActive() {
            const seg = this.__el && this.__el.querySelector(".theme-seg");
            if (!seg) return;
            seg.querySelectorAll("button").forEach(btn => {
                btn.classList.toggle("active", btn.dataset.theme === this.theme);
            });
        },
        switchTheme(event, target) {
            const mode = target.dataset.theme;
            if (mode && THEME_MODES.includes(mode)) {
                this.applyTheme(mode);
            }
        },
        goback() {
            this.$goto("/market");
        }
    },
    style: {
        content: style
    }
})
