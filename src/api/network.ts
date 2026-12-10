/*
 * @Author       : lastshrek
 * @Date         : 2023-09-02 17:08:49
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-01-16 20:34:51
 * @FilePath     : /src/api/network.ts
 * @Description  : network
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-02 17:08:49
 */
import axios from 'axios'
import { env } from '@/config/env'
import { mockRequest } from '@/mock/mockRouter'

if (env.apiBaseUrl) {
	axios.defaults.baseURL = env.apiBaseUrl
}

axios.interceptors.request.use(
	config => {
		const token = localStorage.getItem('token')
		if (token) {
			config.headers['Authorization'] = `Bearer ${token}`
		}
		const neteaseCookie = localStorage.getItem('netease-cookie')
		if (neteaseCookie) {
			config.headers['Netease-Cookie'] = neteaseCookie
		}
		return config
	},
	error => Promise.reject(error)
)

const AUTH_PATHS = ['/users/login', '/users/register', '/users/register-with-bind', '/users/reset-password']

axios.interceptors.response.use(
	response => response,
	error => {
		const requestUrl = error.config?.url || ''
		const isAuthRequest = AUTH_PATHS.some(path => requestUrl.includes(path))
		const serverMessage = error.response?.data?.message
		if (serverMessage) {
			error.message = Array.isArray(serverMessage) ? serverMessage.join(', ') : serverMessage
		}

		if (error.response?.status === 401 && !isAuthRequest) {
			localStorage.removeItem('user')
			localStorage.removeItem('userId')
			localStorage.removeItem('token')
			localStorage.removeItem('netease-cookie')
			localStorage.removeItem('netease-user')
			if (!window.location.hash.startsWith('#/login')) {
				window.location.hash = '#/login'
			}
		}
		return Promise.reject(error)
	}
)

export const get = <T = any>(url: string, params?: Record<string, any>) =>
	env.isMockMode
		? mockRequest<T>('GET', url, params)
		: axios.get<{ data: T }>(url, { params }).then(res => res.data.data)

export const post = <T = any>(url: string, params?: Record<string, any>) =>
	env.isMockMode
		? mockRequest<T>('POST', url, params)
		: axios.post<{ statusCode: number; data: T; message?: string }>(url, params).then(res => {
				if (res.data.statusCode === 200) return res.data.data
				throw new Error(res.data.message || '请求失败')
		  })

export const put = <T = any>(url: string, params?: Record<string, any>) =>
	env.isMockMode
		? mockRequest<T>('PUT', url, params)
		: axios.put<{ data: T }>(url, params).then(res => res.data.data)

export const del = <T = any>(url: string, config?: { params?: any; data?: any }) =>
	env.isMockMode
		? mockRequest<T>('DELETE', url, config)
		: axios.delete<{ data: T }>(url, config).then(res => res.data.data)

export const patch = <T = any>(url: string, params?: Record<string, any>) =>
	env.isMockMode
		? mockRequest<T>('PATCH', url, params)
		: axios.patch<{ data: T }>(url, params).then(res => res.data.data)

export const all = <T = any>(requestArray: Promise<T>[]) => Promise.all(requestArray)
