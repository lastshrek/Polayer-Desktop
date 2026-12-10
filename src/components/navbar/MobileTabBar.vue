<template>
	<div class="md:hidden">
		<!-- Backdrop -->
		<Transition
			enter-active-class="transition-opacity duration-200 ease-out"
			enter-from-class="opacity-0"
			enter-to-class="opacity-100"
			leave-active-class="transition-opacity duration-150 ease-in"
			leave-from-class="opacity-100"
			leave-to-class="opacity-0"
		>
			<div
				v-if="showMineSheet"
				class="fixed inset-0 z-[41] bg-black/65"
				@click="closeSheet"
			/>
		</Transition>

		<!-- My Music Sheet -->
		<Transition name="mine-sheet">
			<div
				v-if="showMineSheet"
				ref="sheetRef"
				role="dialog"
				aria-label="我的音乐"
				class="sheet-panel fixed bottom-[54px] left-0 right-0 z-[45] rounded-t-[20px] bg-[#141418] border-t border-white/[0.08] px-4 pt-2.5 pb-[calc(env(safe-area-inset-bottom)+0.875rem)] shadow-[0_-12px_40px_rgba(0,0,0,0.65)] max-h-[74vh] overflow-y-auto"
				:class="{ 'sheet-spring': isSnapping }"
				:style="sheetTransformStyle"
			>
				<!-- 拖拽把手 + 标题（支持 1:1 跟手下滑关闭） -->
				<div
					class="touch-none select-none pb-3"
					@pointerdown="onDragStart"
					@pointermove="onDragMove"
					@pointerup="onDragEnd"
					@pointercancel="onDragCancel"
				>
					<div class="mx-auto mb-3 h-1 w-9 rounded-full bg-white/20" />
					<div class="flex items-center justify-between px-0.5">
						<span class="text-[15px] font-semibold text-white tracking-tight album-title">
							{{ auth.isLoggedIn && auth.nickname ? auth.nickname : '我的' }}
						</span>
						<button
							type="button"
							aria-label="关闭"
							class="w-9 h-9 -mr-1.5 rounded-full flex items-center justify-center text-gray-400 active:bg-white/[0.08] active:text-white transition-colors"
							@pointerdown.stop
							@click="closeSheet"
						>
							<X class="w-4 h-4" />
						</button>
					</div>
				</div>

				<!-- 主导航分组（极细分割线原生分组列表） -->
				<div class="rounded-2xl bg-white/[0.04] border border-white/[0.06] divide-y divide-white/[0.06] overflow-hidden">
					<button
						type="button"
						class="w-full min-h-[48px] px-4 flex items-center justify-between gap-3 text-left active:bg-white/[0.07] transition-colors"
						:class="isActive('/favourites') ? 'text-white' : 'text-gray-100'"
						@click="handleFavouritesClick"
					>
						<span class="flex items-center gap-3 min-w-0">
							<Heart
								class="w-[18px] h-[18px] flex-shrink-0"
								:class="isActive('/favourites') ? 'text-white fill-current' : 'text-white'"
							/>
							<span class="text-sm font-medium truncate">我的收藏</span>
						</span>
						<ChevronRight class="w-4 h-4 text-gray-500 flex-shrink-0" />
					</button>

					<button
						type="button"
						class="w-full min-h-[48px] px-4 flex items-center justify-between gap-3 text-left active:bg-white/[0.07] transition-colors"
						:class="isActive('/history') ? 'text-white' : 'text-gray-100'"
						@click="goPath('/history')"
					>
						<span class="flex items-center gap-3 min-w-0">
							<History
								class="w-[18px] h-[18px] flex-shrink-0"
								:class="isActive('/history') ? 'text-white' : 'text-gray-400'"
							/>
							<span class="text-sm font-medium truncate">播放历史</span>
						</span>
						<ChevronRight class="w-4 h-4 text-gray-500 flex-shrink-0" />
					</button>

					<button
						type="button"
						class="w-full min-h-[48px] px-4 flex items-center justify-between gap-3 text-left active:bg-white/[0.07] transition-colors"
						:class="isActive('/feature') ? 'text-white' : 'text-gray-100'"
						@click="goFeature"
					>
						<span class="flex items-center gap-3 min-w-0">
							<MessageSquare
								class="w-[18px] h-[18px] flex-shrink-0"
								:class="isActive('/feature') ? 'text-white' : 'text-gray-400'"
							/>
							<span class="text-sm font-medium truncate">建议反馈</span>
						</span>
						<ChevronRight class="w-4 h-4 text-gray-500 flex-shrink-0" />
					</button>
				</div>

				<!-- 自建歌单（仅登录后） -->
				<div v-if="auth.isLoggedIn" class="mt-4">
					<div class="flex items-center justify-between px-1 mb-2">
						<span class="text-xs font-medium text-gray-400">
							自建歌单<span v-if="playlists.length" class="ml-1 text-gray-500 tabular-nums">({{ playlists.length }})</span>
						</span>
						<button
							type="button"
							class="inline-flex items-center gap-1 min-h-[32px] px-2 -mr-1 text-xs font-medium text-white active:opacity-70 transition-opacity"
							@click="openCreateDialog"
						>
							<Plus class="w-3.5 h-3.5" />
							<span>新建</span>
						</button>
					</div>

					<div class="rounded-2xl bg-white/[0.04] border border-white/[0.06] divide-y divide-white/[0.06] overflow-hidden max-h-48 overflow-y-auto">
						<template v-if="playlists.length">
							<button
								v-for="playlist in playlists"
								:key="playlist.id"
								type="button"
								class="w-full min-h-[48px] px-3.5 py-2 flex items-center justify-between gap-3 text-left active:bg-white/[0.07] transition-colors"
								:class="isPlaylistActive(playlist.id) ? 'text-white' : 'text-gray-100'"
								@click="goPath(`/user-playlist/${playlist.id}`)"
							>
								<span class="flex items-center gap-3 min-w-0">
									<span class="w-8 h-8 rounded-md overflow-hidden bg-white/[0.06] flex items-center justify-center flex-shrink-0">
										<img v-if="playlist.cover" :src="playlist.cover" class="w-full h-full object-cover" />
										<Music v-else class="w-4 h-4 text-gray-400" />
									</span>
									<span class="text-sm font-medium truncate">{{ playlist.title }}</span>
								</span>
								<ChevronRight class="w-4 h-4 text-gray-500 flex-shrink-0" />
							</button>
						</template>
						<button
							v-else
							type="button"
							class="w-full min-h-[48px] px-4 text-xs text-gray-400 active:bg-white/[0.07] transition-colors text-center"
							@click="openCreateDialog"
						>
							暂无歌单，点击创建一个
						</button>
					</div>
				</div>
			</div>
		</Transition>

		<!-- Create Playlist Dialog -->
		<Dialog v-model:open="showCreateDialog">
			<DialogContent class="bg-[#18181c] border-white/10 text-white w-[90vw] max-w-sm rounded-2xl">
				<DialogHeader>
					<DialogTitle class="text-white album-title">新建歌单</DialogTitle>
					<DialogDescription class="sr-only">输入歌单名称并创建新歌单</DialogDescription>
				</DialogHeader>
				<input
					v-model="newPlaylistTitle"
					type="text"
					placeholder="输入歌单名称"
					class="w-full h-11 px-3.5 rounded-xl bg-white/[0.06] border border-white/10 text-base md:text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-white player-text"
					@keydown.enter="confirmCreatePlaylist"
				/>
				<div class="flex justify-end gap-2 mt-2">
					<Button variant="ghost" class="text-gray-400 hover:text-white" @click="showCreateDialog = false">
						取消
					</Button>
					<Button
						class="bg-white hover:bg-white/90 text-black"
						:disabled="!newPlaylistTitle.trim()"
						@click="confirmCreatePlaylist"
					>
						创建
					</Button>
				</div>
			</DialogContent>
		</Dialog>

		<!-- 底部 TabBar：纯图标导航 -->
		<nav
			class="fixed bottom-0 left-0 right-0 z-[46] h-[54px] bg-[#08080a]/95 backdrop-blur-md border-t border-white/10 flex items-center justify-around px-2"
		>
			<button
				type="button"
				aria-label="Home"
				class="flex-1 h-full flex items-center justify-center transition-colors active:scale-95"
				:class="isHomeTabActive ? 'text-white' : 'text-gray-400'"
				@click="goPath('/')"
			>
				<House class="w-5 h-5" />
			</button>
			<button
				type="button"
				aria-label="Trends"
				class="flex-1 h-full flex items-center justify-center transition-colors active:scale-95"
				:class="isTrendsTabActive ? 'text-white' : 'text-gray-400'"
				@click="goPath('/trends')"
			>
				<BarChart3 class="w-5 h-5" />
			</button>
			<button
				type="button"
				aria-label="My Music"
				class="flex-1 h-full flex items-center justify-center transition-colors active:scale-95"
				:class="isMineTabActive ? 'text-white' : 'text-gray-400'"
				@click="toggleMineSheet"
			>
				<UserRound class="w-5 h-5" />
			</button>
		</nav>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
	BarChart3,
	ChevronRight,
	Heart,
	History,
	MessageSquare,
	House,
	Plus,
	Music,
	UserRound,
	X,
} from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'
import { getUserPlaylists, createPlaylist } from '@/api'
import { emitter } from '@/utils/mitt'
import { useAuthStore } from '@/store/modules/auth'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const auth = useAuthStore()

