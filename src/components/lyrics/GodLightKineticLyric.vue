<template>
	<div class="w-full flex flex-col items-center justify-center text-center select-none">
		<Transition name="gl-sentence" mode="out-in" :duration="{ enter: 560, leave: 280 }">
			<div :key="renderKey" class="w-full flex flex-col items-center">
				<template v-if="tokens.length > 0">
					<p
						class="text-white font-bold tracking-[-0.015em] break-words godlight-kinetic-main gl-lyric-uniform"
						:style="mainGlowStyle"
					>
						<template v-for="(tk, idx) in tokens" :key="tk.id">
							<template v-if="tk.isSpace">{{ ' ' }}</template>
							<span
								v-else
								class="gl-token-stage"
								:style="tk.stageStyle"
							>
								<span
									class="gl-token-float"
									:ref="el => setFloatRef(el, idx)"
								>{{ tk.text }}</span>
							</span>
						</template>
					</p>
					<p
						v-if="translation"
						class="mt-4 md:mt-6 font-medium text-white/75 godlight-kinetic-sub"
						:style="subGlowStyle"
					>
						{{ translation }}
					</p>
				</template>

				<template v-else>
					<div class="gl-idle-stage flex flex-col items-center">
						<p
							class="text-white font-bold tracking-tight godlight-kinetic-main gl-lyric-uniform"
							:style="mainGlowStyle"
						>
							{{ fallbackTitle || 'PoTunes' }}
						</p>
						<p
							v-if="fallbackArtist"
							class="mt-4 md:mt-5 font-medium text-white/65 gl-idle-artist"
						>
							{{ fallbackArtist }}
						</p>
					</div>
				</template>
			</div>
		</Transition>
	</div>
</template>

<script setup lang="ts">
import { computed, onBeforeUpdate, onMounted, onUnmounted, ref, watch } from 'vue'
import { type RGB, rgbToCss } from '@/composables/useGodLightPalette'

const props = defineProps<{
	active: boolean
	isPlaying: boolean
	renderKey: string
	text: string
	translation: string
	fallbackTitle: string
	fallbackArtist: string
	accentGlow: RGB
	beatTrigger: number
}>()

interface KineticToken {
	id: string
	text: string
	isSpace: boolean
	stageStyle?: Record<string, string>
	p1: number
	p2: number
	p3: number
	freqMul: number
	ampMul: number
}

