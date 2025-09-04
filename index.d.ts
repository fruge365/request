import { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

export interface RequestConfig {
  proxyURL?: string;
  timeout?: number;
  enableLog?: boolean;
  tokenKey?: string;
  tokenPrefix?: string;
  enableCancel?: boolean;
  successCode?: number;
  onUnauthorized?: () => void;
  headers?: Record<string, string>;
  [key: string]: any;
}

export interface RequestOptions extends AxiosRequestConfig {
  token?: string;
  enableCancel?: boolean;
  [key: string]: any;
}

export interface RequestInstance extends AxiosInstance {
  get<T = any>(url: string, config?: RequestOptions): Promise<T>;
  get<T = any>(options: { url: string; params?: any; config?: RequestOptions }): Promise<T>;
  
  post<T = any>(url: string, data?: any, config?: RequestOptions): Promise<T>;
  post<T = any>(options: { url: string; data?: any; config?: RequestOptions }): Promise<T>;
  
  put<T = any>(url: string, data?: any, config?: RequestOptions): Promise<T>;
  put<T = any>(options: { url: string; data?: any; config?: RequestOptions }): Promise<T>;
  
  delete<T = any>(url: string, config?: RequestOptions): Promise<T>;
  delete<T = any>(options: { url: string; config?: RequestOptions }): Promise<T>;
  
  patch<T = any>(url: string, data?: any, config?: RequestOptions): Promise<T>;
  patch<T = any>(options: { url: string; data?: any; config?: RequestOptions }): Promise<T>;
}

export function createRequest(config?: RequestConfig): RequestInstance;

declare const request: RequestInstance;
export default request;