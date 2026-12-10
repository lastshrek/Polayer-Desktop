<template>
	<div>
		<!-- 桌面端底部播放器 -->
		<div
			class="hidden md:flex bg-[#0a0a0e]/92 backdrop-blur-xl surface-chrome-blur shadow-[0_-10px_30px_rgba(0,0,0,0.6)] text-[#f4f4f6] fixed bottom-0 left-0 z-50 w-full h-20 justify-evenly items-center border-t border-white/[0.08]"
			v-show="playerStore.isShowMiniPlayer"
		>
		<!-- cover & meta -->
		<div class="flex items-center overflow-hidden w-full h-full justify-start flex-1 min-w-0 pl-4 pr-2">
			<div
				class="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-[#16161b] cursor-pointer"
				@click="showLyrics"
			>
				<img
					v-if="playerStore.currentTrack.cover_url"
					:src="playerStore.currentTrack.cover_url"
					:alt="playerStore.currentTrack.name"
					class="w-full h-full object-cover"
				/>
			</div>
			<div class="ml-3 flex flex-col min-w-0 cursor-pointer group" @click="showLyrics">
				<div
					v-text="playerStore.currentTrack.name"
					class="text-[13px] font-medium text-[#f4f4f6] group-hover:underline truncate player-text"
				></div>
				<div
					v-text="playerStore.currentTrack.artist"
					class="text-xs text-zinc-400 truncate mt-0.5 player-text"
				></div>
			</div>
		</div>
		<!-- control panel -->
		<div class="flex flex-col justify-center h-full w-full flex-1 max-w-xl">
			<div class="mx-8 bar">
				<CometProgressBar
					:model-value="displayProgress"
					:accent-color="cometAccentColor"
					:is-playing="playerStore.isPlaying"
					:disabled="!hasSeekableDuration"
					@update:model-value="onScrubUpdate"
					@scrub-start="onScrubStart"
					@scrub-end="onScrubEnd"
					@seek="onCometSeek"
				/>
			</div>

			<div class="flex justify-center items-center gap-3 mt-0.5">
				<!-- 喜欢按钮 -->
				<button
					v-if="isLoggedIn"
					type="button"
					aria-label="喜欢"
					class="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-white/[0.08] active:scale-95 transition-colors desktop-focus"
					@click="toggleLike"
				>
					<Heart
						class="w-[18px] h-[18px]"
						:class="isLiked ? 'fill-current' : 'text-zinc-300 hover:text-white'"
						:style="isLiked ? { color: `rgb(${secondaryColor.join(',')})` } : {}"
					/>
				</button>
				<!-- 循环 -->
				<button
					type="button"
					:aria-label="playerStore.playMode === PlayMode.Repeat ? '单曲循环' : '列表循环'"
					class="relative w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-white/[0.08] active:scale-95 transition-colors desktop-focus"
					:class="playerStore.playMode === PlayMode.Repeat ? 'text-white' : 'text-zinc-400 hover:text-white'"
					@click="repeatMode"
				>
					<Repeat1 v-if="playerStore.playMode === PlayMode.Repeat" class="w-[18px] h-[18px]" />
					<Repeat v-else class="w-[18px] h-[18px]" />
					<span
						v-if="playerStore.playMode === PlayMode.Repeat"
						class="absolute bottom-1 w-1 h-1 rounded-full bg-white"
					></span>
				</button>

				<!-- 上一首 -->
				<button
					type="button"
					aria-label="上一首"
					class="w-8 h-8 rounded-full inline-flex items-center justify-center text-zinc-200 hover:text-white hover:bg-white/[0.08] active:scale-95 transition-colors desktop-focus"
					@click="prev"
				>
					<SkipBack class="w-[18px] h-[18px] fill-current" />
				</button>
				<!-- 暂停/播放 -->
				<button
					type="button"
					:aria-label="playerStore.isPlaying ? '暂停' : '播放'"
					class="w-9 h-9 rounded-full bg-[#f4f4f6] hover:bg-white text-[#0d0d10] inline-flex items-center justify-center active:scale-95 transition-all desktop-focus"
					@click="togglePlay"
				>
					<Play v-if="!playerStore.isPlaying" class="w-4 h-4 fill-current translate-x-[1px]" />
					<Pause v-else class="w-4 h-4 fill-current" />
				</button>
				<!-- 下一首 -->
				<button
					type="button"
					aria-label="下一首"
					class="w-8 h-8 rounded-full inline-flex items-center justify-center text-zinc-200 hover:text-white hover:bg-white/[0.08] active:scale-95 transition-colors desktop-focus"
					@click="next"
				>
					<SkipForward class="w-[18px] h-[18px] fill-current" />
				</button>
				<!-- 随机 -->
				<button
					type="button"
					aria-label="随机播放"
					class="relative w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-white/[0.08] active:scale-95 transition-colors desktop-focus"
					:class="playerStore.playMode === PlayMode.Shuffle ? 'text-white' : 'text-zinc-400 hover:text-white'"
					@click="shuffle"
				>
					<Shuffle class="w-[17px] h-[17px]" />
					<span
						v-if="playerStore.playMode === PlayMode.Shuffle"
						class="absolute bottom-1 w-1 h-1 rounded-full bg-white"
					></span>
				</button>
			</div>
		</div>
		<!-- volume -->
		<div class="flex items-center justify-end h-full w-full pr-4 gap-2 flex-1 min-w-0">
			<!-- now playing list -->
			<button
				type="button"
				aria-label="当前播放列表"
				class="w-8 h-8 rounded-full inline-flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.08] active:scale-95 transition-colors desktop-focus"
				@click="showNowPlayingList"
			>
				<ListMusic class="w-[18px] h-[18px]" />
			</button>
			<!-- volume control -->
			<button
				type="button"
				aria-label="静音切换"
				class="w-8 h-8 rounded-full inline-flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.08] active:scale-95 transition-colors desktop-focus"
				@click="mute"
			>
				<Volume2 v-if="volume > 0.5" class="w-[18px] h-[18px]" />
				<Volume1 v-else-if="volume <= 0.5 && volume !== 0" class="w-[18px] h-[18px]" />
				<VolumeOff v-else class="w-[18px] h-[18px]" />
			</button>
			<!-- volume slider -->
			<div class="mx-1 w-28 shrink-0 bar">
				<CometProgressBar
					:model-value="volumePercent"
					:accent-color="cometAccentColor"
					:is-playing="false"
					:show-effects="false"
					aria-label="音量"
					@update:model-value="onVolumeUpdate"
					@seek="onVolumeSeek"
				/>
			</div>
			<button
				type="button"
				aria-label="打开歌词页"
				class="w-8 h-8 rounded-full inline-flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/[0.08] active:scale-95 transition-colors desktop-focus"
				@click="showLyrics"
			>
				<ChevronUp class="w-[18px] h-[18px]" />
			</button>
		</div>
		</div>

		<!-- 移动端底部播放器（方案 A：单行迷你条 + 抽屉面板，位于 TabBar 上方） -->
		<div class="md:hidden fixed bottom-[54px] left-0 right-0 z-40" v-show="playerStore.isShowMiniPlayer">
			<!-- 展开的控制抽屉 -->
			<Transition
				enter-active-class="transition duration-200 ease-out"
				enter-from-class="translate-y-4 opacity-0"
				enter-to-class="translate-y-0 opacity-100"
				leave-active-class="transition duration-150 ease-in"
				leave-from-class="translate-y-0 opacity-100"
				leave-to-class="translate-y-4 opacity-0"
			>
				<div
					v-if="showMobileDrawer"
					class="bg-[#121216]/98 backdrop-blur-xl border-t border-white/15 rounded-t-2xl px-4 pt-3 pb-3 shadow-2xl space-y-3"
				>
					<div class="flex items-center justify-between">
						<span class="text-[11px] font-medium text-gray-400">Player Controls</span>
						<button
							class="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-white px-1.5 py-0.5"
							@click="showMobileDrawer = false"
						>
							<ChevronDown class="w-4 h-4" />
							<span>Collapse</span>
						</button>
					</div>

					<!-- 进度条与时间 -->
					<div class="flex items-center gap-2.5">
						<span class="text-[10px] text-gray-400 tabular-nums w-9 text-right">
							{{ formatClock(displayCurrentTime) }}
						</span>
						<div class="flex-1">
							<CometProgressBar
								:model-value="displayProgress"
								:accent-color="cometAccentColor"
								:is-playing="playerStore.isPlaying"
								:disabled="!hasSeekableDuration"
								@update:model-value="onScrubUpdate"
								@scrub-start="onScrubStart"
								@scrub-end="onScrubEnd"
								@seek="onCometSeek"
							/>
						</div>
						<span class="text-[10px] text-gray-400 tabular-nums w-9">
							{{ formatClock(trackDuration) }}
						</span>
					</div>

					<!-- 完整播放控制按钮 -->
					<div class="flex items-center justify-between px-1">
						<Button v-if="isLoggedIn" variant="link" size="icon" class="w-9 h-9" @click="toggleLike">
							<Heart
								class="w-5 h-5"
								:class="isLiked ? 'fill-current' : 'text-white'"
								:style="isLiked ? { color: `rgb(${secondaryColor.join(',')})` } : {}"
							/>
						</Button>
						<Button variant="link" size="icon" class="w-9 h-9" @click="repeatMode">
							<Repeat1
								v-if="playerStore.playMode === PlayMode.Repeat"
								class="w-5 h-5"
								:style="{ color: `rgb(${secondaryColor.join(',')})` }"
							/>
							<Repeat v-else class="w-5 h-5 text-white" />
						</Button>
						<Button variant="link" size="icon" class="w-9 h-9 text-white" @click="prev">
							<SkipBack class="w-5 h-5 fill-current" />
						</Button>
						<button
							class="w-10 h-10 rounded-full bg-white hover:bg-white/90 flex items-center justify-center text-black shadow-md"
							@click="togglePlay"
						>
							<svg
								v-if="!playerStore.isPlaying"
								class="w-5 h-5"
								viewBox="0 0 1024 1024"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M732.502883 465.602819c-107.883492-82.3454-215.772403-164.681769-323.652282-247.014525-38.414608-29.327534-93.780555-1.929039-93.780555 46.396277v494.029051c0 48.325316 55.365948 75.725617 93.780555 46.398084 107.87988-82.332757 215.76879-164.669126 323.652282-247.014525 30.61356-23.357989 30.61356-69.436372 0-92.794362z"
									fill="currentColor"
								></path>
							</svg>
							<svg
								v-else
								class="w-5 h-5"
								viewBox="0 0 1024 1024"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M320 128A64 64 0 0 0 256 192v640a64 64 0 0 0 128 0v-640A64 64 0 0 0 320 128z m384 0A64 64 0 0 0 640 192v640a64 64 0 0 0 128 0v-640A64 64 0 0 0 704 128z"
									fill="currentColor"
								></path>
							</svg>
						</button>
						<Button variant="link" size="icon" class="w-9 h-9 text-white" @click="next">
							<SkipForward class="w-5 h-5 fill-current" />
						</Button>
						<Button variant="link" size="icon" class="w-9 h-9" @click="shuffle">
							<Shuffle
								class="w-5 h-5"
								:class="playerStore.playMode === PlayMode.Shuffle ? 'text-pink-500' : 'text-white'"
							/>
						</Button>
						<Button variant="link" size="icon" class="w-9 h-9 text-white" @click="showNowPlayingList">
							<ListMusic class="w-5 h-5" />
						</Button>
					</div>

					<!-- 音量滑块 + 歌词入口 -->
					<div class="flex items-center gap-2.5 pt-1">
						<Button @click="mute" variant="link" size="icon" class="w-8 h-8">
							<Volume2 v-if="volume > 0.5" class="w-4 h-4 text-gray-200" />
							<Volume1 v-else-if="volume <= 0.5 && volume !== 0" class="w-4 h-4 text-gray-200" />
							<VolumeOff v-else class="w-4 h-4 text-gray-400" />
						</Button>
						<div class="flex-1 bar">
							<CometProgressBar
								:model-value="volumePercent"
								:accent-color="cometAccentColor"
								:is-playing="false"
								:show-effects="false"
								aria-label="音量"
								@update:model-value="onVolumeUpdate"
								@seek="onVolumeSeek"
							/>
						</div>
						<button
							class="text-[11px] px-2.5 py-1 rounded-full bg-white/10 text-gray-200 hover:bg-white/15 whitespace-nowrap"
							@click="
								showMobileDrawer = false;
								showLyrics();
							"
						>
							Lyrics
						</button>
					</div>
				</div>
			</Transition>

			<!-- 单行迷你条 -->
			<div class="relative h-[58px] bg-[#101014]/95 backdrop-blur-lg border-t border-white/10 px-3 flex items-center gap-2.5">
				<!-- 顶部 2px 细进度条（统一彗星流光渐亮配色） -->
				<div class="absolute top-0 left-0 right-0 h-[2px] bg-white/10 pointer-events-none">
					<div
						class="h-full rounded-r-full transition-[width] duration-150"
						:style="miniProgressStyle"
					></div>
				</div>

				<!-- 封面 & 歌名/歌手（点击进歌词） -->
				<div class="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer" @click="showLyrics">
					<div class="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-[#1c1c22] border border-white/10">
						<img
							v-if="playerStore.currentTrack.cover_url"
							:src="playerStore.currentTrack.cover_url"
							class="w-full h-full object-cover"
						/>
					</div>
					<div class="min-w-0 flex-1">
						<div class="text-[13px] font-medium text-white truncate">
							{{ playerStore.currentTrack.name || 'Not playing' }}
						</div>
						<div class="text-[11px] text-gray-400 truncate">
							{{ playerStore.currentTrack.artist || 'Select a track' }}
						</div>
					</div>
				</div>

				<!-- 右侧核心操作：喜欢 + 播放/暂停 + 队列 + 更多 -->
				<div class="flex items-center gap-1 flex-shrink-0">
					<Button v-if="isLoggedIn" variant="link" size="icon" class="w-9 h-9" @click="toggleLike">
						<Heart
							class="w-[18px] h-[18px]"
							:class="isLiked ? 'fill-current' : 'text-gray-200'"
							:style="isLiked ? { color: `rgb(${secondaryColor.join(',')})` } : {}"
						/>
					</Button>
					<button
						class="w-9 h-9 rounded-full bg-white hover:bg-white/90 flex items-center justify-center text-black"
						@click="togglePlay"
					>
						<svg
							v-if="!playerStore.isPlaying"
							class="w-4 h-4"
							viewBox="0 0 1024 1024"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M732.502883 465.602819c-107.883492-82.3454-215.772403-164.681769-323.652282-247.014525-38.414608-29.327534-93.780555-1.929039-93.780555 46.396277v494.029051c0 48.325316 55.365948 75.725617 93.780555 46.398084 107.87988-82.332757 215.76879-164.669126 323.652282-247.014525 30.61356-23.357989 30.61356-69.436372 0-92.794362z"
								fill="currentColor"
							></path>
						</svg>
						<svg
							v-else
							class="w-4 h-4"
							viewBox="0 0 1024 1024"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M320 128A64 64 0 0 0 256 192v640a64 64 0 0 0 128 0v-640A64 64 0 0 0 320 128z m384 0A64 64 0 0 0 640 192v640a64 64 0 0 0 128 0v-640A64 64 0 0 0 704 128z"
								fill="currentColor"
							></path>
						</svg>
					</button>
					<Button variant="link" size="icon" class="w-9 h-9 text-gray-200" @click="showNowPlayingList">
						<ListMusic class="w-[18px] h-[18px]" />
					</Button>
					<Button
						variant="link"
						size="icon"
						class="w-9 h-9"
						:class="showMobileDrawer ? 'text-white' : 'text-gray-300'"
						@click="showMobileDrawer = !showMobileDrawer"
					>
						<MoreHorizontal class="w-[18px] h-[18px]" />
					</Button>
				</div>
			</div>
		</div>

		<audio
			ref="audio"
			@timeupdate="timeupdate"
			@loadedmetadata="onAudioDurationChange"
			@durationchange="onAudioDurationChange"
			@ended="end"
			@play="onAudioPlay"
			@pause="onAudioPause"
			@error="onAudioError"
		></audio>
		<Transition
			enter-active-class="transition-transform duration-300 ease-out"
			enter-from-class="translate-y-full"
			enter-to-class="translate-y-0"
			leave-active-class="transition-transform duration-250 ease-in"
			leave-from-class="translate-y-0"
			leave-to-class="translate-y-full"
		>
			<Lyrics
				v-show="showLyricsPanel"
				:isOpen="showLyricsPanel"
				@close="showLyricsPanel = false"
				@toggle-play="togglePlay"
				@seek-time="seekToTime"
				@seek-progress="seekByProgress"
				@prev="prev"
				@next="next"
			/>
		</Transition>
	</div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, onUnmounted, computed } from 'vue'
