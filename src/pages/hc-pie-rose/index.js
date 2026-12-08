import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import H5Charts from "h5charts"

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const el = this.__el.querySelector("#pie-rose-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "品类玫瑰图" },
        tooltip: { trigger: "item", formatter: "{b}：{c}（{d}）" },
        series: [{ type: "pie", name: "品类", radius: ["18%", "65%"], roseType: "area", data: [
            { value: 40, name: "手机" },
            { value: 30, name: "电脑" },
            { value: 18, name: "配件" },
            { value: 10, name: "家电" },
            { value: 6, name: "其他" }
        ] }]
            })
        }, 200)
    }
})
