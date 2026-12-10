<!--
 * @Author       : lastshrek
 * @Date         : 2023-09-05 16:32:07
 * @LastEditors  : lastshrek
 * @LastEditTime : 2026-12-08 23:38:00
 * @FilePath     : /src/views/Artist.vue
 * @Description  : Artist Page
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-05 16:32:07
-->
<template>
	<div class="bg-black md:bg-[#070709] w-full md:h-screen pt-14 md:pt-16 pb-28 md:pb-20">
		<div ref="scrollContainer" class="w-full md:container md:mx-auto md:pt-6 md:h-full md:overflow-y-scroll flex flex-col text-[#f4f4f6] px-0 md:px-6">
			<template v-if="!isLoading">
				<!-- 移动端全宽沉浸头（方案 A） -->
				<div class="md:hidden relative w-full h-64 flex flex-col justify-end overflow-hidden bg-[#141418]">
					<img
						v-if="artist.avatar"
						v-lazy="artist.avatar"
						alt="Artist"
						class="absolute inset-0 w-full h-full object-cover object-top"
					/>
					<div v-else class="absolute inset-0 bg-gradient-to-br from-[#2b1d2e] via-[#15141e] to-black" />
					<div class="absolute inset-0 bg-gradient-to-b from-black/15 via-black/45 to-black" />
					<div class="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black via-black/85 to-transparent" />
					<div class="relative z-10 px-4 pb-3.5">
						<h1 class="text-2xl font-bold mb-1.5 leading-tight album-title truncate text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
							{{ artist.name }}
						</h1>
						<div v-if="description" class="flex items-center gap-2">
							<p class="flex-1 min-w-0 text-xs text-white/90 truncate player-text drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
								{{ description }}
							</p>
							<button
								type="button"
								class="flex-shrink-0 text-[11px] px-2.5 py-0.5 rounded-full bg-black/65 border border-white/25 backdrop-blur-sm text-white active:bg-black/80 transition-colors player-text"
								@click="toggleShowMore"
							>
								简介 ›
							</button>
						</div>
					</div>
				</div>

				<!-- 移动端吸顶播放栏 -->
				<div
					class="md:hidden sticky top-14 z-20 bg-black/92 backdrop-blur-md border-b border-white/10 px-4 py-2.5 grid grid-cols-2 gap-3"
				>
					<button
						type="button"
						class="bg-white text-black h-10 rounded-full hover:bg-white/90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm font-medium player-text"
						@click="playAll"
					>
						<svg class="w-4 h-4" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
							<path
								d="M732.502883 465.602819c-107.883492-82.3454-215.772403-164.681769-323.652282-247.014525-38.414608-29.327534-93.780555-1.929039-93.780555 46.396277v494.029051c0 48.325316 55.365948 75.725617 93.780555 46.398084 107.87988-82.332757 215.76879-164.669126 323.652282-247.014525 30.61356-23.357989 30.61356-69.436372 0-92.794362z"
								fill="currentColor"
							/>
						</svg>
						<span>播放热门</span>
					</button>
					<button
						type="button"
						class="bg-white/15 border border-white/40 text-white h-10 rounded-full hover:bg-white/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm font-medium player-text"
						@click="playRandom"
					>
						<svg class="w-4 h-4" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
							<path
								d="M768.863 325.733c-48.775 0-170.409 121.182-259.229 207.077-134.661 130.244-261.862 256.802-363.67 256.802h-62.62C57.75 789.612 37 768.828 37 743.223c0-25.604 20.749-46.387 46.342-46.387h62.622c64.335 0 194.592-129.518 299.256-230.745 127.382-123.198 237.392-233.135 323.643-233.135h59.769l-63.418-61.55c-18.113-18.088-18.142-45.665-0.062-63.788 18.08-18.128 47.422-18.164 65.535-0.07l142.708 142.495A46.306 46.306 0 0 1 987 282.83c0 12.308-4.893 24.06-13.604 32.759l-142.71 142.4c-9.043 9.032-20.89 13.328-32.735 13.328-11.875 0-23.749-4.977-32.799-14.05-18.08-18.121-18.05-48.358 0.062-66.445l63.417-65.09h-59.768z m61.824 238.627c-18.113-18.095-47.456-18.066-65.535 0.062-18.08 18.121-18.05 49.237 0.062 67.323l63.417 65.09h-59.768c-38.06 0-101.643-56.357-164.685-115.353-18.69-17.493-48.021-17.394-65.495 1.306-17.486 18.7-16.507 49.382 2.183 66.87 96.042 89.898 160.826 139.952 227.997 139.952h59.769l-63.418 61.549c-18.113 18.087-18.142 46.552-0.062 64.674 9.051 9.072 20.924 13.167 32.799 13.167 11.845 0 23.692-4.74 32.736-13.773l142.708-142.619c8.71-8.7 13.604-20.56 13.604-32.87a46.44 46.44 0 0 0-13.604-32.842L830.687 564.36zM83.342 325.733h62.622c48.84 0 121.646 62.22 179.612 114.893 8.88 8.065 20.026 12.923 31.147 12.923 12.604 0 25.172-4.677 34.315-14.75 17.208-18.954 15.8-49.839-3.146-67.055-90.646-82.365-166.477-138.787-241.928-138.787H83.342C57.749 232.957 37 253.743 37 279.346s20.75 46.387 46.342 46.387z"
								fill="currentColor"
							/>
						</svg>
						<span>随机播放</span>
					</button>
				</div>

				<!-- 桌面端歌手信息 -->
				<div class="hidden md:flex items-end gap-6">
					<div class="w-52 h-52 flex-shrink-0 rounded-2xl overflow-hidden border border-white/10 bg-[#141418]">
						<img v-if="artist.avatar" v-lazy="artist.avatar" alt="Artist" class="w-full h-full object-cover object-top" />
					</div>
					<div class="flex-1 min-w-0 flex flex-col justify-end">
						<h1 class="text-4xl font-bold tracking-tight text-[#f4f4f6] mb-2 album-title">{{ artist.name }}</h1>
						<p class="mb-2.5 custom-truncate text-zinc-400 text-sm max-w-2xl max-h-14 player-text" v-html="artist.briefDesc"></p>
						<div v-if="description.length > 80" class="mb-3">
							<button type="button" class="text-zinc-300 hover:text-white hover:underline text-xs player-text desktop-focus" @click="toggleShowMore">
								查看更多
							</button>
						</div>
						<div class="flex items-center gap-3 mt-1">
							<button
								type="button"
								class="bg-[#f4f4f6] text-[#0d0d10] px-6 h-10 rounded-full hover:bg-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm font-semibold player-text desktop-focus"
								@click="playAll"
							>
								<Play class="w-4 h-4 fill-current" />
								<span>播放热门</span>
							</button>
							<button
								type="button"
								class="bg-white/[0.07] border border-white/15 text-[#f4f4f6] px-6 h-10 rounded-full hover:bg-white/[0.14] hover:border-white/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm font-medium player-text desktop-focus"
								@click="playRandom"
							>
								<Shuffle class="w-4 h-4" />
								<span>随机播放</span>
							</button>
						</div>
					</div>
				</div>

				<!-- 最新专辑 -->
				<template v-if="albums.length > 0">
					<!-- 移动端标题 + 横滑专辑带 -->
					<div class="md:hidden">
						<div class="flex items-center justify-between px-4 pt-4 pb-2">
							<h2 class="text-base font-bold text-white album-title">最新专辑</h2>
							<span class="text-xs text-gray-400 player-text">{{ albums.length }} 张</span>
						</div>
						<div class="flex gap-3 overflow-x-auto px-4 pb-2 snap-x snap-mandatory no-scrollbar">
							<div
								v-for="album in albums"
								:key="album.id"
								class="w-32 flex-shrink-0 snap-start bg-[#16161a] border border-white/5 rounded-xl p-2 active:scale-[0.98] transition-transform cursor-pointer"
								@click="selectAlbum(album.id)"
							>
								<div class="aspect-square w-full rounded-lg overflow-hidden bg-white/5 mb-1.5">
									<img v-lazy="album.picUrl" class="w-full h-full object-cover" />
								</div>
								<p class="text-xs font-semibold text-white truncate album-title">{{ album.name }}</p>
								<p v-if="getAlbumYear(album.publishTime)" class="text-[11px] text-gray-400 mt-0.5 player-text">
									{{ getAlbumYear(album.publishTime) }}
								</p>
							</div>
						</div>
					</div>

					<!-- 桌面端标题 + 网格 -->
					<div class="hidden md:block">
						<HeaderTitle title="最新专辑" :showmore="false" />
						<div class="mt-2 grid grid-cols-5 gap-6">
							<AlbumCard
								v-for="album in albums"
								:key="album.id"
								:id="album.id"
								:type="'netease-album'"
								:name="album.name"
								:cover_url="album.picUrl"
								:image-ratio="'square'"
							/>
						</div>
					</div>
				</template>

				<!-- 热门单曲 -->
				<div class="px-2 md:px-0 mt-1 md:mt-2">
					<div class="md:hidden flex items-center justify-between px-2 pt-3 pb-2">
						<h2 class="text-base font-bold text-white album-title">热门单曲</h2>
						<span class="text-xs text-gray-400 player-text">{{ hotSongs.length }} 首</span>
					</div>
					<div class="hidden md:block">
						<HeaderTitle title="热门单曲" :showmore="false" />
					</div>

					<div class="hidden md:grid grid-cols-12 text-zinc-400 text-xs font-medium py-2.5 px-4 border-b border-white/[0.08] player-text">
						<div class="col-span-1">#</div>
						<div class="col-span-5">标题</div>
						<div class="col-span-4">专辑</div>
						<div class="col-span-2 text-right">时长</div>
					</div>

					<div class="w-full mt-1 md:mt-2">
						<div
							v-for="(item, index) in hotSongs"
							:key="'artist-song-' + (item.nId || item.id || index)"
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
								class="w-6 text-center md:text-left md:w-auto md:col-span-1 text-xs md:text-sm flex-shrink-0 tabular-nums"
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
										<span
											v-if="item.type === 'netease'"
											class="ml-1.5 text-[10px] px-1.5 py-0.5 rounded font-medium"
											:class="isCurrentTrack(item) ? 'bg-black/10 text-[#0d0d10]' : 'bg-white/15 text-zinc-200'"
										>
											网易
										</span>
										<span v-if="item.fee === 1" class="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-500">VIP</span>
									</p>
									<p
										class="text-xs mt-0.5 truncate md:hidden"
										:class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'"
									>
										{{ item.album || artist.name }}
									</p>
								</div>
							</div>
							<!-- album (desktop) -->
							<div
								class="hidden md:block col-span-4 text-sm truncate"
								:class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'"
							>
								{{ item.album || '-' }}
							</div>
							<!-- duration & action -->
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
					</div>
				</div>
			</template>

			<!-- 骨架屏 -->
			<template v-else>
				<!-- 移动端骨架 -->
				<div class="md:hidden flex flex-col w-full">
					<div class="w-full h-64 bg-gray-800/50 animate-pulse" />
					<div class="px-4 py-3 grid grid-cols-2 gap-3 border-b border-white/10">
						<div class="h-10 bg-gray-800/50 animate-pulse rounded-full" />
						<div class="h-10 bg-gray-800/50 animate-pulse rounded-full" />
					</div>
					<div class="px-4 pt-4 pb-2 flex gap-3 overflow-hidden">
						<div v-for="n in 3" :key="n" class="w-32 flex-shrink-0 space-y-2">
							<div class="aspect-square bg-gray-800/50 animate-pulse rounded-lg" />
							<div class="h-3 w-4/5 bg-gray-800/50 animate-pulse rounded" />
						</div>
					</div>
					<div class="px-3 pt-4 space-y-2">
						<div v-for="i in 6" :key="i" class="flex items-center gap-3 py-2 px-1 animate-pulse">
							<div class="w-5 h-3 bg-gray-800/50 rounded" />
							<div class="w-10 h-10 bg-gray-800/50 rounded flex-shrink-0" />
							<div class="flex-1 space-y-2">
								<div class="h-3.5 w-3/5 bg-gray-800/50 rounded" />
								<div class="h-2.5 w-2/5 bg-gray-800/50 rounded" />
							</div>
							<div class="h-3 w-10 bg-gray-800/50 rounded" />
						</div>
					</div>
				</div>

				<!-- 桌面端骨架 -->
				<div class="hidden md:flex flex-col space-y-6 animate-pulse">
					<div class="flex gap-6 items-end">
						<div class="w-52 h-52 bg-[#18181f] rounded-2xl shrink-0" />
						<div class="flex-1 space-y-3">
							<div class="h-9 w-56 bg-[#22222b] rounded-md" />
							<div class="h-4 w-full max-w-xl bg-[#18181f] rounded" />
							<div class="h-4 w-3/4 max-w-md bg-[#18181f] rounded" />
						</div>
					</div>
					<div class="grid grid-cols-5 gap-6">
						<div v-for="n in 5" :key="n" class="aspect-square bg-[#18181f] rounded-xl" />
					</div>
					<div class="space-y-3">
						<div v-for="i in 8" :key="i" class="h-12 bg-[#14141a] rounded-xl" />
					</div>
				</div>
			</template>
		</div>

		<!-- 歌手简介（移动端 Bottom Sheet / 桌面端深色弹窗） -->
		<Sheet v-if="!isDesktop" :open="isModalOpen" @update:open="isModalOpen = $event">
			<SheetContent
				side="bottom"
				class="z-[60] !bg-[#161616] border-t border-white/10 !text-white rounded-t-2xl px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] max-h-[75vh] overflow-y-auto focus:outline-none"
			>
				<div class="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
				<SheetHeader class="text-left pr-6">
					<SheetTitle class="text-base font-semibold text-white album-title">
						{{ artist.name }} · 歌手简介
					</SheetTitle>
				</SheetHeader>
				<SheetDescription class="mt-3 text-sm leading-relaxed text-gray-200 whitespace-pre-line player-text">
					{{ description }}
				</SheetDescription>
			</SheetContent>
		</Sheet>
		<Dialog v-else :open="isModalOpen" @update:open="isModalOpen = $event">
			<DialogContent
				class="sm:max-w-lg rounded-xl !bg-[#1A1A1A] border-gray-800 text-white max-h-[75vh] overflow-y-auto"
			>
				<DialogHeader>
					<DialogTitle class="text-lg font-semibold text-white album-title">{{ artist.name }} · 歌手简介</DialogTitle>
				</DialogHeader>
				<DialogDescription class="text-sm leading-relaxed text-gray-200 whitespace-pre-line player-text">
					{{ description }}
				</DialogDescription>
			</DialogContent>
		</Dialog>

		<!-- 歌曲操作菜单 -->
		<TrackActionSheet
			v-model:open="showTrackMenuDialog"
			:track="selectedTrack"
			:is-logged-in="isLoggedIn"
		/>
	</div>
