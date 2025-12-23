# Remove Odoo URL Prefix Module

## 简介

这个模块用于去掉 Odoo Web 客户端 URL 中的 `/odoo` 前缀。

## 功能特性

- ✅ 自动去掉所有 action URL 中的 `/odoo` 前缀（如 `/odoo/sales` → `/sales`）
- ✅ 自动支持所有模块，无需手动配置
- ✅ 智能回退机制，确保兼容性
- ✅ 保留特殊路径（如 `/web`, `/static`, `/website` 等）

## 安装

1. 将模块放置在 `third_party_addons` 目录下
2. 更新应用列表
3. 安装模块 `remove_odoo_to_url`

## 使用方法

安装后，所有 URL 会自动去掉 `/odoo` 前缀：

- `/odoo/sales` → `/sales`
- `/odoo/sales/new` → `/sales/new`
- `/odoo/purchase/123` → `/purchase/123`

特殊路径保持不变：
- `/odoo/web` → `/odoo/web`（保留）
- `/odoo/static/...` → `/odoo/static/...`（保留）

## 技术实现

### 方案

使用**通用匹配规则 + 智能回退机制**：

1. **通用规则**：所有 `/odoo/xxx` 都映射到 `/xxx`（排除特殊路径）
2. **智能回退**：如果无前缀路径解析失败，自动回退到有前缀路径
3. **自动支持**：新增模块时无需修改代码，路径会自动映射

### 修改的文件

1. `router_patch.js` - Patch 路由核心函数
   - `router.stateToUrl()` - 生成 URL 时去掉前缀
   - `router.urlToState()` - 解析 URL 时智能处理

2. `navbar_patch.js` - Patch 导航栏
   - `Navbar.getMenuItemHref()` - 生成菜单链接时去掉前缀

3. `menu_helpers_patch.js` - Patch 菜单助手
   - `computeAppsAndMenuItems()` - 生成菜单项时去掉前缀

## 配置

可以在 `router_patch.js` 中修改 `excludePatterns` 来排除不需要映射的路径：

```javascript
excludePatterns: [
    /^\/odoo\/web/,      // Web 客户端入口
    /^\/odoo\/static/,   // 静态资源
    /^\/odoo\/website/,  // 网站相关
    /^\/odoo\/api/,      // API 端点
    /^\/odoo$/,          // 根路径
],
```

## 注意事项

1. 确保 Odoo 版本兼容（测试于 Odoo 19.0）
2. 升级 Odoo 时可能需要检查兼容性
3. 如果遇到问题，可以卸载模块恢复原始行为

## 故障排除

### URL 无法访问

如果某些 URL 无法访问，检查：
1. 路径是否在排除列表中
2. 浏览器控制台是否有错误
3. 尝试清除浏览器缓存

### 菜单链接不正确

如果菜单链接不正确：
1. 检查模块是否正确安装
2. 检查浏览器控制台是否有 JavaScript 错误
3. 尝试重启 Odoo 服务

## 作者

WENGER.W

## 许可证

LGPL-3

