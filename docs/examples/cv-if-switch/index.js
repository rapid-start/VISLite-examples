import Canvas from "@vislite/canvas";

const detail = [
    { name: "已完成", value: 30 },
    { name: "进行中", value: 8 },
    { name: "待处理", value: 4 }
];

const PAD_L = 60;
let view;

view = new Canvas({
    el: document.getElementById("root"),
    data: { showDetail: true, summary: 42, detail },
    template: [
        {
            name: "text",
            attr: { type: "fill", text: "条件渲染切换", x: PAD_L, y: 44 },
            config: { fontSize: 20, fontWeight: 700, fillStyle: "#333333" }
        },
        {
            name: "circle",
            attr: {
                type: "fill",
                cx: _this => _this.width - 90,
                cy: 40,
                radius: 24
            },
            config: { fillStyle: "#4f7cff" },
            event: {
                click: () => view.setData({ showDetail: !view.data.showDetail })
            }
        },
        {
            name: "text",
            attr: {
                type: "fill",
                text: "切换",
                x: _this => _this.width - 90,
                y: 46
            },
            config: { textAlign: "center", fontSize: 14, fillStyle: "#ffffff" }
        },
        {
            name: "rect",
            if: _this => _this.data.showDetail,
            for: _this => _this.data.detail,
            attr: {
                type: "fill",
                x: PAD_L,
                y: _this => 110 + _this.$index * 60,
                width: _this => (_this.width - PAD_L * 2) * (_this.$value.value / 30),
                height: 40
            },
            config: { fillStyle: "#4f7cff" }
        },
        {
            name: "text",
            if: _this => _this.data.showDetail,
            for: _this => _this.data.detail,
            attr: {
                type: "fill",
                text: _this => `${_this.$value.name}　${_this.$value.value}`,
                x: PAD_L + 16,
                y: _this => 110 + _this.$index * 60 + 27
            },
            config: { fontSize: 15, fillStyle: "#333333" }
        },
        {
            name: "circle",
            if: _this => !_this.data.showDetail,
            attr: {
                type: "fill",
                cx: _this => _this.width * 0.5,
                cy: _this => _this.height * 0.55,
                radius: 90
            },
            config: { fillStyle: "#eef1f6" }
        },
        {
            name: "text",
            if: _this => !_this.data.showDetail,
            attr: {
                type: "fill",
                text: _this => `共 ${_this.data.summary} 项`,
                x: _this => _this.width * 0.5,
                y: _this => _this.height * 0.55 + 8
            },
            config: { textAlign: "center", fontSize: 26, fontWeight: 800, fillStyle: "#333333" }
        }
    ]
});
