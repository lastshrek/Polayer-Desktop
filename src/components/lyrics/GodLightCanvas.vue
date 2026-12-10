<template>
	<canvas
		ref="canvasRef"
		class="absolute inset-0 w-full h-full pointer-events-none select-none"
		aria-hidden="true"
	/>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { DEFAULT_GODLIGHT_PALETTE, type GodLightPalette, type RGB, rgbToCss } from '@/composables/useGodLightPalette'

const props = defineProps<{
	active: boolean
	isPlaying: boolean
	palette: GodLightPalette
	beatTrigger: number
}>()

interface BeamConfig {
	anchorX: number
	anchorY: number
	baseAngle: number
	swingAmp: number
	swingSpeed: number
	phase: number
	topWidth: number
	spread: number
	lengthFactor: number
	alpha: number
	colorKey: 'beamPrimary' | 'beamSecondary' | 'beamLaser'
	isLaser?: boolean
}

interface HazeConfig {
	xFactor: number
	yFactor: number
	radiusFactor: number
	driftX: number
	driftY: number
	speed: number
	phase: number
	alpha: number
	colorKey: 'stageAmbient' | 'beamPrimary' | 'beamSecondary'
}

interface DustParticle {
	x: number
	y: number
	radius: number
	speedY: number
	driftFreq: number
	driftAmp: number
	phase: number
	alpha: number
	useSecondary: boolean
}

const BEAMS: BeamConfig[] = [
	{
		anchorX: 0.18,
		anchorY: -0.18,
		baseAngle: 0.3,
		swingAmp: 0.1,
		swingSpeed: 0.22,
		phase: 0.2,
		topWidth: 0.04,
		spread: 0.28,
		lengthFactor: 1.35,
		alpha: 0.2,
		colorKey: 'beamPrimary',
	},
	{
		anchorX: 0.44,
		anchorY: -0.2,
		baseAngle: 0.08,
		swingAmp: 0.12,
		swingSpeed: 0.18,
		phase: 1.8,
		topWidth: 0.055,
		spread: 0.36,
		lengthFactor: 1.38,
		alpha: 0.24,
		colorKey: 'beamPrimary',
	},
	{
		anchorX: 0.72,
		anchorY: -0.18,
		baseAngle: -0.2,
		swingAmp: 0.11,
		swingSpeed: 0.2,
		phase: 3.1,
		topWidth: 0.046,
		spread: 0.3,
		lengthFactor: 1.36,
		alpha: 0.19,
		colorKey: 'beamSecondary',
	},
	{
		anchorX: 0.88,
		anchorY: -0.15,
		baseAngle: -0.36,
		swingAmp: 0.08,
		swingSpeed: 0.24,
		phase: 4.5,
		topWidth: 0.036,
		spread: 0.26,
		lengthFactor: 1.32,
		alpha: 0.15,
		colorKey: 'beamSecondary',
	},
	{
		anchorX: 0.28,
		anchorY: -0.12,
		baseAngle: 0.24,
		swingAmp: 0.15,
		swingSpeed: 0.33,
		phase: 0.9,
		topWidth: 0.004,
		spread: 0.04,
		lengthFactor: 1.35,
		alpha: 0.13,
		colorKey: 'beamLaser',
		isLaser: true,
	},
	{
		anchorX: 0.66,
		anchorY: -0.12,
		baseAngle: -0.2,
		swingAmp: 0.14,
		swingSpeed: 0.29,
		phase: 2.7,
		topWidth: 0.004,
		spread: 0.036,
		lengthFactor: 1.32,
		alpha: 0.12,
		colorKey: 'beamLaser',
		isLaser: true,
	},
]

const HAZES: HazeConfig[] = [
	{
		xFactor: 0.24,
		yFactor: 0.32,
		radiusFactor: 0.45,
		driftX: 0.04,
		driftY: 0.03,
		speed: 0.16,
		phase: 0.4,
		alpha: 0.24,
		colorKey: 'stageAmbient',
	},
	{
		xFactor: 0.72,
		yFactor: 0.46,
		radiusFactor: 0.48,
		driftX: 0.05,
		driftY: 0.03,
		speed: 0.13,
		phase: 2.4,
		alpha: 0.18,
		colorKey: 'beamSecondary',
	},
	{
		xFactor: 0.48,
		yFactor: 0.72,
		radiusFactor: 0.5,
		driftX: 0.03,
		driftY: 0.02,
		speed: 0.18,
		phase: 4.1,
		alpha: 0.16,
		colorKey: 'beamPrimary',
	},
]

