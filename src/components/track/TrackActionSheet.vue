<template>
	<Sheet v-if="!isDesktop" :open="open" @update:open="handleOpenChange">
		<SheetContent
			side="bottom"
			class="z-[60] bg-[#161616] border-t border-white/10 text-white rounded-t-2xl px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] max-h-[80vh] overflow-y-auto focus:outline-none"
		>
			<SheetTitle class="sr-only">
				{{ step === 'actions' ? track?.name || '歌曲操作' : '选择歌单' }}
			</SheetTitle>
			<SheetDescription class="sr-only">
				{{ step === 'actions' ? '选择歌曲操作项目' : '选择要添加到的个人歌单' }}
			</SheetDescription>
			<div class="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
			<div v-if="step === 'actions'" class="space-y-3">
				<!-- 歌曲信息头 -->
				<div v-if="track" class="flex items-center gap-3 pb-3 border-b border-white/10 pr-8">
					<img
						v-if="track.cover_url"
						:src="track.cover_url"
						class="w-11 h-11 rounded-lg object-cover bg-white/5 flex-shrink-0"
					/>
					<div v-else class="w-11 h-11 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
						<Music class="w-5 h-5 text-gray-400" />
					</div>
					<div class="min-w-0 flex-1">
						<p class="text-sm font-semibold text-white truncate album-title">{{ track.name }}</p>
						<p class="text-xs text-gray-400 truncate player-text mt-0.5">
							{{ trackSubtitle }}
						</p>
					</div>
				</div>

				<!-- 歌手跳转 -->
				<div v-if="validArtists.length > 0" class="space-y-1">
					<p v-if="validArtists.length > 1" class="px-3 pt-1 pb-0.5 text-xs text-gray-500 player-text">
						查看歌手
					</p>
					<button
						v-for="artist in validArtists"
						:key="'sheet-artist-' + artist.id"
						type="button"
						class="w-full min-h-[46px] flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-100 active:bg-white/10 hover:bg-white/5 transition-colors text-left player-text"
						@click="goToArtist(artist.id)"
					>
						<span class="flex items-center gap-3 min-w-0">
							<UserRound class="w-4 h-4 text-white flex-shrink-0" />
							<span class="truncate">
								{{ validArtists.length === 1 ? `查看歌手 · ${artist.name}` : artist.name }}
							</span>
						</span>
						<ChevronRight class="w-4 h-4 text-gray-500 flex-shrink-0" />
					</button>
				</div>

				<!-- 添加到歌单 -->
				<div v-if="effectiveLoggedIn" class="space-y-1">
					<button
						type="button"
						class="w-full min-h-[46px] flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-100 active:bg-white/10 hover:bg-white/5 transition-colors text-left player-text"
						@click="openPlaylistPicker"
					>
						<span class="flex items-center gap-3 min-w-0">
							<ListPlus class="w-4 h-4 text-gray-300 flex-shrink-0" />
							<span>添加到歌单</span>
						</span>
						<ChevronRight class="w-4 h-4 text-gray-500 flex-shrink-0" />
					</button>
				</div>

				<slot name="extra-actions" :track="track" :close="closeSheet" />
			</div>

			<!-- 歌单选择步 -->
			<div v-else class="space-y-3">
				<div class="flex items-center gap-2 pb-3 border-b border-white/10 pr-8">
					<button
						type="button"
						class="w-8 h-8 -ml-1 rounded-full flex items-center justify-center text-gray-300 active:bg-white/10 hover:bg-white/5"
						aria-label="返回"
						@click="step = 'actions'"
					>
						<ArrowLeft class="w-4 h-4" />
					</button>
					<h3 class="text-base font-medium text-white album-title">选择歌单</h3>
				</div>

				<div v-if="loadingPlaylists" class="py-8 flex justify-center">
					<div class="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
				</div>
				<ScrollArea v-else class="max-h-72">
					<div class="space-y-1">
						<button
							v-for="pl in userPlaylists"
							:key="pl.id"
							type="button"
							class="w-full min-h-[44px] text-left px-3 py-2.5 rounded-xl text-sm text-gray-200 active:bg-white/10 hover:bg-white/5 transition-colors truncate player-text"
							@click="confirmAddToPlaylist(pl)"
						>
							{{ pl.title }}
						</button>
						<div v-if="userPlaylists.length === 0" class="text-sm text-gray-500 px-3 py-6 text-center player-text">
							暂无自建歌单，请先创建一个歌单
						</div>
					</div>
				</ScrollArea>
			</div>
		</SheetContent>
	</Sheet>

	<!-- 桌面端弹窗 -->
	<Dialog v-else :open="open" @update:open="handleOpenChange">
		<DialogContent class="z-[60] sm:max-w-sm rounded-xl bg-[#1A1A1A] border-gray-800 text-white">
			<template v-if="step === 'actions'">
				<DialogHeader>
					<DialogTitle class="text-sm font-medium text-white flex items-center gap-3 pr-6">
						<img
							v-if="track?.cover_url"
							:src="track.cover_url"
							class="w-10 h-10 rounded-md object-cover bg-white/5 flex-shrink-0"
						/>
						<div class="min-w-0 flex-1 text-left">
							<p class="text-sm font-semibold text-white truncate album-title">{{ track?.name }}</p>
							<p class="text-xs text-gray-400 font-normal truncate player-text mt-0.5">{{ trackSubtitle }}</p>
						</div>
					</DialogTitle>
					<DialogDescription class="sr-only">选择针对当前歌曲的操作</DialogDescription>
				</DialogHeader>

				<div class="space-y-1 pt-1">
					<p v-if="validArtists.length > 1" class="px-3 pt-1 pb-0.5 text-xs text-gray-500 player-text">
						查看歌手
					</p>
					<button
						v-for="artist in validArtists"
						:key="'dialog-artist-' + artist.id"
						type="button"
						class="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-200 hover:bg-white/5 hover:text-white transition-colors text-left player-text"
						@click="goToArtist(artist.id)"
					>
						<span class="flex items-center gap-2.5 min-w-0">
							<UserRound class="w-4 h-4 text-white flex-shrink-0" />
							<span class="truncate">
								{{ validArtists.length === 1 ? `查看歌手 · ${artist.name}` : artist.name }}
							</span>
						</span>
						<ChevronRight class="w-4 h-4 text-gray-500 flex-shrink-0" />
					</button>

					<button
						v-if="effectiveLoggedIn"
						type="button"
						class="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-200 hover:bg-white/5 hover:text-white transition-colors text-left player-text"
						@click="openPlaylistPicker"
					>
						<span class="flex items-center gap-2.5 min-w-0">
							<ListPlus class="w-4 h-4 text-gray-300 flex-shrink-0" />
							<span>添加到歌单</span>
						</span>
						<ChevronRight class="w-4 h-4 text-gray-500 flex-shrink-0" />
					</button>

					<slot name="extra-actions" :track="track" :close="closeSheet" />
				</div>
			</template>

			<template v-else>
				<DialogHeader>
					<DialogTitle class="text-base font-medium flex items-center gap-2">
						<button
							type="button"
							class="w-7 h-7 -ml-1 rounded-full flex items-center justify-center text-gray-300 hover:bg-white/5 hover:text-white"
							aria-label="返回"
							@click="step = 'actions'"
						>
							<ArrowLeft class="w-4 h-4" />
						</button>
						<span class="album-title">选择歌单</span>
					</DialogTitle>
					<DialogDescription class="sr-only">选择要将歌曲加入的歌单</DialogDescription>
				</DialogHeader>
				<div v-if="loadingPlaylists" class="py-8 flex justify-center">
					<div class="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
				</div>
				<ScrollArea v-else class="max-h-60">
					<div class="space-y-1">
						<button
							v-for="pl in userPlaylists"
							:key="pl.id"
							type="button"
							class="w-full text-left px-3 py-2.5 rounded-md text-sm text-gray-300 hover:bg-white/5 hover:text-white truncate player-text"
							@click="confirmAddToPlaylist(pl)"
						>
							{{ pl.title }}
						</button>
						<div v-if="userPlaylists.length === 0" class="text-sm text-gray-500 px-3 py-4 text-center player-text">
							暂无自建歌单，请先创建一个歌单
						</div>
					</div>
				</ScrollArea>
			</template>
		</DialogContent>
	</Dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { ArrowLeft, ChevronRight, ListPlus, Music, UserRound } from 'lucide-vue-next'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { getUserPlaylists, addTrackToPlaylist } from '@/api'