</template>

<script setup lang="ts">
import { Artist } from '@/interfaces/artist'
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { MoreHorizontal, Play, Shuffle } from 'lucide-vue-next'
import { neteaseArtist, neteaseArtistAlbum, neteaseArtistHotSongs } from '@/api/index'
import { formatTime, handlePromise, showError } from '@/utils/index'
import { usePlayerStore } from '@/store/modules/player'
import HeaderTitle from '@/components/headertitle/HeaderTitle.vue'
import AlbumCard from '@/components/albumcard/AlbumCard.vue'
import TrackActionSheet from '@/components/track/TrackActionSheet.vue'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Track } from '@/interfaces/track'

const isNeteaseVip = computed(() => {
	const vip = JSON.parse(localStorage.getItem('netease-vip') || '{}')
	return vip.vipStatus === 1 || vip.vipStatus === 101 || vip.vipStatus === 2
})

const isLoading = ref(true)
const description = ref('')
const artist_id = ref('')
const isModalOpen = ref(false)
const isLoggedIn = ref(!!localStorage.getItem('token'))
const showTrackMenuDialog = ref(false)
const selectedTrack = ref<any>(null)
const scrollContainer = ref<HTMLElement | null>(null)

const isDesktop = useMediaQuery('(min-width: 768px)')
const playerStore = usePlayerStore()
const route = useRoute()
const router = useRouter()