const showMineSheet = ref(false)
const playlists = ref<any[]>([])
const showCreateDialog = ref(false)
const newPlaylistTitle = ref('')

// 手势拖拽关闭状态（1:1 跟手 + 100ms 滑动窗口测速）
const sheetRef = ref<HTMLElement | null>(null)
const dragOffsetY = ref(0)
const isDragging = ref(false)
const isSnapping = ref(false)
let dragStartY = 0
let snapTimer: ReturnType<typeof setTimeout> | null = null
const velocityBuf: Array<[number, number]> = []

const pushVelocitySample = (y: number) => {
	velocityBuf.push([performance.now(), y])
	if (velocityBuf.length > 8) velocityBuf.shift()
}

const getWindowedVelocity = () => {
	if (velocityBuf.length < 2) return 0
	const last = velocityBuf[velocityBuf.length - 1]
	let i = velocityBuf.length - 2
	while (i > 0 && last[0] - velocityBuf[i][0] < 100) i--
	const dt = last[0] - velocityBuf[i][0]
	return dt > 0 ? (last[1] - velocityBuf[i][1]) / dt : 0
}

const sheetTransformStyle = computed(() => {
	if (dragOffsetY.value === 0) return undefined
	return { transform: `translateY(${dragOffsetY.value}px)` }
})

