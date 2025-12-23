/** @odoo-module **/

/**
 * 路由映射配置
 * 使用通用匹配规则：所有 /odoo/xxx 都映射到 /xxx（排除特殊路径）
 */
export const routeMapping = {
    // 需要排除的特殊路径（这些路径保留 /odoo 前缀）
    excludePatterns: [
        /^\/odoo\/web/,           // /odoo/web - Web 客户端入口
        /^\/odoo\/static/,        // /odoo/static - 静态资源
        /^\/odoo\/website/,       // /odoo/website - 网站相关
        /^\/odoo\/api/,           // /odoo/api - API 端点
        // 注意：/odoo 根路径不再排除，会被映射到 /
    ],
    
    /**
     * 判断路径是否应该去掉 /odoo 前缀
     */
    shouldRemovePrefix(path) {
        // 检查排除列表
        if (this.excludePatterns.some(pattern => pattern.test(path))) {
            return false;
        }
        // 通用规则：所有 /odoo/xxx 或 /odoo 都映射到 /xxx 或 /
        return path.startsWith('/odoo/') || path === '/odoo';
    },
    
    /**
     * 去掉路径中的 /odoo 前缀
     * 第一步：先删除多语言路径（如 /zh_CN）
     * 第二步：再删除 /odoo 前缀
     */
    removePrefix(path) {
        // 第一步：检测并移除语言前缀（格式：/zh_CN, /fr_BE 等）
        // 语言前缀可能在路径开头（/zh_CN/odoo/settings）或在 /odoo 之后（/odoo/zh_CN/settings）
        let langPrefix = "";
        let pathWithoutLang = path;
        
        // 检查路径开头是否有语言前缀
        const langPrefixAtStart = path.match(/^\/([a-z]{2}(?:_[A-Z]{2})?)(?:\/|$)/i);
        if (langPrefixAtStart) {
            langPrefix = langPrefixAtStart[0];
            pathWithoutLang = path.slice(langPrefix.length);
        }
        
        // 如果开头没有语言前缀，检查 /odoo 之后是否有语言前缀
        if (!langPrefix && pathWithoutLang.startsWith('/odoo/')) {
            const langPrefixAfterOdoo = pathWithoutLang.match(/^\/odoo\/([a-z]{2}(?:_[A-Z]{2})?)(?:\/|$)/i);
            if (langPrefixAfterOdoo) {
                langPrefix = '/' + langPrefixAfterOdoo[1];
                // 移除 /odoo/zh_CN，保留后续路径
                pathWithoutLang = pathWithoutLang.replace(`/odoo${langPrefix}`, '/odoo');
            }
        }
        
        // 第二步：检查并移除 /odoo 前缀
        if (this.shouldRemovePrefix(pathWithoutLang)) {
            // 特殊处理：/odoo 根路径映射到 /
            if (pathWithoutLang === '/odoo') {
                return langPrefix ? langPrefix + '/' : '/';
            }
            const pathWithoutOdoo = pathWithoutLang.replace('/odoo', '');
            // 如果原路径有语言前缀，在结果前加上语言前缀；否则直接返回去掉 /odoo 后的路径
            return langPrefix ? langPrefix + pathWithoutOdoo : pathWithoutOdoo;
        }
        
        // 如果没有 /odoo 前缀，返回去掉语言前缀后的路径（如果有语言前缀）
        return pathWithoutLang;
    },
    
    /**
     * 添加 /odoo 前缀（用于回退）
     */
    addPrefix(path) {
        if (!path.startsWith('/odoo') && 
            !path.startsWith('/web') && 
            !path.startsWith('/static') &&
            path !== '/') {
            return '/odoo' + path;
        }
        return path;
    },
};

