export type RGB = [number, number, number]

export interface GodLightPalette {
	stageAmbient: RGB
	stageBase: RGB
	stageDeep: RGB
	beamPrimary: RGB
	beamSecondary: RGB
	beamLaser: RGB
	accentGlow: RGB
}

export const DEFAULT_GODLIGHT_PALETTE: GodLightPalette = {
	stageAmbient: [56, 68, 98],
	stageBase: [38, 48, 72],
	stageDeep: [20, 26, 42],
	beamPrimary: [122, 166, 240],
	beamSecondary: [176, 122, 230],
	beamLaser: [198, 224, 255],
	accentGlow: [168, 204, 255],
}

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val))

/**
 * 将 RGB(0-255) 转换为 HSL(h: 0-1, s: 0-1, l: 0-1)
 */
const rgbToHsl = ([r, g, b]: RGB): [number, number, number] => {
	const rn = clamp(r, 0, 255) / 255
	const gn = clamp(g, 0, 255) / 255
	const bn = clamp(b, 0, 255) / 255
	const max = Math.max(rn, gn, bn)
	const min = Math.min(rn, gn, bn)
	const l = (max + min) / 2
	if (max === min) return [0, 0, l]

	const d = max - min
	const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
	let h = 0
	if (max === rn) {
		h = (gn - bn) / d + (gn < bn ? 6 : 0)
	} else if (max === gn) {
		h = (bn - rn) / d + 2
	} else {
		h = (rn - gn) / d + 4
	}
	return [h / 6, s, l]
}

/**
 * 将 HSL(h: 0-1, s: 0-1, l: 0-1) 转换为 RGB(0-255)
 */
const hslToRgb = (h: number, s: number, l: number): RGB => {
	const hn = ((h % 1) + 1) % 1
	const sn = clamp(s, 0, 1)
	const ln = clamp(l, 0, 1)

	if (sn === 0) {
		const v = Math.round(ln * 255)
		return [v, v, v]
	}

	const hue2rgb = (p: number, q: number, t: number) => {
		let tn = t
		if (tn < 0) tn += 1
		if (tn > 1) tn -= 1
		if (tn < 1 / 6) return p + (q - p) * 6 * tn
		if (tn < 1 / 2) return q
		if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6
		return p
	}

	const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
	const p = 2 * ln - q
	return [
		Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
		Math.round(hue2rgb(p, q, hn) * 255),
		Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
	]
}

const colorDistance = (a: RGB, b: RGB): number =>
	Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/**
 * 忠实于专辑封面 ColorThief 拾色的沉浸舞台色板：
 * - 去黑化：保留封面原本色相与饱满饱和度，边缘与暗角使用同色系深色（stageDeep）而非纯黑；
 * - 对比度护栏：对极亮/纯白封面将底幕明度收束在安全区间，确保正中央纯白大字始终锐利可读；
 * - 黑白/低饱和封面回归克制的银灰/暖灰调，不强行染色。
 */
export const calibrateGodLightPalette = (primary: number[], palette: number[][]): GodLightPalette => {
	const toRgb = (arr?: number[]): RGB =>
		arr && arr.length >= 3 ? [clamp(arr[0], 0, 255), clamp(arr[1], 0, 255), clamp(arr[2], 0, 255)] : [62, 74, 102]

	const candidates = [toRgb(primary), ...(Array.isArray(palette) ? palette.map(toRgb) : [])]
	const hslList = candidates.map(rgb => ({ rgb, hsl: rgbToHsl(rgb) }))

	// 挑选饱和度高且明度不过分极端的颜色作为舞台光色
	const vividSorted = [...hslList].sort((a, b) => {
		const scoreA = a.hsl[1] * (1 - Math.abs(a.hsl[2] - 0.48) * 0.85)
		const scoreB = b.hsl[1] * (1 - Math.abs(b.hsl[2] - 0.48) * 0.85)
		return scoreB - scoreA
	})

	const basePick = hslList[0]
	const primaryPick = vividSorted[0]

	// 忠实保留封面本身色感：仅在几乎无色（饱和度 < 0.1）时回归温和暖石/银灰调
	const isAchromatic = primaryPick.hsl[1] < 0.1 && basePick.hsl[1] < 0.1
	const baseHue = isAchromatic ? basePick.hsl[0] : basePick.hsl[1] >= 0.12 ? basePick.hsl[0] : primaryPick.hsl[0]
	const primaryHue = isAchromatic ? baseHue : primaryPick.hsl[0]

	// 寻找邻近/对比副色用于副光束，与封面多色呼应
	const secondaryCandidate = vividSorted.find(item => colorDistance(item.rgb, primaryPick.rgb) > 48)
	const secondaryHue =
		!isAchromatic && secondaryCandidate && secondaryCandidate.hsl[1] >= 0.12
			? secondaryCandidate.hsl[0]
			: (primaryHue + (isAchromatic ? 0.02 : 0.09)) % 1

	const baseSat = isAchromatic
		? clamp(basePick.hsl[1] * 0.6, 0.04, 0.12)
		: clamp(Math.max(basePick.hsl[1], primaryPick.hsl[1] * 0.88), 0.28, 0.76)

	// 顶部与中景保留忠实饱满色彩（不再压死到黑），深底色用同色系低中明度
	const ambientL = isAchromatic ? 0.28 : clamp(basePick.hsl[2] * 0.72, 0.26, 0.4)
	const baseL = isAchromatic ? 0.21 : clamp(ambientL * 0.78, 0.2, 0.33)
	const deepL = isAchromatic ? 0.12 : clamp(baseL * 0.56, 0.11, 0.19)

	const stageAmbient = hslToRgb(baseHue, clamp(baseSat * 0.92, 0.04, 0.74), ambientL)
	const stageBase = hslToRgb(baseHue, clamp(baseSat * 0.96, 0.04, 0.78), baseL)
	const stageDeep = hslToRgb(baseHue, clamp(baseSat * 0.88, 0.04, 0.72), deepL)

	const beamPrimary = hslToRgb(
		primaryHue,
		isAchromatic ? 0.14 : clamp(primaryPick.hsl[1] * 1.08, 0.48, 0.86),
		isAchromatic ? 0.72 : clamp(primaryPick.hsl[2] + 0.14, 0.56, 0.74)
	)
	const beamSecondary = hslToRgb(
		secondaryHue,
		isAchromatic ? 0.12 : clamp((secondaryCandidate?.hsl[1] ?? primaryPick.hsl[1]) * 1.04, 0.44, 0.82),
		isAchromatic ? 0.66 : clamp((secondaryCandidate?.hsl[2] ?? 0.54) + 0.1, 0.52, 0.7)
	)
	const beamLaser = hslToRgb(
		(primaryHue + 0.02) % 1,
		isAchromatic ? 0.1 : clamp(primaryPick.hsl[1] * 0.85, 0.38, 0.78),
		0.84
	)
	const accentGlow = hslToRgb(
		primaryHue,
		isAchromatic ? 0.12 : clamp(primaryPick.hsl[1] * 1.05, 0.45, 0.86),
		isAchromatic ? 0.78 : clamp(primaryPick.hsl[2] + 0.18, 0.64, 0.78)
	)

	return {
		stageAmbient,
		stageBase,
		stageDeep,
		beamPrimary,
		beamSecondary,
		beamLaser,
		accentGlow,
	}
}

export const rgbToCss = ([r, g, b]: RGB, alpha = 1): string =>
	alpha >= 1
		? `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`
		: `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${alpha})`
