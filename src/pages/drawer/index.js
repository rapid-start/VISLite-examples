import { defineElement, ref } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import { Canvas } from "vislite"

let painter

export default defineElement({
    template,
    style: {
        content: style
    },
    data() {
        return {
            isDrawing: false,
            color: ref('#000000'),
            size: 3
        }
    },
    created() {
        setTimeout(function () {

            const el = document.getElementById("content-id");
            painter = new Canvas(el, {
                region: false
            });

            painter.config({
                strokeStyle: '#000000',
                lineWidth: 3,
                lineCap: 'round',
                lineJoin: 'round'
            });

        }, 200);
    },
    methods: {
        setColor(event) {
            const color = event && event.target && event.target.getAttribute('data-color') || '#000000'
            painter.config({ strokeStyle: color })
            this.color = color
        },
        setSize(event) {
            const size = event && event.target && +event.target.value || 3
            painter.config({ lineWidth: size })
            this.size = size
        },
        clearCanvas() {
            const el = document.getElementById("content-id")
            painter.clearRect(0, 0, el.clientWidth, el.clientHeight)
        },
        saveImage() {
            painter.toDataURL().then(base64 => {
                const a = document.createElement('a')
                a.href = base64
                a.download = 'doodle.png'
                a.click()
            })
        },
        doStart(event) {
            painter.config({ strokeStyle: this.color, lineWidth: this.size })
            painter.beginPath().moveTo(event.offsetX, event.offsetY)
            this.isDrawing = true;
        },
        doMove(event) {
            if (!this.isDrawing) return
            painter.lineTo(event.offsetX, event.offsetY)
                .stroke()
                .moveTo(event.offsetX, event.offsetY)
        },
        doEnd() {
            this.isDrawing = false
        }
    }
})