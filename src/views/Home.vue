<!--
 * @Author       : lastshrek
 * @Date         : 2023-09-01 21:16:34
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-01-20 16:51:35
 * @FilePath     : /src/views/Home.vue
 * @Description  : Home
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-01 21:16:34
-->
<template>
	<div class="pt-14 md:pt-20 pb-32 md:pb-24 w-full bg-[#070709]">
		<!-- 头部 -->
		<div class="w-full md:container md:mx-auto px-3.5 md:px-6">
			<!-- 移动端头部：New Collections 轮播 + New Final & 电台双列 -->
			<div class="md:hidden space-y-5">
				<div>
					<div class="flex items-center justify-between mb-2.5">
						<h2 class="text-base font-semibold text-white">New Collections</h2>
						<Button variant="link" class="text-white text-xs px-0 h-auto" @click="router.push('/albums/collections')">
							See all
						</Button>
					</div>
					<div class="w-full">
						<CollectionBanner
							:collections="lastestCollections"
							:currentIndex="currentIndex"
							:isLoading="isLoading"
							@select="selectCarouselIndex"
							@pause="pauseAutoplay"
							@resume="resumeAutoplay"
						/>
					</div>
				</div>

				<div>
					<div class="flex items-center justify-between mb-2.5">
						<h2 class="text-base font-semibold text-white">New Finals & 电台</h2>
						<Button variant="link" class="text-white text-xs px-0 h-auto" @click="router.push('/albums/finals')">
							See all
						</Button>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<div class="rounded-lg overflow-hidden">
							<template v-if="!isLoading && finalLatest">
								<AlbumCard
									:cover_url="finalLatest?.cover"
									:name="finalLatest?.title"
									:id="finalLatest?.id"
									max_width="w-full"
									:showPlayButton="true"
									:centerText="true"
									:titleSize="'text-sm'"
									imageRatio="square"
									:useColorThief="false"
								/>
							</template>
							<template v-if="isLoading">
								<AlbumCardSkeleton :imageRatio="'square'" />
							</template>
						</div>
						<div class="rounded-lg overflow-hidden">
							<template v-if="!isLoading && finalLatest">
								<AlbumCard
									name="电台"
									:cover_url="radioIcon"
									max_width="w-full"
									:showPlayButton="true"
									:showControls="false"
									:showInfo="false"
									:imagePadding="true"
									:image-ratio="'square'"
									:titleSize="'text-sm'"
									type="fm"
									:useColorThief="false"
								/>
							</template>
							<template v-if="isLoading">
								<AlbumCardSkeleton :imageRatio="'square'" />
							</template>
						</div>
					</div>
				</div>
			</div>

			<!-- 桌面端及平板头部：平板 2 列折叠，桌面 4 列等高网格（2 列 Banner + 1 列 New Final + 1 列电台） -->
			<div class="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2.5 items-stretch w-full">
				<div class="col-span-2 order-1 flex items-center justify-between min-w-0">
					<h2 class="text-lg font-semibold text-[#f4f4f6] tracking-tight">New Collections</h2>
					<button
						type="button"
						class="text-zinc-400 hover:text-white text-xs font-medium transition-colors desktop-focus"
						@click="router.push('/albums/collections')"
					>
						See all
					</button>
				</div>
				<div class="col-span-2 order-3 lg:order-2 mt-4 lg:mt-0 flex items-center justify-between min-w-0">
					<h2 class="text-lg font-semibold text-[#f4f4f6] tracking-tight">New Finals</h2>
					<button
						type="button"
						class="text-zinc-400 hover:text-white text-xs font-medium transition-colors desktop-focus"
						@click="router.push('/albums/finals')"
					>
						See all
					</button>
				</div>
				<div class="col-span-2 order-2 lg:order-3 min-w-0">
					<CollectionBanner
						:collections="lastestCollections"
						:currentIndex="currentIndex"
						:isLoading="isLoading"
						@select="selectCarouselIndex"
						@pause="pauseAutoplay"
						@resume="resumeAutoplay"
					/>
				</div>
				<div class="col-span-1 order-4 min-w-0 rounded-lg overflow-hidden">
					<template v-if="!isLoading && finalLatest">
						<AlbumCard
							:cover_url="finalLatest?.cover"
							:name="finalLatest?.title"
							:id="finalLatest?.id"
							max_width="w-full"
							:showPlayButton="true"
							:centerText="true"
							:titleSize="'text-base'"
							imageRatio="square"
							:useColorThief="false"
						/>
					</template>
					<template v-if="isLoading">
						<AlbumCardSkeleton :imageRatio="'square'" />
					</template>
				</div>
				<div class="col-span-1 order-5 min-w-0 rounded-lg overflow-hidden">
					<template v-if="!isLoading && finalLatest">
						<AlbumCard
							name="电台"
							:cover_url="radioIcon"
							max_width="w-full"
							:showPlayButton="true"
							:showControls="false"
							:showInfo="false"
							:imagePadding="true"
							:image-ratio="'square'"
							:titleSize="'text-base'"
							type="fm"
							:useColorThief="false"
						/>
					</template>
					<template v-if="isLoading">
						<AlbumCardSkeleton :imageRatio="'square'" />
					</template>
				</div>
			</div>
		</div>
		<!-- 网易每日推荐歌单 -->
		<div class="w-full md:container md:mx-auto px-3.5 md:px-6 mt-6 md:mt-10" v-if="isNeteaseLogin">
			<div class="flex items-center gap-6 justify-between">
				<h2 class="text-base md:text-lg font-semibold text-[#f4f4f6] tracking-tight">Netease</h2>
			</div>
			<!-- 移动端横滑专辑带 -->
			<div class="md:hidden mt-3">
				<div v-if="!isLoading" class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
					<div
						class="w-32 flex-shrink-0 snap-start bg-[#16161a] border border-white/5 rounded-xl p-2 active:scale-[0.98] transition-transform cursor-pointer"
						@click="router.push('/netease-daily-tracks')"
					>
						<div class="relative aspect-square w-full rounded-lg overflow-hidden bg-white/5 mb-1.5 p-3">
							<img :src="dailyIcon" class="w-full h-full object-cover rounded-md" />
							<div class="absolute inset-0 flex items-center justify-center">
								<span class="text-[#72271b]/70 text-xl font-bold tracking-wider mt-4 opacity-90">{{ getCurrentDate() }}</span>
							</div>
						</div>
						<p class="text-xs font-semibold text-white truncate album-title">每日歌曲推荐</p>
					</div>
					<div
						class="w-32 flex-shrink-0 snap-start bg-[#16161a] border border-white/5 rounded-xl p-2 active:scale-[0.98] transition-transform cursor-pointer"
						@click="router.push('/netease-likelist')"
					>
						<div class="aspect-square w-full rounded-lg overflow-hidden bg-white/5 mb-1.5 p-3">
							<img :src="heartIcon" class="w-full h-full object-cover rounded-md" />
						</div>
						<p class="text-xs font-semibold text-white truncate album-title">我喜欢的音乐</p>
					</div>
					<div
						v-for="playlist in neteaseDailyRecommendArr"
						:key="playlist.id"
						class="w-32 flex-shrink-0 snap-start bg-[#16161a] border border-white/5 rounded-xl p-2 active:scale-[0.98] transition-transform cursor-pointer"
						@click="router.push(`/netease-daily/${playlist.id}`)"
					>
						<div class="aspect-square w-full rounded-lg overflow-hidden bg-white/5 mb-1.5">
							<img v-lazy="playlist.cover" class="w-full h-full object-cover" />
						</div>
						<p class="text-xs font-semibold text-white truncate album-title">{{ playlist.title }}</p>
					</div>
				</div>
				<div v-else class="flex gap-3 overflow-hidden pb-2">
					<div v-for="n in 3" :key="n" class="w-32 flex-shrink-0 space-y-2">
						<div class="aspect-square bg-gray-800/50 animate-pulse rounded-lg" />
						<div class="h-3 w-4/5 bg-gray-800/50 animate-pulse rounded" />
					</div>
				</div>
			</div>
			<!-- 桌面端 5 列网格 -->
			<div class="hidden md:grid grid-cols-5 gap-6 mt-3" v-if="!isLoading">
				<AlbumCard
					name="每日歌曲推荐"
					:cover_url="dailyIcon"
					:showPlayButton="true"
					:showControls="false"
					:showInfo="false"
					:image-ratio="'square'"
					:centerNumber="getCurrentDate()"
					:useColorThief="false"
					:imagePadding="true"
					max_width="md:w-full"
					type="netease-daily-tracks"
				/>
				<AlbumCard
					name="我喜欢的音乐"
					:cover_url="heartIcon"
					:showPlayButton="false"
					:showControls="false"
					:showInfo="false"
					:image-ratio="'square'"
					:imagePadding="true"
					max_width="md:w-full"
					type="netease-likelist"
				/>
				<AlbumCard
					v-for="playlist in neteaseDailyRecommendArr"
					:key="playlist.id"
					:name="playlist.title"
					:cover_url="playlist.cover"
					:id="playlist.id"
					:showPlayButton="true"
					:showControls="false"
					:showInfo="false"
					:image-ratio="'square'"
					max_width="md:w-full"
					type="netease-daily"
				/>
			</div>
			<div class="hidden md:grid grid-cols-5 gap-6 mt-3" v-else>
				<AlbumCardSkeleton v-for="n in 5" :key="n" />
			</div>
		</div>
		<!-- 站内专辑 -->
		<div class="w-full md:container md:mx-auto px-3.5 md:px-6 mt-6 md:mt-10">
			<div class="flex items-center gap-6 justify-between">
				<h2 class="text-base md:text-lg font-semibold text-[#f4f4f6] tracking-tight">New Albums</h2>
				<button
					type="button"
					class="text-zinc-400 hover:text-white text-xs font-medium transition-colors desktop-focus"
					@click="router.push('/albums/albums')"
				>
					See all
				</button>
			</div>
			<!-- 移动端横滑专辑带 -->
			<div class="md:hidden mt-3">
				<div v-if="latestInnerAlbums?.length" class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
					<div
						v-for="album in latestInnerAlbums"
						:key="album.id"
						class="w-32 flex-shrink-0 snap-start bg-[#16161a] border border-white/5 rounded-xl p-2 active:scale-[0.98] transition-transform cursor-pointer"
						@click="router.push(`/playlist/${album.id}`)"
					>
						<div class="aspect-square w-full rounded-lg overflow-hidden bg-white/5 mb-1.5">
							<img v-lazy="album.cover" class="w-full h-full object-cover" />
						</div>
						<p class="text-xs font-semibold text-white truncate album-title">{{ album.title }}</p>
					</div>
				</div>
				<div v-else class="flex gap-3 overflow-hidden pb-2">
					<div v-for="n in 3" :key="n" class="w-32 flex-shrink-0 space-y-2">
						<div class="aspect-square bg-gray-800/50 animate-pulse rounded-lg" />
						<div class="h-3 w-4/5 bg-gray-800/50 animate-pulse rounded" />
					</div>
				</div>
			</div>
			<!-- 桌面端 5 列网格 -->
			<div class="hidden md:grid grid-cols-5 gap-6 mt-3">
				<template v-if="latestInnerAlbums?.length">
					<AlbumCard
						v-for="album in latestInnerAlbums"
						:key="album.id"
						:name="album.title"
						:cover_url="album.cover"
						:id="album.id"
						:showPlayButton="true"
						:showControls="false"
						:showInfo="false"
						max_width="md:w-full"
						:image-ratio="'square'"
					></AlbumCard>
				</template>
				<template v-else>
					<AlbumCardSkeleton v-for="n in 5" :key="n" />
				</template>
			</div>
		</div>
		<!-- 网易榜单 -->
		<div class="w-full md:container md:mx-auto px-3.5 md:px-6 mt-6 md:mt-10">
			<div class="flex items-center gap-6 justify-between">
				<h2 class="text-base md:text-lg font-semibold text-[#f4f4f6] tracking-tight">Netease TopCharts</h2>
			</div>
			<!-- 移动端横滑专辑带 -->
			<div class="md:hidden mt-3">
				<div v-if="neteaseTopChartsArr?.length" class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
					<div
						v-for="album in neteaseTopChartsArr"
						:key="album.id"
						class="w-32 flex-shrink-0 snap-start bg-[#16161a] border border-white/5 rounded-xl p-2 active:scale-[0.98] transition-transform cursor-pointer"
						@click="router.push(`/netease-playlist/${album.nId}`)"
					>
						<div class="aspect-square w-full rounded-lg overflow-hidden bg-white/5 mb-1.5">
							<img v-lazy="album.cover" class="w-full h-full object-cover" />
						</div>
						<p class="text-xs font-semibold text-white truncate album-title">{{ album.title }}</p>
					</div>
				</div>
				<div v-else class="flex gap-3 overflow-hidden pb-2">
					<div v-for="n in 3" :key="n" class="w-32 flex-shrink-0 space-y-2">
						<div class="aspect-square bg-gray-800/50 animate-pulse rounded-lg" />
						<div class="h-3 w-4/5 bg-gray-800/50 animate-pulse rounded" />
					</div>
				</div>
			</div>
			<!-- 桌面端 5 列网格 -->
			<div class="hidden md:grid grid-cols-5 gap-6 mt-3">
				<template v-if="neteaseTopChartsArr?.length">
					<AlbumCard
						v-for="album in neteaseTopChartsArr"
						:key="album.id"
						:name="album.title"
						:cover_url="album.cover"
						:id="album.nId"
						:showPlayButton="true"
						:showControls="false"
						:showInfo="false"
						:image-ratio="'square'"
						max_width="md:w-full"
						type="netease-playlist"
					></AlbumCard>
				</template>
				<template v-else>
					<AlbumCardSkeleton v-for="n in 5" :key="n" />
				</template>
			</div>
		</div>
		<!-- 网易新碟 -->
		<div class="w-full md:container md:mx-auto px-3.5 md:px-6 mt-6 md:mt-10">
			<div class="flex items-center gap-6 justify-between">
				<h2 class="text-base md:text-lg font-semibold text-[#f4f4f6] tracking-tight">Netease TopAlbums</h2>
			</div>
			<!-- 移动端横滑专辑带 -->
			<div class="md:hidden mt-3">
				<div v-if="neteaseTopAlbumArr.length" class="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
					<div
						v-for="album in neteaseTopAlbumArr"
						:key="album.id"
						class="w-32 flex-shrink-0 snap-start bg-[#16161a] border border-white/5 rounded-xl p-2 active:scale-[0.98] transition-transform cursor-pointer"
						@click="router.push(`/netease-album/${album.id}`)"
					>
						<div class="aspect-square w-full rounded-lg overflow-hidden bg-white/5 mb-1.5">
							<img v-lazy="album.picUrl" class="w-full h-full object-cover" />
						</div>
						<p class="text-xs font-semibold text-white truncate album-title">{{ album.name }}</p>
						<p v-if="album.artist?.name" class="text-[11px] text-gray-400 mt-0.5 truncate player-text">
							{{ album.artist.name }}
						</p>
					</div>
				</div>
				<div v-else class="flex gap-3 overflow-hidden pb-2">
					<div v-for="n in 3" :key="n" class="w-32 flex-shrink-0 space-y-2">
						<div class="aspect-square bg-gray-800/50 animate-pulse rounded-lg" />
						<div class="h-3 w-4/5 bg-gray-800/50 animate-pulse rounded" />
					</div>
				</div>
			</div>
			<!-- 桌面端 5 列网格 -->
			<div class="hidden md:grid grid-cols-5 gap-6 mt-3">
				<template v-if="neteaseTopAlbumArr.length">
					<AlbumCard
						v-for="album in neteaseTopAlbumArr"
						:key="album.id"
						:name="album.name"
						:cover_url="album.picUrl"
						:id="album.id"
						:artist="album.artist?.name"
						:showPlayButton="true"
						:showControls="false"
						:showInfo="false"
						:image-ratio="'square'"
						max_width="md:w-full"
						type="netease-album"
					></AlbumCard>
				</template>
				<template v-else>
					<AlbumCardSkeleton v-for="n in 10" :key="n" :showArtist="true" />
				</template>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, Ref, onUnmounted, onActivated } from 'vue'