const resetDragState = () => {
	isDragging.value = false
	isSnapping.value = false
	dragOffsetY.value = 0
	velocityBuf.length = 0
}

const onDragStart = (e: PointerEvent) => {
	if (snapTimer) {
		clearTimeout(snapTimer)
		snapTimer = null
	}
	isSnapping.value = false
	isDragging.value = true
	dragStartY = e.clientY
	velocityBuf.length = 0
	pushVelocitySample(e.clientY)
	;(e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId)
}

const onDragMove = (e: PointerEvent) => {
	if (!isDragging.value) return
	const dy = e.clientY - dragStartY
	pushVelocitySample(e.clientY)
	// 向下 1:1 跟随，向上轻微阻尼
	dragOffsetY.value = dy >= 0 ? dy : dy * 0.25
}

const finishDrag = () => {
	if (!isDragging.value) return
	isDragging.value = false
	const sheetHeight = sheetRef.value?.offsetHeight || 320
	const velocity = getWindowedVelocity()
	const shouldClose = dragOffsetY.value > sheetHeight / 3 || velocity > 0.55

	if (shouldClose) {
		isSnapping.value = true
		dragOffsetY.value = sheetHeight
		snapTimer = setTimeout(() => {
			showMineSheet.value = false
			resetDragState()
			snapTimer = null
		}, 180)
		return
	}

	isSnapping.value = true
	dragOffsetY.value = 0
	snapTimer = setTimeout(() => {
		isSnapping.value = false
		snapTimer = null
	}, 260)
}

