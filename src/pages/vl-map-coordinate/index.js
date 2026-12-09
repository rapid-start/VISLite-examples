import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { Canvas, MapCoordinate } from "vislite"

const GEO_URL = "https://cdn.jsdelivr.net/npm/@datapool/china.geojson"
const GEO_KEY = "chinaGeoJSON"

export default defineElement({
    template,
    style: {
        content: style
    },

    created() {
        setTimeout(() => {
            const stage = this.__el.querySelector("#map-coordinate-stage")
            if (!stage) return
            stage.innerHTML = ""

            const W = stage.clientWidth
            const H = stage.clientHeight
            const painter = new Canvas(stage, { region: true })

            const drawPolygon = (mapCoordinate, rings) => {
                for (const ring of rings) {
                    painter.beginPath()
                    for (const point of ring) {
                        const xy = mapCoordinate.use(point[0], point[1])
                        painter.lineTo(xy[0], xy[1])
                    }
                    painter.closePath().full()
                }
            }

            const drawFail = () => {
                painter.config({ fillStyle: "#64748b", textAlign: "center", fontSize: 14 })
                    .fillText("地图数据加载失败，请检查网络", W / 2, H / 2)
            }

            const renderMap = geo => {
                const mapCoordinate = new MapCoordinate({
                    api: "Eoap",
                    left: 40,
                    top: 30,
                    width: W - 80,
                    height: H - 60
                }).setGeos(geo)

                painter.config({ fillStyle: "#bfdbfe", strokeStyle: "#ffffff", lineWidth: 1 })

                geo.features.forEach(feature => {
                    const name = feature.properties && feature.properties.name
                    painter.setRegion(name || "region")
                    const geometry = feature.geometry
                    if (geometry.type === "Polygon") {
                        drawPolygon(mapCoordinate, geometry.coordinates)
                    } else {
                        geometry.coordinates.forEach(polygon => drawPolygon(mapCoordinate, polygon))
                    }
                })

                painter.bind("click", (regionName, x, y) => {
                    if (regionName) {
                        painter.config({ fillStyle: "#64748b", textAlign: "center", fontSize: 13 })
                            .fillText(regionName, x, y)
                    }
                })
            }

            const script = document.createElement("script")
            script.src = GEO_URL
            script.addEventListener("load", () => {
                let geo = window[GEO_KEY]
                if (geo && geo.default) geo = geo.default
                if (!geo) { drawFail(); return }
                renderMap(geo)
            })
            script.addEventListener("error", drawFail)
            document.head.appendChild(script)
        }, 200)
    }
})
