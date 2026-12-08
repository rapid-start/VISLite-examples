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
            const el = this.__el.querySelector("#map-hk-chart")
            if (!el) return
            fetchGeo("HK", (geo) => {
                H5Charts.registerMap("HK", geo)
                new H5Charts(el, {
        title: { text: "香港分区人口密度", subtext: "示例数据" },
        visualMap: {
            min: 800, max: 50000,
            inRange: { color: ["lightskyblue", "yellow", "orangered"] }
        },
        series: [{
            type: "map", map: "HK", label: { show: true },
            data: [
                { name: "中西区", value: 20057 }, { name: "湾仔区", value: 15477 }, { name: "东区", value: 31686 },
                { name: "南区", value: 6992 }, { name: "油尖旺区", value: 44045 }, { name: "深水埗区", value: 40689 },
                { name: "九龙城区", value: 37659 }, { name: "黄大仙区", value: 45180 }, { name: "观塘区", value: 55204 },
                { name: "葵青区", value: 21900 }, { name: "荃湾区", value: 4918 }, { name: "屯门区", value: 5881 },
                { name: "元朗区", value: 4178 }, { name: "北区", value: 2227 }, { name: "大埔区", value: 2180 },
                { name: "沙田区", value: 9172 }, { name: "西贡区", value: 3368 }, { name: "离岛区", value: 806 }
            ]
        }]
                })
            })
        }, 200)
    }
})
