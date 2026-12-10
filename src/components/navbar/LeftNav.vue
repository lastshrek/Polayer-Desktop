<!--
 * @Author       : lastshrek
 * @Date         : 2025-01-05 20:09:28
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-02-04 12:48:23
 * @FilePath     : /src/components/navbar/LeftNav.vue
 * @Description  : LeftNav
 * Copyright 2025 lastshrek, All Rights Reserved.
 * 2025-01-05 20:09:28
-->
<template>
	<div class="hidden md:block shrink-0 sticky top-16 mt-16 h-[calc(100vh-4rem)] left-0 w-52 bg-[#0b0b0f] border-r border-white/[0.07] px-2.5 pt-3 pb-24 overflow-y-auto">
		<div class="space-y-5">
			<!-- 主导航 -->
			<div class="space-y-1">
				<!-- 导航按钮 -->
				<Button
					v-for="item in navItems"
					:key="item.path"
					variant="ghost"
					:class="[
						'w-full h-9 justify-start px-3 rounded-[10px] text-[13px] font-medium transition-colors duration-150 desktop-focus',
						isActive(item.path)
							? 'text-[#0d0d10] bg-[#f4f4f6] hover:bg-white hover:text-[#0d0d10] font-semibold'
							: 'text-zinc-400 hover:text-[#f4f4f6] hover:bg-white/[0.06]',
					]"
					@click="handleNavigation(item)"
				>
					<component :is="item.icon" class="mr-2.5 h-4 w-4 shrink-0" />
					{{ item.name }}
				</Button>
			</div>

			<!-- 个人收藏区 -->
			<div class="space-y-2">
				<div class="flex items-center justify-between px-3">
					<h2 class="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 whitespace-nowrap">My Music</h2>
				</div>
				<div class="space-y-1">
					<Button
						variant="ghost"
						:class="[
							'w-full h-9 justify-start px-3 rounded-[10px] text-[13px] font-medium transition-colors duration-150 desktop-focus',
							isActive('/favourites')
								? 'text-[#0d0d10] bg-[#f4f4f6] hover:bg-white hover:text-[#0d0d10] font-semibold'
								: 'text-zinc-400 hover:text-[#f4f4f6] hover:bg-white/[0.06]',
						]"
						@click="handleFavouritesClick"
					>
						<Heart class="mr-2.5 h-4 w-4 shrink-0" />
						Favourites
					</Button>
					<Button
						variant="ghost"
						:class="[
							'w-full h-9 justify-start px-3 rounded-[10px] text-[13px] font-medium transition-colors duration-150 desktop-focus',
							isActive('/history')
								? 'text-[#0d0d10] bg-[#f4f4f6] hover:bg-white hover:text-[#0d0d10] font-semibold'
								: 'text-zinc-400 hover:text-[#f4f4f6] hover:bg-white/[0.06]',
						]"
						@click="router.push('/history')"
					>
						<History class="mr-2.5 h-4 w-4 shrink-0" />
						History
					</Button>
				</div>
			</div>

			<!-- 播放列表 -->
			<div class="space-y-2">
				<div class="flex items-center justify-between pl-3 pr-1">
					<h2 class="text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 whitespace-nowrap">My Playlists</h2>
					<Button
						variant="ghost"
						size="icon"
						aria-label="创建歌单"
						class="h-7 w-7 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] desktop-focus"
						@click="handleCreatePlaylist"
					>
						<Plus class="h-3.5 w-3.5" />
					</Button>
				</div>
				<ScrollArea class="h-[280px]">
					<div class="space-y-1">
						<Button
							v-for="playlist in playlists"
							:key="playlist.id"
							variant="ghost"
							:class="[
								'w-full h-9 justify-start px-3 rounded-[10px] text-[13px] font-medium transition-colors duration-150 desktop-focus',
								isPlaylistActive(playlist.id)
									? 'text-[#0d0d10] bg-[#f4f4f6] hover:bg-white hover:text-[#0d0d10] font-semibold'
									: 'text-zinc-400 hover:text-[#f4f4f6] hover:bg-white/[0.06]',
							]"
							@click="router.push(`/user-playlist/${playlist.id}`)"
						>
							<img
								v-if="playlist.cover"
								:src="playlist.cover"
								class="w-5 h-5 rounded mr-2.5 shrink-0 object-cover border border-white/10"
								alt=""
							/>
							<Music v-else class="w-4 h-4 mr-2.5 shrink-0" />
							<span class="truncate">{{ playlist.title }}</span>
						</Button>
						<div v-if="playlists.length === 0 && auth.isLoggedIn" class="text-xs text-zinc-500 px-3 py-2">
							No playlists yet
						</div>
					</div>
				</ScrollArea>

				<!-- 创建歌单对话框 -->
				<Dialog :open="showCreateDialog" @update:open="showCreateDialog = false">
					<DialogContent class="sm:max-w-sm rounded-2xl !bg-[#141419] border border-white/10 text-[#f4f4f6]">
						<DialogHeader>
							<DialogTitle class="text-base font-semibold album-title">New Playlist</DialogTitle>
							<DialogDescription class="text-xs text-zinc-400">输入新歌单名称后点击创建。</DialogDescription>
						</DialogHeader>
						<input
							v-model="newPlaylistTitle"
							type="text"
							placeholder="Playlist name"
							class="w-full h-10 px-3.5 rounded-xl bg-white/[0.05] border border-white/10 text-sm text-[#f4f4f6] placeholder:text-zinc-500 focus:outline-none focus:border-white/40 player-text"
							@keydown.enter="confirmCreatePlaylist"
						/>
						<div class="flex justify-end gap-2 mt-2">
							<Button variant="ghost" class="rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08]" @click="showCreateDialog = false">
								Cancel
							</Button>
							<Button
								class="rounded-full bg-[#f4f4f6] hover:bg-white text-[#0d0d10]"
								:disabled="!newPlaylistTitle.trim()"
								@click="confirmCreatePlaylist"
							>
								Create
							</Button>
						</div>
					</DialogContent>
				</Dialog>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import {
	BarChart3,
	Heart,
	History,
	MessageSquare,
	HandMetal,
	House,
	Car,
	Disc3,
	Plus,
	Music,
} from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'
import { getUserPlaylists, createPlaylist } from '@/api'
import { emitter } from '@/utils/mitt'

