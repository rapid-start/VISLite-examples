import Canvas from "@vislite/canvas";

// 归一化坐标（0~1），绘制时按画布宽高换算
const points = [
    { x: 0.16, y: 0.26, label: "北京", value: 32 },
    { x: 0.34, y: 0.58, label: "上海", value: 58 },
    { x: 0.52, y: 0.34, label: "广州", value: 24 },
    { x: 0.7, y: 0.66, label: "深圳", value: 45 },
    { x: 0.24, y: 0.78, label: "成都", value: 38 },
    { x: 0.62, y: 0.2, label: "杭州", value: 29 },
    { x: 0.84, y: 0.42, label: "武汉", value: 21 },
    { x: 0.44, y: 0.84, label: "西安", value: 17 }
];

new Canvas({
    el: document.getElementById("root"),
    data: { points },
    template: [
        {
            name: "text",
            attr: { type: "fill", text: "城市点位分布", x: 60, y: 48 },
            config: { fontSize: 20, fontWeight: 700, fillStyle: "#333333" }
        },
        {
            name: "circle",
            for: _this => _this.data.points,
            attr: {
                type: "fill",
                cx: _this => _this.width * _this.$value.x,
                cy: _this => _this.height * _this.$value.y,
                radius: _this => 6 + _this.$value.value / 10
            },
            config: { fillStyle: "#4f7cffcc" }
        },
        {
            name: "text",
            for: _this => _this.data.points,
            attr: {
                type: "fill",
                text: _this => _this.$value.label,
                x: _this => _this.width * _this.$value.x + 14,
                y: _this => _this.height * _this.$value.y + 5
            },
            config: { fontSize: 13, fillStyle: "#444444" }
        }
    ]
});
