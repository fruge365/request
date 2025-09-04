# 📦 Request 封装工具

基于 axios 封装的请求工具，支持动态配置、自动 token 处理、错误拦截等功能。

## 🚀 安装

```bash
npm install request-fruge365
```

或者

```bash
yarn add request-fruge365
```

## ✨ 功能特性

- 🔄 **自动 Token 处理** - 自动从 localStorage/sessionStorage 读取 token，401 时自动清除
- 🚫 **重复请求取消** - 自动取消相同的重复请求，避免重复提交
- 🛡️ **完整错误处理** - HTTP 状态码映射、业务状态码处理、网络错误处理
- ⚙️ **灵活配置** - 支持实例级和请求级配置，动态传入参数
- 🔧 **多场景适配** - 支持 Web、小程序、Node.js 等不同环境
- 📝 **TypeScript 支持** - 完整的类型定义，开发体验更好

## 📖 正常使用

### 基础用法

```javascript
import request from 'request-fruge365';

// GET 请求
const users = await request({
  url: '/api/users',
  method: 'get',
  params: { page: 1, size: 10 }
});

// POST 请求
const result = await request({
  url: '/api/users',
  method: 'post',
  data: { name: 'test', age: 25 }
});

// PUT 请求
const updateResult = await request({
  url: '/api/users/1',
  method: 'put',
  data: { name: 'updated' }
});

// DELETE 请求
const deleteResult = await request({
  url: '/api/users/1',
  method: 'delete'
});
```

### 自定义配置

```javascript
import { createRequest } from 'request-fruge365';

// 创建自定义实例
const api = createRequest({
  proxyURL: 'https://api.example.com',
  timeout: 10000,
  enableLog: true,
  tokenKey: 'access_token',
  tokenPrefix: 'Bearer',
  successCode: 200,
  onUnauthorized: () => {
    window.location.href = '/login';
  },
  headers: {
    'X-API-Version': 'v1'
  }
});

// 使用自定义实例
const users = await api({
  url: '/users',
  method: 'get'
});
```

## ⚙️ 配置参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `proxyURL` | string | `/api` | 接口代理地址 |
| `timeout` | number | `5000` | 请求超时时间(ms) |
| `enableLog` | boolean | `false` | 是否打印错误日志 |
| `tokenKey` | string | `'token'` | token 存储键名 |
| `tokenPrefix` | string | `'Bearer'` | token 前缀 |
| `enableCancel` | boolean | `true` | 是否启用重复请求取消 |
| `successCode` | number/array | `200` | 业务成功状态码 |
| `onUnauthorized` | function | - | 401 未授权回调 |
| `headers` | object | - | 自定义请求头 |

### 配置使用示例

```javascript
// 1. 自定义 token 和 headers
const result = await request({
  url: '/api/protected',
  method: 'get',
  token: 'custom-jwt-token',
  headers: {
    'X-Request-ID': 'unique-123',
    'Accept-Language': 'zh-CN'
  }
});

// 2. 设置超时和取消重复请求
const result = await request({
  url: '/api/slow-endpoint',
  method: 'post',
  data: { largeData: 'xxx' },
  timeout: 30000,
  enableCancel: false
});

// 3. 自定义成功状态码
const result = await request({
  url: '/api/third-party',
  method: 'get',
  successCode: 0  // 或者 [0, 200, 'success']
});

// 4. 文件上传
const formData = new FormData();
formData.append('file', file);

const result = await request({
  url: '/api/upload',
  method: 'post',
  data: formData,
  headers: {
    'Content-Type': 'multipart/form-data'
  },
  onUploadProgress: (progressEvent) => {
    const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
    console.log(`上传进度: ${percent}%`);
  }
});

// 5. 文件下载
const result = await request({
  url: '/api/download/file.pdf',
  method: 'get',
  responseType: 'blob',
  onDownloadProgress: (progressEvent) => {
    const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
    console.log(`下载进度: ${percent}%`);
  }
});
```

## 📁 API 文件封装

### 创建 API 文件

```javascript
// api/index.js
import { createRequest } from 'request-fruge365';

// 创建请求实例
const request = createRequest({
  proxyURL: process.env.VUE_APP_API_URL || '/api',
  enableLog: process.env.NODE_ENV === 'development',
  timeout: 10000,
  onUnauthorized: () => {
    window.location.href = '/login';
  }
});

// 用户管理 API
export const userApi = {
  // 获取用户列表
  getUserList(query) {
    return request({
      url: '/users',
      method: 'get',
      params: query
    });
  },

  // 获取用户详情
  getUserById(id) {
    return request({
      url: `/users/${id}`,
      method: 'get'
    });
  },

  // 创建用户
  createUser(data) {
    return request({
      url: '/users',
      method: 'post',
      data
    });
  },

  // 更新用户
  updateUser(id, data) {
    return request({
      url: `/users/${id}`,
      method: 'put',
      data
    });
  },

  // 删除用户
  deleteUser(id) {
    return request({
      url: `/users/${id}`,
      method: 'delete'
    });
  }
};

// 文件上传 API
export const uploadApi = {
  // 上传文件
  uploadFile(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);
    
    return request({
      url: '/upload',
      method: 'post',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: onProgress
    });
  }
};

export default { userApi, uploadApi };
```

### 在组件中使用

