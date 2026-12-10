<!--
 * @Author       : lastshrek
 * @Date         : 2025-01-18 22:36:46
 * @LastEditors  : lastshrek
 * @LastEditTime : 2026-12-08 23:49:00
 * @FilePath     : /src/views/History.vue
 * @Description  : 播放历史
 * Copyright 2025 lastshrek, All Rights Reserved.
 * 2025-01-18 22:36:46
-->
<template>
	<div class="w-full">
		<div class="bg-black md:bg-[#070709] w-full md:h-screen pt-14 md:pt-16 pb-28 md:pb-20">
			<!-- 移动端吸顶标题（方案 A） -->
			<div class="md:hidden sticky top-14 z-10 bg-black/92 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between gap-3">
				<div class="min-w-0">
					<h1 class="text-white text-lg font-bold leading-tight album-title">播放历史</h1>
					<p class="text-gray-400 text-xs mt-0.5 player-text tabular-nums">{{ playHistory.length }} 首歌曲</p>
				</div>
				<button
					v-if="playHistory.length > 0"
					type="button"
					class="bg-white text-black px-4 h-9 rounded-full hover:bg-white/90 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 text-xs font-medium player-text flex-shrink-0"
					@click="playAll"
				>
					<svg class="w-3.5 h-3.5" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
						<path
							d="M732.502883 465.602819c-107.883492-82.3454-215.772403-164.681769-323.652282-247.014525-38.414608-29.327534-93.780555-1.929039-93.780555 46.396277v494.029051c0 48.325316 55.365948 75.725617 93.780555 46.398084 107.87988-82.332757 215.76879-164.669126 323.652282-247.014525 30.61356-23.357989 30.61356-69.436372 0-92.794362z"
							fill="currentColor"
						/>
					</svg>
					<span>播放全部</span>
				</button>
			</div>

			<div class="w-full md:container md:mx-auto md:h-full md:overflow-y-scroll flex flex-col text-[#f4f4f6] px-2 md:px-6 pt-2 md:pt-0">
				<!-- 桌面端容器内吸顶标题 -->
				<div class="hidden md:flex sticky top-0 z-10 bg-[#070709]/92 backdrop-blur-md surface-chrome-blur border-b border-white/[0.08] px-4 py-4 mb-2 justify-between items-center">
					<h1 class="text-[#f4f4f6] text-2xl font-bold tracking-tight album-title">
						播放历史
						<span class="ml-2 text-xs font-normal text-zinc-400 player-text tabular-nums">({{ playHistory.length }} 首)</span>
					</h1>
					<button
						v-if="playHistory.length > 0"
						type="button"
						class="bg-[#f4f4f6] text-[#0d0d10] px-5 h-9 rounded-full hover:bg-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm font-semibold player-text desktop-focus"
						@click="playAll"
					>
						<Play class="w-3.5 h-3.5 fill-current" />
						<span>播放全部</span>
					</button>
				</div>
				<div class="w-full">
					<div v-if="playHistory.length > 0">
						<div
							v-for="(track, index) in playHistory"
							:key="`${track.id}-${track.nId}-${index}`"
							class="flex md:grid md:grid-cols-12 items-center justify-between gap-2.5 md:gap-0 py-2.5 md:py-3 px-2.5 md:px-4 rounded-xl group player-text cursor-pointer transition-colors"
							:class="{
								'bg-[#f4f4f6] text-[#0d0d10]': isCurrentTrack(track),
								'hover:bg-white/[0.06]': !isCurrentTrack(track),
								'opacity-40': track.fee === 1 && !isNeteaseVip,
							}"
							@click="playTrack(track)"
						>
							<!-- index -->
							<div class="hidden md:block col-span-1 text-sm tabular-nums" :class="isCurrentTrack(track) ? 'text-black/75 font-semibold' : 'text-zinc-400'">{{ index + 1 }}</div>
							<!-- cover & meta -->
							<div class="flex-1 min-w-0 md:col-span-5 flex items-center space-x-3">
								<img v-lazy="track.cover_url" class="w-10 h-10 rounded-lg flex-shrink-0 object-cover border border-white/10" />
								<div class="min-w-0 flex-1">
									<p class="text-sm font-medium album-title truncate">
										{{ track.name }}
										<span
											v-if="track.type === 'netease'"
											class="ml-1.5 text-[10px] px-1.5 py-0.5 rounded font-medium"
											:class="isCurrentTrack(track) ? 'bg-black/10 text-[#0d0d10]' : 'bg-white/15 text-zinc-200'"
										>
											网易
										</span>
										<span v-if="track.fee === 1" class="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-500">VIP</span>
									</p>
									<div
										class="flex items-center text-xs mt-0.5 md:mt-1 truncate"
										:class="isCurrentTrack(track) ? 'text-black/70' : 'text-zinc-400'"
									>
										<div
											v-for="(artist, idx) in track.ar"
											:key="'artist' + artist.id + idx"
											class="pointer-events-none md:pointer-events-auto"
											@click.stop="handleArtistClick(artist.id)"
										>
											<span class="md:cursor-pointer md:hover:underline">
												{{ artist.name }}
											</span>
											<span v-if="idx < track.ar.length - 1 && track.ar.length > 1" class="mx-1">/</span>
										</div>
										<span v-if="track.album" class="md:hidden ml-1 opacity-75 truncate">· {{ track.album }}</span>
									</div>
								</div>
							</div>
							<!-- album -->
							<div
								class="hidden md:block col-span-4 text-sm truncate"
								:class="isCurrentTrack(track) ? 'text-black/70' : 'text-zinc-400'"
							>
								{{ track.album || '-' }}
							</div>
							<!-- duration & action -->
							<div
								class="flex-shrink-0 md:col-span-2 flex items-center justify-end space-x-1 md:space-x-4"
								:class="isCurrentTrack(track) ? 'text-black/70' : 'text-zinc-400'"
							>
								<span class="text-xs md:text-sm tabular-nums">
									{{ formatTime(track.duration) }}
								</span>
								<button
									v-if="isLoggedIn || hasArtists(track)"
									type="button"
									aria-label="歌曲操作"
									class="w-9 h-9 -mr-1.5 flex items-center justify-center rounded-full active:bg-white/10 md:w-7 md:h-7 md:mr-0 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
									:class="isCurrentTrack(track) ? 'hover:bg-black/10 text-black/70 hover:text-black' : 'hover:bg-white/10 text-zinc-400 hover:text-white'"
									@click.stop="showTrackMenu($event, track)"
								>
									<MoreHorizontal class="h-4 w-4" />
								</button>
							</div>
						</div>
					</div>
					<div v-else class="flex flex-col items-center justify-center py-20 text-gray-500 player-text">
						<History class="w-10 h-10 mb-3 opacity-50" />
						<p class="text-sm">暂无播放历史</p>
					</div>
				</div>
			</div>
		</div>

		<!-- 歌曲操作菜单 -->
		<TrackActionSheet
			v-model:open="showTrackMenuDialog"
			:track="selectedTrack"
			:is-logged-in="isLoggedIn"
		/>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { usePlayerStore } from '@/store/modules/player'
