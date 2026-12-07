import H5Charts from "h5charts"

new H5Charts(document.getElementById("funnel-chart"), {
    theme: "dark",
    tooltip: { trigger: "item" },
    series: [{
        type: "funnel",
        sort: "descending",
        orient: "vertical",
        shape: "pyramid",
        gap: 4,
        label: { show: true, position: "inside" },
        data: [
            { name: "访客", value: 12000 },
            { name: "注册", value: 4600 },
            { name: "下单", value: 1800 },
            { name: "复购", value: 620 }
        ]
    }]
})