import { PlayMode, usePlayerStore } from '@/store/modules/player'
import { getRandomIntInclusive, handlePromise } from '@/utils'
import { parseLrc } from '@/utils/lrc'
import { Button } from '@/components/ui/button'
import {
	ListMusic,
	Volume1,
	Volume2,
	VolumeOff,
	Heart,
	Play,
	Pause,
	SkipBack,
	SkipForward,
	Repeat,
	Repeat1,
	Shuffle,
	MoreHorizontal,
	ChevronDown,
	ChevronUp,
} from 'lucide-vue-next'
import Lyrics from '@/views/Lyrics.vue'
import CometProgressBar from '@/components/lyrics/CometProgressBar.vue'
import {
	DEFAULT_GODLIGHT_PALETTE,
	calibrateGodLightPalette,
	rgbToCss,
	type RGB,
} from '@/composables/useGodLightPalette'
import { useLyricsStore } from '@/store/modules/lyrics'
import { emitter } from '@/utils/mitt'
import ColorThief from 'colorthief'
import { fm, likeTrack, updatePlayCount, neteaseSongUrl } from '@/api'
import { getElectronAPI } from '@/utils/platform'
import { useToast } from '@/composables/useToast'
import { useThrottleFn } from '@vueuse/core'
import type { Track } from '@/interfaces/track'