import { formatTime } from '@/utils/index'
import { useRouter } from 'vue-router'
import { History, MoreHorizontal } from 'lucide-vue-next'
import TrackActionSheet from '@/components/track/TrackActionSheet.vue'
import type { Track } from '@/interfaces/track'
import { Play } from 'lucide-vue-next'

const isNeteaseVip = computed(() => {
	const vip = JSON.parse(localStorage.getItem('netease-vip') || '{}')
	return vip.vipStatus === 1 || vip.vipStatus === 101 || vip.vipStatus === 2
})
const HISTORY_STORAGE_KEY = 'playHistory'
const playHistory = ref<Track[]>([])
const playerStore = usePlayerStore()
const router = useRouter()
const isLoggedIn = ref(!!localStorage.getItem('token'))
const showTrackMenuDialog = ref(false)
const selectedTrack = ref<any>(null)

const isCurrentTrack = (track: Track) => {
	return playerStore.currentTrack.type == 'netease'
		? playerStore.currentTrack.nId == track.nId
		: playerStore.currentTrack.id == track.id
}

const hasArtists = (track: any) => {
	return Array.isArray(track?.ar) && track.ar.some((a: any) => a && a.id && a.name)
}

const showTrackMenu = (e: MouseEvent, track: any) => {
	e.stopPropagation()
	selectedTrack.value = track
	showTrackMenuDialog.value = true
}

const getPlayHistory = () => {
	try {
		const historyJson = localStorage.getItem(HISTORY_STORAGE_KEY)
		playHistory.value = historyJson ? JSON.parse(historyJson) : []
	} catch (error) {
		console.error('获取播放历史失败:', error)
		playHistory.value = []
	}
}

const playTrack = (track: Track) => {
	playerStore.setGlobalQueue([track], 0)
	playerStore.setCurrentIndex(0)
}

const playAll = () => {
	if (playHistory.value.length === 0) return
	playerStore.setGlobalQueue(playHistory.value, 0)
}

const handleArtistClick = (artistId: number) => {
	if (!artistId) return
	router.push({
		path: `/artist/${artistId}`,
	})
}

onMounted(() => {
	getPlayHistory()
})
</script>

<style scoped>
.album-title {
	font-family: 'Outfit', sans-serif;
}

.player-text {
	font-family: 'Inter', sans-serif;
}
</style>
