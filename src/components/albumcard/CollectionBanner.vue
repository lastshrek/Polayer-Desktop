<template>
	<section
		class="collection-banner relative w-full h-full min-h-[224px] md:min-h-0 rounded-xl overflow-hidden select-none"
		:class="{ 'is-loading': isLoading }"
		aria-label="最新精选合集轮播"
		@mouseenter="emit('pause')"
		@mouseleave="emit('resume')"
		@focusin="emit('pause')"
		@focusout="handleFocusOut"
	>
		<!-- Loading 态：骨架屏匹配最终卡片结构 -->
		<CollectionBannerSkeleton v-if="isLoading" />

		<!-- Empty 态：无合集数据时给出明确占位 -->
		<div
			v-else-if="!collections.length"
			class="banner-empty w-full h-full min-h-[224px] flex flex-col items-center justify-center gap-2 px-6 text-center"
		>
			<Disc3 class="w-7 h-7 text-[var(--banner-muted)]" aria-hidden="true" />
			<p class="text-sm font-medium text-[var(--banner-ink)] album-title">暂无最新精选合集</p>
			<p class="text-xs text-[var(--banner-muted)] player-text">稍后刷新或前往合集列表浏览全部内容</p>
		</div>

		<!-- Active Banner 轮播卡片 -->
		<div v-else class="relative w-full h-full min-h-[224px]">
			<div
				v-for="(collection, index) in collections"
				:key="collection.id"
				class="banner-slide absolute inset-0 w-full h-full"
				:class="
					currentIndex === index
						? 'is-active z-10 opacity-100'
						: 'opacity-0 pointer-events-none z-0'
				"
				:aria-hidden="currentIndex !== index"
				:data-playlist-id="collection.id"
			>
				<div
					role="button"
					:tabindex="currentIndex === index ? 0 : -1"
					class="banner-surface group relative w-full h-full flex flex-col justify-between p-4 md:p-5 cursor-pointer"
					:aria-label="`打开合集 ${collection.title}`"
					@click="openPlaylist(collection.id)"
					@keydown.enter.prevent="openPlaylist(collection.id)"
					@keydown.space.prevent="openPlaylist(collection.id)"
				>
					<!-- 背景封面图层 -->
					<img
						:src="collection.cover"
						:alt="collection.title"
						class="banner-cover absolute inset-0 w-full h-full object-cover"
					/>

					<!-- 多段暗色遮罩，确保亮色封面上方与左下文字均有稳定对比度 -->
					<div class="banner-scrim absolute inset-0 pointer-events-none" aria-hidden="true"></div>

					<!-- 顶部信息条：左上角更新时间徽章 + 右上角轮播指示器 -->
					<div class="relative z-10 flex items-center justify-between gap-3">
						<div class="min-w-0">
							<span
								v-if="formatShortDate(collection.updated_at)"
								class="banner-time-pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium tabular-nums player-text"
								:title="formatFullDate(collection.updated_at)"
							>
								<Calendar class="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
								<span class="truncate">更新于 {{ formatShortDate(collection.updated_at) }}</span>
							</span>
						</div>

						<!-- 轮播分页指示点 -->
						<div
							v-if="collections.length > 1"
							class="banner-dots flex items-center gap-1 shrink-0"
							role="tablist"
							aria-label="合集切换"
							@click.stop
						>
							<button
								v-for="(dotItem, dotIndex) in collections"
								:key="dotItem.id"
								type="button"
								role="tab"
								:aria-selected="currentIndex === dotIndex"
								:aria-label="`切换到第 ${dotIndex + 1} 个合集：${dotItem.title}`"
								:tabindex="currentIndex === index ? 0 : -1"
								class="banner-dot-btn flex items-center justify-center py-2 px-0.5 rounded-full cursor-pointer"
								@click.stop="emit('select', dotIndex)"
							>
								<span
									class="banner-dot block h-1.5 rounded-full"
									:class="currentIndex === dotIndex ? 'w-5 is-current' : 'w-1.5'"
								></span>
							</button>
						</div>
					</div>

					<!-- 底部内容坞：标题与统计占满整行宽度，下方左右分离主操作与预告缩略图 -->
					<div class="relative z-10 mt-5 md:mt-6">
						<h2
							class="banner-title font-bold text-[var(--banner-ink)] text-lg sm:text-xl md:text-[24px] leading-tight tracking-tight line-clamp-1 album-title"
						>
							{{ collection.title }}
						</h2>

						<p
							class="mt-1 flex items-center flex-wrap gap-x-1.5 text-xs text-[var(--banner-muted)] tabular-nums player-text"
						>
							<span>{{ collection.count || 0 }} 首曲目</span>
							<template v-if="formatDuration(collection.duration)">
								<span aria-hidden="true" class="opacity-50">·</span>
								<span>{{ formatDuration(collection.duration) }}</span>
							</template>
						</p>

						<div class="mt-3 flex items-end justify-between gap-2 md:gap-4">
							<div class="flex items-center gap-2 shrink-0">
								<button
									type="button"
									class="banner-play-btn inline-flex items-center justify-center gap-1.5 h-9 md:h-10 min-w-[92px] md:min-w-[100px] px-4 rounded-full text-xs md:text-sm font-semibold whitespace-nowrap cursor-pointer"
									:class="{ 'is-loading': playingId === collection.id }"
									:disabled="playingId === collection.id"
									:tabindex="currentIndex === index ? 0 : -1"
									@click.stop="handlePlay(collection)"
								>
									<Loader2
										v-if="playingId === collection.id"
										class="w-3.5 h-3.5 animate-spin shrink-0"
										aria-hidden="true"
									/>
									<Play v-else class="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
									<span>{{ playingId === collection.id ? 'Loading' : 'Play' }}</span>
								</button>

								<button
									type="button"
									class="banner-icon-btn inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full shrink-0 cursor-pointer"
									:aria-label="`收藏合集 ${collection.title}`"
									:tabindex="currentIndex === index ? 0 : -1"
									@click.stop="handleFavorite"
								>
									<Heart class="w-4 h-4" aria-hidden="true" />
								</button>
							</div>

							<!-- 右下预告缩略图坞（与左侧严格隔离，永不重叠） -->
							<div
								v-if="nextCollections.length"
								class="banner-thumbs flex items-end gap-1.5 md:gap-2 shrink-0"
								@click.stop
							>
								<button
									v-for="nextItem in nextCollections"
									:key="nextItem.id"
									type="button"
									class="banner-thumb group/thumb relative w-11 sm:w-14 md:w-24 lg:w-16 xl:w-28 aspect-[32/15] rounded-md md:rounded-lg overflow-hidden cursor-pointer"
									:title="`打开合集：${nextItem.title}`"
									:aria-label="`打开下一合集 ${nextItem.title}`"
									:tabindex="currentIndex === index ? 0 : -1"
									@click.stop="openPlaylist(nextItem.id)"
								>
									<img
										v-lazy="nextItem.cover"
										:alt="nextItem.title"
										class="banner-thumb-img w-full h-full object-cover"
									/>
									<span
										class="banner-thumb-label hidden md:flex items-end p-1.5 absolute inset-0 opacity-0 group-hover/thumb:opacity-100"
									>
										<span class="text-[10px] font-medium text-[var(--banner-ink)] truncate w-full text-left">
											{{ nextItem.title }}
										</span>
									</span>
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Calendar, Disc3, Heart, Loader2, Play } from 'lucide-vue-next'
import { tracks as getTracks } from '@/api'
import { Playlist } from '@/interfaces/collection'
import { usePlayerStore } from '@/store/modules/player'
import { useToast } from '@/composables/useToast'
import { formatPlaylistDurationToHourStr, handlePromise } from '@/utils'
import CollectionBannerSkeleton from './CollectionBannerSkeleton.vue'

