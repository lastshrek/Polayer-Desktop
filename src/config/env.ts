/**
 * 应用环境配置收口模块
 * 严禁在此文件或业务代码中硬编码任何私有线上域名
 */
export const env = {
	apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || '').trim(),
	wsUrl: (import.meta.env.VITE_WS_URL || '').trim(),
	officialSiteUrl: (import.meta.env.VITE_OFFICIAL_SITE_URL || '').trim(),
	appMode: (import.meta.env.VITE_APP_MODE || 'web').trim(),
	isMockMode:
		import.meta.env.VITE_USE_MOCK === 'true' ||
		!(import.meta.env.VITE_API_BASE_URL || '').trim(),
} as const
