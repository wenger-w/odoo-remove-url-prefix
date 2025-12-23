/** @odoo-module **/

import { patch } from "@web/core/utils/patch";
import { Navbar } from "@web/webclient/navbar/navbar";
import { routeMapping } from "./route_mapping";

/**
 * Patch Navbar.getMenuItemHref - 生成菜单链接时去掉 /odoo 前缀
 */
if (Navbar) {
    // Navbar 有定义时再打补丁，避免模块加载顺序导致的 undefined
    patch(Navbar.prototype, {
        getMenuItemHref(payload) {
            const originalHref = `/odoo/${payload.actionPath || "action-" + payload.actionID}`;
            return routeMapping.removePrefix(originalHref);
        },
    });
} else {
    console.warn("[ome_remove_odoo_to_url] Navbar is undefined, skip patch");
}
