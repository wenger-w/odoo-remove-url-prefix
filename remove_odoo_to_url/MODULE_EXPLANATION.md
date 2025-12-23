# 模块运行机制详解

## 📋 模块概述

这个模块通过 **JavaScript 补丁（Monkey Patch）** 的方式，在 Odoo Web 客户端中去掉 URL 中的 `/odoo` 前缀，实现路径简化。

**核心目标**：`/odoo/sales` → `/sales`

---

## 🏗️ 模块架构

```
ome_remove_odoo_to_url/
├── __manifest__.py          # 模块定义，加载顺序配置
├── static/src/js/
│   ├── route_mapping.js     # 核心：路由映射规则
│   ├── router_patch.js      # 核心：路由系统补丁
│   ├── navbar_patch.js       # 导航栏链接补丁
│   ├── menu_helpers_patch.js # 菜单项链接补丁
│   └── click_handler_patch.js # DOM 链接处理
```

---

## 🔄 执行流程

### 1. 模块加载顺序（__manifest__.py）

```python
'assets': {
    'web.assets_backend': [
        'route_mapping.js',      # ① 首先加载：定义映射规则
        'router_patch.js',       # ② 然后加载：补丁路由系统
        'navbar_patch.js',       # ③ 补丁导航栏
        'menu_helpers_patch.js', # ④ 补丁菜单
        'click_handler_patch.js',# ⑤ 处理 DOM 链接
    ],
}
```

**为什么这个顺序很重要？**
- `route_mapping.js` 必须先加载，因为其他文件都依赖它
- `router_patch.js` 必须早于其他补丁，因为它是核心路由系统

---

## 📝 各文件详细说明

### 1. route_mapping.js - 路由映射核心

**作用**：定义路径转换规则

**关键方法**：

#### `shouldRemovePrefix(path)`
```javascript
// 判断路径是否应该去掉 /odoo 前缀
// 排除：/odoo/web, /odoo/static, /odoo/website, /odoo/api, /odoo
// 其他：/odoo/sales, /odoo/purchase 等 → 返回 true
```

**执行逻辑**：
1. 检查路径是否匹配排除模式（系统路径）
2. 如果匹配 → 返回 `false`（保留前缀）
3. 如果不匹配且以 `/odoo/` 开头 → 返回 `true`（去掉前缀）

#### `removePrefix(path)`
```javascript
// 实际执行去掉前缀的操作
// 输入："/odoo/sales/new"
// 输出："/sales/new"
```

#### `addPrefix(path)`
```javascript
// 添加前缀（用于回退解析）
// 输入："/sales/new"
// 输出："/odoo/sales/new"
// 注意：系统路径（/web, /static）不添加
```

---

### 2. router_patch.js - 路由系统补丁（核心）

**作用**：拦截路由系统的 URL 生成和解析

#### 补丁 1：`router.stateToUrl` - URL 生成时去掉前缀

**执行时机**：当系统需要生成 URL 时（如点击菜单、新建记录）

**执行流程**：
```
用户操作（点击菜单）
    ↓
系统调用 router.stateToUrl(state)
    ↓
我们的补丁拦截
    ↓
调用原始函数：originalStateToUrl(state)
    ↓
得到："/odoo/sales/new"
    ↓
routeMapping.removePrefix() 处理
    ↓
返回："/sales/new"
```

**代码逻辑**：
```javascript
router.stateToUrl = function(state) {
    // ① 调用原始函数，得到 "/odoo/sales/new"
    const url = originalStateToUrl.call(this, state);
    
    // ② 解析 URL
    const urlObj = new URL(url, window.location.origin);
    
    // ③ 去掉 /odoo 前缀
    const newPathname = routeMapping.removePrefix(urlObj.pathname);
    
    // ④ 返回新路径（保留查询参数和 hash）
    return `${newPathname}${urlObj.search}${urlObj.hash}`;
};
```

#### 补丁 2：`router.urlToState` - URL 解析时智能处理

**执行时机**：当浏览器访问 URL 或前进/后退时

**执行流程**：
```
用户访问：/sales/new
    ↓
系统调用 router.urlToState(urlObj)
    ↓
我们的补丁拦截
    ↓
检测：路径没有 /odoo 前缀
    ↓
临时添加前缀：/odoo/sales/new
    ↓
调用原始函数解析（它需要 /odoo 前缀才能识别）
    ↓
返回解析后的状态
```