import { Button } from '@/components/ui/button'
import { latestCollection,
	latestFinal,
	neteaseToplist,
	latestInnerAlbum,
	neteaseTopAlbum,
	neteaseRecommendDaily,
	neteaseRefresh,
	neteaseVipInfo,
} from '@/api'
import { useRouter } from 'vue-router'
import { handlePromise, getCurrentDate } from '@/utils'
import { Playlist } from '@/interfaces/collection'
import { NeteaseAlbum } from '@/interfaces/netease_album'
import AlbumCard from '@/components/albumcard/AlbumCard.vue'
import AlbumCardSkeleton from '@/components/albumcard/AlbumCardSkeleton.vue'
import CollectionBanner from '@/components/albumcard/CollectionBanner.vue'
import dailyIcon from '@/assets/images/daily.png'
import heartIcon from '@/assets/images/heart.png'
import radioIcon from '@/assets/images/radio.png'

// 是否在加载中
const isLoading = ref(true)

// 数据获取
const lastestCollections: Ref<Playlist[]> = ref([])
const finalLatest: Ref<Playlist | null> = ref(null)
const latestInnerAlbums: Ref<Playlist[] | null> = ref([])
const neteaseTopChartsArr: Ref<Playlist[] | null> = ref([])
const neteaseTopAlbumArr: Ref<NeteaseAlbum[]> = ref([])
const isNeteaseLogin = ref(Boolean(localStorage.getItem('netease-cookie')))
const neteaseDailyRecommendArr: Ref<Playlist[] | null> = ref([])

