// 解析当前实际主题（亮色 / 暗色）。
// data-theme 取值：dark / light / system；system 时跟随系统配色。
export function isLightTheme() {
    const mode = document.documentElement.dataset.theme || "system";
    if (mode === "light") return true;
    if (mode === "dark") return false;
    return window.matchMedia("(prefers-color-scheme: light)").matches;
}

// 按主题返回 renderer3d 坐标轴配色（标签文字 / 轴线刻度 / 网格线）。
// 对齐 h5charts LIGHT / DARK 主题：浅底用深灰字、深底用浅字，保证对比度。
export default function axesTheme() {
    return isLightTheme() ? {
        labelColor: "#464646",
        color: "#aeaeae",
        gridColor: "rgba(148, 163, 184, 0.18)"
    } : {
        labelColor: "#e6edf7",
        color: "#34445f",
        gridColor: "rgba(148, 163, 184, 0.22)"
    };
}
