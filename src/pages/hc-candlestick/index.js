import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import H5Charts from "h5charts"

function buildSeries() {
    const labels = []
    const ohlc = []
    let close = 100

    for (let i = 0; i < 24; i++) {
        const open = close
        const drift = Math.sin(i * 0.9) * 3
        const c = +(open + drift).toFixed(2)
        const low = +(Math.min(open, c) - Math.abs(Math.cos(i)) * 2).toFixed(2)
        const high = +(Math.max(open, c) + Math.abs(Math.sin(i * 1.3)) * 2).toFixed(2)
        ohlc.push([+open.toFixed(2), c, low, high])
        labels.push(`D${i + 1}`)
        close = c
    }

    const ma5 = ohlc.map((_, i) => {
        if (i < 4) return null
        const slice = ohlc.slice(i - 4, i + 1)
        return +(slice.reduce((s, k) => s + k[1], 0) / 5).toFixed(2)
    })

    return { labels, ohlc, ma5 }
}

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const el = this.__el.querySelector("#candle-chart")
            if (!el) return

            const { labels, ohlc, ma5 } = buildSeries()

            new H5Charts(el, {
                theme: "auto",
                tooltip: { trigger: "axis" },
                legend: { top: 8 },
                grid: { left: 60, right: 30, top: 40, bottom: 60 },
                xAxis: { data: labels },
                yAxis: { scale: true },
                dataZoom: [{ type: "slider", start: 0, end: 100, bottom: 14, height: 22 }],
                series: [
                    { type: "candlestick", name: "K线", upColor: "#ef4444", downColor: "#22c55e", data: ohlc },
                    { type: "line", name: "MA5", smooth: true, data: ma5, lineStyle: { width: 2, color: "#f59e0b" } }
                ]
            })
        }, 200)
    }
})
