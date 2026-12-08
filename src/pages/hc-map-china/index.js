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
            const el = this.__el.querySelector("#map-china-chart")
            if (!el) return
            fetchGeo("china", (geo) => {
                H5Charts.registerMap("china", geo)
                new H5Charts(el, {
        title: { text: "全国区域业务热力", subtext: "visualMap 区间着色，颜色越深数值越高" },
        tooltip: { trigger: "item", formatter: "{b}：{c}" },
        visualMap: {
            min: 20, max: 90, orient: "vertical", right: 12, top: 100, itemHeight: 130, calculable: true,
            inRange: { color: ["#eef4ff", "#bcd4ff", "#7fa8f5", "#4f7cff", "#2f5fe0"] },
            outOfRange: { color: "#eef1f6" }
        },
        series: [{
            type: "map", map: "china", zoom: 1.15, center: [104.5, 37.0],
            itemStyle: { color: "#eef2f8" }, borderColor: "#b9cbe4", borderWidth: 1,
            label: { show: true, fontSize: 9, color: "#2b3444" },
            data: [
                { name: "广东省", value: 86 }, { name: "江苏省", value: 82 }, { name: "浙江省", value: 76 },
                { name: "山东省", value: 70 }, { name: "四川省", value: 62 }, { name: "湖北省", value: 55 },
                { name: "河南省", value: 52 }, { name: "福建省", value: 48 }, { name: "湖南省", value: 44 },
                { name: "北京市", value: 66 }, { name: "上海市", value: 72 }, { name: "辽宁省", value: 38 },
                { name: "陕西省", value: 32 }, { name: "云南省", value: 26 }, { name: "黑龙江省", value: 22 }
            ]
        }]
                })
            })
        }, 200)
    }
})
