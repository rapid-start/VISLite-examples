const fs = require("fs")
const vislitePackage = require("vislite/package.json")
const canvasPackage = require("@vislite/canvas/package.json")
const chartPackage = require("@vislite/chart/package.json")
const renderer3dPackage = require("@vislite/renderer3d/package.json")
const h5chartsPackage = require("h5charts/package.json")
const pointinPackage = require("pointin/package.json")

fs.writeFileSync("./docs/system.js", `window.version = {
    "vislite":"${vislitePackage.version}",
    "canvas":"${canvasPackage.version}",
    "chart":"${chartPackage.version}",
    "renderer3d":"${renderer3dPackage.version}",
    "h5charts":"${h5chartsPackage.version}",
    "pointin":"${pointinPackage.version}"
};`)