const createParticles = (count: number): DustParticle[] =>
	Array.from({ length: count }, (_, i) => ({
		x: ((i * 73) % 100) / 100 + Math.random() * 0.03,
		y: Math.random(),
		radius: 1.1 + Math.random() * 2.1,
		speedY: 0.012 + Math.random() * 0.024,
		driftFreq: 0.4 + Math.random() * 0.8,
		driftAmp: 0.004 + Math.random() * 0.01,
		phase: Math.random() * Math.PI * 2,
		alpha: 0.22 + Math.random() * 0.48,
		useSecondary: i % 3 === 0,
	}))

const clonePalette = (p: GodLightPalette): GodLightPalette => ({
	stageAmbient: [...p.stageAmbient],
	stageBase: [...p.stageBase],
	stageDeep: [...p.stageDeep],
	beamPrimary: [...p.beamPrimary],
	beamSecondary: [...p.beamSecondary],
	beamLaser: [...p.beamLaser],
	accentGlow: [...p.accentGlow],
})

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const lerpRgb = (from: RGB, to: RGB, t: number): RGB => [
	lerp(from[0], to[0], t),
	lerp(from[1], to[1], t),
	lerp(from[2], to[2], t),
]

const canvasRef = ref<HTMLCanvasElement | null>(null)
const particles = createParticles(34)

let currentPalette: GodLightPalette = clonePalette(props.palette || DEFAULT_GODLIGHT_PALETTE)
let targetPalette: GodLightPalette = clonePalette(props.palette || DEFAULT_GODLIGHT_PALETTE)

let rafId: number | null = null
let resizeObserver: ResizeObserver | null = null
let reducedMotionQuery: MediaQueryList | null = null
let isPageVisible = typeof document !== 'undefined' ? !document.hidden : true
let reduceMotion = false

let width = 0
let height = 0
let dpr = 1

// 初始时间取 2.4，确保静态/减弱动态模式下首帧就是光束舒展的最佳构图
let animTime = 2.4
let lastTimestamp = 0
let motionScale = props.isPlaying ? 1 : 0.18
let pulseEnergy = 0

const updateCanvasSize = () => {
	const canvas = canvasRef.value
	if (!canvas) return
	const rect = canvas.getBoundingClientRect()
	if (rect.width <= 0 || rect.height <= 0) return

	dpr = Math.min(window.devicePixelRatio || 1, 2)
	width = rect.width
	height = rect.height
	canvas.width = Math.round(width * dpr)
	canvas.height = Math.round(height * dpr)
}

const drawBeamPolygon = (
	ctx: CanvasRenderingContext2D,
	beam: BeamConfig,
	time: number,
	pulse: number,
	color: RGB
) => {
	const startX = beam.anchorX * width
	const startY = beam.anchorY * height
	const angle = beam.baseAngle + Math.sin(time * beam.swingSpeed + beam.phase) * beam.swingAmp
	const length = Math.hypot(width, height) * beam.lengthFactor

	const dx = Math.sin(angle)
	const dy = Math.cos(angle)
	const perpX = dy
	const perpY = -dx

	const endX = startX + dx * length
	const endY = startY + dy * length

	const halfTop = (beam.topWidth * width) / 2
	const halfBottom = halfTop + beam.spread * Math.max(width, height * 0.75)

	const breathe = 0.85 + 0.15 * Math.sin(time * (beam.swingSpeed * 1.9) + beam.phase * 1.3)
	const pulseBoost = beam.isLaser ? 1 + pulse * 0.45 : 1 + pulse * 0.28
	const alpha = Math.min(0.5, beam.alpha * breathe * pulseBoost)

	// 多层同轴宽度衰减 + 柔焦滤镜，模拟真实体积舞台雾光
	const shells = beam.isLaser
		? [
			{ widthScale: 1.8, alphaScale: 0.28, isWhite: false },
			{ widthScale: 0.8, alphaScale: 0.65, isWhite: false },
			{ widthScale: 0.28, alphaScale: 0.55, isWhite: true },
		]
		: [
			{ widthScale: 1.45, alphaScale: 0.22, isWhite: false },
			{ widthScale: 1.05, alphaScale: 0.42, isWhite: false },
			{ widthScale: 0.68, alphaScale: 0.55, isWhite: false },
			{ widthScale: 0.34, alphaScale: 0.42, isWhite: true },
		]

	ctx.save()
	ctx.filter = beam.isLaser ? 'blur(8px)' : 'blur(26px)'

	for (const shell of shells) {
		const wTop = halfTop * shell.widthScale
		const wBot = halfBottom * shell.widthScale
		const sAlpha = alpha * shell.alphaScale
		const shellColor: RGB = shell.isWhite ? [255, 255, 255] : color

		const grad = ctx.createLinearGradient(startX, startY, endX, endY)
		grad.addColorStop(0, rgbToCss(shellColor, sAlpha * (shell.isWhite ? 0.55 : 0.95)))
		grad.addColorStop(0.35, rgbToCss(color, sAlpha * 0.62))
		grad.addColorStop(0.75, rgbToCss(color, sAlpha * 0.18))
		grad.addColorStop(1, rgbToCss(color, 0))

		ctx.fillStyle = grad
		ctx.beginPath()
		ctx.moveTo(startX - perpX * wTop, startY - perpY * wTop)
		ctx.lineTo(startX + perpX * wTop, startY + perpY * wTop)
		ctx.lineTo(endX + perpX * wBot, endY + perpY * wBot)
		ctx.lineTo(endX - perpX * wBot, endY - perpY * wBot)
		ctx.closePath()
		ctx.fill()
	}

	ctx.restore()
}