const electron = getElectronAPI()

const playerStore = usePlayerStore()
const volume = ref(JSON.parse(localStorage.getItem('volumeBeforeMuted') || '1'))
const value = ref(0)
const isScrubbing = ref(false)
const scrubProgress = ref(0)
const audioDuration = ref(0)
const audio = ref<HTMLAudioElement | null>(null)
const lyricsStore = useLyricsStore()
let initial = false
let trackSwitchToken = 0
// 歌词相关状态
const currentLyricIndex = ref(-1)
let lyricUpdateHandler: number | null = null

// 添加控制歌词面板的状态
const showLyricsPanel = ref(false)
const showMobileDrawer = ref(false)

const trackDuration = computed(() => getEffectiveDuration())

const formatClock = (seconds: number) => {
	if (!Number.isFinite(seconds) || seconds <= 0) return '00:00'
	const mins = Math.floor(seconds / 60)
	const secs = Math.floor(seconds % 60)
	return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

// 添加颜色状态
const dominantColor = ref<number[]>([0, 0, 0])
const secondaryColor = ref<number[]>([218, 85, 151]) // 默认粉色
const cometGlowColor = ref<RGB>(DEFAULT_GODLIGHT_PALETTE.accentGlow)

const cometAccentColor = computed<RGB>(() => cometGlowColor.value)
const volumePercent = computed(() => Math.min(100, Math.max(0, Number(volume.value || 0) * 100)))

const displayProgress = computed(() => (isScrubbing.value ? scrubProgress.value : value.value))
const hasSeekableDuration = computed(() => getEffectiveDuration() > 0)
const displayCurrentTime = computed(() => {
	if (isScrubbing.value) {
		const dur = getEffectiveDuration()
		return dur > 0 ? (scrubProgress.value / 100) * dur : playerStore.currentTime
	}
	return playerStore.currentTime
})

const miniProgressStyle = computed(() => {
	const c = cometAccentColor.value
	const bright: RGB = [Math.min(255, c[0] + 44), Math.min(255, c[1] + 44), Math.min(255, c[2] + 44)]
	return {
		width: `${Math.min(100, Math.max(0, displayProgress.value || 0))}%`,
		background: `linear-gradient(90deg, ${rgbToCss(c, 0.85)} 0%, ${rgbToCss(bright, 0.95)} 76%, rgba(255, 255, 255, 0.96) 100%)`,
		boxShadow: `0 0 6px ${rgbToCss(c, 0.4)}`,
	}
})

const HISTORY_MAX_LENGTH = 30
const HISTORY_STORAGE_KEY = 'playHistory'

// 添加歌曲到播放历史
const addToHistory = (track: Track) => {
	if (track.id) track.type = 'potunes'
	if (!track.id) track.type = 'netease'
	try {
		// 获取现有历史记录
		const historyJson = localStorage.getItem(HISTORY_STORAGE_KEY)
		let history: Track[] = historyJson ? JSON.parse(historyJson) : []

		// 创建一个干净的对象，只包含需要的属性
		const cleanTrack = {
			id: track.id,
			name: track.name,
			artist: track.artist,
			album: track.album,
			cover_url: track.cover_url,
			url: track.url,
			duration: track.duration,
			playlist_id: track.playlist_id,
			original_album: track.original_album,
			original_album_id: track.original_album_id,
			mv: track.mv,
			nId: track.nId,
			ar: track.ar,
			type: track.type,
			isLike: track.isLike,
			playMode: track.playMode ?? 'sequence',
		}

		// 移除已存在的相同歌曲
		history = history.filter(item => item.id !== cleanTrack.id || item.nId !== cleanTrack.nId)

		// 将新歌曲添加到开头
		history.unshift(cleanTrack)

		// 限制历史记录长度
		if (history.length > HISTORY_MAX_LENGTH) {
			history = history.slice(0, HISTORY_MAX_LENGTH)
		}

		// 保存更新后的历史记录
		localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history))
	} catch (error) {
		console.error('保存播放历史失败:', error)
	}
}

