/** @odoo-module **/

import { routeMapping } from "./route_mapping";

/**
 * 处理页面加载时已存在的链接
 * 将 /odoo/xxx 链接转换为 /xxx
 */
function processExistingLinks() {
    document.querySelectorAll('a[href^="/odoo"]').forEach(link => {
        const href = link.getAttribute("href");
        if (href && routeMapping.shouldRemovePrefix(href)) {
            const newHref = routeMapping.removePrefix(href);
            link.setAttribute("href", newHref);
        }
    });
}

/**
 * 处理动态添加的链接
 * 使用 MutationObserver 监听 DOM 变化
 */
function setupLinkObserver() {
    // 页面加载时处理一次
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", processExistingLinks);
    } else {
        processExistingLinks();
    }

    // 监听 DOM 变化，处理动态添加的链接
    const observer = new MutationObserver(() => {
        processExistingLinks();
    });

    if (document.body) {
        observer.observe(document.body, {
            childList: true,
            subtree: true,
        });
    } else {
        // 如果 body 还没加载，等待加载完成
        document.addEventListener("DOMContentLoaded", () => {
            observer.observe(document.body, {
                childList: true,
                subtree: true,
            });
        });
    }
}

// 初始化
setupLinkObserver();

