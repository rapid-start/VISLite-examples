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
            const el = this.__el.querySelector("#map-jiangsu-chart")
            if (!el) return
            fetchGeo("jiangsu", (geo) => {
                H5Charts.registerMap("jiangsu", geo)
                new H5Charts(el, {
        title: { text: "江苏 GDP（visualMap 筛选）", subtext: "拖动右侧手柄筛选区间，区间外区域灰显" },
        visualMap: {
            min: 4000, max: 25000, orient: "vertical", right: 10, top: 100, itemHeight: 130, calculable: true,
            range: [6000, 18000],
            inRange: { color: ["#eef4ff", "#bcd4ff", "#7fa8f5", "#4f7cff", "#2f5fe0"] },
            outOfRange: { color: "#eef1f6" }
        },
        series: [{
            type: "map", map: "jiangsu",
            itemStyle: { color: "#eef2f8" }, borderColor: "#b9cbe4", borderWidth: 1,
            label: { show: true, fontSize: 9, color: "#2b3444" },
            data: [
                { name: "南京市", value: 17400 }, { name: "无锡市", value: 15400 }, { name: "徐州市", value: 8900 },
                { name: "常州市", value: 10100 }, { name: "苏州市", value: 24600 }, { name: "南通市", value: 11800 },
                { name: "连云港市", value: 4400 }, { name: "淮安市", value: 5000 }, { name: "盐城市", value: 7400 },
                { name: "扬州市", value: 7300 }, { name: "镇江市", value: 5300 }, { name: "泰州市", value: 6700 },
                { name: "宿迁市", value: 4400 }
            ]
        }]
                })
            })
        }, 200)
    }
})