import { useToast } from '@/composables/useToast'

interface ArtistItem {
	id: number
	name: string
}

const props = withDefaults(
	defineProps<{
		open: boolean
		track: any | null
		isLoggedIn?: boolean
	}>(),
	{
		isLoggedIn: undefined,
	}
)

const emit = defineEmits<{
	(e: 'update:open', value: boolean): void
	(e: 'navigate-artist', artistId: number): void
}>()

const router = useRouter()
const toast = useToast()
const isDesktop = useMediaQuery('(min-width: 768px)')

const step = ref<'actions' | 'playlists'>('actions')
const userPlaylists = ref<any[]>([])
const loadingPlaylists = ref(false)

const effectiveLoggedIn = computed(() => {
	if (typeof props.isLoggedIn === 'boolean') return props.isLoggedIn
	return !!localStorage.getItem('token')
})

const validArtists = computed<ArtistItem[]>(() => {
	const ar = props.track?.ar
	if (!Array.isArray(ar)) return []
	return ar.filter((a: any) => a && a.id && a.name)
})

const trackSubtitle = computed(() => {
	if (!props.track) return ''
	const artistNames =
		validArtists.value.length > 0
			? validArtists.value.map((a) => a.name).join(' / ')
			: props.track.artist || ''
	if (artistNames && props.track.album) {
		return `${artistNames} · ${props.track.album}`
	}
	return artistNames || props.track.album || ''
})

watch(
	() => props.open,
	(isOpen) => {
		if (isOpen) {
			step.value = 'actions'
		}
	}
)

const handleOpenChange = (value: boolean) => {
	emit('update:open', value)
}

const closeSheet = () => {
	emit('update:open', false)
}

const goToArtist = (artistId: number) => {
	emit('update:open', false)
	emit('navigate-artist', artistId)
	router.push({ path: `/artist/${artistId}` })
}

const openPlaylistPicker = async () => {
	step.value = 'playlists'
	loadingPlaylists.value = true
	try {
		const list = (await getUserPlaylists()) as any[]
		userPlaylists.value = Array.isArray(list) ? list : []
	} catch {
		userPlaylists.value = []
		toast.error('获取歌单失败')
	} finally {
		loadingPlaylists.value = false
	}
}

const confirmAddToPlaylist = async (pl: any) => {
	if (!props.track) return
	emit('update:open', false)
	try {
		await addTrackToPlaylist(pl.id, [props.track])
		toast.success(`已添加到「${pl.title}」`)
	} catch {
		toast.error('添加歌曲失败')
	}
}
</script>