```javascript
// components/UserList.vue
import { userApi, uploadApi } from '@/api';

export default {
  async mounted() {
    // 获取用户列表
    const users = await userApi.getUserList({ page: 1, size: 10 });
    console.log(users);
  },
  
  methods: {
    async handleCreate(formData) {
      try {
        await userApi.createUser(formData);
        this.$message.success('创建成功');
      } catch (error) {
        this.$message.error('创建失败');
      }
    },

    async handleUpload(file) {
      try {
        const result = await uploadApi.uploadFile(file, (progress) => {
          console.log('上传进度:', progress);
        });
        console.log('上传成功:', result);
      } catch (error) {
        console.error('上传失败:', error);
      }
    }
  }
};
```

## 🔧 API 文件配置示例

### 不同环境配置

```javascript
// api/config.js
import { createRequest } from 'request-fruge365';

// 开发环境
export const devApi = createRequest({
  proxyURL: 'http://localhost:3000/api',
  enableLog: true,
  timeout: 10000
});

// 生产环境
export const prodApi = createRequest({
  proxyURL: 'https://api.prod.com',
  enableLog: false,
  timeout: 5000,
  onUnauthorized: () => {
    window.location.href = '/login';
  }
});

// 微信小程序
export const wxApi = createRequest({
  proxyURL: 'https://api.weixin.com',
  tokenKey: 'wx_token',
  tokenPrefix: 'WX-Token',
  successCode: 0,
  onUnauthorized: () => {
    wx.navigateTo({ url: '/pages/login/login' });
  }
});
```

### 模块化 API 管理

```javascript
// api/modules/user.js
import { createRequest } from 'request-fruge365';

const request = createRequest({
  proxyURL: '/api/user',
  timeout: 8000
});

export default {
  // 获取用户列表
  getList(params) {
    return request({
      url: '/list',
      method: 'get',
      params
    });
  },

  // 创建用户
  create(data) {
    return request({
      url: '/create',
      method: 'post',
      data
    });
  }
};
```

```javascript
// api/modules/order.js
import { createRequest } from 'request-fruge365';

const request = createRequest({
  proxyURL: '/api/order',
  successCode: [0, 200],  // 支持多个成功状态码
  timeout: 15000
});

export default {
  // 获取订单列表
  getList(params) {
    return request({
      url: '/list',
      method: 'get',
      params
    });
  },

  // 创建订单
  create(data) {
    return request({
      url: '/create',
      method: 'post',
      data,
      timeout: 30000  // 单独设置超时
    });
  }
};
```

```javascript
// api/index.js
import userApi from './modules/user';
import orderApi from './modules/order';

export {
  userApi,
  orderApi
};
```

### 高级配置示例

```javascript
// api/advanced.js
import { createRequest } from 'request-fruge365';

// 带拦截器的高级配置
const advancedApi = createRequest({
  proxyURL: '/api',
  enableLog: true,
  timeout: 10000,
  
  // 自定义请求头
  headers: {
    'X-API-Version': 'v2',
    'Accept-Language': 'zh-CN'
  },
  
  // 401 处理
  onUnauthorized: () => {
    // 清除用户信息
    localStorage.removeItem('userInfo');
    // 跳转登录
    window.location.href = '/login';
  },
  
  // 自定义 token 配置
  tokenKey: 'access_token',
  tokenPrefix: 'Token',
  
  // 业务成功状态码
  successCode: [0, 200, 'success']
});

export const advancedUserApi = {
  // 带重试机制的请求
  async getUserWithRetry(id, retries = 3) {
    for (let i = 0; i < retries; i++) {
      try {
        return await advancedApi({
          url: `/users/${id}`,
          method: 'get',
          timeout: 5000
        });
      } catch (error) {
        if (i === retries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
      }
    }
  },

  // 带缓存的请求
  async getUserWithCache(id) {
    const cacheKey = `user_${id}`;
    const cached = localStorage.getItem(cacheKey);
    
    if (cached) {
      return JSON.parse(cached);
    }
    
    const result = await advancedApi({
      url: `/users/${id}`,
      method: 'get'
    });
    
    localStorage.setItem(cacheKey, JSON.stringify(result));
    return result;
  }
};
```

## 📋 使用指南

### 导入方式

```javascript
// ES6 模块导入
import request, { createRequest } from 'request-fruge365';

// CommonJS 导入
const request = require('request-fruge365');
const { createRequest } = require('request-fruge365');
```

### 快速上手

```javascript
// 1. 直接使用默认实例
const users = await request({
  url: '/api/users',
  method: 'get'
});

// 2. 创建自定义实例
const api = createRequest({
  proxyURL: 'https://api.example.com',
  enableLog: true
});

const data = await api({
  url: '/users',
  method: 'post',
  data: { name: 'test' }
});
```

## ⚠️ 注意事项

1. 本包已包含 axios 依赖，无需单独安装
2. token 优先级：请求时传入 > localStorage > sessionStorage
3. 401 错误会自动清除本地 token 并执行 `onUnauthorized` 回调
4. 重复请求取消功能基于 `method + url` 判断
5. `enableCancel` 和 `successCode` 支持请求级配置，会覆盖实例级配置
6. 支持多个成功状态码，可传入数组格式

## 📄 许可证

MIT

---

## 🔗 相关链接

<div align="center">

### 📍 项目地址
[![GitHub](https://img.shields.io/badge/GitHub-fruge365/request-blue?style=for-the-badge&logo=github)](https://github.com/fruge365/request)

### 👨💻 作者博客
[![CSDN](https://img.shields.io/badge/CSDN-fruge365-orange?style=for-the-badge&logo=csdn)](https://fruge365.blog.csdn.net/)

---

**如果这个项目对你有帮助，请给个 ⭐ Star 支持一下！**

</div>