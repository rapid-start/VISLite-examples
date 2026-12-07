import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { mountBigView } from "./core.js"
import defaultConfig from "./config.js"

export default defineElement({
    template,
    style: {
        content: style
    },
    created() {
        const root = this.__el.querySelector("#bigview-root")
        if (root) mountBigView(root, defaultConfig)
    }
})