const getLatestCollection = async () => {
	const [res] = await handlePromise(latestCollection())
	if (!res) return
	lastestCollections.value = Array.isArray(res)
		? res.map(item => ({ ...item }))
		: [{ ...res }]
}

const getLatestFinal = async () => {
	const [res] = await handlePromise(latestFinal())
	if (!res) return
	finalLatest.value = res
}

const getLatestInnerAlbum = async () => {
	const [res] = await handlePromise(latestInnerAlbum())
	if (!res) return
	latestInnerAlbums.value = Array.isArray(res) ? res : [res]
}

const getNeteaseTopCharts = async () => {
	const [res] = await handlePromise(neteaseToplist())
	if (!res) return
	neteaseTopChartsArr.value = res
}

const getNeteaseTopAlbum = async () => {
	const [res] = await handlePromise(neteaseTopAlbum())
	if (!res) return
	neteaseTopAlbumArr.value = res
}

const getNeteaseRecommendDaily = async () => {
	const cookie = localStorage.getItem('netease-cookie')
	if (!cookie) return
	const [res] = await handlePromise(neteaseRecommendDaily({ cookie }))
	if (!res) return
	neteaseDailyRecommendArr.value = res
}

onMounted(async () => {
	isLoading.value = true
	await Promise.all([
		getLatestCollection(),
		getLatestFinal(),
		getLatestInnerAlbum(),
		getNeteaseTopCharts(),
		getNeteaseTopAlbum(),
	])
	// 检查网易云登录状态（在 isLoading=false 之前完成，避免网易区域突然出现）
	const neteaseCookie = localStorage.getItem('netease-cookie')
	if (neteaseCookie) {
		isNeteaseLogin.value = true
		await Promise.all([
			getNeteaseRecommendDaily(),
			refreshNeteaseCookie(),
			handlePromise(neteaseVipInfo(neteaseCookie)).then(([vipRes]) => {
				if (vipRes?.data) {
					const d = vipRes.data
					const associator = d?.associator?.vipCode || 0
					const musicPackage = d?.musicPackage?.vipCode || 0
					const vipStatus = associator > 0 || musicPackage > 0 ? 1 : 0
					const redVipLevel = d?.redVipLevel || 0
					console.log('【VIP】解析结果:', { vipStatus, redVipLevel })
					localStorage.setItem('netease-vip', JSON.stringify({ vipStatus, redVipLevel }))
				} else {
					console.log('【VIP】无响应，清空缓存')
					localStorage.removeItem('netease-vip')
				}
			}),
		])
		neteaseRefreshInterval = setInterval(refreshNeteaseCookie, 2 * 60 * 60 * 1000)
	}
	isLoading.value = false
	resetAutoplay()
})