const artist = ref<Artist>({} as Artist)
const albums = ref<any[]>([])
const hotSongs = ref<Track[]>([])
const playlist = reactive({
	tracks: [] as Track[],
})

const scrollToTop = () => {
	if (scrollContainer.value) {
		scrollContainer.value.scrollTop = 0
	}
	document.querySelectorAll('#app').forEach((el) => {
		el.scrollTop = 0
	})
}

const getArtistInfo = async (id: string) => {
	const [res, err] = await handlePromise(neteaseArtist(id))
	if (artist_id.value !== id) return
	if (err) return showError('获取歌手信息失败')
	if (res) {
		artist.value = res as Artist
		description.value = artist.value.briefDesc || ''
	}
}

const getArtistAlbums = async (id: string) => {
	const [res, err] = await handlePromise(neteaseArtistAlbum(id, '5', '0'))
	if (artist_id.value !== id) return
	if (err) return showError('获取歌手专辑失败')
	albums.value = Array.isArray(res) ? res : []
}

const getArtistHotSongs = async (id: string) => {
	const [res, err] = await handlePromise(neteaseArtistHotSongs(id))
	if (artist_id.value !== id) return
	if (err) return showError('获取歌手热门歌曲失败')
	const list = Array.isArray(res) ? res : []
	hotSongs.value = list
	playlist.tracks = list
}