const onDragEnd = () => {
	finishDrag()
}

const onDragCancel = () => {
	if (!isDragging.value) return
	isDragging.value = false
	isSnapping.value = true
	dragOffsetY.value = 0
	snapTimer = setTimeout(() => {
		isSnapping.value = false
		snapTimer = null
	}, 260)
}

const closeSheet = () => {
	resetDragState()
	showMineSheet.value = false
}

const toggleMineSheet = () => {
	resetDragState()
	showMineSheet.value = !showMineSheet.value
}

const isActive = (path: string) => {
	if (path === '/') return route.path === '/'
	return route.path === path || route.path.startsWith(path)
}

const isPlaylistActive = (id: string | number) => {
	return route.path.startsWith('/user-playlist/') && String(route.params.id) === String(id)
}

const isHomeTabActive = computed(() => !showMineSheet.value && route.path === '/')
const isTrendsTabActive = computed(() => !showMineSheet.value && isActive('/trends'))
const isMineTabActive = computed(
	() =>
		showMineSheet.value ||
		isActive('/favourites') ||
		isActive('/history') ||
		isActive('/feature') ||
		route.path.startsWith('/user-playlist/')
)

const goPath = (path: string) => {
	closeSheet()
	router.push(path)
}

const goFeature = () => {
	closeSheet()
	router.push({ name: 'feature' }).catch(() => {})
}

const handleFavouritesClick = () => {
	if (!auth.isLoggedIn) {
		toast.info('请先登录')
		return
	}
	goPath('/favourites')
}

const loadPlaylists = async () => {
	if (!auth.isLoggedIn) {
		playlists.value = []
		return
	}
	try {
		const data = (await getUserPlaylists()) as any[]
		playlists.value = Array.isArray(data) ? data : []
	} catch {
		playlists.value = []
	}
}

const openCreateDialog = () => {
	closeSheet()
	showCreateDialog.value = true
}

const confirmCreatePlaylist = async () => {
	const title = newPlaylistTitle.value.trim()
	if (!title) return
	try {
		await createPlaylist(title)
		newPlaylistTitle.value = ''
		showCreateDialog.value = false
		await loadPlaylists()
		emitter.emit('playlists-updated')
		toast.success('歌单已创建')
	} catch (error) {
		console.error('Failed to create playlist:', error)
		toast.error('创建歌单失败')
	}
}

const clearPlaylists = () => {
	playlists.value = []
}

onMounted(() => {
	loadPlaylists()
	emitter.on('login-success', loadPlaylists)
	emitter.on('logout', clearPlaylists)
	emitter.on('logout-success', clearPlaylists)
	emitter.on('playlists-updated', loadPlaylists)
	emitter.on('playlist-changed', loadPlaylists)
})

onUnmounted(() => {
	if (snapTimer) clearTimeout(snapTimer)
	emitter.off('login-success', loadPlaylists)
	emitter.off('logout', clearPlaylists)
	emitter.off('logout-success', clearPlaylists)
	emitter.off('playlists-updated', loadPlaylists)
	emitter.off('playlist-changed', loadPlaylists)
})
</script>

<style scoped>
button {
	-webkit-tap-highlight-color: transparent;
}

.sheet-spring {
	transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
}

.mine-sheet-enter-active {
	transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out;
}

.mine-sheet-leave-active {
	transition: transform 180ms ease-in, opacity 160ms ease-in;
}

.mine-sheet-enter-from,
.mine-sheet-leave-to {
	transform: translateY(28px);
	opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
	.sheet-spring,
	.mine-sheet-enter-active,
	.mine-sheet-leave-active {
		transition: none;
	}
}
</style>
