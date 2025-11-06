# 文章同步到小程序 Chrome 插件

这是一个 Chrome 浏览器插件，用于简化爬虫爬取流程，将网页文章内容同步到小程序。

## 功能特性

- 🚀 一键提取页面内容（标题、发布时间、封面图、正文、摘要）
- ☁️ 直接调用微信云函数同步文章
- 💾 自动保存配置信息
- 🎨 简洁美观的用户界面

## 打包插件

### 方法一：使用打包脚本（推荐）

**macOS/Linux:**
```bash
./scripts/package.sh
```

**Windows:**
```cmd
scripts\package.bat
```

打包完成后会在 `output/` 文件夹中生成 `happycenter-article-plugin-v1.0.0.zip` 文件。

### 方法二：手动打包

1. 选择以下必需文件和文件夹：
   - `manifest.json`
   - `popup.html`
   - `popup.js`
   - `content.js`
   - `background.js`
   - `icons/` 文件夹（包含所有图标文件）

2. 将这些文件和文件夹压缩成 ZIP 格式（保持文件夹结构）

3. 重命名为 `happycenter-article-plugin-v1.0.0.zip`

## 安装步骤

### 方式一：加载已解压的扩展程序（开发模式）

1. 打开 Chrome 浏览器，进入扩展程序管理页面：
   - 地址栏输入 `chrome://extensions/`
   - 或者：菜单 → 更多工具 → 扩展程序

2. 启用"开发者模式"（右上角开关）

3. 点击"加载已解压的扩展程序"

4. 选择本项目的文件夹（或解压后的插件文件夹）

5. 插件安装完成！

### 方式二：打包扩展程序（生产环境）

1. 按照上述方法打包插件，得到 `.zip` 文件

2. 打开 Chrome 浏览器，进入 `chrome://extensions/`

3. 启用"开发者模式"

4. 点击"打包扩展程序"

5. 选择项目根目录作为扩展程序根目录

6. 选择私钥文件（首次打包留空，会自动生成）

7. 点击"打包扩展程序"，会生成 `.crx` 文件

**注意：** `.crx` 文件可以直接分发给其他用户安装，但需要用户手动拖拽到 Chrome 扩展程序页面进行安装。

## 使用方法

1. 在浏览器中打开要爬取的页面（如微信公众号文章）

2. 点击浏览器工具栏中的插件图标

3. 在弹窗中填写云函数配置信息：
   - **环境ID (envid)**: 微信云开发环境ID
   - **小程序 AppID**: 小程序的应用ID
   - **小程序 AppSecret**: 小程序的密钥
   - **Owner ID**: 文章所有者ID（默认：1839560857009676290）
   - **分类 (category)**: 文章分类（默认：news）

4. 点击"同步到小程序"按钮

5. 等待同步完成，会显示成功或失败的消息

## 配置说明

插件会自动保存您填写的配置信息，下次使用时无需重新填写。

## 支持的内容提取

插件会自动识别以下内容：

- **标题**: 优先提取微信公众号标题，其次提取页面 `<h1>` 或页面标题
- **发布时间**: 优先提取微信公众号发布时间，其次提取页面中的时间元素
- **封面图**: 优先提取 Open Graph 图片，其次提取页面第一张图片
- **正文内容**: 优先提取微信公众号正文，其次提取 `<article>`、`.content` 或 `main` 元素
- **摘要**: 自动提取正文前100个字符作为摘要

## 技术实现

- **Manifest V3**: 使用最新的 Chrome 扩展程序规范
- **Content Script**: 在页面中注入脚本提取内容
- **Background Service Worker**: 处理云函数调用
- **Chrome Storage API**: 保存用户配置

## 文件结构

```
happycenter-article-plugin/
├── manifest.json       # 插件配置文件
├── popup.html         # 插件弹窗界面
├── popup.js           # 弹窗逻辑
├── content.js         # 内容提取脚本
├── background.js      # 后台服务脚本
├── icons/             # 插件图标文件夹
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── scripts/           # 打包脚本
│   ├── package.sh     # macOS/Linux 打包脚本
│   └── package.bat    # Windows 打包脚本
├── output/            # 打包产出物目录（自动生成，已加入 .gitignore）
│   └── *.zip         # 打包生成的插件文件
└── README.md          # 说明文档
```

## 注意事项

1. 首次使用需要填写完整的云函数配置信息
2. 确保网络连接正常，能够访问微信 API
3. 插件需要访问 `https://api.weixin.qq.com/*` 域名
4. 建议在微信公众号文章页面使用，提取效果最佳

## 开发参考

本插件参考了以下项目的实现：
- `/Users/aqiu/projects/happycenter-articles/main.js` - 页面内容提取逻辑
- `/Users/aqiu/projects/happycenter-articles/cloudfunction.js` - 云函数调用逻辑

## 许可证

ISC

