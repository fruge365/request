import request, { createRequest } from './request.js';

// 1. 使用默认实例
async function getUserInfo() {
  try {
    const response = await request.get('/user/info');
    console.log('用户信息:', response);
    return response;
  } catch (error) {
    console.error('获取用户信息失败:', error.message);
  }
}

// 2. 创建自定义配置的实例
const customRequest = createRequest({
  proxyURL: 'https://api.example.com',
  timeout: 10000,
  token: 'your-custom-token'
});

async function getCustomData() {
  try {
    const response = await customRequest.post('/data', {
      name: 'test',
      type: 'example'
    });
    return response;
  } catch (error) {
    console.error('请求失败:', error.message);
  }
}

// 3. 动态传入token和headers
async function getProtectedData() {
  try {
    const response = await request.get('/protected', {
      token: 'dynamic-token-here',
      headers: {
        'X-Custom-Header': 'custom-value',
        'Accept-Language': 'zh-CN'
      }
    });
    return response;
  } catch (error) {
    console.error('获取受保护数据失败:', error.message);
  }
}

// 4. 不同环境的配置示例
const devRequest = createRequest({
  proxyURL: 'http://localhost:3000/api',
  timeout: 8000,
  enableLog: true  // 开发环境开启日志
});

const prodRequest = createRequest({
  proxyURL: 'https://prod-api.example.com',
  timeout: 5000,
  enableLog: false  // 生产环境关闭日志
});

export {
  getUserInfo,
  getCustomData,
  getProtectedData,
  devRequest,
  prodRequest
};