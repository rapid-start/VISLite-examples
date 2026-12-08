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
            const el = this.__el.querySelector("#pie-donut-chart")
            if (!el) return

            new H5Charts(el, {
        title: { text: "产品线销量构成（环形）" },
        tooltip: { trigger: "item", formatter: "{b}：{c} 万元（{d}）" },
        legend: { top: "bottom" },
        color: ["#4f7cff", "#37c8a0", "#ffb648", "#8b7cff", "#f08a7a"],
        series: [{ type: "pie", radius: ["46%", "70%"], center: ["50%", "54%"], itemStyle: { borderRadius: 5 }, label: { show: true, position: "inside", color: "#fff", fontSize: 11, formatter: "{d}" }, data: [
            { value: 486, name: "智能手机" },
            { value: 342, name: "笔记本" },
            { value: 264, name: "智能穿戴" },
            { value: 186, name: "音频设备" },
            { value: 124, name: "配件" }
        ] }]
            })
        }, 200)
    }
})
