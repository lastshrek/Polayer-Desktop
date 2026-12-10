<template>
	<div
		ref="railRef"
		class="comet-slider relative w-full flex cursor-pointer select-none touch-none group"
		:class="slim ? 'h-4 items-end' : 'h-6 items-center'"
		role="slider"
		:aria-label="ariaLabel"
		aria-valuemin="0"
		aria-valuemax="100"
		:aria-valuenow="Math.round(displayProgress)"
		@pointerdown="onPointerDown"
		@pointermove="onPointerMove"
		@pointerup="onPointerUp"
		@pointercancel="onPointerCancel"
	>
		<!-- 轨道底槽 -->
		<div
			class="relative w-full rounded-full transition-all duration-150"
			:class="
				slim
					? 'h-[3px] group-hover:h-[4px]'
					: isDragging
						? 'h-[6px]'
						: 'h-[4px] group-hover:h-[6px]'
			"
			style="background-color: rgba(255, 255, 255, 0.2)"
		>
			<!-- 克制的彗星尾晕：仅在动态效果开启时显示，静态音量条不渲染 -->
			<div
				v-if="showEffects && displayProgress > 0.6"
				class="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 overflow-hidden"
				:style="haloClipStyle"
			>
				<div
					class="comet-halo absolute right-0 top-1/2 -translate-y-1/2"
					:class="{ 'comet-halo-playing': isPlaying && !isDragging }"
					:style="haloStyle"
				></div>
			</div>

			<!-- 已播放 / 已填充胶囊主轨 -->
			<div
				class="relative h-full rounded-full overflow-hidden"
				:style="fillStyle"
			>
				<div
					v-if="showEffects && isPlaying"
					class="comet-shimmer pointer-events-none absolute inset-y-0 left-0 w-full"
				></div>
			</div>

			<!-- 仅在拖拽调整进度时显现柔和指尖光点，常态保持完整光柱形态 -->
			<span
				v-if="displayProgress > 0.4"
				class="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 rounded-full transition-all duration-150"
				:class="isDragging ? 'w-2.5 h-2.5 opacity-100 scale-100' : 'w-2 h-2 opacity-0 scale-75'"
				:style="headTipStyle"
			></span>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { type RGB, rgbToCss } from '@/composables/useGodLightPalette'

const props = withDefaults(
	defineProps<{
		modelValue: number
		accentColor: RGB
		isPlaying: boolean
		disabled?: boolean
		slim?: boolean
		showEffects?: boolean
		ariaLabel?: string
	}>(),
	{
		disabled: false,
		slim: false,
		showEffects: true,
		ariaLabel: '播放进度',
	}
)

const emit = defineEmits<{
	(e: 'update:modelValue', value: number): void
	(e: 'seek', value: number): void
	(e: 'scrub-start'): void
	(e: 'scrub-end'): void
}>()

const railRef = ref<HTMLElement | null>(null)
const isDragging = ref(false)
const dragValue = ref(0)

const clampedModel = computed(() => {
	const v = Number(props.modelValue)
	return Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0
})

const displayProgress = computed(() => (isDragging.value ? dragValue.value : clampedModel.value))

const fillStyle = computed(() => {
	const mainSoft = rgbToCss(props.accentColor, 0.85)
	const mainBright = rgbToCss(
		[
			Math.min(255, props.accentColor[0] + 44),
			Math.min(255, props.accentColor[1] + 44),
			Math.min(255, props.accentColor[2] + 44),
		],
		0.95
	)
	if (!props.showEffects) {
		return {
			width: `${displayProgress.value}%`,
			backgroundColor: rgbToCss(props.accentColor, 0.92),
		}
	}
	return {
		width: `${displayProgress.value}%`,
		background: `linear-gradient(90deg, ${mainSoft} 0%, ${mainBright} 76%, rgba(255, 255, 255, 0.96) 100%)`,
		boxShadow: `0 0 6px ${rgbToCss(props.accentColor, 0.34)}`,
	}
})