const loadArtistData = async (id: string) => {
	if (!id) return
	artist_id.value = id
	isLoading.value = true
	isModalOpen.value = false
	scrollToTop()
	try {
		await Promise.all([getArtistInfo(id), getArtistAlbums(id), getArtistHotSongs(id)])
	} finally {
		if (artist_id.value === id) {
			isLoading.value = false
			await nextTick()
			scrollToTop()
		}
	}
}

onMounted(() => {
	if (route.name === 'artist' && typeof route.params.id === 'string') {
		loadArtistData(route.params.id)
	}
})

watch(
	() => [route.name, route.params.id] as const,
	([name, newId]) => {
		if (name === 'artist' && typeof newId === 'string' && newId && newId !== artist_id.value) {
			loadArtistData(newId)
		}
	}
)

const toggleShowMore = () => {
	isModalOpen.value = !isModalOpen.value
}

const getAlbumYear = (publishTime?: number) => {
	if (!publishTime) return ''
	const year = new Date(publishTime).getFullYear()
	return Number.isFinite(year) && year > 1900 ? String(year) : ''
}

const isCurrentTrack = (item: Track) => {
	return playerStore.currentTrack.type == 'netease'
		? playerStore.currentTrack.nId == item.nId
		: !playerStore.currentTrack.type
		? false
		: playerStore.currentTrack.id == item.id
}

