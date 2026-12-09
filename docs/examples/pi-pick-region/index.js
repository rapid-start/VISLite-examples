import PointIn from "pointin";

const canvas = document.getElementById("stage");
const status = document.getElementById("status");
const ctx = canvas.getContext("2d");

// 可点区域：三个矩形方案项 + 一个圆形项
const regions = [
    {
        label: "方案 A",
        labelPos: [170, 218],
        test: p => p.rect(80, 150, 180, 120),
        path() {
            ctx.beginPath();
            ctx.rect(80, 150, 180, 120);
        }
    },
    {
        label: "方案 B",
        labelPos: [420, 218],
        test: p => p.rect(330, 150, 180, 120),
        path() {
            ctx.beginPath();
            ctx.rect(330, 150, 180, 120);
        }
    },
    {
        label: "方案 C",
        labelPos: [670, 218],
        test: p => p.rect(580, 150, 180, 120),
        path() {
            ctx.beginPath();
            ctx.rect(580, 150, 180, 120);
        }
    },
    {
        label: "圆形项",
        labelPos: [450, 365],
        test: p => p.circle(450, 360, 70),
        path() {
            ctx.beginPath();
            ctx.arc(450, 360, 70, 0, Math.PI * 2);
        }
    }
];

const pointIn = new PointIn();
const selected = new Set();

function pick(x, y) {
    pointIn.setPoint(x, y);
    for (const region of regions) {
        if (region.test(pointIn)) return region.label;
    }
    return null;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const region of regions) {
        region.path();
        const active = selected.has(region.label);
        ctx.fillStyle = active ? "#3b6ef6" : "#e8eefb";
        ctx.fill();
        ctx.lineWidth = active ? 2 : 1;
        ctx.strokeStyle = active ? "#1d4ed8" : "#c3d2ee";
        ctx.stroke();

        ctx.font = "14px -apple-system, PingFang SC, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = active ? "#fff" : "#64748b";
        ctx.fillText(region.label, region.labelPos[0], region.labelPos[1]);
    }
}

canvas.addEventListener("click", event => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const label = pick(x, y);

    if (label) {
        selected.has(label) ? selected.delete(label) : selected.add(label);
    } else {
        selected.clear();
    }

    status.textContent = selected.size
        ? `已选中：${[...selected].join("、")}`
        : "点击图形进行选中，再次点击取消";
    draw();
});

draw();
