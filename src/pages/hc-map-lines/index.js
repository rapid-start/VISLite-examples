import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import H5Charts from "h5charts"

const GEO_SOURCE = {
    china: { url: "https://cdn.jsdelivr.net/npm/@datapool/china.geojson", dataKey: "chinaGeoJSON" },
    jiangsu: { url: "https://cdn.jsdelivr.net/npm/@datapool/jiangsu.geojson", dataKey: "JiangsuGeoJSON" },
    HK: { url: "https://cdn.jsdelivr.net/npm/@datapool/hk.geojson", dataKey: "HKGeoJSON" }
}

function fetchGeo(mapName, callback) {
    const source = GEO_SOURCE[mapName]
    if (!source) { console.error("未配置地图数据：" + mapName); return }
    const cache = localStorage.getItem("cache://geo/" + mapName)
    if (cache) { callback(JSON.parse(cache)); return }
    const script = document.createElement("script")
    script.src = source.url
    script.addEventListener("load", () => {
        let geo = window[source.dataKey]
        if (geo && geo.default) geo = geo.default
        if (!geo) { console.error("地图数据加载失败：" + mapName); return }
        try { localStorage.setItem("cache://geo/" + mapName, JSON.stringify(geo)) } catch (e) {}
        callback(geo)
    })
    script.addEventListener("error", () => console.error("地图数据请求失败：" + mapName))
    document.head.appendChild(script)
}

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const el = this.__el.querySelector("#map-lines-chart")
            if (!el) return
            fetchGeo("china", (geo) => {
                H5Charts.registerMap("china", geo)
                new H5Charts(el, {
        title: { text: "北京干线网络（飞线）", subtext: "弧线为航线，亮点沿弧线移动" },
        tooltip: { show: true, trigger: "item" },
        series: [{
            type: "map", map: "china", zoom: 1.15, center: [104.5, 37.0],
            itemStyle: { color: "#f4f7fc" }, borderColor: "#d5e0ee", borderWidth: 1,
            lines: [
                { coords: [[116.40, 39.90], [121.47, 31.23]] },
                { coords: [[116.40, 39.90], [113.26, 23.13]] },
                { coords: [[116.40, 39.90], [104.06, 30.67]] },
                { coords: [[116.40, 39.90], [108.94, 34.34]] },
                { coords: [[116.40, 39.90], [87.62, 43.82]] },
                { coords: [[116.40, 39.90], [126.53, 45.80]] },
                { coords: [[116.40, 39.90], [102.83, 24.88]] },
                { coords: [[116.40, 39.90], [109.51, 18.25]] }
            ],
            lineColor: "#4f7cff", lineCurveness: 0.3, lineStyle: { width: 1.6, opacity: 0.75 },
            effect: { show: true, color: "#ffd666", symbolSize: 3.5 }, linePhase: 0.55
        }]
                })
            })
        }, 200)
    }
})
