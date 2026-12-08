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
            const el = this.__el.querySelector("#map-scatter-chart")
            if (!el) return
            fetchGeo("china", (geo) => {
                H5Charts.registerMap("china", geo)
                new H5Charts(el, {
        title: { text: "全国业务量分布（地图散点）", subtext: "圆点大小与颜色表示城市业务量" },
        tooltip: { show: true, trigger: "item", formatter: "{b}：{c}" },
        series: [{
            type: "map", map: "china", zoom: 1.15, center: [104.5, 37.0],
            itemStyle: { color: "#f1f5fb" }, borderColor: "#ccd9ea", borderWidth: 1,
            points: [
                { name: "北京", coord: [116.40, 39.90], value: 96, symbolSize: 18, itemStyle: { color: "#f06e50" } },
                { name: "上海", coord: [121.47, 31.23], value: 92, symbolSize: 17, itemStyle: { color: "#f06e50" } },
                { name: "广州", coord: [113.26, 23.13], value: 84, symbolSize: 16, itemStyle: { color: "#ffb648" } },
                { name: "深圳", coord: [114.07, 22.54], value: 80, symbolSize: 15, itemStyle: { color: "#ffb648" } },
                { name: "成都", coord: [104.06, 30.67], value: 68, symbolSize: 13, itemStyle: { color: "#ffb648" } },
                { name: "杭州", coord: [120.15, 30.28], value: 64, symbolSize: 12, itemStyle: { color: "#4f7cff" } },
                { name: "武汉", coord: [114.30, 30.59], value: 58, symbolSize: 11, itemStyle: { color: "#4f7cff" } },
                { name: "西安", coord: [108.94, 34.34], value: 52, symbolSize: 10, itemStyle: { color: "#4f7cff" } },
                { name: "重庆", coord: [106.55, 29.56], value: 50, symbolSize: 10, itemStyle: { color: "#4f7cff" } },
                { name: "南京", coord: [118.78, 32.06], value: 46, symbolSize: 9, itemStyle: { color: "#4f7cff" } },
                { name: "沈阳", coord: [123.43, 41.80], value: 34, symbolSize: 8, itemStyle: { color: "#4f7cff" } },
                { name: "郑州", coord: [113.62, 34.75], value: 44, symbolSize: 9, itemStyle: { color: "#4f7cff" } },
                { name: "长沙", coord: [112.94, 28.23], value: 40, symbolSize: 8, itemStyle: { color: "#4f7cff" } },
                { name: "昆明", coord: [102.83, 24.88], value: 28, symbolSize: 7, itemStyle: { color: "#4f7cff" } },
                { name: "乌鲁木齐", coord: [87.62, 43.82], value: 16, symbolSize: 6, itemStyle: { color: "#4f7cff" } }
            ],
            pointLabel: { show: true, fontSize: 9, color: "#2b3444" }
        }]
                })
            })
        }, 200)
    }
})