**代码逻辑**：
```javascript
router.urlToState = function(urlObj) {
    const path = urlObj.pathname;
    
    // ① 判断是否需要添加前缀
    if (!path.startsWith("/odoo") && 
        !path.startsWith("/web") && 
        path !== "/") {
        
        // ② 临时添加 /odoo 前缀
        const tempUrl = new URL(urlObj.href);
        tempUrl.pathname = routeMapping.addPrefix(path);
        
        // ③ 用带前缀的 URL 解析（原始函数需要 /odoo 才能识别）
        const state = originalUrlToState.call(this, tempUrl);
        
        // ④ 如果解析成功，返回状态
        if (state.action || state.model) {
            return state;
        }
    }
    
    // ⑤ 否则使用原始函数正常解析
    return originalUrlToState.call(this, urlObj);
};
```

**为什么需要这个补丁？**
- Odoo 的原始 `urlToState` 函数只识别 `/odoo/xxx` 格式
- 当用户访问 `/sales` 时，原始函数无法解析
- 我们临时添加 `/odoo` 前缀，让原始函数能解析，然后返回状态

---

### 3. navbar_patch.js - 导航栏链接补丁

**作用**：修改导航栏生成的菜单链接

**执行时机**：当导航栏生成菜单项链接时

**执行流程**：
```
导航栏调用 getMenuItemHref(payload)
    ↓
原始函数返回："/odoo/sales"
    ↓
我们的补丁拦截
    ↓
routeMapping.removePrefix() 处理
    ↓
返回："/sales"
```

**代码逻辑**：
```javascript
patch(Navbar.prototype, {
    getMenuItemHref(payload) {
        // ① 原始函数生成链接
        const originalHref = `/odoo/${payload.actionPath || "action-" + payload.actionID}`;
        
        // ② 去掉 /odoo 前缀
        return routeMapping.removePrefix(originalHref);
    },
});
```

**为什么需要？**
- 导航栏会生成菜单链接
- 如果不补丁，链接仍然是 `/odoo/xxx`
- 补丁后，链接变成 `/xxx`

---

### 4. menu_helpers_patch.js - 菜单项链接补丁

**作用**：修改菜单系统生成的链接

**执行时机**：当菜单系统计算应用和菜单项时

**执行流程**：
```
菜单系统调用 computeAppsAndMenuItems(menuTree)
    ↓
原始函数返回：{ apps: [...], menuItems: [...] }
    ↓
我们的补丁拦截
    ↓
遍历 apps 和 menuItems，处理每个 href
    ↓
routeMapping.removePrefix() 处理
    ↓
返回处理后的结果
```

**代码逻辑**：
```javascript
menuHelpers.computeAppsAndMenuItems = function(menuTree) {
    // ① 调用原始函数
    const result = originalComputeAppsAndMenuItems.call(this, menuTree);
    
    // ② 处理 apps 中的链接
    result.apps.forEach(app => {
        if (app.href) {
            app.href = routeMapping.removePrefix(app.href);
        }
    });
    
    // ③ 处理 menuItems 中的链接
    result.menuItems.forEach(item => {
        if (item.href) {
            item.href = routeMapping.removePrefix(item.href);
        }
    });
    
    return result;
};
```

**为什么需要？**
- 菜单系统会生成应用和菜单项的链接
- 这些链接需要统一去掉 `/odoo` 前缀

---

### 5. click_handler_patch.js - DOM 链接处理

**作用**：处理页面中已存在的和动态添加的 `<a>` 标签

**执行时机**：
1. 页面加载时
2. DOM 动态变化时（通过 MutationObserver）

**执行流程**：
```
页面加载 / DOM 变化
    ↓
查找所有 <a href="/odoo/..."> 标签
    ↓
检查是否应该去掉前缀
    ↓
修改 href 属性
```

**代码逻辑**：
```javascript
function processExistingLinks() {
    // ① 查找所有以 /odoo 开头的链接
    document.querySelectorAll('a[href^="/odoo"]').forEach(link => {
        const href = link.getAttribute("href");
        
        // ② 检查是否应该去掉前缀
        if (href && routeMapping.shouldRemovePrefix(href)) {
            // ③ 修改链接
            const newHref = routeMapping.removePrefix(href);
            link.setAttribute("href", newHref);
        }
    });
}

// 使用 MutationObserver 监听 DOM 变化
const observer = new MutationObserver(() => {
    processExistingLinks();
});
```