// 获取图片主色调
const getImageColor = async (imageUrl: string) => {
	try {
		const img = new Image()
		img.crossOrigin = 'Anonymous'
		img.src = imageUrl

		await new Promise((resolve, reject) => {
			img.onload = resolve
			img.onerror = reject
		})

		const colorThief = new ColorThief()
		const color = colorThief.getColor(img)
		dominantColor.value = color.map(c => Math.max(0, Math.floor(c * 0.7)))

		const palette = colorThief.getPalette(img, 5)
		secondaryColor.value = palette[1].map(c => Math.min(255, Math.floor(c * 1.5)))
		cometGlowColor.value = calibrateGodLightPalette(color, palette).accentGlow
	} catch (error) {
		console.error('获取图片颜色失败:', error)
		dominantColor.value = [18, 18, 18]
		secondaryColor.value = [218, 85, 151]
		cometGlowColor.value = DEFAULT_GODLIGHT_PALETTE.accentGlow
	}
}

// 监听封面变化
watch(
	() => playerStore.currentTrack.cover_url,
	async newUrl => {
		if (newUrl) {
			await getImageColor(newUrl)
		} else {
			dominantColor.value = [18, 18, 18]
			secondaryColor.value = [218, 85, 151]
			cometGlowColor.value = DEFAULT_GODLIGHT_PALETTE.accentGlow
		}
	},
	{ immediate: true }
)

