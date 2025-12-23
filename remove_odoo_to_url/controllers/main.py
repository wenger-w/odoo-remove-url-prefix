# -*- coding: utf-8 -*-

from odoo import http
from odoo.http import request, route
from odoo.addons.web.controllers.home import Home


class HomeController(Home):
    """
    扩展 Home 控制器，处理没有 /odoo 前缀的路径
    将 /settings 等路径重定向到 /odoo/settings，然后由 web_client 处理
    """
    
    @route(['/<path:subpath>'], type='http', auth="none", methods=['GET'])
    def redirect_to_odoo(self, subpath=None, **kw):
        """
        入口控制器：
        - 对于系统路径（/web, /odoo, /static, /website, /api, /scoped_app）保持原行为
        - 对于其它业务路径（如 /discuss, /settings），直接调用父类 web_client，
          返回同样的 Web 客户端 HTML，但保持原始 URL，不做 HTTP 重定向
        """
        # 没有子路径时，复用原来的 index 行为（重定向到 /odoo）
        if not subpath:
            return super().index(**kw)
        
        # 第一个路径段，用于判断是否为系统路径
        first_part = subpath.split('/')[0]
        excluded_paths = {'web', 'static', 'website', 'api', 'odoo', 'scoped_app'}

        # 系统路径：仍然走原有 web_client 逻辑
        if first_part in excluded_paths:
            return super().web_client(s_action=None, **kw)

        # 普通业务路径（如 /discuss、/settings）：
        # 不做 301/307 重定向，直接复用 web_client 的渲染逻辑，
        # 这样浏览器地址栏始终保持短路径，不会闪现 /odoo/xxx。
        return super().web_client(s_action=None, **kw)

