<template>
	<div class="bg-black md:bg-[#070709] min-h-screen">
		<!-- 导航栏可拖拽 -->
		<NavBar />
		<QuitHint />
		<div class="flex">
			<LeftNav />
			<!-- 移除所有过渡动画，直接渲染组件 -->
			<router-view v-slot="{ Component }">
				<div class="flex-1 min-w-0">
					<keep-alive :include="['Suggestion']">
						<component :is="Component" v-if="$route.meta.keepAlive" />
					</keep-alive>
					<component :is="Component" v-if="!$route.meta.keepAlive" />
				</div>
			</router-view>
		</div>
		<BottomPlayer />
		<MobileTabBar />
		<Toaster />
		<NowPlayingDrawer />
		<!-- 更新下载错误 -->
		<div v-if="downloadError" class="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-red-900/80 border border-red-700 rounded-xl px-5 py-3 shadow-2xl flex items-center gap-3 min-w-[240px]">
			<svg class="h-4 w-4 text-red-300 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>
			<span class="text-sm text-red-200">{{ downloadError }}</span>
		</div>
		<!-- 更新下载进度 -->
		<div v-if="downloadProgress >= 0 && downloadProgress < 100" class="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-[#1a1a2e] border border-zinc-700 rounded-xl px-5 py-3 shadow-2xl flex items-center gap-3 min-w-[240px]">
			<svg class="animate-spin h-4 w-4 text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
				<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
				<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
			</svg>
			<div class="flex flex-col gap-1 flex-1">
				<span class="text-xs text-zinc-300">更新下载中</span>
				<div class="w-full h-1.5 bg-zinc-700 rounded-full overflow-hidden">
					<div class="h-full bg-indigo-500 rounded-full transition-all duration-300" :style="{ width: `${Math.max(downloadProgress, 0)}%` }" />
				</div>
			</div>
			<span class="text-xs font-mono text-zinc-400 min-w-[32px] text-right">{{ Math.round(downloadProgress) }}%</span>
		</div>
	</div>
</template>

<script setup lang="ts">
import NavBar from '@/components/navbar/NavBar.vue'
import BottomPlayer from '@/components/player/BottomPlayer.vue'
import { Toaster } from '@/components/ui/toast'
import LeftNav from '@/components/navbar/LeftNav.vue'
import MobileTabBar from '@/components/navbar/MobileTabBar.vue'
import NowPlayingDrawer from '@/components/player/NowPlayingDrawer.vue'
import QuitHint from '@/components/ui/QuitHint.vue'
import { ref, onMounted, onUnmounted } from 'vue'
import { useLikeSync } from '@/composables/useLikeSync'
import { emitter } from '@/utils/mitt'

const downloadProgress = ref(-1)
const downloadError = ref('')

const { connect: wsConnect, disconnect: wsDisconnect } = useLikeSync()

onMounted(() => {
	if (localStorage.getItem('token')) {
		wsConnect()
	}

	emitter.on('login-success', () => wsConnect())
	emitter.on('logout', () => wsDisconnect())

	if (window.electron?.onUpdateProgress) {
		window.electron.onUpdateProgress((percent: number) => {
			downloadProgress.value = percent
			if (percent >= 100) {
				setTimeout(() => { downloadProgress.value = -1 }, 3000)
			}
		})
	}
	if (window.electron?.onUpdateError) {
		window.electron.onUpdateError((msg: string) => {
			downloadError.value = msg
			setTimeout(() => { downloadError.value = ''; downloadProgress.value = -1 }, 6000)
		})
	}
})

onUnmounted(() => {
	emitter.off('login-success')
	emitter.off('logout')
})
</script>

<style lang="scss">
/* 隐藏垂直滚动条 */
::-webkit-scrollbar {
	width: 0;
}

/* 隐藏水平滚动条 */
::-webkit-scrollbar-thumb {
	background: transparent;
}

/* 隐藏水平滚动条轨道 */
::-webkit-scrollbar-track {
	background: transparent;
}

#app {
	height: 100vh;
	overflow-y: auto;
}
</style>
