#!/bin/bash

# Chrome 插件打包脚本
# 使用方法: ./scripts/package.sh 或从项目根目录运行

# 获取脚本所在目录的父目录（项目根目录）
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

cd "${PROJECT_ROOT}"

PLUGIN_NAME="happycenter-article-plugin"
VERSION=$(grep '"version"' manifest.json | cut -d'"' -f4)
OUTPUT_DIR="${PROJECT_ROOT}/output"
OUTPUT_FILE="${OUTPUT_DIR}/${PLUGIN_NAME}-v${VERSION}.zip"

# 创建输出目录
mkdir -p "${OUTPUT_DIR}"

echo "开始打包 Chrome 插件..."
echo "版本: ${VERSION}"
echo "输出文件: ${OUTPUT_FILE}"

# 创建临时目录
TEMP_DIR=$(mktemp -d)
PLUGIN_DIR="${TEMP_DIR}/${PLUGIN_NAME}"

# 创建插件目录
mkdir -p "${PLUGIN_DIR}"

# 复制必需的文件
echo "复制文件..."
cp manifest.json "${PLUGIN_DIR}/"
cp popup.html "${PLUGIN_DIR}/"
cp popup.js "${PLUGIN_DIR}/"
cp content.js "${PLUGIN_DIR}/"
cp background.js "${PLUGIN_DIR}/"
cp -r icons "${PLUGIN_DIR}/" 2>/dev/null || true

# 进入临时目录并打包
cd "${TEMP_DIR}"
TEMP_ZIP="${TEMP_DIR}/${PLUGIN_NAME}-v${VERSION}.zip"
zip -r "${TEMP_ZIP}" "${PLUGIN_NAME}" -x "*.DS_Store" "*.git*"

# 移动打包文件到输出目录
mv "${TEMP_ZIP}" "${OUTPUT_FILE}"

# 清理临时目录
rm -rf "${TEMP_DIR}"

echo "打包完成！"
echo "插件文件: ${OUTPUT_FILE}"
echo ""
echo "安装方法："
echo "1. 打开 Chrome 浏览器，进入 chrome://extensions/"
echo "2. 启用'开发者模式'"
echo "3. 点击'加载已解压的扩展程序'，选择解压后的文件夹"
echo "   或者点击'打包扩展程序'，选择 output/${PLUGIN_NAME}-v${VERSION}.zip"

