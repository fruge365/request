const axios = require('axios');

// 默认配置
const defaultConfig = {
  baseURL: process.env.VUE_APP_BASE_API || '/api',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
};

// 状态码映射
const statusMessages = {
  200: '请求成功',
  201: '创建成功',
  204: '删除成功',
  400: '请求参数错误',
  401: '未授权，请重新登录',
  403: '拒绝访问',
  404: '请求的资源不存在',
  405: '请求方法不允许',
  408: '请求超时',
  409: '数据冲突',
  422: '数据验证失败',
  429: '请求过于频繁',
  500: '服务器内部错误',
  502: '网关错误',
  503: '服务不可用',
  504: '网关超时'
};

// 创建请求实例
function createRequest(config = {}) {
  const { 
    enableLog = false, 
    proxyURL, 
    tokenKey = 'token',
    tokenPrefix = 'Bearer',
    enableCancel = true,
    successCode = 200,
    onUnauthorized,
    ...axiosConfig 
  } = config;
  
  const instance = axios.create({
    ...defaultConfig,
    ...axiosConfig,
    baseURL: proxyURL || axiosConfig.baseURL || defaultConfig.baseURL,
    headers: {
      ...defaultConfig.headers,
      ...axiosConfig.headers
    }
  });

  let cancelTokens = {};

  // 请求拦截器
  instance.interceptors.request.use(
    (config) => {
      // 合并自定义headers
      if (config.headers) {
        config.headers = { ...config.headers, ...config.headers };
      }
      
      // 添加token
      const token = config.token || 
        (typeof localStorage !== 'undefined' ? localStorage.getItem(tokenKey) : null) || 
        (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(tokenKey) : null);
      if (token) {
        config.headers['Authorization'] = `${tokenPrefix} ${token}`;
      }

      // 取消重复请求
      const shouldCancel = config.enableCancel !== undefined ? config.enableCancel : enableCancel;
      if (shouldCancel) {
        const requestKey = `${config.method}_${config.url}`;
        if (cancelTokens[requestKey]) {
          cancelTokens[requestKey].cancel('重复请求被取消');
          delete cancelTokens[requestKey];
        }
        cancelTokens[requestKey] = axios.CancelToken.source();
        config.cancelToken = cancelTokens[requestKey].token;
      }

      return config;
    },
    (error) => {
      if (enableLog) console.error('请求拦截器错误:', error);
      return Promise.reject(error);
    }
  );

  // 响应拦截器
  instance.interceptors.response.use(
    (response) => {
      const { status, data } = response;
      
      // 清理对应的取消token
      const requestKey = `${response.config.method}_${response.config.url}`;
      delete cancelTokens[requestKey];

      // 处理业务状态码
      const currentSuccessCode = response.config.successCode !== undefined ? response.config.successCode : successCode;
      
      if (data && data.code !== undefined) {
        let isSuccess = false;
        
        if (Array.isArray(currentSuccessCode)) {
          // 支持多个成功状态码
          isSuccess = currentSuccessCode.includes(data.code);
        } else {
          // 单个成功状态码
          isSuccess = data.code === currentSuccessCode;
        }
        
        if (!isSuccess) {
          const errorMsg = data.msg || data.message || '请求失败';
          if (enableLog) console.error(`业务错误 [${data.code}]:`, errorMsg);
          return Promise.reject(new Error(errorMsg));
        }
      }

      return data || response;
    },
    (error) => {
      // 处理HTTP状态码错误
      if (error.response) {
        const { status, statusText } = error.response;
        const message = statusMessages[status] || statusText || '请求失败';
        if (enableLog) console.error(`HTTP错误 [${status}]:`, message);
        
        // 特殊处理401未授权
        if (status === 401) {
          if (typeof localStorage !== 'undefined') localStorage.removeItem(tokenKey);
          if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(tokenKey);
          if (onUnauthorized && typeof onUnauthorized === 'function') {
            onUnauthorized();
          }
        }
      } else if (error.request) {
        // 网络错误
        if (enableLog) console.error('网络错误:', error.message);
      } else if (axios.isCancel(error)) {
        if (enableLog) console.log('请求被取消:', error.message);
        return Promise.reject(error);
      } else {
        if (enableLog) console.error('请求配置错误:', error.message);
      }

      return Promise.reject(error);
    }
  );

  return instance;
}

// 默认实例
const request = createRequest();

// 导出
module.exports = request;
module.exports.createRequest = createRequest;
module.exports.default = request;