// 监听当前歌曲变化 - 处理歌词
watch(
	() => playerStore.currentTrack.id,
	async () => {
		if (!playerStore.currentTrack.id) return

		// 清空当前歌词
		currentLyricIndex.value = -1

		try {
			// 获取歌词
			await lyricsStore.fetchLyrics(playerStore.currentTrack.id, playerStore.currentTrack.nId)

			// 初始化歌词更新
			if (audio.value) {
				updateLyric()
			}
		} catch (error) {
			console.error('获取歌词失败:', error)
		}
	},
	{ immediate: true }
)

// 修改 showLyrics 方法
const showLyrics = () => {
	if (playerStore.currentTrack.url === '') return
	showLyricsPanel.value = true
}

// 更新音频时间处理函数
const updateLyric = () => {
	if (!audio.value || !lyricsStore.lrc) return
	const curTime = audio.value.currentTime

	const lines = parseLrc(lyricsStore.lrc)
	if (!lines.length) {
		const defaultText = `${playerStore.currentTrack.artist} - ${playerStore.currentTrack.name}`
		electron.updateLyric(defaultText)
		return
	}

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i]
		const nextTime = i + 1 < lines.length ? lines[i + 1].time : Infinity

		if (curTime >= line.time && curTime < nextTime) {
			if (i !== currentLyricIndex.value) {
				currentLyricIndex.value = i
				if (line.text) {
					electron.updateLyric(line.text)
				}
			}
			break
		}
	}
}

// 设置歌词更新处理器
const setupLyricHandler = () => {
	if (lyricUpdateHandler) {
		clearInterval(lyricUpdateHandler)
		lyricUpdateHandler = null
	}

	// 使用 setInterval 替代 timeupdate 事件
	lyricUpdateHandler = window.setInterval(() => {
		if (audio.value && !audio.value.paused) {
			updateLyric()
		}
	}, 100) // 每 100ms 更新一次歌词
}

// 监听歌词变化
watch(
	() => lyricsStore.lrc,
	newLyric => {
		// 清除当前歌词
		electron.updateLyric('')
		currentLyricIndex.value = -1

		if (!newLyric) {
			return
		}

		// 设置新的事件监听器
		setupLyricHandler()

		// 立即执行一次更新，显示当前时间点的歌词
		updateLyric()
	}
)

// 监听当前歌曲变化 - 更新歌曲信息
watch(
	() => playerStore.currentTrack,
	newSong => {
		// 清除当前歌词
		electron.updateLyric('')
		currentLyricIndex.value = -1

		if (newSong && newSong.name) {
			electron.updateSongInfo({
				title: newSong.name,
				artist: newSong.ar?.map((a: { name: string }) => a.name).join('/') || newSong.artist || '',
				cover_url: newSong.cover_url,
			})
			updateMediaSession()
			// 获取歌词
			lyricsStore.fetchLyrics(newSong.id, newSong.nId)
		} else {
			electron.updateSongInfo({ title: '', artist: '' })
			lyricsStore.clearLyrics()
		}
	},
	{ deep: true }
)

// 监听当前歌曲变化 - 处理播放
watch(
	() => ({
		url: playerStore.currentTrack.url,
		id: playerStore.currentTrack.id,
		nId: playerStore.currentTrack.nId,
		name: playerStore.currentTrack.name,
		artist: playerStore.currentTrack.artist,
		cover_url: playerStore.currentTrack.cover_url,
		duration: playerStore.currentTrack.duration,
	}),
	async () => {
		if (!audio.value || !playerStore.currentTrack.url) return

		const currentToken = ++trackSwitchToken
		const isInitialRestore = initial
		if (initial) {
			initial = false
		}

		// 切歌时立即清空上首音频时长与进度，保证底栏与歌词页同步归零
		audioDuration.value = 0
		value.value = 0
		scrubProgress.value = 0
		playerStore.setCurrentTime(0)
		playerStore.setCurrentProgress(0)

		// 添加到播放历史
		if (!isInitialRestore && (playerStore.currentTrack.id || playerStore.currentTrack.nId)) {
			addToHistory(playerStore.currentTrack)
		}

		const player = audio.value
		isSwitchingTrack.value = true

		// 先同步暂停当前播放（无需 await，避免无谓微任务延迟）
		try {
			player.pause()
		} catch (err) {
			console.log('暂停失败:', err)
		}

		// 解析网易云真实播放链接
		let playUrl = playerStore.currentTrack.url
		if (
			playerStore.currentTrack.type === 'netease' &&
			playerStore.currentTrack.url?.includes('music.163.com/song/media/outer/url') &&
			playerStore.currentTrack.nId
		) {
			const cookie = localStorage.getItem('netease-cookie')
			if (cookie) {
				const [res] = await handlePromise(neteaseSongUrl({ id: playerStore.currentTrack.nId, cookie }))
				if (currentToken !== trackSwitchToken) return
				if (res?.data?.[0]?.url) {
					playUrl = res.data[0].url
				}
			}
		}

		// 仅由 watcher 统一设置音频源，避免与模板 :src 冲突触发二次重载
		player.src = playUrl
		player.volume = volume.value === 0 ? 0 : volume.value

		// 启动恢复上次播放队列时只挂载音频源，不自动播放
		if (isInitialRestore) {
			if (currentToken === trackSwitchToken) {
				isSwitchingTrack.value = false
			}
			return
		}

		try {
			// 直接调用 play() 让浏览器在缓冲首帧后第一时间起播，无需阻塞等待 canplay
			await player.play()
			if (currentToken !== trackSwitchToken) return
			playerStore.setIsPlaying(true)
		} catch (err) {
			if (currentToken !== trackSwitchToken) return
			console.error('播放出错:', err)
			playerStore.setIsPlaying(false)
		} finally {
			if (currentToken === trackSwitchToken) {
				isSwitchingTrack.value = false
			}
		}
	},
	{ deep: true }
)

