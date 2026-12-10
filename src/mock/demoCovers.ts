/**
 * 离线高彩度封面 PNG 生成器（同源 Data URI）
 * 确保 ColorThief 无 CORS 限制地提取鲜明主色，完整呈现实机神光背景融合效果
 */

export interface CoverTheme {
	c1: string
	c2: string
	c3: string
	glow: string
	label: string
	sub: string
}

const COVER_THEMES: CoverTheme[] = [
	{
		c1: '#8b1e3f',
		c2: '#d94862',
		c3: '#2a0c18',
		glow: '#fda4af',
		label: 'CRIMSON',
		sub: 'Midnight Dusk',
	},
	{
		c1: '#2d1b69',
		c2: '#da5597',
		c3: '#0f0b21',
		glow: '#f9a8d4',
		label: 'NEON MAGENTA',
		sub: 'Velvet Pulse',
	},
	{
		c1: '#0f4c5c',
		c2: '#2ec4b6',
		c3: '#071c24',
		glow: '#99f6e4',
		label: 'DEEP TEAL',
		sub: 'Ocean Echo',
	},
	{
		c1: '#7c2d12',
		c2: '#ea580c',
		c3: '#230d05',
		glow: '#fdba74',
		label: 'AMBER GLOW',
		sub: 'Golden Hour',
	},
	{
		c1: '#1e3a8a',
		c2: '#6366f1',
		c3: '#090f2c',
		glow: '#a5b4fc',
		label: 'INDIGO NIGHT',
		sub: 'Starlight Drift',
	},
	{
		c1: '#064e3b',
		c2: '#10b981',
		c3: '#041f18',
		glow: '#6ee7b7',
		label: 'EMERALD',
		sub: 'Spring Breeze',
	},
]

const coverCache = new Map<number, string>()

export function getDemoCoverUrl(index: number, title?: string): string {
	const themeIndex = Math.abs(index) % COVER_THEMES.length
	const cacheKey = themeIndex
	if (!title && coverCache.has(cacheKey)) {
		return coverCache.get(cacheKey)!
	}

	const theme = COVER_THEMES[themeIndex]
	if (typeof document === 'undefined') {
		return ''
	}

	const size = 400
	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (!ctx) return ''

	const bgGrad = ctx.createLinearGradient(0, 0, size, size)
	bgGrad.addColorStop(0, theme.c1)
	bgGrad.addColorStop(0.55, theme.c2)
	bgGrad.addColorStop(1, theme.c3)
	ctx.fillStyle = bgGrad
	ctx.fillRect(0, 0, size, size)

	const orb1 = ctx.createRadialGradient(120, 110, 10, 120, 110, 220)
	orb1.addColorStop(0, `${theme.glow}cc`)
	orb1.addColorStop(1, 'transparent')
	ctx.fillStyle = orb1
	ctx.fillRect(0, 0, size, size)

	const orb2 = ctx.createRadialGradient(310, 290, 10, 310, 290, 190)
	orb2.addColorStop(0, `${theme.c2}aa`)
	orb2.addColorStop(1, 'transparent')
	ctx.fillStyle = orb2
	ctx.fillRect(0, 0, size, size)

	// 极简黑胶同心线装饰
	ctx.strokeStyle = 'rgba(255,255,255,0.16)'
	ctx.lineWidth = 2
	ctx.beginPath()
	ctx.arc(size / 2, size / 2, 126, 0, Math.PI * 2)
	ctx.stroke()

	ctx.strokeStyle = 'rgba(255,255,255,0.28)'
	ctx.beginPath()
	ctx.arc(size / 2, size / 2, 58, 0, Math.PI * 2)
	ctx.stroke()

	ctx.fillStyle = 'rgba(255,255,255,0.92)'
	ctx.font = 'bold 24px -apple-system, BlinkMacSystemFont, sans-serif'
	ctx.textAlign = 'center'
	ctx.fillText(title || theme.label, size / 2, size - 68)

	ctx.fillStyle = 'rgba(255,255,255,0.68)'
	ctx.font = '500 14px -apple-system, BlinkMacSystemFont, sans-serif'
	ctx.fillText(`POTUNES DEMO · ${theme.sub}`, size / 2, size - 42)

	const dataUrl = canvas.toDataURL('image/png')
	if (!title) {
		coverCache.set(cacheKey, dataUrl)
	}
	return dataUrl
}