import { useAuthStore } from '@/store/modules/auth'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const auth = useAuthStore()

const playlists = ref<any[]>([])
const showCreateDialog = ref(false)
const newPlaylistTitle = ref('')

const isActive = (path: string) => {
	if (path === '/') {
		return route.path === '/'
	}
	return route.path === path || route.path.startsWith(path)
}

const isPlaylistActive = (id: string | number) => {
	return route.path.startsWith('/user-playlist/') && String(route.params.id) === String(id)
}

const navItems = [
	{
		name: 'Home',
		path: '/',
		routeName: 'home',
		icon: House,
	},
	{
		name: 'Collections',
		path: '/albums/collections',
		routeName: 'albums',
		params: { type: 'collections' },
		icon: HandMetal,
	},
	{
		name: 'Finals',
		path: '/albums/finals',
		routeName: 'albums',
		params: { type: 'finals' },
		icon: Car,
	},
	{
		name: 'Albums',
		path: '/albums/albums',
		routeName: 'albums',
		params: { type: 'albums' },
		icon: Disc3,
	},
	{
		name: 'Trends',
		path: '/trends',
		routeName: 'trends',
		icon: BarChart3,
	},
	{
		name: 'Suggestions',
		path: '/feature',
		routeName: 'feature',
		icon: MessageSquare,
	},
]

const handleNavigation = (item: (typeof navItems)[0]) => {
	if (item.routeName === 'albums') {
		router
			.push({
				name: item.routeName,
				params: item.params,
			})
			.catch(err => {
				if (err.name !== 'NavigationDuplicated') {
					console.error('Navigation error:', err)
				}
			})
	} else {
		router
			.push({
				name: item.routeName,
			})
			.catch(err => {
				if (err.name !== 'NavigationDuplicated') {
					console.error('Navigation error:', err)
				}
			})
	}
}

const handleFavouritesClick = () => {
	if (!auth.isLoggedIn) {
		toast.info('Please login first')
		return
	}
	router.push('/favourites')
}

const loadPlaylists = async () => {
	if (!auth.isLoggedIn) return
	try {
		const data = await getUserPlaylists() as any[]
		playlists.value = Array.isArray(data) ? data : []
	} catch {
		// silent
	}
}

const handleCreatePlaylist = () => {
	if (!auth.isLoggedIn) {
		toast.info('Please login first')
		return
	}
	showCreateDialog.value = true
}

const confirmCreatePlaylist = async () => {
	const title = newPlaylistTitle.value.trim()
	if (!title) return
	try {
		await createPlaylist(title)
		toast.success(`Playlist "${title}" created`)
		showCreateDialog.value = false
		newPlaylistTitle.value = ''
		loadPlaylists()
	} catch {
		toast.error('Failed to create playlist')
	}
}

onMounted(() => {
	loadPlaylists()
	window.addEventListener('user-login', loadPlaylists as any)
	window.addEventListener('user-updated', loadPlaylists as any)
	emitter.on('playlist-changed', loadPlaylists)
	emitter.on('logout', () => { playlists.value = [] })
})

onUnmounted(() => {
	window.removeEventListener('user-login', loadPlaylists as any)
	window.removeEventListener('user-updated', loadPlaylists as any)
	emitter.off('playlist-changed', loadPlaylists)
	emitter.off('logout')
})
</script>

<style scoped>
/* 添加展开/收起动画 */
.rotate-90 {
	transform: rotate(90deg);
}
</style>
