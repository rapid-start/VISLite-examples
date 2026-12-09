import Canvas from "@vislite/canvas";

const list = [
    { name: "华东大区", value: 62 },
    { name: "华南大区", value: 88 },
    { name: "华北大区", value: 45 },
    { name: "西南大区", value: 73 },
    { name: "东北大区", value: 56 }
];

const PAD_L = 60;
const ROW_H = 64;
const TOP = 90;

let view;

view = new Canvas({
    el: document.getElementById("root"),
    data: { list, active: -1 },
    template: [
        {
            name: "text",
            attr: {
                type: "fill",
                text: _this => {
                    const active = _this.data.active;
                    return active >= 0
                        ? `已选中：${_this.data.list[active].name}（${_this.data.list[active].value}）`
                        : "点击下方条目进行选择";
                },
                x: PAD_L,
                y: 48
            },
            config: { fontSize: 20, fontWeight: 700, fillStyle: "#333333" }
        },
        {
            name: "rect",
            for: _this => _this.data.list,
            attr: {
                type: "fill",
                x: PAD_L,
                y: _this => TOP + _this.$index * ROW_H,
                width: _this => _this.width - PAD_L * 2,
                height: 52
            },
            config: {
                fillStyle: _this => _this.$index === _this.data.active ? "#4f7cff" : "#eef1f6"
            },
            event: {
                click: event => view.setData({ active: event.$index })
            }
        },
        {
            name: "text",
            for: _this => _this.data.list,
            attr: {
                type: "fill",
                text: _this => `${_this.$value.name}　${_this.$value.value}`,
                x: PAD_L + 20,
                y: _this => TOP + _this.$index * ROW_H + 33
            },
            config: {
                fontSize: 16,
                fillStyle: _this => _this.$index === _this.data.active ? "#ffffff" : "#333333"
            }
        }
    ]
});
