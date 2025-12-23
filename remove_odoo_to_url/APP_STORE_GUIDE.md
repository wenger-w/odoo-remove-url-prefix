# Odoo 应用商店上架指南

## 📋 上架要求说明

### 1. 存储库结构要求

**要求**：存储库根目录下每个应用/主题都有一个文件夹

**含义**：
- 你的 Git 仓库根目录应该**直接包含**模块文件夹
- ❌ **错误结构**：`仓库根目录/third_party_addons/remove_odoo_to_url/`
- ✅ **正确结构**：`仓库根目录/remove_odoo_to_url/`

**当前情况**：
你的模块现在在 `third_party_addons/remove_odoo_to_url/`，需要创建一个独立的 Git 仓库。

---

### 2. Git 分支命名要求

**要求**：您可以通过在仓库 URL 的末尾添加 `#branch_name` 来指定 Git 仓库的分支名称

**含义**：
- 在 Odoo 应用商店提交时，仓库 URL 格式为：`https://github.com/用户名/仓库名#分支名`
- 例如：`https://github.com/wenger/remove_odoo_to_url#19.0`

---

### 3. 分支名称与版本匹配

**要求**：分支名称与你的模块所属的系列名称完全匹配，例如 `#8.0` 代表版本 8.0

**含义**：
- 分支名必须对应 Odoo 版本号
- 你的模块适用于 **Odoo 19.0**，所以分支名应该是 `19.0`
- 如果支持多个版本，需要创建多个分支：
  - `19.0` 分支 → 适用于 Odoo 19.0
  - `18.0` 分支 → 适用于 Odoo 18.0（如果需要）

---

## 🚀 上架步骤

### 步骤 1：创建独立的 Git 仓库

1. **在 GitHub/GitLab 等平台创建新仓库**
   - 仓库名建议：`remove_odoo_to_url` 或 `odoo-remove-url-prefix`
   - 设置为公开（Public）仓库

2. **准备模块文件**
   ```bash
   # 创建临时目录
   mkdir remove_odoo_to_url_repo
   cd remove_odoo_to_url_repo
   
   # 复制模块文件（从 third_party_addons/remove_odoo_to_url/）
   # Windows PowerShell:
   Copy-Item -Path "..\third_party_addons\remove_odoo_to_url\*" -Destination "." -Recurse
   ```

3. **初始化 Git 仓库**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Remove Odoo URL Prefix module v1.0.2"
   ```

---

### 步骤 2：创建版本分支

1. **创建 19.0 分支**（因为你的模块适用于 Odoo 19.0）
   ```bash
   git checkout -b 19.0
   git push -u origin 19.0
   ```

2. **如果需要支持其他版本**（如 18.0）
   ```bash
   git checkout -b 18.0
   # 可能需要调整代码以兼容 18.0
   git push -u origin 18.0
   ```

---

### 步骤 3：在 Odoo 应用商店提交

1. **访问 Odoo 应用商店**
   - 登录：https://apps.odoo.com/
   - 进入"我的应用"或"提交应用"

2. **填写应用信息**
   - **仓库 URL**：`https://github.com/你的用户名/remove_odoo_to_url#19.0`
     - ⚠️ **重要**：URL 末尾必须包含 `#19.0` 指定分支
   - **应用名称**：Remove Odoo URL Prefix
   - **版本**：1.0.2
   - **价格**：$3.00 USD
   - **支持邮箱**：wang1286776205@163.com

3. **验证模块信息**
   - 确保 `__manifest__.py` 中的所有字段都是英文
   - 确保描述清晰完整
   - 确保许可证为 LGPL-3

---

## 📁 正确的仓库结构示例

```
remove_odoo_to_url/          ← Git 仓库根目录
├── __init__.py
├── __manifest__.py
├── README.md
├── LICENSE
├── controllers/
│   ├── __init__.py
│   └── main.py
├── static/
│   └── src/
│       └── js/
│           ├── route_mapping.js
│           ├── router_patch.js
│           ├── navbar_patch.js
│           ├── menu_helpers_patch.js
│           └── click_handler_patch.js
└── views/
```

---

## ✅ 检查清单

在上架前，请确认：

- [ ] Git 仓库根目录直接包含模块文件夹（不是嵌套在 third_party_addons 中）
- [ ] 创建了 `19.0` 分支（对应 Odoo 19.0）
- [ ] `__manifest__.py` 中所有描述字段都是英文
- [ ] 仓库 URL 格式正确：`https://github.com/用户名/仓库名#19.0`
- [ ] 模块可以正常安装和运行
- [ ] 许可证文件存在（LGPL-3）
- [ ] README.md 文件存在（可选，但建议有）

---

## 🔗 相关链接

- Odoo 应用商店：https://apps.odoo.com/
- Odoo 开发者文档：https://www.odoo.com/documentation/
- Git 分支管理：https://git-scm.com/book/

---

## 💡 提示

1. **多版本支持**：如果将来需要支持 Odoo 20.0，只需创建 `20.0` 分支并推送代码
2. **版本更新**：更新模块时，修改 `__manifest__.py` 中的版本号，然后提交到对应分支
3. **测试**：在提交到应用商店前，确保在不同环境下测试模块功能

