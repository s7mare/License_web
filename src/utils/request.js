// utils/request.js
import axios from 'axios';
import { ElMessage } from 'element-plus';


export const baseUrl = 'http://127.0.0.1:8000/api/license';

// 创建axios实例

const service = axios.create({
  baseURL: baseUrl || '/api/license', // 基础URL
  timeout: 15000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
});

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 在发送请求之前做些什么
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['token'] = `${token}`;
    }
    
    // 如果是GET请求，添加时间戳防止缓存
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      };
    }
    
    return config;
  },
  error => {
    // 对请求错误做些什么
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  response => {
    // 如果是文件流（下载），直接返回原始响应，调用方可使用 response.data
    if (response.config && response.config.responseType === 'blob') {
      return response;
    }

    // 对响应数据做点什么
    const res = response.data;
    
    //根据你的业务状态码进行调整
    if (res.code !== 200 && res.code !== 1) {
      ElMessage.error(res.message || '请求失败');
      return Promise.reject(new Error(res.message || 'Error'));
    }
    
    return res.data !== undefined ? res.data : res;
  },
  error => {
    // 对响应错误做点什么
    console.error('响应错误:', error);
    
    if (error.response) {
      switch (error.response.status) {
      
      }
    } else if (error.request) {
      ElMessage.error('网络错误，请检查网络连接');
    } else {
      ElMessage.error('请求配置错误');
    }
    
    return Promise.reject(error);
  }
);

// 导出封装的请求方法
export default service;