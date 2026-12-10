<template>
	<div class="w-full">
		<div class="bg-black md:bg-[#070709] w-full md:h-screen pt-14 md:pt-16 pb-28 md:pb-20">
			<div ref="scrollContainer" class="w-full md:container md:mx-auto md:h-full md:overflow-y-scroll flex flex-col text-[#f4f4f6] px-0 md:px-6 md:pt-8">
				<!-- Loading -->
				<template v-if="isLoading">
					<div class="md:hidden flex flex-col w-full animate-pulse">
						<div class="px-4 pt-4 pb-3 flex items-center gap-3.5">
							<div class="w-20 h-20 rounded-xl bg-gray-800/60 flex-shrink-0" />
							<div class="flex-1 space-y-2">
								<div class="h-5 w-2/3 bg-gray-800/60 rounded" />
								<div class="h-3 w-1/3 bg-gray-800/60 rounded" />
							</div>
						</div>
						<div class="px-4 py-2.5 grid grid-cols-2 gap-3 border-b border-white/10">
							<div class="h-10 bg-gray-800/60 rounded-full" />
							<div class="h-10 bg-gray-800/60 rounded-full" />
						</div>
						<div class="px-4 pt-3 space-y-2">
							<div v-for="i in 6" :key="i" class="flex items-center gap-3 py-2">
								<div class="w-10 h-10 bg-gray-800/60 rounded flex-shrink-0" />
								<div class="flex-1 space-y-2">
									<div class="h-3.5 w-3/5 bg-gray-800/60 rounded" />
									<div class="h-2.5 w-2/5 bg-gray-800/60 rounded" />
								</div>
								<div class="h-3 w-10 bg-gray-800/60 rounded" />
							</div>
						</div>
					</div>
					<div class="hidden md:flex items-center justify-center pt-20">
						<div class="animate-spin h-8 w-8 border-2 border-white border-t-transparent rounded-full" />
					</div>
				</template>

				<template v-else-if="playlist">
					<!-- 移动端头部 -->
					<div class="md:hidden px-4 pt-4 pb-3 flex items-center gap-3.5 bg-gradient-to-b from-white/15 via-black/40 to-black">
						<div class="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-[#1A1A1A] border border-white/10 flex items-center justify-center">
							<img v-if="playlist.cover" v-lazy="playlist.cover" class="w-full h-full object-cover" />
							<Music v-else class="h-8 w-8 text-gray-500" />
						</div>
						<div class="min-w-0 flex-1">
							<h1 class="text-xl font-bold text-white album-title line-clamp-2 leading-snug">
								{{ playlist.title }}
							</h1>
							<p class="text-xs text-gray-400 mt-1 player-text">
								{{ playlist.count || tracks.length }} 首歌曲
								<span v-if="playlist.duration"> · {{ formatDuration(playlist.duration) }}</span>
							</p>
						</div>
						<button
							type="button"
							aria-label="删除歌单"
							class="w-9 h-9 rounded-full bg-white/5 text-gray-400 active:text-red-400 active:bg-white/10 flex items-center justify-center flex-shrink-0"
							@click="handleDeletePlaylist"
						>
							<Trash2 class="w-4 h-4" />
						</button>
					</div>

					<!-- 移动端吸顶播放栏 -->
					<div class="md:hidden sticky top-14 z-20 bg-black/92 backdrop-blur-md border-b border-white/10 px-4 py-2.5 grid grid-cols-2 gap-3">
						<button
							type="button"
							class="bg-white text-black h-10 rounded-full hover:bg-white/90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm font-medium player-text"
							@click="playAll"
						>
							<Play class="w-4 h-4" />
							<span>播放</span>
						</button>
						<button
							type="button"
							class="bg-white/15 border border-white/40 text-white h-10 rounded-full hover:bg-white/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm font-medium player-text"
							@click="playRandom"
						>
							<Shuffle class="w-4 h-4" />
							<span>随机播放</span>
						</button>
					</div>

					<!-- 桌面端顶部信息 -->
					<div class="hidden md:flex items-end gap-6 w-full">
						<div class="w-52 h-52 flex-shrink-0 rounded-2xl overflow-hidden bg-[#141418] border border-white/10 flex items-center justify-center">
							<img v-if="playlist.cover" v-lazy="playlist.cover" class="w-full h-full object-cover" />
							<Music v-else class="h-16 w-16 text-zinc-600" />
						</div>
						<div class="flex flex-col flex-grow min-w-0">
							<h1 class="text-3xl font-bold mb-2 tracking-tight text-[#f4f4f6] album-title">{{ playlist.title }}</h1>
							<p class="text-xs text-zinc-400 mb-4 player-text tabular-nums">
								{{ playlist.count || tracks.length }} 首歌曲
								<span v-if="playlist.duration"> · {{ formatDuration(playlist.duration) }}</span>
							</p>
							<div class="flex items-center gap-3">
								<button
									type="button"
									class="bg-[#f4f4f6] hover:bg-white text-[#0d0d10] h-10 px-6 rounded-full flex items-center gap-2 text-sm font-semibold player-text active:scale-[0.98] transition-all desktop-focus"
									@click="playAll"
								>
									<Play class="w-4 h-4 fill-current" />
									<span>播放全部</span>
								</button>
								<button
									type="button"
									class="bg-white/[0.07] border border-white/15 text-[#f4f4f6] h-10 px-6 rounded-full hover:bg-white/[0.14] hover:border-white/30 active:scale-[0.98] flex items-center justify-center gap-2 text-sm font-medium player-text transition-all desktop-focus"
									@click="playRandom"
								>
									<Shuffle class="w-4 h-4" />
									<span>随机播放</span>
								</button>
								<button
									type="button"
									class="text-zinc-400 hover:text-red-400 h-10 px-4 rounded-full hover:bg-white/[0.06] flex items-center gap-1.5 text-sm player-text transition-colors desktop-focus"
									@click="handleDeletePlaylist"
								>
									<Trash2 class="w-4 h-4" />
									<span>删除</span>
								</button>
							</div>
						</div>
					</div>

					<!-- 歌曲列表 -->
					<div class="px-2 md:px-0 mt-2 md:mt-8">
						<div class="hidden md:grid grid-cols-12 text-zinc-400 text-xs font-medium py-2.5 px-4 border-b border-white/[0.08] player-text">
							<div class="col-span-1">#</div>
							<div class="col-span-5">标题</div>
							<div class="col-span-3">专辑</div>
							<div class="col-span-2 text-right">时长</div>
							<div class="col-span-1" />
						</div>
						<div
							v-for="(item, index) in tracks"
							:key="'track-' + (item.id || item.nId) + '-' + index"
							class="flex md:grid md:grid-cols-12 items-center justify-between gap-2.5 md:gap-0 py-2.5 md:py-3 px-2.5 md:px-4 rounded-xl group player-text cursor-pointer transition-colors"
							:class="{
								'bg-[#f4f4f6] text-[#0d0d10]': isCurrentTrack(item),
								'hover:bg-white/[0.06]': !isCurrentTrack(item),
								'opacity-40': item.fee === 1 && !isNeteaseVip,
							}"
							@click="selectTrack(index)"
						>
							<div class="hidden md:block col-span-1 text-sm tabular-nums" :class="isCurrentTrack(item) ? 'text-black/75 font-semibold' : 'text-zinc-400'">
								{{ index + 1 }}
							</div>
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
									<div
										class="flex items-center text-xs mt-0.5 md:mt-1 truncate"
										:class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'"
									>
										<div
											v-for="(artist, idx) in item.ar"
											:key="'artist' + artist.id + idx"
											class="pointer-events-none md:pointer-events-auto"
											@click.stop="handleArtistClick(artist.id)"
										>
											<span class="md:cursor-pointer md:hover:underline">{{ artist.name }}</span>
											<span v-if="idx < item.ar.length - 1 && item.ar.length > 1" class="mx-1">/</span>
										</div>
										<span v-if="item.album" class="md:hidden ml-1 opacity-75 truncate">· {{ item.album }}</span>
									</div>
								</div>
							</div>
							<div class="hidden md:block col-span-3 text-sm truncate" :class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'">
								{{ item.album || '-' }}
							</div>
							<div
								class="flex-shrink-0 md:col-span-3 flex items-center justify-end space-x-1 md:space-x-4"
								:class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'"
							>
								<span class="text-xs md:text-sm tabular-nums">
									{{ formatTime(item.duration) }}
								</span>
								<button
									type="button"
									aria-label="歌曲操作"
									class="w-9 h-9 -mr-1.5 flex items-center justify-center rounded-full active:bg-white/10 md:w-7 md:h-7 md:mr-0 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
									:class="isCurrentTrack(item) ? 'hover:bg-black/10 text-black/70 hover:text-black' : 'hover:bg-white/10 text-zinc-400 hover:text-white'"
									@click.stop="showTrackMenu($event, item, index)"
								>
									<MoreHorizontal class="h-4 w-4" />
								</button>
							</div>
						</div>
						<div v-if="tracks.length === 0" class="text-center text-zinc-500 py-14 px-4 text-sm player-text">
							暂无歌曲，可从搜索或其他歌单中添加
						</div>
					</div>
				</template>

				<div v-else class="flex items-center justify-center pt-20 text-gray-500 player-text">
					未找到该歌单
				</div>
			</div>

			<!-- 歌曲操作菜单 -->
			<TrackActionSheet
				v-model:open="showTrackMenuDialog"
				:track="selectedTrack"
				:is-logged-in="isLoggedIn"
			>
				<template #extra-actions="{ close }">
					<button
						type="button"
						class="w-full min-h-[46px] md:min-h-0 flex items-center gap-3 px-3 py-2.5 rounded-xl md:rounded-lg text-sm text-red-400 active:bg-white/10 hover:bg-white/5 transition-colors text-left player-text"
						@click="handleRemoveTrack(close)"
					>
						<MinusCircle class="h-4 w-4 flex-shrink-0" />
						<span>从当前歌单移除</span>
					</button>
				</template>
			</TrackActionSheet>

			<!-- Delete playlist confirm -->
			<Dialog :open="showDeleteConfirm" @update:open="showDeleteConfirm = false">
				<DialogContent class="w-[90vw] sm:max-w-sm rounded-2xl !bg-[#141419] border border-white/10 text-[#f4f4f6]">
					<DialogHeader>
						<DialogTitle class="text-base font-semibold album-title">删除歌单？</DialogTitle>
						<DialogDescription class="text-sm text-zinc-400">
							确定要删除「{{ playlist?.title }}」吗？此操作无法撤销。
						</DialogDescription>
					</DialogHeader>
					<div class="flex justify-end gap-2 mt-2">
						<Button variant="ghost" class="rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08]" @click="showDeleteConfirm = false">
							取消
						</Button>
						<Button class="rounded-full bg-red-500 hover:bg-red-600 text-white" @click="confirmDeletePlaylist">
							删除
						</Button>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Music, Play, Shuffle, MoreHorizontal, Trash2, MinusCircle } from 'lucide-vue-next'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import TrackActionSheet from '@/components/track/TrackActionSheet.vue'