const onAudioDurationChange = () => {
	if (!audio.value) return
	const d = audio.value.duration
	if (Number.isFinite(d) && d > 0) {
		audioDuration.value = d
	}
}

const getEffectiveDuration = () => {
	if (audioDuration.value > 0) {
		return audioDuration.value
	}
	if (audio.value && Number.isFinite(audio.value.duration) && audio.value.duration > 0) {
		return audio.value.duration
	}
	const metaDuration = Number(playerStore.currentTrack?.duration || 0)
	return metaDuration > 0 ? metaDuration / 1000 : 0
}

const seekToTime = (seconds: number) => {
	if (!audio.value || playerStore.currentTrack.url === '') return
	const duration = getEffectiveDuration()
	const clamped = duration > 0 ? Math.max(0, Math.min(seconds, duration)) : Math.max(0, seconds)
	audio.value.currentTime = clamped
	playerStore.setCurrentTime(clamped)
	if (duration > 0) {
		const progress = (clamped / duration) * 100
		value.value = progress
		playerStore.setCurrentProgress(progress)
	}
}

const seekByProgress = (percent: number) => {
	const duration = getEffectiveDuration()
	if (duration <= 0) return
	const clampedPercent = Math.max(0, Math.min(100, percent))
	seekToTime((clampedPercent / 100) * duration)
}

const onScrubUpdate = (pct: number) => {
	scrubProgress.value = pct
}

const onScrubStart = () => {
	isScrubbing.value = true
	scrubProgress.value = value.value
}

const onScrubEnd = () => {
	isScrubbing.value = false
}

const onCometSeek = (pct: number) => {
	seekByProgress(pct)
}
// 设置循环格式
const repeatMode = () => {
	if (playerStore.playMode == PlayMode.Sequence) {
		playerStore.setPlayMode(PlayMode.Repeat)
		return
	}
	playerStore.setPlayMode(PlayMode.Sequence)
}
// 上一首
const prev = () => {
	if (playerStore.currentTrack.url === '') return

	// 如果当前播放时间超过3秒，重新播放当前歌曲
	if (audio.value && audio.value.currentTime > 3) {
		seekToTime(0)
		// 重置更新状态，允许再次更新播放次数
		hasUpdated.value = false
		return
	}

	// 否则播放上一首
	playerStore.setCurrentIndex(playerStore.currentIndex - 1)
}
const isSwitchingTrack = ref(false)

const onAudioPlay = () => {
	if (!playerStore.isPlaying) {
		playerStore.setIsPlaying(true)
	}
}

const onAudioPause = () => {
	if (isSwitchingTrack.value) return
	if (playerStore.isPlaying) {
		playerStore.setIsPlaying(false)
	}
}

const onAudioError = () => {
	isSwitchingTrack.value = false
	if (playerStore.isPlaying) {
		playerStore.setIsPlaying(false)
	}
}

const playAudio = async () => {
	if (!audio.value || playerStore.currentTrack.url === '') return
	try {
		await audio.value.play()
		playerStore.setIsPlaying(true)
	} catch (err) {
		console.error('播放失败:', err)
		playerStore.setIsPlaying(false)
	}
}

const pauseAudio = () => {
	if (!audio.value) return
	audio.value.pause()
	playerStore.setIsPlaying(false)
}

// 统一播放/暂停控制（底部栏、歌词页、托盘共同调用）
const togglePlay = async () => {
	if (!audio.value || playerStore.currentTrack.url === '') return
	if (audio.value.paused) {
		await playAudio()
	} else {
		pauseAudio()
	}
}
// 下一首
const next = () => {
	setIndex()
}
// 随机播放
const shuffle = () => {
	if (playerStore.playMode == PlayMode.Shuffle) {
		playerStore.setPlayMode(PlayMode.Sequence)
		return
	}
	playerStore.setPlayMode(PlayMode.Shuffle)
}
// 静音
const mute = () => {
	const audioVolume = audio.value!.volume
	if (audioVolume > 0) {
		audio.value!.volume = 0
		volume.value = 0
		return
	}
	const restoreVolume = JSON.parse(localStorage.getItem('volumeBeforeMuted') || '')
	volume.value = restoreVolume
	audio.value!.volume = restoreVolume
}
// 音量改变
const onVolumeUpdate = (pct: number) => {
	const nextVolume = Math.round(Math.min(100, Math.max(0, pct))) / 100
	volume.value = nextVolume
	if (audio.value) {
		audio.value.volume = nextVolume
	}
}