const renderFrame = (dt: number) => {
	const canvas = canvasRef.value
	if (!canvas || width <= 0 || height <= 0) return
	const ctx = canvas.getContext('2d')
	if (!ctx) return

	// 切歌平滑调色板过渡
	const colorLerpT = reduceMotion ? 1 : 1 - Math.exp(-dt * 2.8)
	currentPalette = {
		stageAmbient: lerpRgb(currentPalette.stageAmbient, targetPalette.stageAmbient, colorLerpT),
		stageBase: lerpRgb(currentPalette.stageBase, targetPalette.stageBase, colorLerpT),
		stageDeep: lerpRgb(currentPalette.stageDeep, targetPalette.stageDeep, colorLerpT),
		beamPrimary: lerpRgb(currentPalette.beamPrimary, targetPalette.beamPrimary, colorLerpT),
		beamSecondary: lerpRgb(currentPalette.beamSecondary, targetPalette.beamSecondary, colorLerpT),
		beamLaser: lerpRgb(currentPalette.beamLaser, targetPalette.beamLaser, colorLerpT),
		accentGlow: lerpRgb(currentPalette.accentGlow, targetPalette.accentGlow, colorLerpT),
	}

	// 播放/暂停平滑阻尼与切行光脉冲衰减
	const targetMotion = props.isPlaying ? 1 : 0.14
	motionScale += (targetMotion - motionScale) * (1 - Math.exp(-dt * 4))
	pulseEnergy *= Math.exp(-dt * 2.6)
	if (!reduceMotion) {
		animTime += dt * motionScale
	}

	ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
	// 透明清屏：下层承托全彩封面底幕与景深溶幕，Canvas 专职前景追光、雾气与浮尘
	ctx.clearRect(0, 0, width, height)

	// 1. 顶部主光源晕开
	ctx.globalCompositeOperation = 'screen'
	const topGlow = ctx.createRadialGradient(
		width * 0.46,
		-height * 0.08,
		0,
		width * 0.46,
		height * 0.12,
		Math.max(width, height) * 0.72
	)
	topGlow.addColorStop(0, rgbToCss(currentPalette.beamPrimary, 0.28 + pulseEnergy * 0.1))
	topGlow.addColorStop(0.48, rgbToCss(currentPalette.stageAmbient, 0.14))
	topGlow.addColorStop(1, rgbToCss(currentPalette.stageBase, 0))
	ctx.fillStyle = topGlow
	ctx.fillRect(0, 0, width, height)

	// 2. 中景舞台烟雾弥漫层
	for (const haze of HAZES) {
		const cx = (haze.xFactor + Math.sin(animTime * haze.speed + haze.phase) * haze.driftX) * width
		const cy = (haze.yFactor + Math.cos(animTime * haze.speed * 0.9 + haze.phase) * haze.driftY) * height
		const r = Math.max(width, height) * haze.radiusFactor
		const hazeColor = currentPalette[haze.colorKey]
		const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
		hg.addColorStop(0, rgbToCss(hazeColor, haze.alpha))
		hg.addColorStop(0.55, rgbToCss(hazeColor, haze.alpha * 0.35))
		hg.addColorStop(1, rgbToCss(hazeColor, 0))
		ctx.fillStyle = hg
		ctx.fillRect(0, 0, width, height)
	}

	// 3. 体积追光束与细锐高光镭射
	ctx.globalCompositeOperation = 'lighter'
	for (const beam of BEAMS) {
		drawBeamPolygon(ctx, beam, animTime, pulseEnergy, currentPalette[beam.colorKey])
	}

	// 4. 底部「舞台地光」泛光
	const stageY = height * 0.92
	const stageRadius = Math.max(width * 0.62, 360)
	ctx.save()
	ctx.translate(width * 0.5, stageY)
	ctx.scale(1.35, 0.36)
	const stageGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, stageRadius)
	stageGlow.addColorStop(0, rgbToCss(currentPalette.accentGlow, 0.22 + pulseEnergy * 0.1))
	stageGlow.addColorStop(0.45, rgbToCss(currentPalette.beamSecondary, 0.1))
	stageGlow.addColorStop(1, rgbToCss(currentPalette.stageBase, 0))
	ctx.fillStyle = stageGlow
	ctx.beginPath()
	ctx.arc(0, 0, stageRadius, 0, Math.PI * 2)
	ctx.fill()
	ctx.restore()

	// 5. 上浮微光浮尘粒子
	for (const p of particles) {
		if (!reduceMotion) {
			p.y -= p.speedY * dt * (motionScale + pulseEnergy * 0.8)
			if (p.y < -0.04) {
				p.y = 1.04
				p.x = Math.random()
			}
		}
		const px = (p.x + Math.sin(animTime * p.driftFreq + p.phase) * p.driftAmp) * width
		const py = p.y * height
		const twinkle = 0.65 + 0.35 * Math.sin(animTime * 1.4 + p.phase)
		const pAlpha = Math.min(0.85, p.alpha * twinkle * (0.7 + pulseEnergy * 0.4))
		const pColor = p.useSecondary ? currentPalette.beamSecondary : currentPalette.accentGlow
		const pr = p.radius * (1 + pulseEnergy * 0.15)

		const pg = ctx.createRadialGradient(px, py, 0, px, py, pr * 2.8)
		pg.addColorStop(0, rgbToCss([255, 255, 255], pAlpha))
		pg.addColorStop(0.35, rgbToCss(pColor, pAlpha * 0.7))
		pg.addColorStop(1, rgbToCss(pColor, 0))
		ctx.fillStyle = pg
		ctx.beginPath()
		ctx.arc(px, py, pr * 2.8, 0, Math.PI * 2)
		ctx.fill()
	}

	// 6. 同色系柔和边缘暗角（以封面深色 stageDeep 替代死黑，保持全屏沉浸一致性）
	ctx.globalCompositeOperation = 'source-over'
	const vignette = ctx.createRadialGradient(
		width * 0.5,
		height * 0.46,
		Math.min(width, height) * 0.3,
		width * 0.5,
		height * 0.5,
		Math.max(width, height) * 0.82
	)
	vignette.addColorStop(0, rgbToCss(currentPalette.stageDeep, 0))
	vignette.addColorStop(1, rgbToCss(currentPalette.stageDeep, 0.46))
	ctx.fillStyle = vignette
	ctx.fillRect(0, 0, width, height)
}

