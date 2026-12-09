import { Bar } from "@vislite/chart";

new Bar({
    el: document.getElementById("root"),
    xAxis: {
        value: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"]
    },
    data: [32, -18, 45, -27, 58, -9, 40]
});