const onVolumeSeek = (pct: number) => {
	onVolumeUpdate(pct)
	if (volume.value === 0) return
	localStorage.setItem('volumeBeforeMuted', JSON.stringify(volume.value))
}
// 播放结束
const end = () => {
	// 如果是单曲循环，重置更新状态
	if (playerStore.playMode === PlayMode.Repeat) {
		hasUpdated.value = false
	}
	setIndex()
}
// 播放时间改变
const timeupdate = () => {
	if (!audio.value) return
	const curTime = audio.value.currentTime
	const duration = getEffectiveDuration()
	if (duration > 0) {
		const newValue = Math.min(100, Math.max(0, (curTime / duration) * 100))
		if (!isNaN(newValue) && !isScrubbing.value) {
			value.value = newValue
			playerStore.setCurrentProgress(newValue)
		}
	}
	playerStore.setCurrentTime(curTime)

	// 更新歌词
	updateLyric()

	// 更新播放时长
	playDuration.value = curTime

	// 当播放时长超过30秒时更新歌曲信息
	if (curTime >= 30 && !hasUpdated.value) {
		updateTrackInfo()
	}
}

// 双向同步 store 进度（确保从歌词页跳转/拖动或切歌归零时底栏进度实时一致）
watch(
	() => playerStore.currentProgress,
	newProgress => {
		if (!isScrubbing.value && Number.isFinite(newProgress)) {
			value.value = Math.min(100, Math.max(0, newProgress))
		}
	},
	{ immediate: true }
)
// 显示播放列表
const showNowPlayingList = () => {
	emitter.emit('showNowPlayingList')
}
// 设置下一首播放歌曲的索引
const setIndex = async () => {
	if (playerStore.currentTrack.playMode === 'fm') {
		const [res] = await handlePromise(fm())
		if (!res) return
		// 确保新的 FM 歌曲也带有 fm playMode
		res.playMode = 'fm'
		playerStore.setGlobalQueue([res], 0)
		// 设置播放状态
		playerStore.setIsPlaying(true)
		// 重置更新状态，确保新歌曲能被记录
		hasUpdated.value = false
		return
	}

	if (playerStore.playMode == PlayMode.Sequence) {
		// 顺序循环
		playerStore.setCurrentIndex(playerStore.currentIndex + 1)
	} else if (playerStore.playMode == PlayMode.Shuffle) {
		// 随机播放
		const index = getRandomIntInclusive(0, playerStore.globalQueue.length - 1)
		playerStore.setCurrentIndex(index)
	} else {
		seekToTime(0)
		await playAudio()
		// 单曲循环时重置更新状态
		hasUpdated.value = false
	}
}

// 监听播放状态变化（仅同步外部状态，不再重复操作 audio）
watch(
	() => playerStore.isPlaying,
	async newValue => {
		// 更新菜单栏播放状态
		electron.updatePlayState(newValue)
		// 同步 Media Session 播放状态
		if ('mediaSession' in navigator) {
			navigator.mediaSession.playbackState = newValue ? 'playing' : 'paused'
		}
	},
	{ deep: true }
)

// 从 localStorage 恢复播放状态
const restorePlayState = () => {
	try {
		const savedQueue = localStorage.getItem('playQueue')
		const savedIndex = localStorage.getItem('playIndex')
		const isFirstLaunch = localStorage.getItem('isFirstLaunch')

		// 如果是首次启动，设置标记并返回
		if (!isFirstLaunch) {
			localStorage.setItem('isFirstLaunch', 'false')
			return
		}

		if (savedQueue && savedIndex) {
			const queue = JSON.parse(savedQueue)
			const index = parseInt(savedIndex)

			if (queue.length > 0 && index >= 0 && index < queue.length) {
				if (queue[index]?.url) {
					initial = true // 仅在确实恢复可播曲目时跳过自动播放
				}
				playerStore.setGlobalQueue(queue, index)
			}
		}
	} catch (error) {
		console.error('恢复播放状态失败:', error)
	}
}

// 保存播放状态到 localStorage
const savePlayState = () => {
	try {
		localStorage.setItem('playQueue', JSON.stringify(playerStore.queue))
		localStorage.setItem('playIndex', playerStore.currentIndex.toString())
	} catch (error) {
		console.error('保存播放状态失败:', error)
	}
}

// 监听播放队列和索引变化
watch(
	[() => playerStore.queue, () => playerStore.currentIndex],
	() => {
		savePlayState()
	},
	{ deep: true }
)

// 处理 tray 控制命令
const handleTrayControl = (event: Electron.IpcRendererEvent, command: string) => {
	switch (command) {
		case 'toggle-play':
			togglePlay()
			break
		case 'prev-track':
			if (playerStore.currentIndex > 0) {
				playerStore.setCurrentIndex(playerStore.currentIndex - 1)
			}
			break
		case 'next-track':
			if (playerStore.currentIndex < playerStore.queue.length - 1) {
				playerStore.setCurrentIndex(playerStore.currentIndex + 1)
			}
			break
	}
}

// 更新 Media Session 元数据
function updateMediaSession() {
	if (!('mediaSession' in navigator)) return
	navigator.mediaSession.metadata = new MediaMetadata({
		title: playerStore.currentTrack.name || '',
		artist: playerStore.currentTrack.ar?.map((a: { name: string }) => a.name).join('/') || '',
		album: playerStore.currentTrack.album || '',
		artwork: playerStore.currentTrack.cover_url
			? [{ src: playerStore.currentTrack.cover_url, sizes: '512x512', type: 'image/jpeg' }]
			: [],
	})
}