const tick = (now: number) => {
	if (!props.active || !isPageVisible || reduceMotion) {
		rafId = null
		return
	}
	const dt = lastTimestamp ? Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000)) : 0.016
	lastTimestamp = now
	renderFrame(dt)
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
	updateCanvasSize()
	if (!props.active || !isPageVisible) {
		stopLoop()
		return
	}
	if (reduceMotion) {
		stopLoop()
		renderFrame(0.016)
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
		}
	},
	{ immediate: true }
)

watch(
	() => props.palette,
	nextPalette => {
		targetPalette = clonePalette(nextPalette || DEFAULT_GODLIGHT_PALETTE)
		if (props.active && reduceMotion) {
			renderFrame(1)
		}
	},
	{ deep: true }
)

watch(
	() => props.beatTrigger,
	() => {
		if (props.active && props.isPlaying) {
			pulseEnergy = Math.min(0.85, pulseEnergy + 0.52)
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

	if (canvasRef.value && typeof ResizeObserver !== 'undefined') {
		resizeObserver = new ResizeObserver(() => {
			updateCanvasSize()
			if (props.active && reduceMotion) {
				renderFrame(0.016)
			}
		})
		resizeObserver.observe(canvasRef.value)
	}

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
	if (resizeObserver) {
		resizeObserver.disconnect()
		resizeObserver = null
	}
})
</script>
