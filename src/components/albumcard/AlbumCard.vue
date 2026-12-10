<!--
 * @Author       : lastshrek
 * @Date         : 2023-09-02 18:27:16
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-02-16 13:11:46
 * @FilePath     : /src/components/albumcard/AlbumCard.vue
 * @Description  : album card
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-02 18:27:16
-->
<template>
	<div
		class="album-card relative w-full h-full text-[#f4f4f6] cursor-pointer group p-3.5 rounded-xl bg-[#121216] border border-white/[0.07] transition-colors duration-200 flex-shrink-0 basis-[calc(20%-16px)]"
		:class="[max_width == 'md:w-full' ? 'md:w-full' : max_width]"
		@click.stop="handleClick"
	>
		<div
			class="relative w-full mb-3 overflow-hidden rounded-lg bg-[#18181e]"
			:class="[imageRatio === 'square' ? 'aspect-square' : 'aspect-[32/15]', imagePadding ? 'p-4' : '']"
		>
			<img
				:src="getImageSrc(cover_url)"
				:alt="name || 'Cover'"
				class="album-cover w-full h-full object-cover rounded-lg"
				:key="typeof cover_url === 'string' ? cover_url : 'local'"
			/>
			<div class="album-scrim absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent rounded-lg pointer-events-none"></div>
			<div v-if="centerNumber" class="absolute inset-0 flex items-center justify-center pointer-events-none">
				<span class="text-[#72271b]/70 text-2xl font-bold tracking-wider mt-5 opacity-90">{{ centerNumber }}</span>
			</div>
			<div
				v-if="showPlayButton"
				class="album-play-wrap absolute bottom-2.5 right-2.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0"
			>
				<button
					type="button"
					:aria-label="`播放 ${name || ''}`"
					class="w-10 h-10 rounded-full bg-[#f4f4f6] hover:bg-white text-[#0d0d10] shadow-[0_8px_20px_rgba(0,0,0,0.45)] flex items-center justify-center active:scale-95 transition-transform desktop-focus"
					@click.stop="handlePlay"
				>
					<Play class="w-4 h-4 fill-current translate-x-[1px]" aria-hidden="true" />
				</button>
			</div>
			<div v-if="showInfo" class="absolute bottom-0 left-0 p-6 w-full">
				<p class="text-zinc-300 text-xs font-medium overflow-hidden whitespace-nowrap overflow-ellipsis">
					{{ info }}
				</p>
				<div v-if="showControls" class="mt-4 flex items-center gap-2">
					<Button class="bg-[#f4f4f6] hover:bg-white text-[#0d0d10] rounded-full" @click.stop="handlePlay">
						<Play class="h-4 w-4 fill-current" />
						Play
					</Button>
					<Button variant="ghost" class="text-white hover:bg-white/10 rounded-full" @click.stop="handleCreatePlaylist">
						<Heart class="h-4 w-4" />
					</Button>
				</div>
			</div>
		</div>
		<div :class="{ 'text-center': centerText }">
			<h2 :class="['font-semibold text-[#f4f4f6] overflow-hidden line-clamp-1 min-h-[1.25em] album-title', titleSize]">
				{{ name }}
			</h2>
			<p v-if="artist" class="text-zinc-400 text-xs mt-1 line-clamp-1 overflow-hidden player-text">{{ artist }}</p>
		</div>
	</div>
</template>

<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Heart, Play } from 'lucide-vue-next'
import { PropType } from 'vue'
import { useRouter } from 'vue-router'
import {
	fm,
	tracks as getTracks,
	neteaseAlbum,
	neteaseDailyTracks,
	neteaseLikelist,
	neteasePlaylist,
	neteasePlaylistDetail,
} from '@/api'
import { handlePromise } from '@/utils'
import { usePlayerStore } from '@/store/modules/player'
import { useToast } from '@/composables/useToast'
const router = useRouter()
const toast = useToast()
// 播放队列
const playerStore = usePlayerStore()

interface ImportMetaImage {
	default: string
}

