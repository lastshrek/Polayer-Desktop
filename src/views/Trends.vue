<!--
 * @Author       : lastshrek
 * @Date         : 2023-09-05 16:28:54
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-01-25 21:25:16
 * @FilePath     : /src/views/Trends.vue
 * @Description  : Trends
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-05 16:28:54
-->
<template>
	<div class="bg-black md:bg-[#070709] w-full md:h-screen pt-14 md:pt-16 pb-28 md:pb-20">
		<!-- 移动端吸顶标题（方案 A） -->
		<div class="md:hidden sticky top-14 z-10 bg-black/92 backdrop-blur-md border-b border-white/10 px-4 py-3">
			<h1 class="text-white text-lg font-bold leading-tight album-title">每周榜单</h1>
			<p class="text-gray-400 text-xs mt-0.5 player-text">一周歌曲收听排行『{{ weekago }} - {{ todayFull }}』</p>
		</div>

		<div class="w-full md:container md:mx-auto md:h-full md:overflow-y-scroll flex flex-col text-[#f4f4f6] px-2 md:px-6 pt-2 md:pt-0">
			<!-- 桌面端容器内吸顶标题 -->
			<div class="hidden md:block sticky top-0 z-10 bg-[#070709]/92 backdrop-blur-md surface-chrome-blur border-b border-white/[0.08] px-4 py-4 mb-2">
				<h1 class="text-[#f4f4f6] text-2xl font-bold tracking-tight album-title">
					每周榜单
					<span class="ml-3 text-xs font-normal text-zinc-400 player-text tabular-nums">
						一周歌曲收听排行『{{ weekago }} - {{ todayFull }}』
					</span>
				</h1>
			</div>
			<!-- tracklist -->
			<div class="w-full">
				<template v-if="!isLoading">
					<div
						v-for="(item, index) in playlist.tracks"
						:key="'index' + index"
						class="flex md:grid md:grid-cols-12 items-center justify-between gap-2.5 md:gap-0 py-2.5 md:py-3 px-2.5 md:px-4 rounded-xl group player-text cursor-pointer transition-colors"
						:class="{
							'bg-[#f4f4f6] text-[#0d0d10]': isCurrentTrack(item),
							'hover:bg-white/[0.06]': !isCurrentTrack(item),
							'opacity-40': item.fee === 1 && !isNeteaseVip,
						}"
						@click="selectTrack(index)"
					>
						<!-- index -->
						<div
							class="w-6 text-center md:text-left md:w-auto md:col-span-1 text-sm flex-shrink-0 tabular-nums"
							:class="
								isCurrentTrack(item)
									? 'text-black/75 font-bold'
									: index < 3
									? 'text-white font-bold md:text-zinc-300 md:font-normal'
									: 'text-zinc-400'
							"
						>
							{{ index + 1 }}
						</div>
						<!-- cover & meta -->
						<div class="flex-1 min-w-0 md:col-span-5 flex items-center space-x-3">
							<img v-lazy="item.cover_url" class="w-10 h-10 rounded-lg flex-shrink-0 object-cover border border-white/10" />
							<div class="min-w-0 flex-1">
								<p class="text-sm font-medium album-title truncate">
									{{ item.name }}
									<span v-if="item.fee === 1" class="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-500">VIP</span>
								</p>
								<div
									class="flex items-center flex-wrap text-xs mt-0.5 md:mt-1 truncate"
									:class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'"
								>
									<div
										v-for="(artist, index) in item.ar"
										:key="'artist' + artist.id + index"
										class="pointer-events-none md:pointer-events-auto"
										@click.stop="handleArtistClick(artist.id)"
									>
										<span class="md:cursor-pointer md:hover:underline">
											{{ artist.name }}
										</span>
										<span v-if="index < item.ar.length - 1 && item.ar.length > 1" class="mx-1">/</span>
									</div>
									<span v-if="item.album" class="md:hidden ml-1 opacity-75 truncate">· {{ item.album }}</span>
								</div>
							</div>
						</div>
						<!-- album -->
						<div
							class="hidden md:block col-span-4 text-sm truncate"
							:class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'"
						>
							{{ item.album || '-' }}
						</div>
						<!-- duration & actions -->
						<div
							class="flex-shrink-0 md:col-span-2 flex items-center justify-end space-x-1 md:space-x-4"
							:class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'"
						>
							<span class="text-xs md:text-sm tabular-nums">
								{{ formatTime(item.duration) }}
							</span>
							<button
								v-if="isLoggedIn || hasArtists(item)"
								type="button"
								aria-label="歌曲操作"
								class="w-9 h-9 -mr-1.5 flex items-center justify-center rounded-full active:bg-white/10 md:w-7 md:h-7 md:mr-0 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
								:class="isCurrentTrack(item) ? 'hover:bg-black/10 text-black/70 hover:text-black' : 'hover:bg-white/10 text-zinc-400 hover:text-white'"
								@click.stop="showTrackMenu($event, item)"
							>
								<MoreHorizontal class="h-4 w-4" />
							</button>
						</div>
					</div>
				</template>
				<template v-else>
					<div
						v-for="i in 10"
						:key="i"
						class="flex md:grid md:grid-cols-12 items-center gap-3 md:gap-0 py-2.5 md:py-3 px-2.5 md:px-4 rounded-lg group player-text animate-pulse"
					>
						<div class="w-6 text-center md:text-left md:w-auto md:col-span-1 text-sm text-gray-500">
							{{ i }}
						</div>
						<div class="flex-1 md:col-span-5 flex items-center gap-3">
							<div class="w-10 h-10 bg-gray-800 rounded md:hidden"></div>
							<div class="h-3 bg-gray-800 rounded w-1/2 md:w-1/4"></div>
						</div>
						<div class="hidden md:block md:col-span-4">
							<div class="h-2 bg-gray-800 rounded w-2/3"></div>
						</div>
						<div class="md:col-span-2 flex items-center justify-end space-x-4">
							<div class="h-2 bg-gray-800 rounded w-10 md:w-1/3"></div>
						</div>
					</div>
				</template>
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
import { computed, onMounted, reactive, ref } from 'vue'
import { MoreHorizontal } from 'lucide-vue-next'
import TrackActionSheet from '@/components/track/TrackActionSheet.vue'
import { usePlayerStore } from '@/store/modules/player'
import { Artist } from '@/interfaces/artist'
import { useRouter } from 'vue-router'
import { formatTime, handlePromise, showError } from '@/utils/index'
import { weeklyTrends } from '@/api/index'
import hotImageSrc from '@/assets/images/hot.png'
import type { Track } from '@/interfaces/track'

