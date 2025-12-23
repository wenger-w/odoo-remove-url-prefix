/** @odoo-module **/

import { router } from "@web/core/browser/router";
import { browser } from "@web/core/browser/browser";
import { routeMapping } from "./route_mapping";

/**
 * Patch router.stateToUrl - 生成 URL 时去掉 /odoo 前缀
 * 保持返回相对路径（原始实现返回 `/odoo/...`），
 * 仅修改 pathname，保留 search & hash。
 */
const originalStateToUrl = router.stateToUrl;
router.stateToUrl = function(state) {
    // 调用原始函数生成 URL（通常形如 /odoo/sales/new?...）
    const url = originalStateToUrl.call(this, state);

    try {
        const urlObj = new URL(url, window.location.origin);
        const newPathname = routeMapping.removePrefix(urlObj.pathname);
        // 返回相对路径：pathname + search + hash（不带 origin）
        return `${newPathname}${urlObj.search}${urlObj.hash}`;
    } catch (e) {
        // 如果 URL 解析失败，返回原始 URL，避免中断
        console.warn("[ome_remove_odoo_to_url] Failed to parse URL:", url, e);
        return url;
    }
};

/**
 * Patch router.urlToState - 解析 URL 时智能处理无前缀路径
 * 优先尝试无前缀解析失败后，临时加 /odoo 再解析，保持兼容。
 */
const originalUrlToState = router.urlToState;
router.urlToState = function(urlObj) {
    const path = urlObj.pathname || "";

    const shouldTryWithPrefix =
        !path.startsWith("/odoo") &&
        !path.startsWith("/web") &&
        !path.startsWith("/static") &&
        path !== "/";
    
    if (shouldTryWithPrefix) {
        // 创建临时 URL：为解析加上 /odoo
        const tempUrl = new URL(urlObj.href);
        tempUrl.pathname = routeMapping.addPrefix(path);

        try {
            const state = originalUrlToState.call(this, tempUrl);
            // 检查是否成功解析：有 action、model 或 actionStack 都表示解析成功
            // 注意：/apps 等路径解析后会有 action 属性，但某些路径可能只有 actionStack
            const hasActionOrModel = state.action || state.model;
            const hasActionStack = state.actionStack && state.actionStack.length > 0;
            
            // 如果解析成功，返回状态
            if (hasActionOrModel || hasActionStack) {
                return state; // 成功解析，返回
            }
        } catch (e) {
            // 解析失败则回退到原路径
            console.warn("[ome_remove_odoo_to_url] Failed to parse URL with prefix:", tempUrl.pathname, e);
        }
    }

    // 使用原始函数正常解析
    return originalUrlToState.call(this, urlObj);
};

/**
 * 路由初始化后，重新解析当前 URL 状态
 * 确保我们的补丁能够正确处理初始页面加载
 * 参考 project_sharing 模块的做法
 */
// 等待路由初始化完成后再重新解析
// 使用 Promise.resolve().then() 确保在下一个事件循环中执行
Promise.resolve().then(() => {
    try {
        const currentUrl = new URL(browser.location.href);
        const currentState = router.urlToState(currentUrl);
        // 如果解析成功（有 action/model/actionStack），更新路由状态
        if (currentState.action || currentState.model || (currentState.actionStack && currentState.actionStack.length > 0)) {
            router.replaceState(currentState);
        }
    } catch (e) {
        console.warn("[ome_remove_odoo_to_url] Failed to re-parse router state:", e);
    }
});

