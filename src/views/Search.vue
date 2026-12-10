<template>
	<div class="w-full">
		<div class="bg-black md:bg-[#070709] w-full pt-14 md:pt-16 pb-0 md:pb-20 h-[100dvh] md:h-screen">
			<div ref="scrollContainer" class="h-full md:container md:mx-auto overflow-y-scroll flex flex-col text-[#f4f4f6] px-0 md:px-6 pt-0 md:pt-8 pb-28 md:pb-4">
				<!-- 桌面端标题 -->
				<h2 v-if="keyword" class="hidden md:block text-2xl font-bold tracking-tight text-[#f4f4f6] mb-4 album-title">「{{ keyword }}」的搜索结果</h2>

				<!-- 移动端吸顶标题（方案 A） -->
				<div
					v-if="keyword"
					class="md:hidden sticky top-0 z-10 bg-black/92 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between gap-2"
				>
					<h2 class="text-sm font-bold truncate album-title">「{{ keyword }}」的搜索结果</h2>
					<span v-if="!isLoading && tracks.length > 0" class="text-xs text-gray-400 flex-shrink-0 tabular-nums">
						{{ tracks.length }} 首
					</span>
				</div>

				<!-- 加载中 -->
				<div v-if="isLoading" class="space-y-2 mt-3 md:mt-4 px-2.5 md:px-0">
					<div v-for="i in 10" :key="i" class="flex md:grid md:grid-cols-12 items-center gap-3 md:gap-0 py-2.5 md:py-3 px-2.5 md:px-4 rounded-lg animate-pulse">
						<div class="hidden md:block col-span-1"><div class="h-4 w-4 bg-gray-800 rounded" /></div>
						<div class="flex-1 md:col-span-5 flex items-center space-x-3">
							<div class="w-10 h-10 bg-gray-800 rounded flex-shrink-0" />
							<div class="space-y-2 flex-1">
								<div class="h-3 w-40 md:w-32 bg-gray-800 rounded" />
								<div class="h-2 w-24 md:w-20 bg-gray-800 rounded" />
							</div>
						</div>
						<div class="hidden md:block col-span-4"><div class="h-3 w-24 bg-gray-800 rounded" /></div>
						<div class="md:col-span-2 flex justify-end"><div class="h-3 w-10 bg-gray-800 rounded" /></div>
					</div>
				</div>

				<!-- 空结果 -->
				<div v-else-if="tracks.length === 0 && !isLoading" class="flex flex-col items-center justify-center pt-20 px-4 text-center text-gray-500">
					<Music class="h-16 w-16 mb-4 opacity-30" />
					<p class="text-sm player-text">未找到与「{{ keyword }}」相关的歌曲</p>
				</div>

				<!-- 结果列表 -->
				<template v-else-if="tracks.length > 0">
					<div class="hidden md:grid grid-cols-12 text-zinc-400 text-xs font-medium py-2.5 px-4 border-b border-white/[0.08] player-text">
						<div class="col-span-1">#</div>
						<div class="col-span-5">标题</div>
						<div class="col-span-4">专辑</div>
						<div class="col-span-2 text-right">时长</div>
					</div>
					<div class="px-2 md:px-0 pt-2 md:pt-0">
						<div
							v-for="(item, index) in tracks"
							:key="item.id + '-' + item.nId + '-' + index"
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
									<div class="flex items-center text-xs mt-0.5 md:mt-1 truncate" :class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'">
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
							<div class="hidden md:block col-span-4 text-sm truncate" :class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'">
								{{ item.album || '-' }}
							</div>
							<div class="flex-shrink-0 md:col-span-2 flex items-center justify-end space-x-1 md:space-x-4" :class="isCurrentTrack(item) ? 'text-black/70' : 'text-zinc-400'">
								<span class="text-xs md:text-sm tabular-nums">{{ formatTime(item.duration) }}</span>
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

					<!-- 加载更多 -->
					<div class="h-12 flex items-center justify-center">
						<div v-show="isLoadingMore" class="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full" />
					</div>
				</template>
			</div>

			<!-- 歌曲操作菜单 -->
			<TrackActionSheet
				v-model:open="showTrackMenuDialog"
				:track="selectedTrack"
				:is-logged-in="isLoggedIn"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Music, MoreHorizontal } from 'lucide-vue-next'