// 将彗星尾晕约束在已播放宽度内，左右两缘均有软化遮罩且起点平滑淡入，彻底杜绝任何切边
const haloClipStyle = computed(() => {
	const mask = 'linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.65) 14%, #000 28%, #000 92%, transparent 100%)'
	return {
		width: `${displayProgress.value}%`,
		height: props.slim ? '18px' : '26px',
		opacity: Math.min(1, displayProgress.value / 10),
		webkitMaskImage: mask,
		maskImage: mask,
	}
})

// 收紧后的不对称彗星尾晕：贴合胶囊光柱末端，不再大面积漫溢遮挡下方封面
const haloStyle = computed(() => {
	const tailWidth = props.slim ? 38 : 56
	const haloHeight = props.slim ? 8 : 12
	return {
		width: `${tailWidth}px`,
		height: `${haloHeight}px`,
		background: `radial-gradient(ellipse 88% 76% at 86% 50%, rgba(255, 255, 255, 0.36) 0%, ${rgbToCss(
			props.accentColor,
			0.26
		)} 28%, ${rgbToCss(props.accentColor, 0.08)} 62%, transparent 100%)`,
		filter: props.slim ? 'blur(2.5px)' : 'blur(3.5px)',
	}
})

const headTipStyle = computed(() => ({
	left: `${displayProgress.value}%`,
	backgroundColor: '#ffffff',
	boxShadow: `0 0 8px rgba(255, 255, 255, 0.9), 0 0 12px ${rgbToCss(props.accentColor, 0.7)}`,
}))

const updateFromClientX = (clientX: number) => {
	const el = railRef.value
	if (!el) return
	const rect = el.getBoundingClientRect()
	if (rect.width <= 0) return
	const pct = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
	dragValue.value = pct
	emit('update:modelValue', pct)
}

const onPointerDown = (e: PointerEvent) => {
	if (props.disabled) return
	isDragging.value = true
	emit('scrub-start')
	updateFromClientX(e.clientX)
	try {
		;(e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId)
	} catch {
		// 忽略合成或已失活指针的捕获异常
	}
}

const onPointerMove = (e: PointerEvent) => {
	if (!isDragging.value) return
	updateFromClientX(e.clientX)
}

const onPointerUp = (e: PointerEvent) => {
	if (!isDragging.value) return
	updateFromClientX(e.clientX)
	const finalVal = Math.min(100, Math.max(0, dragValue.value))
	isDragging.value = false
	try {
		;(e.currentTarget as HTMLElement | null)?.releasePointerCapture?.(e.pointerId)
	} catch {
		// 忽略合成或未捕获指针的释放异常
	}
	emit('seek', finalVal)
	emit('scrub-end')
}

const onPointerCancel = (e: PointerEvent) => {
	if (!isDragging.value) return
	isDragging.value = false
	try {
		;(e.currentTarget as HTMLElement | null)?.releasePointerCapture?.(e.pointerId)
	} catch {
		// 忽略合成或未捕获指针的释放异常
	}
	emit('scrub-end')
}
</script>

<style scoped>
.comet-shimmer {
	background: linear-gradient(
		90deg,
		transparent 0%,
		rgba(255, 255, 255, 0.04) 22%,
		rgba(255, 255, 255, 0.22) 52%,
		rgba(255, 255, 255, 0.06) 80%,
		transparent 100%
	);
	background-size: 70% 100%;
	background-repeat: no-repeat;
	animation: comet-flow 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.comet-halo-playing {
	animation: comet-halo-breathe 2.3s ease-in-out infinite;
}

@keyframes comet-flow {
	0% {
		background-position: -90% 0;
		opacity: 0.4;
	}
	45% {
		opacity: 0.95;
	}
	100% {
		background-position: 185% 0;
		opacity: 0.35;
	}
}

@keyframes comet-halo-breathe {
	0%, 100% {
		opacity: 0.72;
		transform: translateY(-50%) scaleX(0.95);
	}
	50% {
		opacity: 1;
		transform: translateY(-50%) scaleX(1.06);
	}
}

@media (prefers-reduced-motion: reduce) {
	.comet-shimmer,
	.comet-halo-playing {
		animation: none;
	}
}
</style>
