import Canvas from "@vislite/canvas";

const raw = [
    { name: "搜索引擎", value: 1048, color: "#4f7cff" },
    { name: "直接访问", value: 735, color: "#36c6a5" },
    { name: "邮件营销", value: 580, color: "#f5b84c" },
    { name: "联盟广告", value: 484, color: "#ef6a6a" },
    { name: "视频广告", value: 300, color: "#9b8cf0" }
];

const total = raw.reduce((sum, item) => sum + item.value, 0);
let acc = -Math.PI / 2;
const segments = raw.map(item => {
    const deg = (item.value / total) * Math.PI * 2;
    const seg = { ...item, beginDeg: acc, deg };
    acc += deg;
    return seg;
});

new Canvas({
    el: document.getElementById("root"),
    data: { segments, total },
    template: [
        {
            name: "arc",
            for: _this => _this.data.segments,
            attr: {
                type: "fill",
                cx: _this => _this.width * 0.5,
                cy: _this => _this.height * 0.46,
                r1: 120,
                r2: 180,
                beginDeg: _this => _this.$value.beginDeg,
                deg: _this => _this.$value.deg
            },
            config: { fillStyle: _this => _this.$value.color }
        },
        {
            name: "text",
            attr: {
                type: "fill",
                text: _this => _this.data.total,
                x: _this => _this.width * 0.5,
                y: _this => _this.height * 0.46
            },
            config: { textAlign: "center", fontSize: 34, fontWeight: 800, fillStyle: "#333333" }
        },
        {
            name: "circle",
            for: _this => _this.data.segments,
            attr: {
                type: "fill",
                cx: _this => {
                    const legendY = _this.height * 0.86;
                    const slot = _this.width / _this.data.segments.length;
                    return slot * _this.$index + slot * 0.28;
                },
                cy: _this => _this.height * 0.86,
                radius: 7
            },
            config: { fillStyle: _this => _this.$value.color }
        },
        {
            name: "text",
            for: _this => _this.data.segments,
            attr: {
                type: "fill",
                text: _this => _this.$value.name,
                x: _this => {
                    const slot = _this.width / _this.data.segments.length;
                    return slot * _this.$index + slot * 0.28 + 16;
                },
                y: _this => _this.height * 0.86 + 5
            },
            config: { fontSize: 14, fillStyle: "#555555" }
        }
    ]
});
