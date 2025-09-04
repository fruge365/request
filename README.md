# Request 封装工具

基于 axios 封装的请求工具，支持动态配置、自动 token 处理、错误拦截等功能。

## 安装

```bash
npm install axios
```

## 快速开始

```javascript
import request from './request.js';

// GET 请求
const users = await request.get('/users');

// GET 请求带参数
const users = await request.get('/users', { params: { page: 1, size: 10 } });

// POST 请求
const result = await request.post('/users', { name: 'test' });

// POST 请求带配置
const result = await request.post('/users', { name: 'test' }, { timeout: 8000 });
```

## 配置参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `proxyURL` | string | `/api` | 接口代理地址 |
| `timeout` | number | `5000` | 请求超时时间(ms) |
| `enableLog` | boolean | `false` | 是否打印错误日志 |
| `tokenKey` | string | `'token'` | token 存储键名 |
| `tokenPrefix` | string | `'Bearer'` | token 前缀 |
| `enableCancel` | boolean | `true` | 是否启用重复请求取消 |
| `successCode` | number | `200` | 业务成功状态码 |
| `onUnauthorized` | function | - | 401 未授权回调 |
| `headers` | object | - | 自定义请求头 |

## 使用示例

### 基础用法

```javascript
import request, { createRequest } from './request.js';

// 使用默认配置
const response = await request.get('/api/users');
```

### 自定义配置

```javascript
const customRequest = createRequest({
  proxyURL: 'https://api.example.com',
  timeout: 10000,
  enableLog: true,
  headers: {
    'X-API-Key': 'your-key'
  }
});
```

### 动态传参

```javascript
// GET 请求：查询参数 + 自定义配置
const response = await request.get('/users', {
  params: { page: 1, keyword: 'test' },  // 查询参数
  token: 'custom-token',                 // 自定义token
  headers: {
    'Accept-Language': 'zh-CN'
  }
});

// POST 请求：请求体 + 自定义配置
const response = await request.post('/users', 
  { name: 'test', age: 25 },  // 请求体数据
  {
    token: 'custom-token',    // 自定义token
    timeout: 8000,           // 自定义超时
    headers: {
      'Content-Type': 'application/json'
    }
  }
);

// PUT/DELETE 等其他方法
const updateResult = await request.put('/users/1', 
  { name: 'updated' },
  { token: 'custom-token' }
);

const deleteResult = await request.delete('/users/1', {
  token: 'custom-token'
});
```

### 不同场景配置

```javascript
// 开发环境
const devRequest = createRequest({
  proxyURL: 'http://localhost:3000/api',
  enableLog: true
});

// 生产环境
const prodRequest = createRequest({
  proxyURL: 'https://api.prod.com',
  enableLog: false,
  onUnauthorized: () => {
    window.location.href = '/login';
  }
});

// 微信小程序
const wxRequest = createRequest({
  tokenKey: 'wx_token',
  tokenPrefix: 'WX-Token',
  successCode: 0,
  onUnauthorized: () => {
    wx.navigateTo({ url: '/pages/login/login' });
  }
});
```

## API 说明

### 请求方法

```javascript
// GET 请求
request.get(url[, config])
// 示例：request.get('/users', { params: { page: 1 }, token: 'xxx' })

// POST 请求
request.post(url[, data[, config]])
// 示例：request.post('/users', { name: 'test' }, { timeout: 8000 })

// PUT 请求
request.put(url[, data[, config]])

// DELETE 请求
request.delete(url[, config])

// PATCH 请求
request.patch(url[, data[, config]])
```

### 参数说明

- **url**: 请求地址
- **data**: 请求体数据（POST/PUT/PATCH）
- **config**: 请求配置对象
  - `params`: GET 查询参数
  - `token`: 自定义 token
  - `headers`: 自定义请求头
  - `timeout`: 超时时间
  - 其他 axios 配置项

## 功能特性

### 自动 Token 处理
- 自动从 localStorage/sessionStorage 读取 token
- 支持自定义 token 键名和前缀
- 401 时自动清除 token

### 重复请求取消
- 自动取消相同的重复请求
- 可通过 `enableCancel: false` 禁用

### 错误处理
- 完整的 HTTP 状态码映射
- 业务状态码处理
- 可选的控制台日志输出

### 灵活配置
- 支持实例级和请求级配置
- 动态传入参数
- 多场景适配

## 错误处理

工具会自动处理以下错误：
- HTTP 状态码错误（400-504）
- 业务状态码错误
- 网络连接错误
- 请求超时

错误信息会根据 `enableLog` 配置决定是否在控制台输出。

## 注意事项

1. 确保已安装 axios 依赖
2. token 会优先使用请求时传入的，其次是 localStorage，最后是 sessionStorage
3. 401 错误会自动清除本地 token 并执行 `onUnauthorized` 回调
4. 重复请求取消功能基于 `method + url` 判断