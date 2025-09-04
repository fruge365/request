import { createRequest } from './request.js';

// 高级配置示例
const advancedRequest = createRequest({
  proxyURL: 'https://api.example.com',
  timeout: 8000,
  enableLog: true,
  
  // Token相关配置
  tokenKey: 'access_token',        // 自定义token存储key
  tokenPrefix: 'Token',            // 自定义token前缀（默认Bearer）
  
  // 业务配置
  successCode: 0,                  // 自定义成功状态码（默认200）
  enableCancel: false,             // 禁用重复请求取消功能
  
  // 401处理回调
  onUnauthorized: () => {
    console.log('用户未授权，跳转登录页');
    window.location.href = '/login';
  },
  
  // 自定义headers
  headers: {
    'X-API-Version': 'v2',
    'Accept-Language': 'zh-CN'
  }
});

// 使用示例
async function testAdvancedRequest() {
  try {
    // 这个请求会使用 Token xxx 而不是 Bearer xxx
    const response = await advancedRequest.get('/user/info');
    console.log('用户信息:', response);
  } catch (error) {
    console.error('请求失败:', error.message);
  }
}

// 不同场景的配置
const configs = {
  // 微信小程序场景
  wechat: createRequest({
    tokenKey: 'wx_token',
    tokenPrefix: 'WX-Token',
    successCode: 0,
    onUnauthorized: () => {
      wx.navigateTo({ url: '/pages/login/login' });
    }
  }),
  
  // 后台管理系统
  admin: createRequest({
    proxyURL: '/admin-api',
    tokenKey: 'admin_token',
    enableLog: process.env.NODE_ENV === 'development',
    onUnauthorized: () => {
      localStorage.clear();
      location.reload();
    }
  }),
  
  // 第三方API调用
  thirdParty: createRequest({
    proxyURL: 'https://third-party-api.com',
    tokenKey: 'api_key',
    tokenPrefix: 'ApiKey',
    enableCancel: false,  // 第三方API不需要取消重复请求
    successCode: 'success' // 某些API返回字符串状态
  })
};

export { advancedRequest, configs };