**为什么需要？**
- 有些链接可能是静态 HTML 或动态生成的
- 这些链接可能没有被其他补丁覆盖
- 需要统一处理，确保所有链接都去掉前缀

---

## 🔄 完整数据流

### 场景 1：用户点击菜单

```
1. 用户点击"销售"菜单
    ↓
2. Navbar.getMenuItemHref() 被调用
    ↓
3. navbar_patch.js 拦截
    ↓
4. 原始返回："/odoo/sales"
    ↓
5. routeMapping.removePrefix() → "/sales"
    ↓
6. 浏览器跳转到：/sales
    ↓
7. router.urlToState() 被调用
    ↓
8. router_patch.js 拦截
    ↓
9. 检测到无 /odoo 前缀，临时添加：/odoo/sales
    ↓
10. 原始函数解析成功，返回状态
    ↓
11. 页面正常显示
```

### 场景 2：用户新建记录

```
1. 用户点击"新建"按钮
    ↓
2. 系统生成状态：{ action: "sales", resId: "new" }
    ↓
3. router.stateToUrl() 被调用
    ↓
4. router_patch.js 拦截
    ↓
5. 原始函数返回："/odoo/sales/new"
    ↓
6. routeMapping.removePrefix() → "/sales/new"
    ↓
7. URL 更新为：/sales/new
    ↓
8. 用户看到新表单
```

### 场景 3：用户直接访问 URL

```
1. 用户在浏览器输入：/sales/123
    ↓
2. 浏览器加载页面
    ↓
3. router.urlToState() 被调用
    ↓
4. router_patch.js 拦截
    ↓
5. 检测到无 /odoo 前缀
    ↓
6. 临时添加：/odoo/sales/123
    ↓
7. 原始函数解析成功
    ↓
8. 页面正常显示
```

---

## 🎯 关键操作点总结

| 操作点 | 文件 | 时机 | 作用 |
|--------|------|------|------|
| **URL 生成** | router_patch.js | stateToUrl | 去掉 `/odoo` 前缀 |
| **URL 解析** | router_patch.js | urlToState | 临时添加 `/odoo` 前缀用于解析 |
| **导航栏链接** | navbar_patch.js | getMenuItemHref | 去掉菜单链接的前缀 |
| **菜单项链接** | menu_helpers_patch.js | computeAppsAndMenuItems | 去掉菜单项链接的前缀 |
| **DOM 链接** | click_handler_patch.js | 页面加载/DOM变化 | 处理所有 `<a>` 标签 |

---

## ⚠️ 注意事项

### 1. 排除路径
以下路径**不会**去掉 `/odoo` 前缀：
- `/odoo/web` - Web 客户端入口
- `/odoo/static` - 静态资源
- `/odoo/website` - 网站相关
- `/odoo/api` - API 端点
- `/odoo` - 根路径

### 2. 兼容性
- 支持所有新模块，无需手动配置
- 自动处理语言前缀（如 `/zh_CN/sales`）
- 智能回退机制，确保解析成功

### 3. 性能
- MutationObserver 监听 DOM 变化，可能有性能开销
- 但只在链接变化时执行，影响较小

---

## 🔍 调试技巧

### 1. 查看路由映射
```javascript
// 在浏览器控制台
import { routeMapping } from "@ome_remove_odoo_to_url/js/route_mapping";
routeMapping.shouldRemovePrefix("/odoo/sales"); // true
routeMapping.removePrefix("/odoo/sales"); // "/sales"
```

### 2. 查看补丁是否生效
```javascript
// 检查 router 是否被补丁
console.log(router.stateToUrl.toString());
// 应该看到我们的补丁代码
```

### 3. 查看链接处理
```javascript
// 检查页面中的链接
document.querySelectorAll('a[href^="/odoo"]');
// 应该返回空数组（所有链接都已处理）
```

---

## 📚 总结

这个模块通过 **5 个补丁文件**，在 **4 个关键操作点** 拦截和修改 URL：

1. **路由系统**：生成和解析 URL 时处理
2. **导航栏**：生成菜单链接时处理
3. **菜单系统**：生成菜单项链接时处理
4. **DOM 链接**：处理页面中所有链接

所有操作都通过 `route_mapping.js` 统一管理，确保一致性。