import { getUserPlaylistDetail, deletePlaylist, removeTracksFromPlaylist } from '@/api'
import { usePlayerStore } from '@/store/modules/player'
import { emitter } from '@/utils/mitt'
import { useToast } from '@/composables/useToast'

const isNeteaseVip = computed(() => {
	const vip = JSON.parse(localStorage.getItem('netease-vip') || '{}')
	return vip.vipStatus === 1 || vip.vipStatus === 101 || vip.vipStatus === 2
})
const route = useRoute()
const router = useRouter()
const toast = useToast()
const playerStore = usePlayerStore()

const scrollContainer = ref<HTMLElement | null>(null)
const playlist = ref<any>(null)
const tracks = ref<any[]>([])
const isLoading = ref(true)
const isLoggedIn = ref(!!localStorage.getItem('token'))
const showTrackMenuDialog = ref(false)
const showDeleteConfirm = ref(false)
const selectedTrack = ref<any>(null)
const selectedTrackIndex = ref(-1)
const currentPlaylistId = ref<number>(0)

const formatTime = (ms: number) => {
	if (!ms || ms <= 0) return '--:--'
	const totalSeconds = Math.floor(ms / 1000)
	const minutes = Math.floor(totalSeconds / 60)
	const seconds = totalSeconds % 60
	return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

const formatDuration = (ms: number) => {
	const totalSeconds = Math.floor(ms / 1000)
	const hours = Math.floor(totalSeconds / 3600)
	const minutes = Math.floor((totalSeconds % 3600) / 60)
	if (hours > 0) return `${hours}h ${minutes}m`
	return `${minutes}min`
}

const isCurrentTrack = (item: any) => {
	return playerStore.currentTrack.type === 'netease'
		? playerStore.currentTrack.nId === item.nId
		: playerStore.currentTrack.id === item.id
}

const loadDetail = async (id: number) => {
	if (!id) return
	currentPlaylistId.value = id
	isLoading.value = true
	if (scrollContainer.value) {
		scrollContainer.value.scrollTop = 0
	}
	try {
		const data = (await getUserPlaylistDetail(id)) as any
		if (currentPlaylistId.value !== id) return
		playlist.value = (data as any).playlist || data
		tracks.value = Array.isArray(data.tracks) ? data.tracks : []
	} catch {
		if (currentPlaylistId.value !== id) return
		playlist.value = null
		tracks.value = []
	} finally {
		if (currentPlaylistId.value === id) {
			isLoading.value = false
		}
	}
}

const playAll = () => {
	if (tracks.value.length === 0) return
	playerStore.setGlobalQueue(tracks.value, 0)
}

const playRandom = () => {
	if (tracks.value.length === 0) return
	const index = Math.floor(Math.random() * tracks.value.length)
	playerStore.setGlobalQueue(tracks.value, index)
}

const selectTrack = (index: number) => {
	playerStore.setGlobalQueue(tracks.value, index)
}

const handleArtistClick = (artistId: number) => {
	if (!artistId) return
	router.push({ path: `/artist/${artistId}` })
}

const showTrackMenu = (e: MouseEvent, track: any, index: number) => {
	e.stopPropagation()
	selectedTrack.value = track
	selectedTrackIndex.value = index
	showTrackMenuDialog.value = true
}

const handleRemoveTrack = async (close: () => void) => {
	close()
	if (!selectedTrack.value || !playlist.value) return
	const trackId = selectedTrack.value.id
	if (!trackId) {
		toast.error('无法移除该歌曲')
		return
	}
	try {
		await removeTracksFromPlaylist(playlist.value.id, [trackId])
		tracks.value = tracks.value.filter((_, i) => i !== selectedTrackIndex.value)
		if (typeof playlist.value.count === 'number' && playlist.value.count > 0) {
			playlist.value.count--
		}
		toast.success('已从歌单移除')
	} catch {
		toast.error('移除失败')
	}
}

const handleDeletePlaylist = () => {
	showDeleteConfirm.value = true
}

const confirmDeletePlaylist = async () => {
	showDeleteConfirm.value = false
	if (!playlist.value) return
	try {
		await deletePlaylist(playlist.value.id)
		toast.success('歌单已删除')
		emitter.emit('playlist-changed')
		router.push('/')
	} catch {
		toast.error('删除歌单失败')
	}
}

onMounted(() => {
	if (route.name === 'user-playlist-detail') {
		loadDetail(Number(route.params.id))
	}
})

watch(
	() => [route.name, route.params.id] as const,
	([name, newId]) => {
		const parsed = Number(newId)
		if (name === 'user-playlist-detail' && parsed && parsed !== currentPlaylistId.value) {
			loadDetail(parsed)
		}
	}
)
</script>
