# -*- coding: utf-8 -*-
{
    'name': 'Remove Odoo URL Prefix',
    'version': '1.0.2',
    'category': 'Website',
    'summary': 'Remove /odoo prefix from URLs in web client',
    'description': """
Remove Odoo URL Prefix Module
=============================

This module removes the /odoo prefix from URLs in the Odoo web client, making URLs cleaner and more user-friendly.

Features:
- Removes /odoo prefix from all action URLs (e.g., /odoo/sales -> /sales)
- Automatically supports all modules without manual configuration
- Smart fallback mechanism for compatibility
- Preserves special paths like /web, /static, etc.
- Works seamlessly with all Odoo modules

Examples:
- /odoo/sales -> /sales
- /odoo/sales/new -> /sales/new
- /odoo/purchase/123 -> /purchase/123
- /odoo -> /

Note: Special system paths like /web, /static, /website are preserved.
    """,
    'author': 'WENGER.W',
    'website': '',
    'maintainer': 'WENGER.W',
    
    # App Store required fields
    'price': 3.0,  # Price: $3 USD
    'currency': 'USD',
    'support': 'wang1286776205@163.com',  # Support email (leave empty for no support)
    
    # Dependencies
    'depends': [
        'web',
    ],
    
    # Data files
    'data': [
    ],
    
    # Assets
    'assets': {
        # Load JS patches to remove /odoo prefix
        'web.assets_backend': [
            'remove_odoo_to_url/static/src/js/route_mapping.js',
            'remove_odoo_to_url/static/src/js/router_patch.js',
            'remove_odoo_to_url/static/src/js/navbar_patch.js',
            'remove_odoo_to_url/static/src/js/menu_helpers_patch.js',
            'remove_odoo_to_url/static/src/js/click_handler_patch.js',
        ],
    },
    
    'installable': True,
    'auto_install': False,
    'application': False,
    'license': 'LGPL-3',
    
    # App Store optional fields
    # 应用商店展示图片配置说明：
    # 1. icon.png - 应用图标（推荐尺寸：512x512 像素）
    # 2. banner.png - 横幅图片（推荐尺寸：1000x200 或 1000x400 像素）
    # 3. screenshot_*.png - 功能截图（推荐尺寸：1920x1080 像素）
    # 详细说明请查看：static/description/README_IMAGES.md
    'images': [
        # 图片准备好后，取消注释以下行并添加图片路径
        # 'static/description/banner.png',      # 横幅图片（第一张会作为横幅）
        # 'static/description/icon.png',        # 应用图标
        'static/description/screenshot_1.png', # 功能截图1
        'static/description/screenshot_2.png', # 功能截图2
    ],
}

