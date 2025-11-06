// 提取页面内容
function extractPageContent() {
  try {
    // 提取标题 - 优先使用微信公众号的标题选择器
    const title =
      document.querySelector('.rich_media_title')?.textContent?.trim() ||
      document.querySelector('h1')?.textContent?.trim() ||
      document.title ||
      '';

    // 提取发布时间
    const publishTime =
      document.querySelector('#publish_time')?.textContent?.trim() ||
      document.querySelector('[class*="time"]')?.textContent?.trim() ||
      document.querySelector('time')?.textContent?.trim() ||
      '';

    // 提取封面图
    const cover_image =
      document.querySelector('meta[property="og:image"]')?.getAttribute('content') ||
      document.querySelector('meta[name="twitter:image"]')?.getAttribute('content') ||
      document.querySelector('img')?.src ||
      '';

    // 提取内容 - 优先使用微信公众号的内容选择器
    let content = '';
    const contentElement = 
      document.querySelector('.rich_media_content') ||
      document.querySelector('article') ||
      document.querySelector('.content') ||
      document.querySelector('main') ||
      document.body;

    if (contentElement) {
      content = contentElement.innerHTML || '';
      // 处理懒加载图片：将 data-src 转换为 src
      content = content.replace(/<img[^>]*data-src="([^"]*)"[^>]*>/g, '<img src="$1" />');
    }

    // 提取摘要（前100个字符）
    const summary =
      contentElement?.textContent?.substring(0, 100)?.trim() ||
      document.querySelector('meta[name="description"]')?.getAttribute('content') ||
      '';

    return {
      success: true,
      data: {
        title,
        publishTime,
        cover_image,
        content,
        summary
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// 获取活动名称
function getActivityName() {
  try {
    const activityNameElement = document.querySelector('#activity-name');
    const activityName = activityNameElement?.textContent?.trim() || '';
    return {
      success: true,
      data: {
        activityName
      }
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractContent') {
    const result = extractPageContent();
    sendResponse(result);
    return true; // 保持消息通道开放以支持异步响应
  }
  if (request.action === 'getActivityName') {
    const result = getActivityName();
    sendResponse(result);
    return true; // 保持消息通道开放以支持异步响应
  }
});

