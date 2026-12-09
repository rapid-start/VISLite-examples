import Canvas from "@vislite/canvas";

const list = [
    { name: "周一", value: 62 },
    { name: "周二", value: 88 },
    { name: "周三", value: 45 },
    { name: "周四", value: 73 },
    { name: "周五", value: 56 },
    { name: "周六", value: 91 },
    { name: "周日", value: 67 }
];

const MAX = 100;
const PAD_L = 60;
const PAD_B = 60;
const PAD_T = 40;

new Canvas({
    el: document.getElementById("root"),
    data: { list },
    template: [
        {
            name: "rect",
            for: _this => _this.data.list,
            attr: {
                type: "fill",
                x: _this => {
                    const slot = (_this.width - PAD_L * 2) / _this.data.list.length;
                    const barW = slot * 0.6;
                    return PAD_L + _this.$index * slot + (slot - barW) / 2;
                },
                y: _this => {
                    const plotH = _this.height - PAD_B - PAD_T;
                    const h = (_this.$value.value / MAX) * plotH;
                    return _this.height - PAD_B - h;
                },
                width: _this => {
                    const slot = (_this.width - PAD_L * 2) / _this.data.list.length;
                    return slot * 0.6;
                },
                height: _this => {
                    const plotH = _this.height - PAD_B - PAD_T;
                    return (_this.$value.value / MAX) * plotH;
                }
            },
            config: { fillStyle: "#4f7cff" }
        },
        {
            name: "text",
            for: _this => _this.data.list,
            attr: {
                type: "fill",
                text: _this => _this.$value.value,
                x: _this => {
                    const slot = (_this.width - PAD_L * 2) / _this.data.list.length;
                    return PAD_L + _this.$index * slot + slot / 2;
                },
                y: _this => {
                    const plotH = _this.height - PAD_B - PAD_T;
                    const h = (_this.$value.value / MAX) * plotH;
                    return _this.height - PAD_B - h - 10;
                }
            },
            config: { textAlign: "center", fontSize: 16, fontWeight: 600, fillStyle: "#333333" }
        },
        {
            name: "text",
            for: _this => _this.data.list,
            attr: {
                type: "fill",
                text: _this => _this.$value.name,
                x: _this => {
                    const slot = (_this.width - PAD_L * 2) / _this.data.list.length;
                    return PAD_L + _this.$index * slot + slot / 2;
                },
                y: _this => _this.height - PAD_B + 26
            },
            config: { textAlign: "center", fontSize: 14, fillStyle: "#666666" }
        }
    ]
});