const router = useRouter()

// 点击轮播指示点切换展示合集
const selectCarouselIndex = (index: number) => {
	currentIndex.value = getNextIndex(index)
	if (!isPaused.value) {
		resetAutoplay()
	}
}

// 轮播悬停/聚焦暂停
const isPaused = ref(false)
const pauseAutoplay = () => {
	isPaused.value = true
	if (autoplayInterval.value) {
		clearInterval(autoplayInterval.value)
		autoplayInterval.value = null
	}
}
const resumeAutoplay = () => {
	isPaused.value = false
	if (lastestCollections.value?.length) {
		resetAutoplay()
	}
}

// 轮播
const currentIndex = ref(0)
const autoplayInterval = ref<number | null>(null)

const getNextIndex = (index: number) => {
	if (!lastestCollections.value?.length) return 0
	const length = lastestCollections.value.length
	return ((index % length) + length) % length
}

const resetAutoplay = () => {
	if (autoplayInterval.value) {
		clearInterval(autoplayInterval.value)
		autoplayInterval.value = null
	}
	if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
		return
	}
	if (lastestCollections.value?.length && !isPaused.value) {
		autoplayInterval.value = window.setInterval(() => {
			currentIndex.value = getNextIndex(currentIndex.value + 1)
		}, 5000)
	}
}