const CJK_OR_WIDE_RE = /[\u3000-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/
const TRAILING_PUNCT_RE = /^[，。！？、；：…—～·》」』”’.,!?;:'")\]~]+$/

/**
 * 基于字符串与索引生成确定性伪随机值（0~1），保证同一句每个字/词运动基因稳定且互不相同
 */
const hashFloat = (seedStr: string, index: number, salt: number): number => {
	let h = (2166136261 ^ index ^ (salt * 131)) >>> 0
	for (let i = 0; i < seedStr.length; i++) {
		h ^= seedStr.charCodeAt(i)
		h = Math.imul(h, 16777619) >>> 0
	}
	h ^= h >>> 15
	h = Math.imul(h, 2246822519) >>> 0
	h ^= h >>> 13
	return (h >>> 0) / 4294967295
}

/**
 * 智能中英分词：
 * - 中文/日韩字符逐字拆分，紧邻标点自动并入前一个字避免孤立跳动；
 * - 英文/数字按完整单词拆分，词间保留空格节点保证多行折行不断词。
 */
const tokenizeLyric = (raw: string, seedKey: string): KineticToken[] => {
	const cleaned = raw.trim().replace(/\s+/g, ' ')
	if (!cleaned) return []

	const rawParts: Array<{ text: string; isSpace: boolean }> = []
	let buffer = ''

	const flushBuffer = () => {
		if (buffer) {
			rawParts.push({ text: buffer, isSpace: false })
			buffer = ''
		}
	}

	for (const ch of cleaned) {
		if (ch === ' ') {
			flushBuffer()
			if (rawParts.length > 0 && !rawParts[rawParts.length - 1].isSpace) {
				rawParts.push({ text: ' ', isSpace: true })
			}
		} else if (CJK_OR_WIDE_RE.test(ch)) {
			flushBuffer()
			if (TRAILING_PUNCT_RE.test(ch) && rawParts.length > 0 && !rawParts[rawParts.length - 1].isSpace) {
				rawParts[rawParts.length - 1].text += ch
			} else {
				rawParts.push({ text: ch, isSpace: false })
			}
		} else if (TRAILING_PUNCT_RE.test(ch)) {
			if (buffer) {
				buffer += ch
			} else if (rawParts.length > 0 && !rawParts[rawParts.length - 1].isSpace) {
				rawParts[rawParts.length - 1].text += ch
			} else {
				rawParts.push({ text: ch, isSpace: false })
			}
		} else {
			buffer += ch
		}
	}
	flushBuffer()

	const wordCount = rawParts.filter(p => !p.isSpace).length
	// 字/词较多时略收窄错峰总跨度，确保快节奏长句都能及时完整聚拢
	const maxDelay = wordCount > 10 ? 115 : 140
	let wordIndex = 0

	return rawParts.map((part, i) => {
		if (part.isSpace) {
			return {
				id: `${seedKey}-sp-${i}`,
				text: ' ',
				isSpace: true,
				p1: 0,
				p2: 0,
				p3: 0,
				freqMul: 1,
				ampMul: 0,
			}
		}

		const idx = wordIndex++
		const r1 = hashFloat(seedKey, idx, 1)
		const r2 = hashFloat(seedKey, idx, 2)
		const r3 = hashFloat(seedKey, idx, 3)
		const r4 = hashFloat(seedKey, idx, 4)
		const r5 = hashFloat(seedKey, idx, 5)
		const r6 = hashFloat(seedKey, idx, 6)

		// 上下交替倾向 + 随机抖动，强化「高低错落入场」的视觉律动（随大字号等比放大）
		const signY = idx % 2 === 0 ? (r1 > 0.2 ? -1 : 1) : r1 > 0.2 ? 1 : -1
		const enterY = signY * (20 + r2 * 20)
		const enterX = (r3 - 0.5) * 16
		const enterRot = (r4 - 0.5) * 9.5
		const enterScale = 0.87 + r5 * 0.22
		// 轻微从左向右推进趋势叠加显著随机错乱，打破机械波浪感
		const baseOrder = wordCount > 1 ? (idx / (wordCount - 1)) * 0.38 : 0
		const enterDelay = Math.round((baseOrder + r6 * 0.62) * maxDelay)

		const leaveY = -signY * (14 + r3 * 14)
		const leaveX = (r2 - 0.5) * 14
		const leaveRot = (r5 - 0.5) * 7.5
		const leaveDelay = Math.round(r4 * 62)

		return {
			id: `${seedKey}-tk-${idx}`,
			text: part.text,
			isSpace: false,
			stageStyle: {
				'--ex': `${enterX.toFixed(1)}px`,
				'--ey': `${enterY.toFixed(1)}px`,
				'--er': `${enterRot.toFixed(2)}deg`,
				'--es': enterScale.toFixed(3),
				'--edelay': `${enterDelay}ms`,
				'--lx': `${leaveX.toFixed(1)}px`,
				'--ly': `${leaveY.toFixed(1)}px`,
				'--lr': `${leaveRot.toFixed(2)}deg`,
				'--ldelay': `${leaveDelay}ms`,
			},
			p1: r1 * Math.PI * 2,
			p2: r2 * Math.PI * 2,
			p3: r3 * Math.PI * 2,
			freqMul: 0.86 + r4 * 0.34,
			ampMul: 0.82 + r5 * 0.36,
		}
	})
}

const tokens = computed(() => tokenizeLyric(props.text, props.renderKey))

const mainGlowStyle = computed(() => ({
	textShadow: `0 0 28px ${rgbToCss(props.accentGlow, 0.45)}, 0 4px 22px rgba(0, 0, 0, 0.38)`,
}))

const subGlowStyle = computed(() => ({
	textShadow: `0 0 18px ${rgbToCss(props.accentGlow, 0.32)}, 0 2px 14px rgba(0, 0, 0, 0.34)`,
}))

// rAF 驱动的保持态多频不规则微跳动
const floatEls = ref<Array<HTMLElement | null>>([])
const setFloatRef = (el: unknown, index: number) => {
	floatEls.value[index] = (el as HTMLElement | null) || null
}

onBeforeUpdate(() => {
	floatEls.value = []
})

let rafId: number | null = null
let reducedMotionQuery: MediaQueryList | null = null
let isPageVisible = typeof document !== 'undefined' ? !document.hidden : true
let reduceMotion = false
let animTime = 0
let lastTimestamp = 0
let ampScale = props.isPlaying ? 1 : 0
let enterImpulse = 0

const resetAllTransforms = () => {
	for (const el of floatEls.value) {
		if (el && el.isConnected) {
			el.style.transform = ''
		}
	}
}

const tick = (now: number) => {
	if (!props.active || !isPageVisible || reduceMotion) {
		rafId = null
		return
	}

	const rawDt = lastTimestamp ? Math.max(0.001, (now - lastTimestamp) / 1000) : 0.016
	const dt = Math.min(0.05, rawDt)
	const ampDt = Math.min(0.15, rawDt)
	lastTimestamp = now

	const targetAmp = props.isPlaying ? 1 : 0
	ampScale += (targetAmp - ampScale) * (1 - Math.exp(-ampDt * (props.isPlaying ? 5.8 : 9.0)))
	enterImpulse *= Math.exp(-ampDt * 3.4)
	animTime += dt * (0.28 + 0.72 * ampScale)

	// 移动端视口字号较小，跳动幅度按新大字号等比校准
	const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
	const baseAmpY = isMobile ? 3.8 : 6.2
	const baseAmpX = isMobile ? 1.4 : 2.2
	const baseRot = isMobile ? 1.3 : 1.8
	const impulseBoost = 1 + enterImpulse * 0.28

	const tokenList = tokens.value
	const els = floatEls.value

	if (ampScale < 0.015) {
		resetAllTransforms()
	} else {
		for (let i = 0; i < tokenList.length; i++) {
			const tk = tokenList[i]
			const el = els[i]
			if (!tk || tk.isSpace || !el || !el.isConnected) continue

			const t = animTime * tk.freqMul
			const waveY =
				Math.sin(t * 2.05 + tk.p1) * 0.54 +
				Math.sin(t * 3.67 + tk.p2) * 0.31 +
				Math.cos(t * 5.29 + tk.p3) * 0.15
			const waveX = Math.sin(t * 1.49 + tk.p2) * 0.72 + Math.cos(t * 2.83 + tk.p1) * 0.28
			const waveRot = Math.sin(t * 1.87 + tk.p3) * 0.65 + Math.cos(t * 3.23 + tk.p1) * 0.35
			const waveScale = Math.sin(t * 2.57 + tk.p1 * 1.3)

			const k = ampScale * tk.ampMul * impulseBoost
			const dx = waveX * baseAmpX * k
			const dy = waveY * baseAmpY * k
			const rot = waveRot * baseRot * k
			const sc = 1 + waveScale * 0.02 * k

			el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`
		}
	}

	rafId = requestAnimationFrame(tick)
}

const stopLoop = () => {
	if (rafId !== null) {
		cancelAnimationFrame(rafId)
		rafId = null
	}
	lastTimestamp = 0
}

const startLoop = () => {
	if (!props.active || !isPageVisible || reduceMotion) {
		stopLoop()
		resetAllTransforms()
		return
	}
	if (rafId === null) {
		lastTimestamp = 0
		rafId = requestAnimationFrame(tick)
	}
}

const handleVisibilityChange = () => {
	isPageVisible = !document.hidden
	if (isPageVisible && props.active) {
		startLoop()
	} else {
		stopLoop()
	}
}

const handleReducedMotionChange = (e: MediaQueryListEvent) => {
	reduceMotion = e.matches
	startLoop()
}

watch(
	() => props.active,
	isActive => {
		if (isActive) {
			startLoop()
		} else {
			stopLoop()
			resetAllTransforms()
		}
	},
	{ immediate: true }
)

watch(
	() => [props.renderKey, props.beatTrigger],
	() => {
		if (props.active && props.isPlaying) {
			enterImpulse = 0.85
		}
	}
)

onMounted(() => {
	if (typeof window !== 'undefined' && window.matchMedia) {
		reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
		reduceMotion = reducedMotionQuery.matches
		reducedMotionQuery.addEventListener('change', handleReducedMotionChange)
	}
	document.addEventListener('visibilitychange', handleVisibilityChange)
	if (props.active) {
		startLoop()
	}
})

onUnmounted(() => {
	stopLoop()
	document.removeEventListener('visibilitychange', handleVisibilityChange)
	if (reducedMotionQuery) {
		reducedMotionQuery.removeEventListener('change', handleReducedMotionChange)
		reducedMotionQuery = null
	}
})
</script>

<style scoped>
.godlight-kinetic-main,
.godlight-kinetic-sub {
	font-family: 'Inter', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
	text-wrap: balance;
}

/* 所有歌词句（无论短句或长句）使用统一主字号，仅随窗口尺寸自适应 */
.gl-lyric-uniform {
	font-size: clamp(2.5rem, min(7.6vw, 11.8vh), 6.5rem);
	max-width: min(92vw, 1320px);
	line-height: 1.15;
}

.gl-idle-artist {
	font-size: clamp(1.35rem, min(2.8vw, 4vh), 2.25rem);
	line-height: 1.3;
}

.godlight-kinetic-sub {
	font-size: clamp(1.25rem, min(2.6vw, 3.6vh), 2.15rem);
	max-width: min(86vw, 1080px);
	line-height: 1.32;
}

.gl-token-stage {
	display: inline-block;
	transform-origin: 50% 60%;
	will-change: opacity, filter, transform;
}

.gl-token-float {
	display: inline-block;
	transform-origin: 50% 60%;
	will-change: transform;
}

/* 活字进场：各字从错落偏移、旋转与高斯模糊弹性聚拢落位 */
:deep(.gl-sentence-enter-active) .gl-token-stage,
.gl-sentence-enter-active .gl-token-stage {
	transition:
		opacity 0.42s cubic-bezier(0.16, 1, 0.3, 1),
		filter 0.42s cubic-bezier(0.16, 1, 0.3, 1),
		transform 0.44s cubic-bezier(0.22, 1.18, 0.36, 1);
	transition-delay: var(--edelay, 0ms);
}

:deep(.gl-sentence-enter-from) .gl-token-stage,
.gl-sentence-enter-from .gl-token-stage {
	opacity: 0;
	filter: blur(18px);
	transform: translate3d(var(--ex, 0px), var(--ey, 18px), 0) rotate(var(--er, 0deg)) scale(var(--es, 0.92));
}

/* 活字退场：各字错峰失焦散开淡出 */
:deep(.gl-sentence-leave-active) .gl-token-stage,
.gl-sentence-leave-active .gl-token-stage {
	transition:
		opacity 0.22s cubic-bezier(0.4, 0, 1, 1),
		filter 0.22s cubic-bezier(0.4, 0, 1, 1),
		transform 0.22s cubic-bezier(0.4, 0, 1, 1);
	transition-delay: var(--ldelay, 0ms);
}

:deep(.gl-sentence-leave-to) .gl-token-stage,
.gl-sentence-leave-to .gl-token-stage {
	opacity: 0;
	filter: blur(16px);
	transform: translate3d(var(--lx, 0px), var(--ly, -12px), 0) rotate(var(--lr, 0deg)) scale(1.03);
}

/* 翻译副行与无歌词兜底同步拉焦 */
.gl-sentence-enter-active .godlight-kinetic-sub,
.gl-sentence-enter-active .gl-idle-stage {
	transition: opacity 0.38s ease, filter 0.38s ease, transform 0.38s cubic-bezier(0.16, 1, 0.3, 1);
	transition-delay: 60ms;
}

.gl-sentence-enter-from .godlight-kinetic-sub,
.gl-sentence-enter-from .gl-idle-stage {
	opacity: 0;
	filter: blur(16px);
	transform: translate3d(0, 10px, 0) scale(0.97);
}

.gl-sentence-leave-active .godlight-kinetic-sub,
.gl-sentence-leave-active .gl-idle-stage {
	transition: opacity 0.2s ease, filter 0.2s ease, transform 0.2s ease;
}

.gl-sentence-leave-to .godlight-kinetic-sub,
.gl-sentence-leave-to .gl-idle-stage {
	opacity: 0;
	filter: blur(14px);
	transform: scale(1.02);
}

@media (prefers-reduced-motion: reduce) {
	.gl-token-stage,
	.gl-sentence-enter-active .gl-token-stage,
	.gl-sentence-leave-active .gl-token-stage,
	.gl-sentence-enter-active .godlight-kinetic-sub,
	.gl-sentence-leave-active .godlight-kinetic-sub,
	.gl-sentence-enter-active .gl-idle-stage,
	.gl-sentence-leave-active .gl-idle-stage {
		transition: opacity 0.18s ease !important;
		transition-delay: 0ms !important;
		filter: none !important;
		transform: none !important;
	}
}
</style>