interface Props {
	collections: Playlist[]
	currentIndex: number
	isLoading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
	collections: () => [],
	currentIndex: 0,
	isLoading: false,
})

const emit = defineEmits<{
	(e: 'select', index: number): void
	(e: 'pause'): void
	(e: 'resume'): void
}>()

const router = useRouter()
const playerStore = usePlayerStore()
const toast = useToast()

const playingId = ref<number | null>(null)

const nextCollections = computed(() => {
	const len = props.collections.length
	if (len <= 1) return []
	const count = Math.min(2, len - 1)
	const result: Playlist[] = []
	for (let offset = 1; offset <= count; offset++) {
		result.push(props.collections[(props.currentIndex + offset) % len])
	}
	return result
})

const formatShortDate = (time?: string): string => {
	if (!time) return ''
	const date = new Date(time)
	if (Number.isNaN(date.getTime())) return ''
	const y = date.getFullYear()
	const m = String(date.getMonth() + 1).padStart(2, '0')
	const d = String(date.getDate()).padStart(2, '0')
	return `${y}.${m}.${d}`
}

const formatFullDate = (time?: string): string => {
	if (!time) return ''
	const date = new Date(time)
	if (Number.isNaN(date.getTime())) return ''
	return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

const formatDuration = (duration?: number): string => {
	if (!duration || duration <= 0) return ''
	return formatPlaylistDurationToHourStr(duration)
}

const openPlaylist = (id: number) => {
	router.push(`/playlist/${id}`)
}

const handlePlay = async (collection: Playlist) => {
	if (playingId.value !== null) return
	playingId.value = collection.id
	try {
		const [res, err] = await handlePromise(getTracks(String(collection.id)))
		if (err || !res?.tracks?.length) {
			toast.error('获取合集曲目失败，请稍后重试')
			return
		}
		playerStore.setGlobalQueue(res.tracks, 0)
	} finally {
		playingId.value = null
	}
}

const handleFavorite = () => {
	toast.info('创建播放列表功能开发中')
}

const handleFocusOut = (event: FocusEvent) => {
	const currentTarget = event.currentTarget as HTMLElement | null
	const nextTarget = event.relatedTarget as Node | null
	if (!currentTarget || !nextTarget || !currentTarget.contains(nextTarget)) {
		emit('resume')
	}
}
</script>

<style scoped>
/* finesse · component: collection-banner · register=product
 * states: default · hover · focus-visible · active · disabled · loading · error · success
 * tokens: inherited (Potunes dark monochrome palette) */
.collection-banner {
	--banner-bg: #121216;
	--banner-surface: #18181d;
	--banner-ink: #f4f4f6;
	--banner-muted: #c2c2cc;
	--banner-border: rgba(255, 255, 255, 0.1);
	--banner-border-strong: rgba(255, 255, 255, 0.45);
	--banner-pill-bg: rgba(14, 14, 18, 0.72);
	--banner-btn-bg: #f4f4f6;
	--banner-btn-bg-hover: #e6e6eb;
	--banner-btn-ink: #0e0e12;
	--banner-icon-bg: rgba(255, 255, 255, 0.13);
	--banner-icon-bg-hover: rgba(255, 255, 255, 0.22);
	--banner-focus: #f4f4f6;

	background-color: var(--banner-bg);
	border: 1px solid var(--banner-border);
	box-shadow: 0 12px 32px -16px rgba(4, 4, 8, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.banner-empty {
	background-color: var(--banner-surface);
}

.banner-slide {
	transition: opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}

.banner-cover {
	transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.banner-scrim {
	background:
		linear-gradient(
			180deg,
			rgba(10, 10, 14, 0.56) 0%,
			rgba(10, 10, 14, 0.1) 36%,
			rgba(10, 10, 14, 0.68) 68%,
			rgba(10, 10, 14, 0.94) 100%
		),
		radial-gradient(ellipse 85% 75% at 15% 90%, rgba(10, 10, 14, 0.55) 0%, transparent 70%);
}

.banner-time-pill {
	background-color: var(--banner-pill-bg);
	border: 1px solid var(--banner-border);
	color: var(--banner-ink);
	backdrop-filter: blur(12px);
	-webkit-backdrop-filter: blur(12px);
}

.banner-title {
	overflow-wrap: anywhere;
	min-width: 0;
	text-shadow: 0 2px 12px rgba(0, 0, 0, 0.45);
}

.banner-dot {
	background-color: rgba(244, 244, 246, 0.36);
	transition: width 0.25s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease;
}

.banner-dot.is-current {
	background-color: var(--banner-ink);
}

.banner-play-btn {
	background-color: var(--banner-btn-bg);
	color: var(--banner-btn-ink);
	border: 1px solid transparent;
	outline: 2px solid transparent;
	outline-offset: 2px;
	transition: background-color 0.16s ease, transform 0.12s ease, opacity 0.16s ease;
}

.banner-icon-btn {
	background-color: var(--banner-icon-bg);
	color: var(--banner-ink);
	border: 1px solid rgba(255, 255, 255, 0.18);
	backdrop-filter: blur(12px);
	-webkit-backdrop-filter: blur(12px);
	outline: 2px solid transparent;
	outline-offset: 2px;
	transition: background-color 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
}

.banner-thumb {
	border: 1px solid rgba(255, 255, 255, 0.2);
	background-color: var(--banner-surface);
	outline: 2px solid transparent;
	outline-offset: 2px;
	transition: border-color 0.18s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.banner-thumb-label {
	background: linear-gradient(180deg, transparent 20%, rgba(10, 10, 14, 0.88) 100%);
	transition: opacity 0.18s ease;
}

.banner-dot-btn,
.banner-surface {
	outline: 2px solid transparent;
	outline-offset: -2px;
}

/* Hover 仅在指针悬停设备上触发，避免移动端粘滞 */
@media (hover: hover) {
	.banner-surface:hover .banner-cover {
		transform: scale(1.02);
	}
	.banner-play-btn:hover:not(:disabled) {
		background-color: var(--banner-btn-bg-hover);
	}
	.banner-icon-btn:hover:not(:disabled) {
		background-color: var(--banner-icon-bg-hover);
		border-color: var(--banner-border-strong);
	}
	.banner-thumb:hover {
		border-color: rgba(244, 244, 246, 0.72);
		transform: translateY(-2px);
	}
	.banner-dot-btn:hover .banner-dot:not(.is-current) {
		background-color: rgba(244, 244, 246, 0.68);
	}
}

/* Active 按压反馈 */
.banner-play-btn:active:not(:disabled),
.banner-icon-btn:active:not(:disabled),
.banner-thumb:active {
	transform: translateY(1px);
}

/* Focus-visible 瞬时显现，无延迟过渡 */
.banner-play-btn:focus-visible,
.banner-icon-btn:focus-visible,
.banner-thumb:focus-visible,
.banner-dot-btn:focus-visible,
.banner-surface:focus-visible {
	outline: 2px solid var(--banner-focus);
}

/* Disabled 三通道禁用态 */
.banner-play-btn:disabled,
.banner-icon-btn:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}

/* Reduced motion：关闭自动缩放与淡入过渡 */
@media (prefers-reduced-motion: reduce) {
	.banner-slide,
	.banner-cover,
	.banner-dot,
	.banner-play-btn,
	.banner-icon-btn,
	.banner-thumb,
	.banner-thumb-label {
		transition: none;
	}
	.banner-surface:hover .banner-cover,
	.banner-thumb:hover {
		transform: none;
	}
}

/* Reduced transparency：毛玻璃降级为不透明实体 */
@media (prefers-reduced-transparency: reduce) {
	.banner-time-pill,
	.banner-icon-btn {
		backdrop-filter: none;
		-webkit-backdrop-filter: none;
		background-color: var(--banner-surface);
	}
}

.line-clamp-1 {
	display: -webkit-box;
	-webkit-line-clamp: 1;
	line-clamp: 1;
	-webkit-box-orient: vertical;
	overflow: hidden;
}
</style>
