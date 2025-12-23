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
    'images': [
        # Add App Store screenshot paths (need to create screenshot files)
        # 'static/description/banner.png',
        # 'static/description/icon.png',
    ],
}