const isNeteaseVip = computed(() => {
	const vip = JSON.parse(localStorage.getItem('netease-vip') || '{}')
	return vip.vipStatus === 1 || vip.vipStatus === 101 || vip.vipStatus === 2
})
const playerStore = usePlayerStore()
const todayFull = ref('')
const weekago = ref('')
const isLoading = ref(true)
const isLoggedIn = ref(!!localStorage.getItem('token'))
const showTrackMenuDialog = ref(false)
const selectedTrack = ref<any>(null)
// 当前播放歌曲索引
const active_el = ref(-1)
// 路由
const router = useRouter()
let playlist = reactive({
	title: '',
	cover: '',
	content: '',
	artists: [] as Artist[],
	count: 0,
	updated_at: '',
	currentIndex: -1,
	tracks: [] as Track[],
})

onMounted(async () => {
	// 获取今天日期
	const today = new Date()
	const year = today.getFullYear()
	const month = today.getMonth() + 1
	const day = today.getDate()
	todayFull.value = `${year}年${month}月${day}日`
	// 获取七天前的日期
	const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
	const sevenYear = sevenDaysAgo.getFullYear()
	const sevenMonth = sevenDaysAgo.getMonth() + 1
	const sevenDay = sevenDaysAgo.getDate()
	weekago.value = `${sevenYear}年${sevenMonth}月${sevenDay}日`
	// 获取周榜
	const [res, err] = await handlePromise(weeklyTrends())
	if (err) showError('获取歌单详情失败')
	playlist.tracks = res
	isLoading.value = false
})
// 点击歌曲
const selectTrack = (index: number) => {
	playlist.currentIndex = index
	playerStore.setGlobalQueue(playlist.tracks, index)
	active_el.value = playlist.tracks[index].id
	// TODO update play counts
}

const hasArtists = (track: any) => {
	return Array.isArray(track?.ar) && track.ar.some((a: any) => a && a.id && a.name)
}

const showTrackMenu = (e: MouseEvent, track: any) => {
	e.stopPropagation()
	selectedTrack.value = track
	showTrackMenuDialog.value = true
}

const handleArtistClick = (artistId: number) => {
	if (!artistId) return
	router.push({
		path: `/artist/${artistId}`,
	})
}

const handleAlbumClick = (albumId?: number) => {
	if (!albumId) return
	router.push({
		path: `/album/${albumId}`,
	})
}

const isCurrentTrack = (item: Track) => {
	return playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id
}
</script>

<style scoped lang="scss">
.custom-truncate {
	display: -webkit-box;
	-webkit-line-clamp: 4;
	line-clamp: 4;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.fade-enter-active,
.fade-leave-active {
	transition: opacity 0.7s;
}

.fade-enter,
.fade-leave-to {
	opacity: 0;
}

.album-title {
	font-family: 'Outfit', sans-serif;
}

.player-text {
	font-family: 'Inter', sans-serif;
}
</style>
