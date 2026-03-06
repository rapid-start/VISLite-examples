import { defineElement } from "zipaper"
import template from "./index.html"
import style from "./index.scss"

import openBlank from "../../tools/openBlank"

export default defineElement({
    template,
    style: {
        content: style
    },
    methods: {
        nouse() { },
        
        /**
         * 处理复制用例点击事件
         * @param {Event} event - 点击事件
         * @param {HTMLElement} target - 目标元素
         */
        openCopy(event, target) {
            // 防止事件冒泡到父元素
            event.stopPropagation();
            
            const tag = target.getAttribute("tag");
            if (tag) {
                openBlank("#/editor?c=" + tag);
                
                // 添加点击反馈效果
                this.addClickFeedback(target);
            }
        },
        
        /**
         * 处理运行用例点击事件
         * @param {Event} event - 点击事件
         * @param {HTMLElement} target - 目标元素
         */
        openExample(event, target) {
            // 防止事件冒泡到父元素
            event.stopPropagation();
            
            const pagename = target.getAttribute("tag");
            if (pagename) {
                if (["bigview"].indexOf(pagename) > -1) {
                    openBlank("#/" + pagename);
                } else {
                    this.$goto("/welcome/" + pagename);
                }
                
                // 添加点击反馈效果
                this.addClickFeedback(target);
            }
        },
        
        /**
         * 处理键盘事件，支持回车键和空格键激活
         * @param {KeyboardEvent} event - 键盘事件
         * @param {HTMLElement} target - 目标元素
         */
        handleKeyDown(event, target) {
            // 支持回车键和空格键激活
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                
                // 判断是复制用例还是运行用例
                const isCopyExample = target.closest('.examples-section:first-child') !== null;
                
                if (isCopyExample) {
                    this.openCopy(event, target);
                } else {
                    this.openExample(event, target);
                }
            }
        },
        
        /**
         * 添加点击反馈效果
         * @param {HTMLElement} element - 元素
         */
        addClickFeedback(element) {
            element.style.transform = 'scale(0.95)';
            setTimeout(() => {
                element.style.transform = '';
            }, 150);
        }
    },
    
    // 生命周期钩子
    mounted() {
        // 为所有可点击的项目添加键盘事件监听
        const items = this.$el.querySelectorAll('.item');
        items.forEach(item => {
            item.addEventListener('keydown', (event) => {
                this.handleKeyDown(event, item);
            });
        });
    },
    
    // 组件卸载时清理事件监听器
    beforeUnmount() {
        const items = this.$el.querySelectorAll('.item');
        items.forEach(item => {
            item.removeEventListener('keydown', this.handleKeyDown);
        });
    }
})