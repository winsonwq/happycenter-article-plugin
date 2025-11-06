// 云服务配置缓存
let cachedAccessToken = null;
let expiresIn = 0;

// 获取 Access Token
async function getAccessToken(appid, appSecret) {
  // 如果 token 未过期，直接返回缓存的 token
  if (expiresIn - Date.now() / 1000 > 0 && cachedAccessToken) {
    return cachedAccessToken;
  }

  try {
    const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${appid}&secret=${appSecret}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.errcode) {
      throw new Error(`获取 Access Token 失败: ${data.errmsg || data.errcode}`);
    }

    cachedAccessToken = data.access_token;
    expiresIn = data.expires_in + Date.now() / 1000;

    return data.access_token;
  } catch (error) {
    console.error('获取 Access Token 错误:', error);
    throw error;
  }
}

// 调用云函数
async function callCloudFunc(envid, name, data, appid, appSecret) {
  try {
    const accessToken = await getAccessToken(appid, appSecret);
    const url = `https://api.weixin.qq.com/tcb/invokecloudfunction?access_token=${accessToken}&env=${envid}&name=${name}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (result.errcode && result.errcode !== 0) {
      throw new Error(`云函数调用失败: ${result.errmsg || result.errcode}`);
    }

    return result;
  } catch (error) {
    console.error('调用云函数错误:', error);
    throw error;
  }
}

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'callCloudFunc') {
    const { config, data } = request;
    
    callCloudFunc(config.envid, 'tools', data, config.appid, config.appSecret)
      .then(result => {
        sendResponse(result);
      })
      .catch(error => {
        sendResponse({ error: error.message });
      });

    return true; // 保持消息通道开放以支持异步响应
  }
});