const props = defineProps({
	cover_url: {
		type: [String, Object] as PropType<string | ImportMetaImage>,
		required: true,
	},
	name: String,
	artist: String,
	info: String,
	id: {
		type: [String, Number],
		default: '',
	},
	type: {
		type: String,
		default: 'potunes', // 'potunes' | 'netease'
	},
	max_width: {
		type: String,
		default: 'md:max-w-xs',
	},
	showPlayButton: {
		type: Boolean,
		default: false,
	},
	showControls: {
		type: Boolean,
		default: false,
	},
	showInfo: {
		type: Boolean,
		default: false,
	},
	centerText: {
		type: Boolean,
		default: false,
	},
	titleSize: {
		type: String,
		default: 'text-xs',
	},
	imageRatio: {
		type: String,
		default: 'wide', // 'wide' | 'square'
	},
	centerNumber: {
		type: [Number, String],
		default: null,
	},
	useColorThief: {
		type: Boolean,
		default: true,
	},
	imagePadding: {
		type: Boolean,
		default: false,
	},
})

const getImageSrc = (url: string | ImportMetaImage): string => {
	if (typeof url === 'string') return url
	return url.default
}

const handleClick = () => {
	console.log('handleClick点击了id:', props.id, props.type)
	const id = props.id
	const type = props.type
	if (type === 'fm') return
	if (type === 'netease-playlist') return router.push(`/netease-playlist/${id}`)
	if (type === 'netease-album') return router.push(`/netease-album/${id}`)
	if (type === 'netease-daily-tracks') return router.push(`/netease-daily-tracks`)
	if (type === 'netease-daily') return router.push(`/netease-daily/${id}`)
	if (type === 'netease-likelist') return router.push(`/netease-likelist`)
	router.push(`/playlist/${id}`)
}

const handlePlay = async (e: Event) => {
	e.preventDefault()
	e.stopPropagation()
	const type = props.type
	// 获取当前可见的卡片的 id
	let id = props.id + ''
	let tracks: any = []
	if (type === 'potunes') {
		const [res] = await handlePromise(getTracks(id))
		tracks = res.tracks
	}
	if (type.startsWith('netease')) {
		const cookie = localStorage.getItem('netease-cookie')
		if (!cookie) return
		// 网易日推
		if (type === 'netease-daily-tracks') {
			const [res] = await handlePromise(
				neteaseDailyTracks({
					cookie,
				})
			)
			if (!res) return
			tracks = res
		}
		if (type === 'netease-daily') {
			const [res] = await handlePromise(neteasePlaylistDetail(id))
			if (!res) return
			tracks = res.tracks
		}
		if (type === 'netease-likelist') {
			const [res] = await handlePromise(neteaseLikelist(cookie))
			if (!res) return
			tracks = res
		}
		if (type === 'netease-playlist') {
			const [res] = await handlePromise(neteasePlaylist(id))
			if (!res) return
			tracks = res.tracks
		}
		if (type === 'netease-album') {
			const [res] = await handlePromise(neteaseAlbum(id))
			if (!res) return
			tracks = res.tracks
		}
	}
	if (type === 'fm') {
		const [res] = await handlePromise(fm())
		if (!res) return
		res.playMode = 'fm'
		tracks = [res]
	}
	if (!tracks.length) return
	playerStore.setGlobalQueue(tracks, 0)
}

const handleCreatePlaylist = () => {
	toast.info('创建播放列表功能开发中')
}
</script>

<style scoped>
.line-clamp-1 {
	display: -webkit-box;
	-webkit-line-clamp: 1;
	line-clamp: 1;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.album-cover {
	transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

.album-play-wrap {
	transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (hover: hover) {
	.album-card:hover {
		background-color: #18181e;
		border-color: rgba(255, 255, 255, 0.16);
	}
	.album-card:hover .album-cover {
		transform: scale(1.03);
	}
}

@media (prefers-reduced-motion: reduce) {
	.album-cover,
	.album-play-wrap {
		transition: none;
	}
	.album-card:hover .album-cover {
		transform: none;
	}
}
</style>
