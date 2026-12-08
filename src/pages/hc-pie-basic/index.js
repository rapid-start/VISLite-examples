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
            const el = this.__el.querySelector("#pie-basic-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "流量来源占比", left: "center" },
        tooltip: { trigger: "item", formatter: "{b}：{c}（{d}）" },
        legend: { top: "bottom" },
        series: [{ type: "pie", radius: [0, "62%"], data: [
            { value: 1048, name: "搜索引擎" },
            { value: 735, name: "直接访问" },
            { value: 580, name: "邮件" },
            { value: 484, name: "联盟广告" },
            { value: 300, name: "视频广告" }
        ] }]
            })
        }, 200)
    }
})