const hasArtists = (track: any) => {
	return Array.isArray(track?.ar) && track.ar.some((a: any) => a && a.id && a.name)
}

const showTrackMenu = (e: MouseEvent, track: any) => {
	e.stopPropagation()
	selectedTrack.value = track
	showTrackMenuDialog.value = true
}

const selectTrack = (index: number) => {
	playerStore.setGlobalQueue(playlist.tracks, index)
}

const playAll = () => {
	if (playlist.tracks.length === 0) return
	playerStore.setGlobalQueue(playlist.tracks, 0)
}

const playRandom = () => {
	if (playlist.tracks.length === 0) return
	const randomIndex = Math.floor(Math.random() * playlist.tracks.length)
	playerStore.setGlobalQueue(playlist.tracks, randomIndex)
}

const selectAlbum = (albumId: string | number) => {
	router.push({
		path: `/netease-album/${albumId}`,
	})
}
</script>

<style lang="scss" scoped>
.custom-truncate {
	display: -webkit-box;
	-webkit-line-clamp: 4;
	line-clamp: 4;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.no-scrollbar {
	scrollbar-width: none;
	-ms-overflow-style: none;

	&::-webkit-scrollbar {
		display: none;
	}
}

.album-title {
	font-family: 'Outfit', sans-serif;
}

.player-text {
	font-family: 'Inter', sans-serif;
}
</style>
