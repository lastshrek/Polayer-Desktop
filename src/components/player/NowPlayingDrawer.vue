<template>
	<Sheet :open="isOpen" @update:open="closeDrawer">
		<SheetContent side="right" class="w-[360px] sm:w-[400px] !bg-[#101014] border-l border-white/[0.08] text-[#f4f4f6] flex flex-col p-5">
			<SheetHeader class="pb-3 border-b border-white/[0.08] shrink-0">
				<SheetTitle class="text-[#f4f4f6] text-base font-semibold album-title">当前播放列表</SheetTitle>
				<SheetDescription class="text-xs text-zinc-400 tabular-nums">
					共 {{ playerStore.queue.length }} 首歌曲
				</SheetDescription>
			</SheetHeader>
			<div class="mt-3 flex-1 overflow-y-auto space-y-1 pr-1">
				<div
					v-for="(track, index) in playerStore.queue"
					:key="`${track.id}-${index}`"
					class="flex items-center p-2.5 rounded-xl transition-colors group cursor-pointer"
					:class="
						playerStore.currentIndex === index
							? 'bg-[#f4f4f6] text-[#0d0d10]'
							: 'hover:bg-white/[0.06] text-zinc-200'
					"
					@click="playTrack(index)"
				>
					<div class="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-[#18181e]">
						<img v-if="track.cover_url" :src="track.cover_url" :alt="track.name" class="w-full h-full object-cover" />
					</div>
					<div class="ml-3 flex-grow min-w-0">
						<div
							class="text-sm font-medium truncate album-title"
							:class="playerStore.currentIndex === index ? 'text-[#0d0d10]' : 'text-[#f4f4f6]'"
						>
							{{ track.name }}
						</div>
						<div
							class="text-xs truncate mt-0.5 player-text"
							:class="playerStore.currentIndex === index ? 'text-black/70' : 'text-zinc-400'"
						>
							{{ track.artist }}
						</div>
					</div>
				</div>
				<div v-if="playerStore.queue.length === 0" class="text-center text-zinc-500 text-sm py-12">暂无歌曲</div>
			</div>
		</SheetContent>
	</Sheet>
</template>

<script setup lang="ts">
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { usePlayerStore } from '@/store/modules/player'
import { onUnmounted, ref } from 'vue'
import { emitter } from '@/utils/mitt'

const playerStore = usePlayerStore()
const isOpen = ref(false)

const playTrack = (index: number) => {
	playerStore.setCurrentIndex(index)
}

const removeTrack = (index: number) => {
	const queue = [...playerStore.queue]
	queue.splice(index, 1)
	// playerStore.setGlobalQueue(queue)

	// 如果删除的是当前播放的歌曲，自动播放下一首
	if (index === playerStore.currentIndex) {
		if (queue.length > 0) {
			playerStore.setCurrentIndex(index >= queue.length ? queue.length - 1 : index)
		}
	} else if (index < playerStore.currentIndex) {
		// 如果删除的歌曲在当前播放歌曲之前，需要调整当前索引
		playerStore.setCurrentIndex(playerStore.currentIndex - 1)
	}
}

const closeDrawer = (value: boolean) => {
	isOpen.value = value
}

// 监听打开抽屉事件
emitter.on('showNowPlayingList', () => {
	isOpen.value = true
})

// 组件卸载时移除事件监听
onUnmounted(() => {
	emitter.off('showNowPlayingList')
})
</script>
