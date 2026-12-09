import { Line } from "@vislite/chart";

new Line({
    el: document.getElementById("root"),
    xAxis: {
        value: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"]
    },
    data: [120, 200, 150, 80, 70, 110, 130],
    isSmooth: false
});