import TrackActionSheet from '@/components/track/TrackActionSheet.vue'
import { search } from '@/api'
import { useToast } from '@/composables/useToast'
import { usePlayerStore } from '@/store/modules/player'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const playerStore = usePlayerStore()

const isNeteaseVip = computed(() => {
	const vip = JSON.parse(localStorage.getItem('netease-vip') || '{}')
	return vip.vipStatus === 1 || vip.vipStatus === 101 || vip.vipStatus === 2
})
const scrollContainer = ref<HTMLElement | null>(null)
const keyword = ref('')
const tracks = ref<any[]>([])
const isLoading = ref(false)
const isLoadingMore = ref(false)
const hasMore = ref(true)
const page = ref(1)
let wasNearBottom = false
const showTrackMenuDialog = ref(false)
const selectedTrack = ref<any>(null)
const isLoggedIn = ref(!!localStorage.getItem('token'))

const formatTime = (ms: number) => {
	if (!ms || ms <= 0) return '--:--'
	const totalSeconds = Math.floor(ms / 1000)
	const minutes = Math.floor(totalSeconds / 60)
	const seconds = totalSeconds % 60
	return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

const isCurrentTrack = (item: any) => {
	return playerStore.currentTrack.type === 'netease'
		? playerStore.currentTrack.nId === item.nId
		: playerStore.currentTrack.id === item.id
}

const fetchResults = async (reset: boolean) => {
	const q = keyword.value.trim()
	if (!q) return
	if (reset) {
		page.value = 1
		hasMore.value = true
		isLoading.value = true
	} else {
		if (isLoadingMore.value || !hasMore.value) return
		isLoadingMore.value = true
	}
	try {
		const data = await search(q, page.value) as any
		if (data.tracks) {
			if (reset) {
				tracks.value = data.tracks
			} else {
				tracks.value.push(...data.tracks)
			}
		}
		if (data.pagination) {
			hasMore.value = page.value < (data.pagination.totalPages || 1)
		}
	} catch {
		if (reset) toast.error('搜索失败，请稍后重试')
	} finally {
		isLoading.value = false
		isLoadingMore.value = false
	}
}

const loadMore = () => {
	page.value++
	fetchResults(false)
}

const selectTrack = (index: number) => {
	playerStore.setGlobalQueue(tracks.value, index)
}

const hasArtists = (track: any) => {
	return Array.isArray(track?.ar) && track.ar.some((a: any) => a && a.id && a.name)
}

const handleArtistClick = (artistId: number) => {
	if (!artistId) return
	router.push({ path: `/artist/${artistId}` })
}

const showTrackMenu = (e: MouseEvent, track: any) => {
	e.stopPropagation()
	selectedTrack.value = track
	showTrackMenuDialog.value = true
}

const handleScroll = () => {
	const el = scrollContainer.value
	if (!el || isLoadingMore.value || !hasMore.value) return
	const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 300
	if (nearBottom && !wasNearBottom) {
		wasNearBottom = true
		loadMore()
	}
	wasNearBottom = nearBottom
}

watch(
	() => route.query.q,
	(val) => {
		if (val && typeof val === 'string') {
			keyword.value = val
			wasNearBottom = false
			fetchResults(true)
		}
	},
	{ immediate: true }
)

onMounted(() => {
	const el = scrollContainer.value
	if (el) el.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
	const el = scrollContainer.value
	if (el) el.removeEventListener('scroll', handleScroll)
})
</script>
