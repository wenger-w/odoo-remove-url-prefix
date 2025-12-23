/** @odoo-module **/

import * as menuHelpers from "@web/webclient/menus/menu_helpers";
import { routeMapping } from "./route_mapping";

/**
 * Patch computeAppsAndMenuItems - 生成菜单项链接时去掉 /odoo 前缀
 * 由于这是导出的函数，我们需要 patch 整个模块对象
 */
const originalComputeAppsAndMenuItems = menuHelpers.computeAppsAndMenuItems;
menuHelpers.computeAppsAndMenuItems = function(menuTree) {
    const result = originalComputeAppsAndMenuItems.call(this, menuTree);
    
    // 如果原始函数返回 undefined 或 null，返回默认结构避免解构错误
    if (!result) {
        return { apps: [], menuItems: [] };
    }
    
    // 处理 apps 中的 href
    if (result.apps) {
        result.apps.forEach(app => {
            if (app.href) {
                app.href = routeMapping.removePrefix(app.href);
            }
        });
    }
    
    // 处理 menuItems 中的 href
    if (result.menuItems) {
        result.menuItems.forEach(item => {
            if (item.href) {
                item.href = routeMapping.removePrefix(item.href);
            }
        });
    }
    
    return result;
};