onActivated(() => {
	resetAutoplay()
})

onUnmounted(() => {
	if (autoplayInterval.value) {
		clearInterval(autoplayInterval.value)
	}
})

// 网易云登录事件
const handleNeteaseLogin = async () => {
	isNeteaseLogin.value = true
	await Promise.all([
		getNeteaseRecommendDaily(),
		refreshNeteaseCookie(),
	])
}

const handleNeteaseLogout = () => {
	isNeteaseLogin.value = false
	neteaseDailyRecommendArr.value = []
}

window.addEventListener('netease-login', handleNeteaseLogin)
window.addEventListener('netease-logout', handleNeteaseLogout)

let neteaseRefreshInterval: NodeJS.Timer | null = null

const refreshNeteaseCookie = async () => {
	const cookie = localStorage.getItem('netease-cookie')
	if (!cookie) return
	const [res] = await handlePromise(neteaseRefresh(cookie))
	if (res?.code === 200 && res.cookie) {
		localStorage.setItem('netease-cookie', res.cookie)
		console.log('网易云 cookie 已刷新')
	}
}

onUnmounted(() => {
	window.removeEventListener('netease-login', handleNeteaseLogin)
	window.removeEventListener('netease-logout', handleNeteaseLogout)
	if (neteaseRefreshInterval) {
		clearInterval(neteaseRefreshInterval)
		neteaseRefreshInterval = null
	}
})


</script>