// 检查当前歌曲是否已收藏
const isLiked = computed(() => {
	return playerStore.currentTrack.isLike
})

// 检查登录状态
const isLoggedIn = ref(false)

// 初始化登录状态
const initLoginStatus = () => {
	const token = localStorage.getItem('token')
	const user = localStorage.getItem('user')
	try {
		isLoggedIn.value = !!(token && user && JSON.parse(user))
	} catch (error) {
		console.error('Error parsing user info:', error)
		isLoggedIn.value = false
	}
}

const toast = useToast()

const INT32_MAX = 2147483647

const buildTrackReportPayload = (defaultPotunesType = 'potunes', isLikeValue = playerStore.currentTrack.isLike) => {
	const current = playerStore.currentTrack
	const rawId = Number(current.id || 0)
	const rawNId = Number(current.nId || 0)
	// 网易云曲目或 id 越界/无效时归入 nId，避免传入超 INT32 上限的 id 触发数据库 track_id 溢出
	const isNetease = current.type === 'netease' || !Number.isInteger(rawId) || rawId <= 0 || rawId > INT32_MAX

	return {
		id: isNetease ? 0 : rawId,
		name: current.name,
		artist: current.artist,
		album: current.album,
		cover_url: current.cover_url,
		url: current.url,
		duration: current.duration,
		playlist_id: current.playlist_id,
		original_album: current.original_album,
		original_album_id: current.original_album_id,
		mv: current.mv,
		nId: isNetease ? rawNId || (rawId > 0 ? rawId : 0) : rawNId,
		ar: current.ar,
		type: isNetease ? 'netease' : defaultPotunesType,
		isLike: isLikeValue,
	}
}

// 显示歌曲信息
const toggleLike = async () => {
	if (!isLoggedIn.value) return
	if (!playerStore.currentTrack.name) {
		toast.info('当前没有播放歌曲')
		return
	}
	const track = buildTrackReportPayload(playerStore.currentTrack.type || 'potunes', !playerStore.currentTrack.isLike)
	const [res] = await handlePromise(likeTrack(track))
	if (res) {
		playerStore.updateLikeStatus(true)
		toast.success('已添加到收藏')
	} else {
		playerStore.updateLikeStatus(false)
		toast.success('已取消收藏')
	}
}

// 记录歌曲播放时间的状态
const playDuration = ref(0)
const hasUpdated = ref(false)

// 更新歌曲信息的函数
const updateTrackInfo = useThrottleFn(async () => {
	if (!playerStore.currentTrack.id && !playerStore.currentTrack.nId) return
	if (hasUpdated.value) return

	try {
		const track = buildTrackReportPayload('potunes', playerStore.currentTrack.isLike)
		hasUpdated.value = true
		const [res] = await handlePromise(updatePlayCount(track))
		if (!res) return
	} catch (error) {
		console.error('更新歌曲播放信息失败:', error)
	}
}, 1000)

// 当切换歌曲时重置状态
watch(
	[() => playerStore.currentTrack.id, () => playerStore.currentTrack.nId],
	() => {
		playDuration.value = 0
		hasUpdated.value = false
	}
)

const handleShowLyricsSeek = (seekSec: unknown) => {
	if (typeof seekSec === 'number') {
		seekToTime(seekSec)
	}
}

const handleLogoutEvent = () => {
	playerStore.resetLikeStatus()
	isLoggedIn.value = false
}

const handleLoginSuccessEvent = () => {
	isLoggedIn.value = true
}

onMounted(() => {
	// 监听进度跳转与播放控制事件
	emitter.on('showLyrics', handleShowLyricsSeek)
	emitter.on('toggle-play', togglePlay)

	// 监听下一首/上一首事件
	emitter.on('next', next)
	emitter.on('prev', prev)

	// 如果当前应该播放，尝试恢复播放
	if (playerStore.isPlaying && audio.value && playerStore.currentTrack.url) {
		playAudio()
	}

	// 组件加载时恢复播放状态
	restorePlayState()

	// 注册 tray 控制监听
	window.electron?.onTrayControl(handleTrayControl)

	// 注册 Media Session action handlers
	if ('mediaSession' in navigator) {
		navigator.mediaSession.setActionHandler('play', playAudio)
		navigator.mediaSession.setActionHandler('pause', pauseAudio)
		navigator.mediaSession.setActionHandler('previoustrack', prev)
		navigator.mediaSession.setActionHandler('nexttrack', next)
		navigator.mediaSession.setActionHandler('seekto', (details) => {
			if (details.seekTime != null) {
				seekToTime(details.seekTime)
			}
		})
	}

	// 监听登出/登录事件
	emitter.on('logout', handleLogoutEvent)
	emitter.on('login-success', handleLoginSuccessEvent)

	// 初始化登录状态
	initLoginStatus()
})

// 在组件卸载时清除歌词
onUnmounted(() => {
	if (lyricUpdateHandler) {
		clearInterval(lyricUpdateHandler)
		lyricUpdateHandler = null
	}
	electron.updateLyric('')
	electron.updateSongInfo({ title: '', artist: '' })

	// 移除事件监听
	// @ts-ignore
	if (window.electron?.ipcRenderer) window.electron?.ipcRenderer.removeListener('tray-control', handleTrayControl)

	emitter.off('showLyrics', handleShowLyricsSeek)
	emitter.off('toggle-play', togglePlay)
	emitter.off('next', next)
	emitter.off('prev', prev)
	emitter.off('logout', handleLogoutEvent)
	emitter.off('login-success', handleLoginSuccessEvent)
})
</script>

<style lang="scss" scoped>
.bar {
	-webkit-app-region: no-drag;
	transition: all 0.3s ease;
}
</style>
