// 固定配置（从代码中读取）
const FIXED_CONFIG = {
  envid: 'happiness-center-8fj7tu8e3b8ffdc',
  owner: '1839560857009676290',
  category: 'news'
};

// 加载保存的小程序配置
async function loadAppConfig() {
  const result = await chrome.storage.sync.get(['appid', 'appSecret']);
  return {
    appid: result.appid || '',
    appSecret: result.appSecret || ''
  };
}

// 保存小程序配置
async function saveAppConfig(appid, appSecret) {
  await chrome.storage.sync.set({ appid, appSecret });
}

// 获取完整配置
async function getFullConfig() {
  const appConfig = await loadAppConfig();
  return {
    ...FIXED_CONFIG,
    ...appConfig
  };
}

// 显示状态消息
function showStatus(message, type = 'success') {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
  
  if (type === 'success' || type === 'error') {
    setTimeout(() => {
      statusEl.className = 'status';
    }, 3000);
  }
}

// 设置弹窗相关
const settingsModal = document.getElementById('settingsModal');
const settingsButton = document.getElementById('settingsButton');
const closeModal = document.getElementById('closeModal');
const saveSettingsButton = document.getElementById('saveSettings');

// 打开设置弹窗
settingsButton.addEventListener('click', async () => {
  const appConfig = await loadAppConfig();
  document.getElementById('modalAppid').value = appConfig.appid || '';
  document.getElementById('modalAppSecret').value = appConfig.appSecret || '';
  settingsModal.classList.add('show');
});

// 关闭设置弹窗
closeModal.addEventListener('click', () => {
  settingsModal.classList.remove('show');
});

// 点击遮罩层关闭
settingsModal.addEventListener('click', (e) => {
  if (e.target === settingsModal) {
    settingsModal.classList.remove('show');
  }
});

// 保存设置
saveSettingsButton.addEventListener('click', async () => {
  const appid = document.getElementById('modalAppid').value.trim();
  const appSecret = document.getElementById('modalAppSecret').value.trim();

  if (!appid || !appSecret) {
    showStatus('请填写完整的小程序配置信息', 'error');
    return;
  }

  await saveAppConfig(appid, appSecret);
  settingsModal.classList.remove('show');
  showStatus('配置已保存', 'success');
});

// 同步按钮点击事件
document.getElementById('syncButton').addEventListener('click', async () => {
  const button = document.getElementById('syncButton');
  button.disabled = true;
  showStatus('正在提取页面内容...', 'loading');

  try {
    // 获取完整配置
    const config = await getFullConfig();

    // 验证小程序配置
    if (!config.appid || !config.appSecret) {
      throw new Error('请先配置小程序信息（点击右上角⚙️设置）');
    }

    // 获取当前标签页
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      throw new Error('无法获取当前标签页');
    }

    // 验证是否有活动名称
    const activityResult = await chrome.tabs.sendMessage(tab.id, { action: 'getActivityName' });
    if (!activityResult || !activityResult.success || !activityResult.data.activityName) {
      throw new Error('未找到文章标题（#activity-name），无法同步');
    }

    // 注入内容脚本并提取页面数据
    showStatus('正在提取页面内容...', 'loading');
    
    const result = await chrome.tabs.sendMessage(tab.id, { action: 'extractContent' });
    
    if (!result || !result.success) {
      throw new Error(result?.error || '提取页面内容失败');
    }

    const pageData = result.data;

    // 处理日期格式
    let createdAt = Date.now();
    let updatedAt = createdAt;
    
    if (pageData.publishTime) {
      // 尝试解析日期格式：2025年04月01日 10:30
      const dateMatch = pageData.publishTime.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2}):(\d{1,2})/);
      if (dateMatch) {
        const [, year, month, day, hour, minute] = dateMatch;
        createdAt = new Date(year, month - 1, day, hour, minute).getTime();
        updatedAt = createdAt;
      }
    }

    // 构建文章对象
    const article = {
      title: pageData.title || '',
      summary: pageData.summary || '',
      cover_image: pageData.cover_image || '',
      content: pageData.content || '',
      owner: config.owner,
      _openid: config.owner,
      category: config.category,
      createdAt,
      updatedAt,
      createBy: config.owner,
      updateBy: config.owner
    };

    // 调用云函数
    showStatus('正在同步到小程序...', 'loading');
    
    const response = await chrome.runtime.sendMessage({
      action: 'callCloudFunc',
      config,
      data: {
        method: 'upsert_article',
        article: JSON.stringify(article)
      }
    });

    if (response.error) {
      throw new Error(response.error);
    }

    const result_data = JSON.parse(response.resp_data);
    console.log(result_data);
    showStatus(`同步成功！`, 'success');
    
  } catch (error) {
    console.error('同步失败:', error);
    showStatus(`同步失败: ${error.message}`, 'error');
  } finally {
    // 重新检查是否有活动名称，如果没有则保持按钮禁用
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab) {
        const activityResult = await chrome.tabs.sendMessage(tab.id, { action: 'getActivityName' });
        if (activityResult && activityResult.success && activityResult.data.activityName) {
          button.disabled = false;
        } else {
          button.disabled = true;
        }
      } else {
        button.disabled = true;
      }
    } catch (e) {
      // 如果检查失败，保持按钮禁用
      button.disabled = true;
    }
  }
});

// 获取并显示文章标题
async function loadArticleTitle() {
  const syncButton = document.getElementById('syncButton');
  
  try {
    // 获取当前标签页
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      syncButton.disabled = true;
      return;
    }

    // 获取活动名称
    const result = await chrome.tabs.sendMessage(tab.id, { action: 'getActivityName' });
    
    if (result && result.success && result.data.activityName) {
      const activityName = result.data.activityName;
      const articleInfoEl = document.getElementById('articleInfo');
      const articleTitleEl = document.getElementById('articleTitle');
      
      articleTitleEl.textContent = `同步文章【${activityName}】到小程序`;
      articleInfoEl.style.display = 'block';
      // 启用按钮
      syncButton.disabled = false;
    } else {
      // 如果没有找到活动名称，隐藏信息区域并禁用按钮
      document.getElementById('articleInfo').style.display = 'none';
      syncButton.disabled = true;
      showStatus('未找到文章标题（#activity-name），无法同步', 'error');
    }
  } catch (error) {
    console.error('获取文章标题失败:', error);
    // 出错时隐藏信息区域并禁用按钮
    document.getElementById('articleInfo').style.display = 'none';
    syncButton.disabled = true;
    showStatus('获取文章标题失败，无法同步', 'error');
  }
}

// 页面加载时检查配置并获取文章标题
(async () => {
  // 初始状态禁用按钮，等待获取到标题后再启用
  const syncButton = document.getElementById('syncButton');
  syncButton.disabled = true;
  
  const config = await getFullConfig();
  if (!config.appid || !config.appSecret) {
    showStatus('请先配置小程序信息（点击右上角⚙️设置）', 'error');
  }
  
  // 加载文章标题（如果获取到标题，会自动启用按钮）
  await loadArticleTitle();
})();

