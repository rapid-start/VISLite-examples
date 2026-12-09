import Canvas from "@vislite/canvas";

// 注册复合元素 chip：圆角矩形底板 + 居中文字
Canvas.defineElement("chip", function (attr) {
    this.painter.config({ fillStyle: attr.color });
    this.painter.fillRect(attr.x, attr.y, attr.width, 34);
    this.painter.config({ fillStyle: "#ffffff", textAlign: "center", fontSize: 14, fontWeight: 600 });
    this.painter.fillText(attr.label, attr.x + attr.width / 2, attr.y + 23);
}, {
    x: { type: "number" },
    y: { type: "number" },
    width: { type: "number" },
    label: {},
    color: {}
});

const tags = [
    { label: "Vue3", color: "#4f7cff" },
    { label: "React", color: "#36c6a5" },
    { label: "Tauri", color: "#f5b84c" },
    { label: "TypeScript", color: "#9b8cf0" },
    { label: "Canvas", color: "#ef6a6a" }
];

new Canvas({
    el: document.getElementById("root"),
    data: { tags },
    template: [
        {
            name: "text",
            attr: { type: "fill", text: "自定义标签元素", x: 60, y: 48 },
            config: { fontSize: 20, fontWeight: 700, fillStyle: "#333333" }
        },
        {
            name: "chip",
            for: _this => _this.data.tags,
            attr: {
                x: _this => 60 + _this.$index * 150,
                y: 120,
                width: 130,
                label: _this => _this.$value.label,
                color: _this => _this.$value.color
            }
        }
    ]
});
