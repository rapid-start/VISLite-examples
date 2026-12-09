import PointIn from "pointin";

const canvas = document.getElementById("stage");
const status = document.getElementById("status");
const ctx = canvas.getContext("2d");

// 五边形顶点（中心 600,170，半径 85，从正上方起按 72° 均分）
const pentagon = [];
for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + i * (Math.PI * 2 / 5);
    pentagon.push([600 + Math.cos(angle) * 85, 170 + Math.sin(angle) * 85]);
}

// 四类可命中区域：test 为 PointIn 判定，path 负责描出轮廓，labelPos 为名称标注位置
const regions = [
    {
        label: "圆形",
        labelPos: [170, 285],
        test: p => p.circle(170, 170, 85),
        path() {
            ctx.beginPath();
            ctx.arc(170, 170, 85, 0, Math.PI * 2);
        }
    },
    {
        label: "矩形",
        labelPos: [405, 265],
        test: p => p.rect(320, 105, 170, 135),
        path() {
            ctx.beginPath();
            ctx.rect(320, 105, 170, 135);
        }
    },
    {
        label: "多边形",
        labelPos: [600, 285],
        test: p => p.polygon(pentagon.map(pt => pt.slice())),
        path() {
            ctx.beginPath();
            pentagon.forEach((pt, i) => {
                i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]);
            });
            ctx.closePath();
        }
    },
    {
        label: "扇形环",
        labelPos: [770, 455],
        test: p => p.arc(770, 330, 35, 100, -Math.PI / 2, 1.5 * Math.PI),
        path() {
            ctx.beginPath();
            ctx.arc(770, 330, 100, -Math.PI / 2, -Math.PI / 2 + 1.5 * Math.PI);
            ctx.arc(770, 330, 35, -Math.PI / 2 + 1.5 * Math.PI, -Math.PI / 2, true);
            ctx.closePath();
        }
    }
];

const pointIn = new PointIn();

function pick(x, y) {
    pointIn.setPoint(x, y);
    for (const region of regions) {
        if (region.test(pointIn)) return region.label;
    }
    return null;
}

function draw(activeLabel) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const region of regions) {
        region.path();
        const active = region.label === activeLabel;
        ctx.fillStyle = active ? "#3b6ef6" : "#e8eefb";
        ctx.fill();
        ctx.lineWidth = active ? 2 : 1;
        ctx.strokeStyle = active ? "#1d4ed8" : "#c3d2ee";
        ctx.stroke();

        ctx.font = "14px -apple-system, PingFang SC, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = active ? "#1d4ed8" : "#64748b";
        ctx.fillText(region.label, region.labelPos[0], region.labelPos[1]);
    }
}

canvas.addEventListener("mousemove", event => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const label = pick(x, y);
    status.textContent = label ? `命中：${label}` : "未命中任何图形";
    draw(label);
});

canvas.addEventListener("mouseleave", () => {
    status.textContent = "移动指针到图形上查看命中结果";
    draw(null);
});

draw(null);
