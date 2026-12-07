import Renderer3D from "@vislite/renderer3d"

const xs = [-1.6, -0.8, 0, 0.8, 1.6]
const zs = [-1.6, -0.8, 0, 0.8, 1.6]

function peak(x, z, cx, cz, amp, w) {
    const dx = x - cx
    const dz = z - cz
    return amp * Math.exp(-(dx * dx + dz * dz) / (2 * w * w))
}

// 双峰叠加出峰谷地形，values[zIndex][xIndex] 映射为 Y 轴高度
const values = zs.map(z => xs.map(x =>
    +(peak(x, z, -0.5, -0.4, 1.5, 0.6) + peak(x, z, 0.6, 0.5, 1.1, 0.5) + 0.25).toFixed(2)
))

const stage = document.getElementById("surface-stage")
const toggle = document.getElementById("surface-toggle")

const renderer = new Renderer3D(stage, {
    dpr: window.devicePixelRatio || 1,
    camera: {
        projection: "perspective",
        alpha: 26,
        beta: 36,
        distance: 7,
        center: [0, 0.6, 0]
    }
})
renderer.setLight({ ambient: 0.78, intensity: 1.0, direction: [0.5, 0.8, 0.4] })

renderer.begin()
    .addSurface({
        x: xs,
        z: zs,
        values,
        color: (x, y) => y > 1.2 ? "#f97316" : y > 0.6 ? "#38bdf8" : "#93c5fd",
        opacity: 0.92
    })
    .addAxes({
        x: { min: -2, max: 2, ticks: 5, label: "X" },
        y: { min: 0, max: 2, ticks: 4, label: "Y" },
        z: { min: -2, max: 2, ticks: 5, label: "Z" }
    })
    .render()

let ortho = false
toggle.addEventListener("click", () => {
    ortho = !ortho
    renderer.camera.projection = ortho ? "orthographic" : "perspective"
    renderer.render()
    toggle.textContent = ortho ? "切换透视投影" : "切换正交投影"
})

// 拖拽旋转 + 滚轮缩放
let dragging = false
let lastX = 0
let lastY = 0

stage.addEventListener("pointerdown", e => {
    dragging = true
    lastX = e.clientX
    lastY = e.clientY
    stage.setPointerCapture(e.pointerId)
})

stage.addEventListener("pointermove", e => {
    if (!dragging) return
    const dx = e.clientX - lastX
    const dy = e.clientY - lastY
    lastX = e.clientX
    lastY = e.clientY
    const cam = renderer.camera
    cam.beta -= dx * 0.3
    cam.alpha += dy * 0.3
    cam.alpha = Math.max(-80, Math.min(80, cam.alpha))
    renderer.render()
})

const endDrag = () => { dragging = false }
stage.addEventListener("pointerup", endDrag)
stage.addEventListener("pointercancel", endDrag)

stage.addEventListener("wheel", e => {
    e.preventDefault()
    const cam = renderer.camera
    cam.distance *= 1 + e.deltaY * 0.001
    cam.distance = Math.max(3, Math.min(12, cam.distance))
    renderer.render()
}, { passive: false })
