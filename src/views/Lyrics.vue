<!--
 * @Author       : lastshrek
 * @Date         : 2025-01-04 12:48:57
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-01-14 21:23:07
 * @FilePath     : /src/views/Lyrics.vue
 * @Description  : Lyrics
 * Copyright 2025 lastshrek, All Rights Reserved.
 * 2025-01-04 12:48:57
-->
<template>
	<div
		class="fixed inset-0 h-[100dvh] md:h-screen w-screen z-50 overflow-hidden bg-black"
		:class="{ 'mode-godlight': isGodLight }"
	>
		<!-- 默认模式背景：主色调底色 + Apple Music 液态色块（按需挂载，避免空闲动画开销） -->
		<div
			v-if="props.isOpen && !isGodLight"
			class="absolute inset-0 transition-opacity duration-500"
		>
			<div
				class="absolute inset-0"
				:style="{ backgroundColor: `rgb(${dominantColor.join(',')})`, transition: 'background-color 0.8s ease-in-out' }"
			></div>
			<div class="absolute inset-0 overflow-hidden" style="transform: translateZ(0)">
				<div
					v-for="(blob, i) in blobs"
					:key="i"
					:class="'lyric-blob blob-path-' + i"
					:style="{
						width: blob.size + 'vw',
						height: blob.size + 'vw',
						left: blob.x + 'vw',
						top: blob.y + 'vh',
						background: blob.color,
						animationDuration: blob.dur + 's',
						animationDelay: '-' + (blob.dur * 0.15 * i) + 's',
					}"
				></div>
			</div>
		</div>
		<!-- 神光模式背景：全彩封面底色 + 柔焦封面呼吸融合 + 同色相护眼暗角 + 透明前景 Livehouse 追光 -->
		<div
			class="absolute inset-0 transition-opacity duration-500 pointer-events-none overflow-hidden"
			:class="isGodLight ? 'opacity-100' : 'opacity-0'"
		>
			<!-- Layer 0: 专辑全彩底色渐变（去纯黑化，忠实还原封面色系） -->
			<div class="absolute inset-0" :style="godLightBackdropStyle"></div>
			<!-- Layer 1: 大面积柔焦专辑封面融合层（宽幅径向羽化 + 28s 呼吸缓动 + 1.2s 切歌交叉淡入） -->
			<Transition name="godlight-cover-fade">
				<div
					v-if="playerStore.currentTrack?.cover_url"
					:key="playerStore.currentTrack.cover_url"
					class="godlight-cover-mask absolute inset-0"
				>
					<img
						:src="playerStore.currentTrack.cover_url"
						alt=""
						aria-hidden="true"
						class="godlight-cover-img w-full h-full object-cover"
						:class="{ 'godlight-cover-drift': props.isOpen && isGodLight && playerStore.isPlaying }"
					/>
					<div
						class="absolute inset-0 mix-blend-soft-light"
						:style="godLightCoverWeldStyle"
					></div>
				</div>
			</Transition>
			<!-- Layer 2: 中央阅读护眼光晕与同色相柔边暗角（保证超大白字歌词高对比度） -->
			<div class="absolute inset-0" :style="godLightReadabilityStyle"></div>
			<!-- Layer 3: 透明前景 Livehouse 追光 / 镭射 / 浮尘引擎（扫过封面之上） -->
			<GodLightCanvas
				class="mix-blend-screen"
				:active="props.isOpen && isGodLight"
				:is-playing="playerStore.isPlaying"
				:palette="godLightPalette"
				:beat-trigger="lyricBeatTrigger"
			/>
		</div>
		<!-- 轻遮罩（仅默认模式保留，神光模式由同色相阅读护眼层承接） -->
		<div
			v-if="!isGodLight"
			class="absolute inset-0 bg-black/15 transition-colors duration-500"
			style="pointer-events: none;"
		></div>
		<!-- 内容层 -->
		<div class="relative z-10 h-full">
			<!-- 桌面端顶部窗口拖动条（覆盖 NavBar 期间保持窗口可拖动，按钮区域各自声明 no-drag） -->
			<div
				class="hidden md:block absolute top-0 inset-x-0 h-16 z-20"
				style="-webkit-app-region: drag"
				@mousemove="onGodLightUserActivity"
			></div>
			<!-- 桌面端右上角操作组：默认 / 神光切换 + 关闭按钮 -->
			<div
				class="hidden md:flex absolute top-5 right-5 items-center gap-2.5 z-50 transition-all duration-500"
				:class="isGodLight && !godLightControlsVisible ? 'opacity-0 -translate-y-1 pointer-events-none' : 'opacity-100 translate-y-0'"
				style="-webkit-app-region: no-drag"
				@mouseenter="onGodLightControlsHover(true)"
				@mouseleave="onGodLightControlsHover(false)"
			>
				<div
					class="inline-flex items-center h-10 p-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15"
					role="group"
					aria-label="歌词页视觉模式"
				>
					<button
						type="button"
						class="px-3.5 h-8 rounded-full text-xs transition-all duration-200"
						:class="!isGodLight ? 'bg-white/20 text-white font-semibold shadow-sm' : 'text-white/65 hover:text-white'"
						:aria-pressed="!isGodLight"
						@click="setVisualMode('default')"
					>
						默认
					</button>
					<button
						type="button"
						class="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full text-xs transition-all duration-200 border"
						:class="isGodLight ? 'text-white font-semibold' : 'border-transparent text-white/65 hover:text-white'"
						:style="isGodLight ? godLightChipStyle : undefined"
						:aria-pressed="isGodLight"
						@click="setVisualMode('godlight')"
					>
						<Sparkles class="w-3.5 h-3.5" />
						<span>神光</span>
					</button>
				</div>
				<button
					type="button"
					aria-label="收起歌词页"
					class="flex w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/15 hover:bg-white/20 text-white items-center justify-center active:scale-95 transition-all desktop-focus"
					@click="$emit('close')"
				>
					<ChevronDown class="h-5 w-5" />
				</button>
			</div>
			<!-- 默认模式：Apple Music 双栏 / 滚动歌词 -->
			<div
				v-if="!isGodLight"
				class="fixed inset-x-0 bottom-0 h-[100dvh] md:h-screen flex flex-col md:block"
				style="touch-action: pan-y"
				@pointerdown="onStagePointerDown"
				@pointermove="onStagePointerMove"
				@pointerup="onStagePointerUp"
				@pointercancel="onStagePointerCancel"
			>
				<!-- 移动端顶部分段切换 + 神光开关 + 关闭 -->
				<div class="md:hidden flex items-center justify-between px-5 pt-4 pb-2 flex-shrink-0 z-30" style="-webkit-app-region: no-drag">
					<div class="inline-flex items-center rounded-full bg-white/10 backdrop-blur-md p-0.5 border border-white/10">
						<button
							class="px-3.5 py-1 rounded-full text-xs transition-colors"
							:class="mobileViewMode === 'cover' ? 'bg-white/20 text-white font-semibold' : 'text-white/65'"
							@click="switchMobileMode('cover')"
						>
							封面
						</button>
						<button
							class="px-3.5 py-1 rounded-full text-xs transition-colors"
							:class="mobileViewMode === 'lyrics' ? 'bg-white/20 text-white font-semibold' : 'text-white/65'"
							@click="switchMobileMode('lyrics')"
						>
							歌词
						</button>
					</div>
					<div class="flex items-center gap-2">
						<button
							type="button"
							class="inline-flex items-center gap-1 h-9 px-3 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white/75 text-xs transition-all active:scale-95"
							:aria-pressed="false"
							aria-label="切换神光模式"
							@click="toggleVisualMode"
						>
							<Sparkles class="w-3.5 h-3.5" />
							<span>神光</span>
						</button>
						<Button
							variant="link"
							size="icon"
							aria-label="收起歌词页"
							class="w-9 h-9 rounded-full bg-white/10 text-white"
							@click="$emit('close')"
						>
							<ChevronDown class="h-5 w-5" />
						</Button>
					</div>
				</div>

				<!-- 主要内容区域 -->
				<div class="flex flex-1 min-h-0 flex-col md:h-full md:flex-row">
					<!-- 左侧：封面和控制区域 -->
					<div
						:class="[
							mobileViewMode === 'lyrics'
								? 'contents'
								: 'flex-1 min-h-0 px-6 pt-2 pb-6 flex flex-col justify-between items-center',
							'md:flex-initial md:flex md:h-full md:p-8 md:flex-col md:justify-center md:items-center md:space-y-8 transition-all duration-300',
							shouldCenter ? 'md:w-full' : 'md:w-1/2',
						]"
					>
						<!-- 移动端歌词态紧凑曲目栏 -->
						<div
							v-if="mobileViewMode === 'lyrics'"
							class="md:hidden order-1 w-full px-5 py-2.5 flex items-center gap-3 border-b border-white/10 flex-shrink-0"
							:class="{ 'swipe-snap': isSwipeSnapping }"
							:style="mobileSwipeStyle"
						>
							<img
								:src="playerStore.currentTrack?.cover_url"
								class="w-11 h-11 rounded-lg object-cover flex-shrink-0 border border-white/10"
							/>
							<div class="min-w-0 flex-1">
								<h2 class="text-sm font-semibold text-white truncate">{{ playerStore.currentTrack?.name }}</h2>
								<button
									v-if="currentTrackArtists.length > 0"
									type="button"
									class="inline-flex items-center gap-0.5 max-w-full py-0.5 text-xs text-white/75 active:text-white truncate"
									style="-webkit-app-region: no-drag"
									@click="handleLyricsArtistClick"
								>
									<span class="truncate">{{ playerStore.currentTrack?.artist }}</span>
									<ChevronRight class="w-3.5 h-3.5 flex-shrink-0 opacity-70" />
								</button>
								<p v-else class="text-xs text-white/70 truncate">{{ playerStore.currentTrack?.artist }}</p>
							</div>
						</div>

						<!-- 桌面端全时显示 / 移动端封面态显示的大封面与信息 -->
						<div
							:class="[
								mobileViewMode === 'lyrics' ? 'hidden md:flex' : 'flex my-auto md:my-0',
								'flex-col items-center w-full space-y-5 md:space-y-8',
								{ 'swipe-snap': isSwipeSnapping },
							]"
							:style="mobileViewMode === 'cover' ? mobileSwipeStyle : undefined"
						>
							<div class="relative flex items-center justify-center">
								<div class="relative w-[min(72vw,280px)] h-[min(72vw,280px)] rounded-xl md:rounded-lg overflow-hidden shadow-2xl border border-white/10 md:border-0 md:w-96 md:h-96 transition-all duration-500">
									<img :src="playerStore.currentTrack?.cover_url" class="w-full h-full object-cover" />
								</div>
							</div>

							<!-- 歌曲信息 -->
							<div class="text-center space-y-1.5 md:space-y-2 w-full px-2">
								<h2 class="text-xl md:text-2xl font-bold text-white truncate">{{ playerStore.currentTrack?.name }}</h2>
								<button
									v-if="currentTrackArtists.length > 0"
									type="button"
									class="inline-flex items-center justify-center gap-1 max-w-full py-1 px-2 -my-1 rounded-full text-sm md:text-base text-white/80 md:text-white hover:text-white hover:bg-white/10 active:bg-white/15 transition-colors"
									style="-webkit-app-region: no-drag"
									@click="handleLyricsArtistClick"
								>
									<span class="truncate">{{ playerStore.currentTrack?.artist }}</span>
									<ChevronRight class="w-4 h-4 flex-shrink-0 opacity-70" />
								</button>
								<p v-else class="text-sm md:text-base text-white/80 md:text-white truncate">{{ playerStore.currentTrack?.artist }}</p>
							</div>
						</div>

						<!-- 底部进度条与播放控制包装 -->
						<div
							:class="[
								mobileViewMode === 'lyrics' ? 'order-3 px-6 pb-5 pt-2' : 'w-full',
								'w-full flex flex-col items-center flex-shrink-0 md:order-none md:px-0 md:py-0 md:space-y-8',
							]"
						>
						<!-- 进度条（彗星流光拖尾样式） -->
						<div class="w-full relative max-w-md" style="-webkit-app-region: no-drag">
							<CometProgressBar
								v-model="value"
								:accent-color="defaultCometColor"
								:is-playing="playerStore.isPlaying"
								:disabled="!playerStore.currentTrack?.duration"
								@scrub-start="onDefaultScrubStart"
								@scrub-end="onDefaultScrubEnd"
								@seek="onCometSeek"
							/>
							<div class="flex justify-between text-xs md:text-sm tabular-nums text-white/85 mt-1">
								<span>{{ formatCurrentTime(defaultDisplayCurrentTime) }}</span>
								<span>{{ formatTime(playerStore.currentTrack?.duration || 0) }}</span>
							</div>
						</div>

						<!-- 播放控制 -->
						<div
							class="flex items-center justify-between md:justify-center w-full max-w-md md:space-x-8 mt-2 md:mt-0"
							style="-webkit-app-region: no-drag"
						>
							<!-- 喜欢按钮 -->
							<Button v-if="isLoggedIn" variant="link" size="icon" @click="toggleLike">
								<svg
									v-if="isLiked"
									class="w-6 h-6 transition-colors"
									:style="{ color: activeAccentCss }"
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
									fill="currentColor"
								>
									<path
										d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z"
									/>
								</svg>
								<svg
									v-else
									class="w-6 h-6 text-white"
									xmlns="http://www.w3.org/2000/svg"
									fill="none"
									viewBox="0 0 24 24"
									stroke-width="1.5"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
									/>
								</svg>
							</Button>
							<!-- 循环 -->
							<Button variant="link" size="icon" @click="repeatMode">
								<svg
									t="1691598118430"
									v-if="playerStore.playMode === 0 || playerStore.playMode === 2"
									class="icon"
									viewBox="0 0 1024 1024"
									version="1.1"
									xmlns="http://www.w3.org/2000/svg"
									p-id="7057"
									width="24"
									height="24"
								>
									<path
										d="M361.5 727.8c-119.1 0-215.9-96.9-215.9-215.9 0-119.1 96.9-215.9 215.9-215.9 2.3 0 4.6-0.2 6.8-0.6v58.3c0 12.3 14 19.4 23.9 12.1l132.6-97.6c8.1-6 8.1-18.2 0-24.2l-132.6-97.6c-9.9-7.3-23.9-0.2-23.9 12.1v58.1c-2.2-0.4-4.5-0.6-6.8-0.6-39.8 0-78.5 7.9-115 23.4-35.2 15-66.8 36.3-94 63.5s-48.6 58.8-63.5 94c-15.5 36.5-23.4 75.2-23.4 115s7.9 78.5 23.4 115c15 35.2 36.3 66.8 63.5 94s58.8 48.6 94 63.5c36.5 15.5 75.2 23.4 115 23.4 22.1 0 40-17.9 40-40s-17.9-40-40-40zM938.2 396.9c-15-35.2-36.3-66.8-63.5-94s-58.8-48.6-94-63.5c-36.5-15.5-75.2-23.4-115-23.4-22.1 0-40 17.9-40 40s17.9 40 40 40c119.1 0 215.9 96.9 215.9 215.9 0 119.1-96.9 215.9-215.9 215.9-4.1 0-8.1 0.6-11.8 1.8v-60.8c0-12.3-14-19.4-23.9-12.1l-132.6 97.6c-8.1 6-8.1 18.2 0 24.2L629.9 876c9.9 7.3 23.9 0.2 23.9-12.1V806c3.7 1.2 7.7 1.8 11.8 1.8 39.8 0 78.5-7.9 115-23.4 35.2-15 66.8-36.3 94-63.5s48.6-58.8 63.5-94c15.5-36.5 23.4-75.2 23.4-115s-7.8-78.5-23.3-115z"
										p-id="7058"
										fill="#ffffff"
									></path>
								</svg>
								<svg
									t="1691598177672"
									v-else
									class="icon"
									viewBox="0 0 1024 1024"
									version="1.1"
									xmlns="http://www.w3.org/2000/svg"
									p-id="7323"
									width="24"
									height="24"
								>
									<path
										d="M361.5 727.8c-119.1 0-215.9-96.9-215.9-215.9 0-119.1 96.9-215.9 215.9-215.9 2.3 0 4.6-0.2 6.8-0.6v58.3c0 12.3 14 19.4 23.9 12.1l132.6-97.6c8.1-6 8.1-18.2 0-24.2l-132.6-97.6c-9.9-7.3-23.9-0.2-23.9 12.1v58.1c-2.2-0.4-4.5-0.6-6.8-0.6-39.8 0-78.5 7.9-115 23.4-35.2 15-66.8 36.3-94 63.5s-48.6 58.8-63.5 94c-15.5 36.5-23.4 75.2-23.4 115s7.9 78.5 23.4 115c15 35.2 36.3 66.8 63.5 94s58.8 48.6 94 63.5c36.5 15.5 75.2 23.4 115 23.4 22.1 0 40-17.9 40-40s-17.9-40-40-40zM938.2 396.9c-15-35.2-36.3-66.8-63.5-94s-58.8-48.6-94-63.5c-36.5-15.5-75.2-23.4-115-23.4-22.1 0-40 17.9-40 40s17.9 40 40 40c119.1 0 215.9 96.9 215.9 215.9 0 119.1-96.9 215.9-215.9 215.9-4.1 0-8.1 0.6-11.8 1.8v-60.8c0-12.3-14-19.4-23.9-12.1l-132.6 97.6c-8.1 6-8.1 18.2 0 24.2L629.9 876c9.9 7.3 23.9 0.2 23.9-12.1V806c3.7 1.2 7.7 1.8 11.8 1.8 39.8 0 78.5-7.9 115-23.4 35.2-15 66.8-36.3 94-63.5s48.6-58.8 63.5-94c15.5-36.5 23.4-75.2 23.4-115s-7.8-78.5-23.3-115z"
										p-id="7324"
										fill="#ffffff"
									></path>
									<path
										d="M512.8 660.6c22.1-0.1 39.9-18.1 39.8-40.2l-1.2-214.1c-0.1-22-18-39.8-40-39.8h-0.2c-22.1 0.1-39.9 18.1-39.8 40.2l1.2 214.1c0.1 22 18 39.8 40 39.8h0.2z"
										p-id="7325"
										fill="#ffffff"
									></path>
								</svg>
							</Button>
							<!-- 上一首 -->
							<Button variant="link" size="icon" @click="prev">
								<svg
									t="1691598810697"
									class="icon"
									viewBox="0 0 1024 1024"
									version="1.1"
									xmlns="http://www.w3.org/2000/svg"
									p-id="2975"
									width="24"
									height="24"
								>
									<path
										d="M364.302083 465.602819L687.954365 218.588294c38.416414-29.327534 93.791393-1.929039 93.791392 46.396277v494.029051c0 48.325316-55.374979 75.725617-93.791392 46.398084L364.302083 558.397181c-30.600916-23.357989-30.600916-69.436372 0-92.794362zM238.945254 780.798397V451.684117v-164.562559c0-19.628152-5.904521-60.475733 17.057907-75.841215 25.523642-17.068744 59.747828 1.210165 59.747828 31.919454v493.676839c0 19.628152 5.915358 60.473927-17.047069 75.841215-25.53448 17.068744-59.758666-1.211971-59.758666-31.919454z"
										fill="#ffffff"
										p-id="2976"
									></path>
								</svg>
							</Button>
							<!-- 暂停/播放 -->
							<Button variant="link" size="icon" @click="togglePlay">
								<svg
									t="1691599025349"
									v-if="!playerStore.isPlaying"
									class="icon"
									viewBox="0 0 1024 1024"
									version="1.1"
									xmlns="http://www.w3.org/2000/svg"
									p-id="3841"
									width="24"
									height="24"
								>
									<path
										d="M732.502883 465.602819c-107.883492-82.3454-215.772403-164.681769-323.652282-247.014525-38.414608-29.327534-93.780555-1.929039-93.780555 46.396277v494.029051c0 48.325316 55.365948 75.725617 93.780555 46.398084 107.87988-82.332757 215.76879-164.669126 323.652282-247.014525 30.61356-23.357989 30.61356-69.436372 0-92.794362z"
										fill="#ffffff"
										p-id="3842"
									></path>
								</svg>
								<svg
									t="1691599172430"
									v-else
									class="icon"
									viewBox="0 0 1024 1024"
									version="1.1"
									xmlns="http://www.w3.org/2000/svg"
									p-id="4707"
									width="24"
									height="24"
								>
									<path
										d="M304.128 768V256c0-19.2 15.872-35.072 35.072-35.072h72.192c19.2 0 35.072 15.872 35.072 35.072v512c0 19.2-15.872 35.072-35.072 35.072H339.2c-19.2 0-35.072-15.872-35.072-35.072z m272.896 0V256c0-19.2 15.872-35.072 35.072-35.072h72.192c19.2 0 35.072 15.872 35.072 35.072v512c0 19.2-15.872 35.072-35.072 35.072h-72.192c-19.2 0-35.072-15.872-35.072-35.072z"
										fill="#ffffff"
										p-id="4708"
									></path>
								</svg>
							</Button>
							<!-- 下一首 -->
							<Button variant="link" size="icon" @click="next">
								<svg
									t="1691598713799"
									class="icon"
									viewBox="0 0 1024 1024"
									version="1.1"
									xmlns="http://www.w3.org/2000/svg"
									p-id="14070"
									id="mx_n_1691598713799"
									width="24"
									height="24"
								>
									<path
										d="M655.706179 465.602819L332.053897 218.588294c-38.414608-29.327534-93.791393-1.929039-93.791392 46.396277v494.029051c0 48.325316 55.376785 75.725617 93.791392 46.398084l323.652282-247.014525c30.602722-23.357989 30.602722-69.436372 0-92.794362zM781.064814 780.798397V451.684117v-164.562559c0-19.628152 5.904521-60.475733-17.057907-75.841215-25.523642-17.068744-59.747828 1.210165-59.747828 31.919454v493.676839c0 19.628152-5.915358 60.473927 17.047069 75.841215 25.532673 17.068744 59.758666-1.211971 59.758666-31.919454z"
										fill="#ffffff"
										p-id="14071"
									></path>
								</svg>
							</Button>
							<!-- 随机 -->
							<Button variant="link" size="icon" @click="shuffle">
								<svg
									class="w-5 h-5"
									aria-hidden="true"
									xmlns="http://www.w3.org/2000/svg"
									fill="none"
									viewBox="0 0 20 18"
								>
									<path
										:stroke="playerStore.playMode === 2 ? activeAccentCss : 'rgba(255, 255, 255, 0.58)'"
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M11.484 6.166 13 4h6m0 0-3-3m3 3-3 3M1 14h5l1.577-2.253M1 4h5l7 10h6m0 0-3 3m3-3-3-3"
									/>
								</svg>
							</Button>
						</div>
						</div>
					</div>

				<!-- 右侧：歌词区域（唯一实例，避免 ref 冲突） -->
				<div
					v-if="!lyricsStore.loading && !lyricsStore.error && parsedLyrics.length"
					:class="[
						mobileViewMode === 'lyrics' ? 'order-2 flex-1 min-h-0 w-full py-2' : 'hidden md:block',
						'md:w-1/2 md:h-full md:py-12 relative lyrics-container',
						{ 'swipe-snap': isSwipeSnapping },
					]"
					:style="mobileViewMode === 'lyrics' ? mobileSwipeStyle : undefined"
				>
					<!-- 歌词内容 -->
					<div
						class="h-full overflow-y-auto overflow-x-hidden relative lyrics-scroll-area"
						style="-webkit-app-region: no-drag"
						ref="lyricsContainer"
						@mouseenter="pauseAutoScroll"
						@mouseleave="resumeAutoScroll"
						@wheel.passive="handleUserScrollIntent"
						@touchstart.passive="pauseAutoScroll"
						@touchend.passive="resumeAutoScroll"
						@touchcancel.passive="resumeAutoScroll"
						@blur="resumeAutoScroll"
					>
						<div v-if="lyricsStore.loading" class="text-center py-4">加载中...</div>
						<div v-else-if="lyricsStore.error" class="text-center text-red-500 py-4">
							{{ lyricsStore.error }}
						</div>
						<ul v-else class="pb-[45vh]">
							<li class="h-[45vh]"></li>
							<li
								v-for="(item, index) in parsedLyrics"
								:key="index"
								class="px-6 py-3 cursor-pointer w-full break-words lyrics-text"
								:class="{ 'lyric-item-clicked': clickedLineIndex === index }"
								:ref="el => setLyricRef(el, index)"
								@click="onLyricClick(item.time, index)"
							>
								<p
									class="text-center leading-relaxed select-none lyric-line-main text-[1.2rem] md:text-[1.3rem] font-semibold"
									:style="getLyricStyle(index)"
								>
									{{ item.lrc }}
								</p>
								<p
									v-if="item.translation && item.translation !== 'unwritten'"
									class="text-center leading-snug select-none font-medium mt-1 lyric-line-sub text-[0.85rem] md:text-[0.9rem]"
									:style="getTranslationStyle(index)"
								>
									{{ item.translation }}
								</p>
							</li>
							<li class="h-[45vh]"></li>
						</ul>
					</div>
				</div>
				<!-- 移动端无歌词占位（仅歌词模式且无歌词时显示） -->
				<div
					v-else-if="mobileViewMode === 'lyrics'"
					class="md:hidden order-2 flex-1 min-h-0 flex items-center justify-center text-white/60 text-sm px-6 text-center"
					:class="{ 'swipe-snap': isSwipeSnapping }"
					:style="mobileSwipeStyle"
				>
					<span v-if="lyricsStore.loading">加载歌词中...</span>
					<span v-else-if="lyricsStore.error">{{ lyricsStore.error }}</span>
					<span v-else>暂无歌词</span>
				</div>
				</div>
			</div>

			<!-- 神光模式：网易云式全屏单句大字聚焦舞台 + 极简自动隐藏控台 + 底边神光进度条 -->
			<div
				v-else
				class="relative h-full w-full flex flex-col select-none"
				@mousemove="onGodLightUserActivity"
				@pointerdown="onGodLightUserActivity"
				@touchstart.passive="onGodLightUserActivity"
			>
				<!-- 移动端右侧模式切换 + 向下收起（桌面端统一由右上角操作组承接，顶部留白全部可拖动窗口） -->
				<div
					class="md:hidden relative flex items-center justify-end px-5 pt-4 z-50 pointer-events-none transition-all duration-500"
					:class="godLightControlsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'"
					@mouseenter="onGodLightControlsHover(true)"
					@mouseleave="onGodLightControlsHover(false)"
				>
					<div
						class="flex items-center gap-2"
						:class="godLightControlsVisible ? 'pointer-events-auto' : 'pointer-events-none'"
						style="-webkit-app-region: no-drag"
					>
						<button
							type="button"
							class="inline-flex items-center gap-1 h-9 px-3 rounded-full bg-white/10 backdrop-blur-md border text-xs text-white font-semibold transition-all active:scale-95"
							:style="godLightChipStyle"
							:aria-pressed="true"
							aria-label="切换默认模式"
							@click="toggleVisualMode"
						>
							<Sparkles class="w-3.5 h-3.5" />
							<span>神光</span>
						</button>
						<Button
							variant="link"
							size="icon"
							class="w-9 h-9 rounded-full bg-white/10 text-white"
							aria-label="收起歌词页"
							@click="$emit('close')"
						>
							<ChevronDown class="h-5 w-5" />
						</Button>
					</div>
				</div>

				<!-- 正中央：单句超大字「活字不规则跳动」歌词舞台 -->
				<div class="flex-1 min-h-0 flex items-center justify-center px-5 sm:px-10 md:px-12 lg:px-16 pt-2 pb-16 md:pb-20">
					<GodLightKineticLyric
						:active="props.isOpen && isGodLight"
						:is-playing="playerStore.isPlaying"
						:render-key="godLightRenderKey"
						:text="activeGodLightText"
						:translation="activeGodLightTranslation"
						:fallback-title="playerStore.currentTrack?.name || 'PoTunes'"
						:fallback-artist="playerStore.currentTrack?.artist || ''"
						:accent-glow="godLightPalette.accentGlow"
						:beat-trigger="lyricBeatTrigger"
					/>
				</div>

				<!-- 底部极简悬浮控台（播放中静止 3 秒后与角落封面一起自动隐退，保留底边极细彗星进度条） -->
				<div
					class="absolute bottom-0 inset-x-0 pt-10 pb-5 px-5 sm:px-8 z-30 transition-all duration-500"
					:class="godLightControlsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'"
					style="-webkit-app-region: no-drag"
					:style="godLightDockBgStyle"
					@mouseenter="onGodLightControlsHover(true)"
					@mouseleave="onGodLightControlsHover(false)"
				>
					<!-- 彗星流光拖尾进度条（两侧展示当前时间与总时长） -->
					<div class="flex items-center gap-3 mb-3.5">
						<span class="text-[11px] sm:text-xs tabular-nums text-white/75 min-w-[34px] text-left">
							{{ formatCurrentTime(godLightDisplayCurrentTime) }}
						</span>
						<CometProgressBar
							:model-value="godLightDisplayProgress"
							:accent-color="godLightPalette.accentGlow"
							:is-playing="playerStore.isPlaying"
							:disabled="!playerStore.currentTrack?.duration"
							@update:model-value="onGodLightCometUpdate"
							@scrub-start="onGodLightScrubStart"
							@scrub-end="onGodLightScrubEnd"
							@seek="onCometSeek"
						/>
						<span class="text-[11px] sm:text-xs tabular-nums text-white/75 min-w-[34px] text-right">
							{{ formatTime(playerStore.currentTrack?.duration || 0) }}
						</span>
					</div>

					<div class="flex items-center justify-between gap-4">
						<!-- 左侧：羽化无边框角落封面 + 歌名 / 歌手 + 收藏 -->
						<div class="flex items-center gap-3 min-w-0 flex-1">
							<div
								v-if="playerStore.currentTrack?.cover_url"
								class="relative w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0"
							>
								<div
									class="absolute -inset-2 rounded-full blur-md opacity-75 pointer-events-none"
									:style="godLightCoverAuraStyle"
								></div>
								<img
									:src="playerStore.currentTrack.cover_url"
									:alt="playerStore.currentTrack?.name || '专辑封面'"
									class="godlight-feather-cover relative w-full h-full object-cover"
								/>
							</div>
							<div class="min-w-0 max-w-[140px] sm:max-w-[240px]">
								<p class="text-xs sm:text-sm font-semibold text-white/95 truncate">
									{{ playerStore.currentTrack?.name }}
								</p>
								<button
									v-if="currentTrackArtists.length > 0"
									type="button"
									class="inline-flex items-center gap-0.5 max-w-full text-[11px] sm:text-xs text-white/60 hover:text-white transition-colors truncate"
									@click="handleLyricsArtistClick"
								>
									<span class="truncate">{{ playerStore.currentTrack?.artist }}</span>
									<ChevronRight class="w-3 h-3 flex-shrink-0 opacity-70" />
								</button>
								<p v-else class="text-[11px] sm:text-xs text-white/60 truncate">
									{{ playerStore.currentTrack?.artist }}
								</p>
							</div>
							<button
								v-if="isLoggedIn"
								type="button"
								aria-label="喜欢歌曲"
								class="p-1.5 rounded-full hover:bg-white/10 transition-colors flex-shrink-0"
								@click="toggleLike"
							>
								<svg
									v-if="isLiked"
									class="w-4 h-4 sm:w-5 sm:h-5 transition-colors"
									:style="{ color: activeAccentCss }"
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
									fill="currentColor"
								>
									<path
										d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z"
									/>
								</svg>
								<svg
									v-else
									class="w-4 h-4 sm:w-5 sm:h-5 text-white/70 hover:text-white"
									xmlns="http://www.w3.org/2000/svg"
									fill="none"
									viewBox="0 0 24 24"
									stroke-width="1.5"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
									/>
								</svg>
							</button>
						</div>

						<!-- 中间：极简居中播放控制 -->
						<div class="flex items-center justify-center gap-2 sm:gap-5 flex-shrink-0">
							<Button variant="link" size="icon" class="hidden sm:inline-flex text-white/75 hover:text-white" @click="repeatMode">
								<svg
									t="1691598118430"
									v-if="playerStore.playMode === 0 || playerStore.playMode === 2"
									class="icon w-4 h-4 sm:w-5 sm:h-5"
									viewBox="0 0 1024 1024"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										d="M361.5 727.8c-119.1 0-215.9-96.9-215.9-215.9 0-119.1 96.9-215.9 215.9-215.9 2.3 0 4.6-0.2 6.8-0.6v58.3c0 12.3 14 19.4 23.9 12.1l132.6-97.6c8.1-6 8.1-18.2 0-24.2l-132.6-97.6c-9.9-7.3-23.9-0.2-23.9 12.1v58.1c-2.2-0.4-4.5-0.6-6.8-0.6-39.8 0-78.5 7.9-115 23.4-35.2 15-66.8 36.3-94 63.5s-48.6 58.8-63.5 94c-15.5 36.5-23.4 75.2-23.4 115s7.9 78.5 23.4 115c15 35.2 36.3 66.8 63.5 94s58.8 48.6 94 63.5c36.5 15.5 75.2 23.4 115 23.4 22.1 0 40-17.9 40-40s-17.9-40-40-40zM938.2 396.9c-15-35.2-36.3-66.8-63.5-94s-58.8-48.6-94-63.5c-36.5-15.5-75.2-23.4-115-23.4-22.1 0-40 17.9-40 40s17.9 40 40 40c119.1 0 215.9 96.9 215.9 215.9 0 119.1-96.9 215.9-215.9 215.9-4.1 0-8.1 0.6-11.8 1.8v-60.8c0-12.3-14-19.4-23.9-12.1l-132.6 97.6c-8.1 6-8.1 18.2 0 24.2L629.9 876c9.9 7.3 23.9 0.2 23.9-12.1V806c3.7 1.2 7.7 1.8 11.8 1.8 39.8 0 78.5-7.9 115-23.4 35.2-15 66.8-36.3 94-63.5s48.6-58.8 63.5-94c15.5-36.5 23.4-75.2 23.4-115s-7.8-78.5-23.3-115z"
										fill="currentColor"
									/>
								</svg>
								<svg
									t="1691598177672"
									v-else
									class="icon w-4 h-4 sm:w-5 sm:h-5 text-white"
									viewBox="0 0 1024 1024"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										d="M361.5 727.8c-119.1 0-215.9-96.9-215.9-215.9 0-119.1 96.9-215.9 215.9-215.9 2.3 0 4.6-0.2 6.8-0.6v58.3c0 12.3 14 19.4 23.9 12.1l132.6-97.6c8.1-6 8.1-18.2 0-24.2l-132.6-97.6c-9.9-7.3-23.9-0.2-23.9 12.1v58.1c-2.2-0.4-4.5-0.6-6.8-0.6-39.8 0-78.5 7.9-115 23.4-35.2 15-66.8 36.3-94 63.5s-48.6 58.8-63.5 94c-15.5 36.5-23.4 75.2-23.4 115s7.9 78.5 23.4 115c15 35.2 36.3 66.8 63.5 94s58.8 48.6 94 63.5c36.5 15.5 75.2 23.4 115 23.4 22.1 0 40-17.9 40-40s-17.9-40-40-40zM938.2 396.9c-15-35.2-36.3-66.8-63.5-94s-58.8-48.6-94-63.5c-36.5-15.5-75.2-23.4-115-23.4-22.1 0-40 17.9-40 40s17.9 40 40 40c119.1 0 215.9 96.9 215.9 215.9 0 119.1-96.9 215.9-215.9 215.9-4.1 0-8.1 0.6-11.8 1.8v-60.8c0-12.3-14-19.4-23.9-12.1l-132.6 97.6c-8.1 6-8.1 18.2 0 24.2L629.9 876c9.9 7.3 23.9 0.2 23.9-12.1V806c3.7 1.2 7.7 1.8 11.8 1.8 39.8 0 78.5-7.9 115-23.4 35.2-15 66.8-36.3 94-63.5s48.6-58.8 63.5-94c15.5-36.5 23.4-75.2 23.4-115s-7.8-78.5-23.3-115z"
										fill="currentColor"
									/>
									<path
										d="M512.8 660.6c22.1-0.1 39.9-18.1 39.8-40.2l-1.2-214.1c-0.1-22-18-39.8-40-39.8h-0.2c-22.1 0.1-39.9 18.1-39.8 40.2l1.2 214.1c0.1 22 18 39.8 40 39.8h0.2z"
										fill="currentColor"
									/>
								</svg>
							</Button>
							<Button variant="link" size="icon" aria-label="上一首" @click="prev">
								<svg t="1691598810697" class="icon w-5 h-5" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
									<path
										d="M364.302083 465.602819L687.954365 218.588294c38.416414-29.327534 93.791393-1.929039 93.791392 46.396277v494.029051c0 48.325316-55.374979 75.725617-93.791392 46.398084L364.302083 558.397181c-30.600916-23.357989-30.600916-69.436372 0-92.794362zM238.945254 780.798397V451.684117v-164.562559c0-19.628152-5.904521-60.475733 17.057907-75.841215 25.523642-17.068744 59.747828 1.210165 59.747828 31.919454v493.676839c0 19.628152 5.915358 60.473927-17.047069 75.841215-25.53448 17.068744-59.758666-1.211971-59.758666-31.919454z"
										fill="#ffffff"
									/>
								</svg>
							</Button>
							<Button
								variant="link"
								size="icon"
								:aria-label="playerStore.isPlaying ? '暂停' : '播放'"
								@click="togglePlay"
							>
								<svg
									t="1691599025349"
									v-if="!playerStore.isPlaying"
									class="icon w-6 h-6"
									viewBox="0 0 1024 1024"
									xmlns="http://www.w3.org/2000/svg"
									p-id="3841"
								>
									<path
										d="M732.502883 465.602819c-107.883492-82.3454-215.772403-164.681769-323.652282-247.014525-38.414608-29.327534-93.780555-1.929039-93.780555 46.396277v494.029051c0 48.325316 55.365948 75.725617 93.780555 46.398084 107.87988-82.332757 215.76879-164.669126 323.652282-247.014525 30.61356-23.357989 30.61356-69.436372 0-92.794362z"
										fill="#ffffff"
										p-id="3842"
									/>
								</svg>
								<svg
									t="1691599172430"
									v-else
									class="icon w-6 h-6"
									viewBox="0 0 1024 1024"
									xmlns="http://www.w3.org/2000/svg"
									p-id="4707"
								>
									<path
										d="M304.128 768V256c0-19.2 15.872-35.072 35.072-35.072h72.192c19.2 0 35.072 15.872 35.072 35.072v512c0 19.2-15.872 35.072-35.072 35.072H339.2c-19.2 0-35.072-15.872-35.072-35.072z m272.896 0V256c0-19.2 15.872-35.072 35.072-35.072h72.192c19.2 0 35.072 15.872 35.072 35.072v512c0 19.2-15.872 35.072-35.072 35.072h-72.192c-19.2 0-35.072-15.872-35.072-35.072z"
										fill="#ffffff"
										p-id="4708"
									/>
								</svg>
							</Button>
							<Button variant="link" size="icon" aria-label="下一首" @click="next">
								<svg t="1691598713799" class="icon w-5 h-5" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
									<path
										d="M655.706179 465.602819L332.053897 218.588294c-38.414608-29.327534-93.791393-1.929039-93.791392 46.396277v494.029051c0 48.325316 55.376785 75.725617 93.791392 46.398084l323.652282-247.014525c30.602722-23.357989 30.602722-69.436372 0-92.794362zM781.064814 780.798397V451.684117v-164.562559c0-19.628152 5.904521-60.475733-17.057907-75.841215-25.523642-17.068744-59.747828 1.210165-59.747828 31.919454v493.676839c0 19.628152-5.915358 60.473927 17.047069 75.841215 25.532673 17.068744 59.758666-1.211971 59.758666-31.919454z"
										fill="#ffffff"
									/>
								</svg>
							</Button>
							<Button variant="link" size="icon" class="hidden sm:inline-flex" @click="shuffle">
								<svg class="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 18">
									<path
										:stroke="playerStore.playMode === 2 ? activeAccentCss : 'rgba(255, 255, 255, 0.58)'"
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M11.484 6.166 13 4h6m0 0-3-3m3 3-3 3M1 14h5l1.577-2.253M1 4h5l7 10h6m0 0-3 3m3-3-3-3"
									/>
								</svg>
							</Button>
						</div>

						<!-- 右侧：翻译开关（时间戳已移至上方彗星进度条两侧） -->
						<div class="flex items-center justify-end gap-2.5 flex-1">
							<button
								v-if="hasAnyTranslation"
								type="button"
								class="px-2.5 py-1 rounded-full text-xs font-medium border transition-colors"
								:class="showGodLightTranslation ? 'bg-white/20 border-white/40 text-white' : 'bg-transparent border-white/15 text-white/55 hover:text-white'"
								:aria-pressed="showGodLightTranslation"
								aria-label="切换歌词翻译"
								@click="toggleGodLightTranslation"
							>
								译
							</button>
						</div>
					</div>
				</div>

				<!-- 沉浸态底边极细彗星进度条（控台隐退后浮现，避免双进度条叠加） -->
				<div
					class="absolute bottom-0 inset-x-0 z-40 transition-opacity duration-500"
					:class="godLightControlsVisible ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'"
					style="-webkit-app-region: no-drag"
					@mouseenter="onGodLightControlsHover(true)"
					@mouseleave="onGodLightControlsHover(false)"
				>
					<CometProgressBar
						:model-value="godLightDisplayProgress"
						:accent-color="godLightPalette.accentGlow"
						:is-playing="playerStore.isPlaying"
						:disabled="!playerStore.currentTrack?.duration"
						:slim="true"
						@update:model-value="onGodLightCometUpdate"
						@scrub-start="onGodLightScrubStart"
						@scrub-end="onGodLightScrubEnd"
						@seek="onCometSeek"
					/>
				</div>
			</div>
		</div>
		<TrackActionSheet
			v-model:open="showTrackActionSheet"
			:track="playerStore.currentTrack"
			@navigate-artist="emit('close')"
		/>
	</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import { ChevronRight, ChevronDown, Sparkles } from 'lucide-vue-next'
import GodLightCanvas from '@/components/lyrics/GodLightCanvas.vue'
import GodLightKineticLyric from '@/components/lyrics/GodLightKineticLyric.vue'
import CometProgressBar from '@/components/lyrics/CometProgressBar.vue'
import TrackActionSheet from '@/components/track/TrackActionSheet.vue'
import { useRouter } from 'vue-router'
import { PlayMode, usePlayerStore } from '@/store/modules/player'
import { formatTime, formatCurrentTime } from '@/utils'
import { useLyricsStore } from '@/store/modules/lyrics'
import { emitter } from '@/utils/mitt'
import ColorThief from 'colorthief'
import { likeTrack } from '@/api'
import { handlePromise } from '@/utils'
import { useToast } from '@/composables/useToast'
import {
	DEFAULT_GODLIGHT_PALETTE,
	calibrateGodLightPalette,
	rgbToCss,
	type GodLightPalette,
	type RGB,
} from '@/composables/useGodLightPalette'

// 定义 props
const props = defineProps<{
	isOpen: boolean
}>()

// 定义 emits
const emit = defineEmits<{
	(e: 'close'): void
	(e: 'toggle-play'): void
	(e: 'seek-time', time: number): void
	(e: 'seek-progress', progress: number): void
	(e: 'prev'): void
	(e: 'next'): void
}>()

interface LyricItem {
	time: number
	lrc: string
	translation: string
}

const router = useRouter()
const playerStore = usePlayerStore()
const isDesktop = useMediaQuery('(min-width: 768px)')
const currentTime = computed(() => {
	return playerStore.currentTime
})
const lyricsStore = useLyricsStore()
const toast = useToast()
const mobileViewMode = ref<'cover' | 'lyrics'>('cover')
const showTrackActionSheet = ref(false)

// 视觉模式：默认（Apple Music 液态光斑）/ 神光（网易云全屏单句 + 云雾 + 底部神光）
type LyricsVisualMode = 'default' | 'godlight'
const LYRICS_MODE_STORAGE_KEY = 'potunes-lyrics-mode'
const GODLIGHT_TRANS_STORAGE_KEY = 'potunes-lyrics-godlight-trans'
const readSavedVisualMode = (): LyricsVisualMode => {
	try {
		return localStorage.getItem(LYRICS_MODE_STORAGE_KEY) === 'godlight' ? 'godlight' : 'default'
	} catch {
		return 'default'
	}
}
const readSavedGodLightTranslation = (): boolean => {
	try {
		return localStorage.getItem(GODLIGHT_TRANS_STORAGE_KEY) !== 'false'
	} catch {
		return true
	}
}
const lyricsVisualMode = ref<LyricsVisualMode>(readSavedVisualMode())
const showGodLightTranslation = ref<boolean>(readSavedGodLightTranslation())
const isGodLight = computed(() => lyricsVisualMode.value === 'godlight')
const lyricBeatTrigger = ref(0)

// 神光模式沉浸控台自动隐藏（播放中且未交互 3 秒后淡出）
const godLightControlsVisible = ref(true)
const isControlsHovered = ref(false)
const isScrubbingGodLight = ref(false)
const isScrubbingDefault = ref(false)
const godLightScrubProgress = ref(0)
let controlsHideTimer: ReturnType<typeof setTimeout> | null = null

const clearControlsHideTimer = () => {
	if (controlsHideTimer) {
		clearTimeout(controlsHideTimer)
		controlsHideTimer = null
	}
}

const scheduleControlsHide = () => {
	clearControlsHideTimer()
	if (
		!props.isOpen ||
		!isGodLight.value ||
		!playerStore.isPlaying ||
		isControlsHovered.value ||
		isScrubbingGodLight.value
	) {
		return
	}
	controlsHideTimer = setTimeout(() => {
		godLightControlsVisible.value = false
		controlsHideTimer = null
	}, 3000)
}

const onGodLightUserActivity = () => {
	if (!isGodLight.value || !props.isOpen) return
	godLightControlsVisible.value = true
	scheduleControlsHide()
}

const onGodLightControlsHover = (hovered: boolean) => {
	isControlsHovered.value = hovered
	if (hovered) {
		godLightControlsVisible.value = true
		clearControlsHideTimer()
	} else {
		scheduleControlsHide()
	}
}

const setVisualMode = (mode: LyricsVisualMode) => {
	if (lyricsVisualMode.value === mode) return
	lyricsVisualMode.value = mode
	try {
		localStorage.setItem(LYRICS_MODE_STORAGE_KEY, mode)
	} catch {
		// 忽略隐私模式等存储异常
	}
	if (mode === 'godlight') {
		godLightControlsVisible.value = true
		scheduleControlsHide()
	} else {
		clearControlsHideTimer()
		godLightControlsVisible.value = true
		nextTick(() => {
			if (currentTime.value > 0) {
				scrollToCurrentLyric(currentTime.value, true)
			}
		})
	}
}

const toggleVisualMode = () => {
	setVisualMode(isGodLight.value ? 'default' : 'godlight')
}

const toggleGodLightTranslation = () => {
	showGodLightTranslation.value = !showGodLightTranslation.value
	try {
		localStorage.setItem(GODLIGHT_TRANS_STORAGE_KEY, String(showGodLightTranslation.value))
	} catch {
		// 忽略存储异常
	}
}

// 移动端左右手势滑动切换（1:1 跟随 + 轴向锁 + 窗口测速）
const swipeOffsetX = ref(0)
const isSwipeSnapping = ref(false)
let swipeActive = false
let swipeAxis: 'none' | 'x' | 'y' = 'none'
let swipeStartX = 0
let swipeStartY = 0
let swipeSnapTimer: ReturnType<typeof setTimeout> | null = null
let suppressLyricClick = false
const swipeVelocityBuf: Array<[number, number]> = []

const pushSwipeVelocity = (x: number) => {
	swipeVelocityBuf.push([performance.now(), x])
	if (swipeVelocityBuf.length > 8) swipeVelocityBuf.shift()
}

const getSwipeVelocity = () => {
	if (swipeVelocityBuf.length < 2) return 0
	const last = swipeVelocityBuf[swipeVelocityBuf.length - 1]
	let i = swipeVelocityBuf.length - 2
	while (i > 0 && last[0] - swipeVelocityBuf[i][0] < 100) i--
	const dt = last[0] - swipeVelocityBuf[i][0]
	return dt > 0 ? (last[1] - swipeVelocityBuf[i][1]) / dt : 0
}

const mobileSwipeStyle = computed(() => {
	if (isDesktop.value || swipeOffsetX.value === 0) return undefined
	const opacity = Math.max(0.7, 1 - Math.abs(swipeOffsetX.value) / 420)
	return {
		transform: `translate3d(${swipeOffsetX.value}px, 0, 0)`,
		opacity,
	}
})

const onStagePointerDown = (e: PointerEvent) => {
	if (isDesktop.value || !props.isOpen) return
	const target = e.target as HTMLElement | null
	if (target?.closest('.comet-slider, .vue-slider, button, a, input')) return
	if (swipeSnapTimer) {
		clearTimeout(swipeSnapTimer)
		swipeSnapTimer = null
	}
	isSwipeSnapping.value = false
	swipeActive = true
	swipeAxis = 'none'
	swipeStartX = e.clientX
	swipeStartY = e.clientY
	swipeVelocityBuf.length = 0
	pushSwipeVelocity(e.clientX)
}

const onStagePointerMove = (e: PointerEvent) => {
	if (!swipeActive) return
	const dx = e.clientX - swipeStartX
	const dy = e.clientY - swipeStartY

	if (swipeAxis === 'none') {
		if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
		swipeAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
	}

	if (swipeAxis === 'y') return

	suppressLyricClick = true
	pushSwipeVelocity(e.clientX)
	if (mobileViewMode.value === 'cover') {
		swipeOffsetX.value = dx <= 0 ? dx : dx * 0.22
	} else {
		swipeOffsetX.value = dx >= 0 ? dx : dx * 0.22
	}
}

const settleSwipe = () => {
	if (!swipeActive) return
	swipeActive = false

	if (swipeAxis !== 'x') {
		swipeOffsetX.value = 0
		return
	}

	const dx = swipeOffsetX.value
	const vx = getSwipeVelocity()
	const threshold = Math.min(110, (window.innerWidth || 390) * 0.22)

	if (mobileViewMode.value === 'cover' && (dx < -threshold || vx < -0.45)) {
		switchMobileMode('lyrics')
	} else if (mobileViewMode.value === 'lyrics' && (dx > threshold || vx > 0.45)) {
		switchMobileMode('cover')
	}

	isSwipeSnapping.value = true
	swipeOffsetX.value = 0
	swipeSnapTimer = setTimeout(() => {
		isSwipeSnapping.value = false
		suppressLyricClick = false
		swipeSnapTimer = null
	}, 240)
}

const onStagePointerUp = () => {
	settleSwipe()
}

const onStagePointerCancel = () => {
	if (!swipeActive) return
	swipeActive = false
	isSwipeSnapping.value = true
	swipeOffsetX.value = 0
	swipeSnapTimer = setTimeout(() => {
		isSwipeSnapping.value = false
		suppressLyricClick = false
		swipeSnapTimer = null
	}, 240)
}

const currentTrackArtists = computed(() => {
	const ar = playerStore.currentTrack?.ar
	if (!Array.isArray(ar)) return []
	return ar.filter((a: any) => a && a.id && a.name)
})

const handleLyricsArtistClick = () => {
	if (currentTrackArtists.value.length === 0) return
	if (currentTrackArtists.value.length === 1) {
		const artistId = currentTrackArtists.value[0].id
		emit('close')
		router.push({ path: `/artist/${artistId}` })
		return
	}
	showTrackActionSheet.value = true
}

const switchMobileMode = (mode: 'cover' | 'lyrics') => {
	mobileViewMode.value = mode
	if (mode === 'lyrics') {
		nextTick(() => {
			scrollToCurrentLyric(currentTime.value, true)
		})
	}
}

watch(
	() => props.isOpen,
	open => {
		if (open) {
			mobileViewMode.value = 'cover'
			swipeOffsetX.value = 0
			isSwipeSnapping.value = false
			swipeActive = false
			suppressLyricClick = false
			isAutoScrollPaused.value = false
			godLightControlsVisible.value = true
			if (isGodLight.value) {
				scheduleControlsHide()
			} else {
				nextTick(() => {
					if (currentTime.value > 0) {
						scrollToCurrentLyric(currentTime.value, true)
					}
				})
			}
		} else {
			clearControlsHideTimer()
			isScrubbingGodLight.value = false
			isControlsHovered.value = false
		}
	}
)

watch(
	() => playerStore.isPlaying,
	playing => {
		if (!props.isOpen || !isGodLight.value) return
		if (!playing) {
			godLightControlsVisible.value = true
			clearControlsHideTimer()
		} else {
			scheduleControlsHide()
		}
	}
)

// 解析歌词
const parsedLyrics = computed<LyricItem[]>(() => {
	const lrcMap = new Map()

	// 解析原文歌词
	const lrcLines = lyricsStore.lrc.split('\n')
	lrcLines.forEach(line => {
		const match = line.match(/\[(\d{2}):(\d{2})\.(\d{1,3})\](.*)/)
		if (match) {
			const minutes = parseInt(match[1])
			const seconds = parseInt(match[2])
			const milliseconds = parseInt(match[3])
			const time = minutes * 60 + seconds + milliseconds / 1000
			const text = match[4].trim()
			lrcMap.set(time, { time, lrc: text, translation: '' })
		}
	})

	// 解析翻译歌词
	if (lyricsStore.lrc_cn) {
		const lrcCnLines = lyricsStore.lrc_cn.split('\n')
		lrcCnLines.forEach(line => {
			const match = line.match(/\[(\d{2}):(\d{2})\.(\d{1,3})\](.*)/)
			if (match) {
				const minutes = parseInt(match[1])
				const seconds = parseInt(match[2])
				const milliseconds = parseInt(match[3])
				const time = minutes * 60 + seconds + milliseconds / 1000
				const text = match[4].trim()
				if (lrcMap.has(time)) {
					lrcMap.get(time).translation = text
				}
			}
		})
	}

	// 过滤掉没有歌词的时间点并排序
	return Array.from(lrcMap.values())
		.filter(item => item.lrc || item.translation)
		.sort((a, b) => a.time - b.time)
})

// 封面居中 — 无歌词时立即居左
const shouldCenter = computed(() => {
	return !!(lyricsStore.loading || lyricsStore.error || !parsedLyrics.value.length)
})

// 当前歌词索引（只计算一次）
const currentLyricIndex = computed(() => {
	const time = currentTime.value
	return parsedLyrics.value.findIndex(
		(item: LyricItem, index: number) => time >= item.time && time < (parsedLyrics.value[index + 1]?.time || Infinity)
	)
})

const hasAnyTranslation = computed(() =>
	parsedLyrics.value.some(item => Boolean(item.translation && item.translation !== 'unwritten'))
)

const activeGodLightLyric = computed(() => {
	if (currentLyricIndex.value < 0) return null
	return parsedLyrics.value[currentLyricIndex.value] || null
})

const activeGodLightText = computed(() => activeGodLightLyric.value?.lrc?.trim() || '')

const activeGodLightTranslation = computed(() => {
	if (!showGodLightTranslation.value || !activeGodLightLyric.value) return ''
	const trans = activeGodLightLyric.value.translation?.trim() || ''
	return trans && trans !== 'unwritten' ? trans : ''
})

const godLightRenderKey = computed(() =>
	activeGodLightLyric.value
		? `lyric-${currentLyricIndex.value}-${activeGodLightText.value}`
		: `idle-${playerStore.currentTrack?.id || 'none'}`
)

// 仅使用 GPU 合成属性（transform + opacity），避免 font-size / font-weight 变化引发布局重排与滚动抽搐
const getLyricStyle = (index: number): Record<string, string | number> => {
	const active = currentLyricIndex.value
	if (active === -1) return { opacity: 0.45, transform: 'scale(0.88)' }
	const dist = Math.abs(index - active)
	if (dist === 0) return { opacity: 1, transform: 'scale(1)' }
	if (dist === 1) return { opacity: 0.55, transform: 'scale(0.9)' }
	const opacity = Math.max(0.18, 0.45 * Math.pow(0.6, dist - 2))
	return { opacity, transform: 'scale(0.84)' }
}

const getTranslationStyle = (index: number): Record<string, string | number> => {
	const active = currentLyricIndex.value
	if (active === -1) return { opacity: 0.3, transform: 'scale(0.88)' }
	const dist = Math.abs(index - active)
	if (dist === 0) return { opacity: 0.7, transform: 'scale(1)' }
	if (dist === 1) return { opacity: 0.38, transform: 'scale(0.92)' }
	const opacity = Math.max(0.14, 0.3 * Math.pow(0.6, dist - 2))
	return { opacity, transform: 'scale(0.86)' }
}

// 歌词点击反馈
const clickedLineIndex = ref<number | null>(null)
let clickFeedbackTimer: ReturnType<typeof setTimeout> | null = null

const onLyricClick = (time: number, index: number) => {
	if (suppressLyricClick) return
	clickedLineIndex.value = index
	if (clickFeedbackTimer) clearTimeout(clickFeedbackTimer)
	clickFeedbackTimer = setTimeout(() => {
		clickedLineIndex.value = null
	}, 300)
	seekToTime(time)
}

const value = ref(0)
const godLightDisplayProgress = computed(() =>
	isScrubbingGodLight.value ? godLightScrubProgress.value : value.value
)

const godLightDisplayCurrentTime = computed(() => {
	if (isScrubbingGodLight.value && playerStore.currentTrack?.duration) {
		return (godLightScrubProgress.value / 100) * (playerStore.currentTrack.duration / 1000)
	}
	return currentTime.value
})

const defaultDisplayCurrentTime = computed(() => {
	if (isScrubbingDefault.value && playerStore.currentTrack?.duration) {
		return (value.value / 100) * (playerStore.currentTrack.duration / 1000)
	}
	return currentTime.value
})

const onDefaultScrubStart = () => {
	isScrubbingDefault.value = true
}

const onDefaultScrubEnd = () => {
	isScrubbingDefault.value = false
}

const onGodLightCometUpdate = (pct: number) => {
	godLightScrubProgress.value = pct
}

const onGodLightScrubStart = () => {
	isScrubbingGodLight.value = true
	godLightControlsVisible.value = true
	clearControlsHideTimer()
}

const onGodLightScrubEnd = () => {
	isScrubbingGodLight.value = false
	scheduleControlsHide()
}

const onCometSeek = (pct: number) => {
	if (!playerStore.currentTrack?.duration) return
	const clampedValue = Math.max(0, Math.min(100, pct))
	value.value = clampedValue
	emit('seek-progress', clampedValue)
}
const lyricsContainer = ref<HTMLElement | null>(null)
const lyricRefs = ref<HTMLElement[]>([])
let scrollTimeout: ReturnType<typeof setTimeout> | null = null
let resumeTimeout: ReturnType<typeof setTimeout> | null = null
let animationFrame: number | null = null

const setLyricRef = (el: unknown, index: number) => {
	if (el) {
		lyricRefs.value[index] = el as HTMLElement
	}
}

watch(
	() => parsedLyrics.value,
	() => {
		lyricRefs.value = []
	}
)

// 添加主色调状态
const dominantColor = ref<number[]>([0, 0, 0])
const secondaryColor = ref<number[]>([0, 0, 0])
const godLightPalette = ref<GodLightPalette>(DEFAULT_GODLIGHT_PALETTE)
// 漂移色块用的暗色系色值
const blobPalette = ref<number[][]>([[80, 25, 25], [25, 50, 80], [65, 35, 70], [30, 70, 40], [70, 25, 50], [25, 60, 70]])

// 神光模式衍生交互样式（去纯黑化，全套基于封面色系）
const activeAccentCss = computed(() =>
	isGodLight.value ? rgbToCss(godLightPalette.value.accentGlow) : `rgb(${secondaryColor.value.join(',')})`
)
const defaultCometColor = computed<RGB>(() => {
	const s = secondaryColor.value
	if (Array.isArray(s) && s.length === 3 && (s[0] > 20 || s[1] > 20 || s[2] > 20)) {
		return [s[0], s[1], s[2]]
	}
	return godLightPalette.value.accentGlow
})
const godLightChipStyle = computed(() => {
	const glow = godLightPalette.value.accentGlow
	return {
		backgroundColor: rgbToCss(glow, 0.24),
		borderColor: rgbToCss(glow, 0.6),
		boxShadow: `0 0 16px ${rgbToCss(glow, 0.38)}`,
	}
})
const godLightBackdropStyle = computed(() => {
	const { stageAmbient, stageBase, stageDeep } = godLightPalette.value
	return {
		background: `radial-gradient(ellipse 80% 65% at 50% 38%, ${rgbToCss(stageAmbient, 0.94)} 0%, transparent 72%), linear-gradient(180deg, ${rgbToCss(stageAmbient)} 0%, ${rgbToCss(stageBase)} 54%, ${rgbToCss(stageDeep)} 100%)`,
		transition: 'background 0.9s ease-in-out',
	}
})
const godLightCoverWeldStyle = computed(() => {
	const { stageAmbient, stageBase } = godLightPalette.value
	return {
		background: `radial-gradient(circle at 50% 46%, ${rgbToCss(stageAmbient, 0.28)} 0%, ${rgbToCss(stageBase, 0.42)} 100%)`,
	}
})
const godLightReadabilityStyle = computed(() => {
	const { stageDeep } = godLightPalette.value
	return {
		background: `radial-gradient(ellipse 68% 48% at 50% 48%, ${rgbToCss(stageDeep, 0.34)} 0%, transparent 56%, ${rgbToCss(stageDeep, 0.44)} 100%)`,
	}
})
const godLightDockBgStyle = computed(() => {
	const { stageDeep } = godLightPalette.value
	return {
		background: `linear-gradient(to top, ${rgbToCss(stageDeep, 0.68)} 0%, ${rgbToCss(stageDeep, 0.26)} 58%, transparent 100%)`,
	}
})
const godLightCoverAuraStyle = computed(() => ({
	background: `radial-gradient(circle, ${rgbToCss(godLightPalette.value.accentGlow, 0.48)} 0%, transparent 72%)`,
}))

// Apple Music 液态背景：6 个色块
const blobs = computed(() => {
	const bright = (c: number[]) => `rgb(${c[0]},${c[1]},${c[2]})`
	const p = blobPalette.value
	return [
		{ size: 70, x: 5, y: -15,  color: bright(p[0]), dur: 18 },
		{ size: 60, x: 50, y: 10,   color: bright(p[1]), dur: 22 },
		{ size: 65, x: -10, y: 35,  color: bright(p[2]), dur: 20 },
		{ size: 55, x: 35, y: -20,  color: bright(p[3]), dur: 25 },
		{ size: 75, x: 60, y: 40,   color: bright(p[4]), dur: 19 },
		{ size: 50, x: 20, y: 25,   color: bright(p[5]), dur: 24 },
	]
})

// 添加自动滚动控制
const isAutoScrollPaused = ref(false)

// 暂停自动滚动（同时取消正在进行的弹簧滚动与待恢复定时器）
const pauseAutoScroll = () => {
	isAutoScrollPaused.value = true
	if (resumeTimeout) {
		clearTimeout(resumeTimeout)
		resumeTimeout = null
	}
	if (scrollTimeout) {
		clearTimeout(scrollTimeout)
		scrollTimeout = null
	}
	if (animationFrame) {
		cancelAnimationFrame(animationFrame)
		animationFrame = null
	}
}

// 恢复自动滚动
const resumeAutoScroll = () => {
	if (resumeTimeout) {
		clearTimeout(resumeTimeout)
	}
	resumeTimeout = setTimeout(() => {
		resumeTimeout = null
		isAutoScrollPaused.value = false
		if (currentTime.value > 0) {
			scrollToCurrentLyric(currentTime.value, false)
		}
	}, 900)
}

const handleUserScrollIntent = () => {
	pauseAutoScroll()
	resumeAutoScroll()
}

// 修改 debouncedScroll 函数，添加自动滚动控制
const debouncedScroll = (time: number, immediate = false) => {
	if (scrollTimeout) {
		clearTimeout(scrollTimeout)
		scrollTimeout = null
	}
	// 只有在未暂停自动滚动时才执行滚动
	if (!isAutoScrollPaused.value) {
		scrollTimeout = setTimeout(
			() => {
				scrollToCurrentLyric(time, immediate)
			},
			immediate ? 0 : 100
		)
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
		dominantColor.value = color.map(c => Math.max(0, Math.floor(c * 0.85)))

		const palette = colorThief.getPalette(img, 5)
		secondaryColor.value = palette[1].map(c => Math.min(255, Math.floor(c * 1.5)))
		godLightPalette.value = calibrateGodLightPalette(color, palette)

		// 色块取暗色系变体
		blobPalette.value = [
			color.map(c => Math.floor(c * 0.45)),
			palette[1].map(c => Math.floor(c * 0.4)),
			palette[2] ? palette[2].map(c => Math.floor(c * 0.38)) : color.map(c => Math.floor(c * 0.35)),
			[Math.floor(palette[0][1] * 0.5), Math.floor(palette[0][2] * 0.45), Math.floor(palette[0][0] * 0.5)],
			[Math.floor(palette[1][0] * 0.4), Math.floor(palette[1][2] * 0.35), Math.floor(palette[1][1] * 0.45)],
			[palette[2] ? Math.floor(palette[2][1] * 0.5) : 45, palette[2] ? Math.floor(palette[2][0] * 0.35) : 35, palette[2] ? Math.floor(palette[2][2] * 0.45) : 65],
		]
	} catch (error) {
		console.error('获取图片颜色失败:', error)
		// 设置默认颜色
		dominantColor.value = [18, 18, 18]
		secondaryColor.value = [255, 23, 68]
		godLightPalette.value = DEFAULT_GODLIGHT_PALETTE
		blobPalette.value = [[80, 25, 25], [25, 50, 80], [65, 35, 70], [30, 70, 40], [70, 25, 50], [25, 60, 70]]
	}
}

// 监听封面变化
watch(
	() => playerStore.currentTrack.cover_url,
	async newUrl => {
		if (newUrl) {
			await getImageColor(newUrl)
		} else {
			// 当没有封面时也使用默认黑色背景
			dominantColor.value = [18, 18, 18]
			godLightPalette.value = DEFAULT_GODLIGHT_PALETTE
		}
	},
	{ immediate: true }
)

// 弹簧缓动滚动 — 模拟 Apple Music 歌词滑动的惯性减速感
const springScrollTo = (targetTop: number) => {
	if (!lyricsContainer.value) return
	if (animationFrame) {
		cancelAnimationFrame(animationFrame)
		animationFrame = null
	}
	const startTop = lyricsContainer.value.scrollTop
	const delta = targetTop - startTop
	if (Math.abs(delta) < 1) {
		lyricsContainer.value.scrollTop = targetTop
		return
	}
	const duration = 520
	const startTime = performance.now()
	const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))
	const animate = (now: number) => {
		const elapsed = now - startTime
		const progress = Math.min(elapsed / duration, 1)
		const easedProgress = easeOutExpo(progress)
		if (lyricsContainer.value) {
			lyricsContainer.value.scrollTop = startTop + delta * easedProgress
		}
		if (progress < 1) {
			animationFrame = requestAnimationFrame(animate)
		} else {
			animationFrame = null
		}
	}
	animationFrame = requestAnimationFrame(animate)
}

// 滚动到当前歌词
const scrollToCurrentLyric = (time: number, immediate = false) => {
	const currentIndex = parsedLyrics.value.findIndex(
		(item: LyricItem, index: number) => time >= item.time && time < (parsedLyrics.value[index + 1]?.time || Infinity)
	)

	if (currentIndex === -1) return

	const lyricEl = lyricRefs.value[currentIndex]
	const container = lyricsContainer.value
	if (lyricEl && container) {
		const containerHeight = container.clientHeight
		const maxScroll = Math.max(0, container.scrollHeight - containerHeight)
		const rawTop = lyricEl.offsetTop - containerHeight * 0.38 + lyricEl.clientHeight / 2
		const scrollTop = Math.max(0, Math.min(maxScroll, rawTop))

		if (immediate) {
			if (animationFrame) {
				cancelAnimationFrame(animationFrame)
				animationFrame = null
			}
			container.scrollTop = scrollTop
		} else {
			springScrollTo(scrollTop)
		}
	}
}

// 监听播放进度变化来更新进度条
watch(
	() => playerStore.currentProgress,
	newValue => {
		if (isNaN(newValue) || isScrubbingDefault.value) return
		// 确保进度值在 0-100 之间
		const clampedValue = Math.max(0, Math.min(100, newValue))
		value.value = clampedValue
	},
	{ immediate: true }
)

// 仅在当前歌词行切换时滚动，避免 timeupdate 高频打断弹簧动画；同时触发神光脉冲
watch(
	currentLyricIndex,
	(newIdx) => {
		if (!props.isOpen || newIdx === -1) return
		if (isGodLight.value && playerStore.isPlaying) {
			lyricBeatTrigger.value++
		}
		if (!isAutoScrollPaused.value) {
			debouncedScroll(currentTime.value)
		}
	}
)

onUnmounted(() => {
	clearControlsHideTimer()
	if (scrollTimeout) clearTimeout(scrollTimeout)
	if (resumeTimeout) clearTimeout(resumeTimeout)
	if (swipeSnapTimer) clearTimeout(swipeSnapTimer)
	if (clickFeedbackTimer) clearTimeout(clickFeedbackTimer)
	if (animationFrame) cancelAnimationFrame(animationFrame)
})

// 歌词加载完成后立即滚动到当前时间
watch(
	() => parsedLyrics.value.length,
	newLen => {
		if (newLen > 0) {
			scrollToCurrentLyric(currentTime.value, true)
		}
	},
	{ flush: 'post' }
)

const togglePlay = () => {
	emit('toggle-play')
}

const prev = () => {
	if (playerStore.currentTrack.url === '') return
	emit('prev')
}

const next = () => {
	emit('next')
}

// 组件挂载后初始化歌词位置
onMounted(() => {
	if (currentTime.value > 0) {
		// 初始化时使用即时滚动
		debouncedScroll(currentTime.value, true)
	}
})

// 添加循环模式切换方法
const repeatMode = () => {
	if (playerStore.playMode == PlayMode.Sequence) {
		playerStore.setPlayMode(PlayMode.Repeat)
		return
	}
	playerStore.setPlayMode(PlayMode.Sequence)
}

// 添加随机播放方法
const shuffle = () => {
	if (playerStore.playMode == PlayMode.Shuffle) {
		playerStore.setPlayMode(PlayMode.Sequence)
		return
	}
	playerStore.setPlayMode(PlayMode.Shuffle)
}

// 跳转到指定时间
const seekToTime = (time: number) => {
	if (!playerStore.currentTrack.duration) return
	emit('seek-time', time)
}

// 检查登录状态
const isLoggedIn = computed(() => {
	return !!localStorage.getItem('token')
})

// 检查当前歌曲是否已收藏
const isLiked = computed(() => {
	return playerStore.currentTrack.isLike
})

// 处理喜欢/取消喜欢（与 BottomPlayer 保持相同的 INT32 归一化防护）
const INT32_MAX = 2147483647

const toggleLike = async () => {
	if (!isLoggedIn.value) return
	if (!playerStore.currentTrack.name) {
		toast.info('当前没有播放歌曲')
		return
	}
	const current = playerStore.currentTrack
	const rawId = Number(current.id || 0)
	const rawNId = Number(current.nId || 0)
	const isNetease = current.type === 'netease' || !Number.isInteger(rawId) || rawId <= 0 || rawId > INT32_MAX

	const track = {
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
		type: isNetease ? 'netease' : current.type || 'potunes',
		isLike: !current.isLike,
	}
	const [res] = await handlePromise(likeTrack(track))
	if (res) {
		playerStore.updateLikeStatus(true)
		toast.success('已添加到收藏')
	} else {
		playerStore.updateLikeStatus(false)
		toast.success('已取消收藏')
	}
}
</script>

<style scoped>
::-webkit-scrollbar {
	width: 4px;
}

::-webkit-scrollbar-track {
	background: transparent;
}

::-webkit-scrollbar-thumb {
	background: rgba(255, 255, 255, 0.25);
	border-radius: 2px;
}

/* 渐变遮罩 — 歌词列表顶部/底部淡出 */
.lyrics-scroll-area {
	-webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%);
	mask-image: linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%);
	overscroll-behavior-y: contain;
	-webkit-overflow-scrolling: touch;
}

.swipe-snap {
	transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease-out;
}

/* 歌词行 */
.lyrics-container {
	font-family: 'Inter', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
}
.lyrics-text {
	color: white;
}
.lyric-line-main,
.lyric-line-sub {
	transform-origin: center center;
	transition: opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1),
				transform 0.38s cubic-bezier(0.22, 1, 0.36, 1),
				filter 0.38s ease,
				text-shadow 0.38s ease;
	will-change: opacity, transform;
}

/* 神光模式：大面积柔焦专辑封面融合层 + 角落无边框羽化封面 */
.godlight-cover-mask {
	-webkit-mask-image: radial-gradient(ellipse 74% 66% at 50% 46%, rgba(0, 0, 0, 0.96) 0%, rgba(0, 0, 0, 0.72) 48%, rgba(0, 0, 0, 0.16) 76%, transparent 96%);
	mask-image: radial-gradient(ellipse 74% 66% at 50% 46%, rgba(0, 0, 0, 0.96) 0%, rgba(0, 0, 0, 0.72) 48%, rgba(0, 0, 0, 0.16) 76%, transparent 96%);
}

.godlight-cover-img {
	opacity: 0.48;
	filter: blur(10px) saturate(1.16) contrast(1.04) brightness(0.9);
	transform: scale(1.08);
	transform-origin: center center;
	will-change: transform;
}

.godlight-cover-drift {
	animation: godlight-cover-breathe 28s ease-in-out infinite alternate;
}

@keyframes godlight-cover-breathe {
	0% {
		transform: scale(1.08) translate3d(-1.4%, -1%, 0);
	}
	50% {
		transform: scale(1.14) translate3d(1.6%, 1.2%, 0);
	}
	100% {
		transform: scale(1.1) translate3d(-0.8%, 1.6%, 0);
	}
}

.godlight-cover-fade-enter-active,
.godlight-cover-fade-leave-active {
	transition: opacity 1.2s ease;
}

.godlight-cover-fade-enter-from,
.godlight-cover-fade-leave-to {
	opacity: 0;
}

.godlight-feather-cover {
	border-radius: 14px;
	-webkit-mask-image: radial-gradient(circle at 50% 50%, #000 54%, rgba(0, 0, 0, 0.65) 74%, transparent 98%);
	mask-image: radial-gradient(circle at 50% 50%, #000 54%, rgba(0, 0, 0, 0.65) 74%, transparent 98%);
}

@media (prefers-reduced-motion: reduce) {
	.swipe-snap,
	.lyric-line-main,
	.lyric-line-sub,
	.godlight-cover-drift {
		transition: none;
		animation: none;
		filter: none !important;
	}
	.godlight-cover-img {
		filter: blur(10px) saturate(1.16) contrast(1.04) brightness(0.9) !important;
		transform: scale(1.08);
	}
}
.lyrics-text:hover {
	background: rgba(255, 255, 255, 0.06);
	border-radius: 6px;
}

/* 歌词行点击反馈 — 白色闪光 */
.lyric-item-clicked {
	position: relative;
}
.lyric-item-clicked::after {
	content: '';
	position: absolute;
	inset: 0;
	border-radius: 6px;
	background: rgba(255, 255, 255, 0.15);
	animation: lyric-flash 0.4s ease-out forwards;
}
@keyframes lyric-flash {
	0% { opacity: 1; }
	100% { opacity: 0; }
}

/* Apple Music 液态背景色块 */
.lyric-blob {
	position: absolute;
	border-radius: 43% 57% 50% 50% / 50% 45% 55% 50%;
	filter: blur(70px) saturate(1.6);
	opacity: 0.9;
	animation-timing-function: ease-in-out;
	animation-iteration-count: infinite;
	animation-direction: alternate;
	transition: background 1.5s ease;
	will-change: transform, border-radius;
	mix-blend-mode: screen;
}
.blob-path-0 { animation-name: blob-a; }
.blob-path-1 { animation-name: blob-b; }
.blob-path-2 { animation-name: blob-c; }
.blob-path-3 { animation-name: blob-d; }
.blob-path-4 { animation-name: blob-e; }
.blob-path-5 { animation-name: blob-f; }

@keyframes blob-a {
	0%   { transform: translate(0, 0) scale(1);    border-radius: 43% 57% 50% 50% / 50% 45% 55% 50%; }
	25%  { transform: translate(10vw, -8vh) scale(1.12); border-radius: 55% 45% 48% 52% / 43% 57% 43% 57%; }
	50%  { transform: translate(-3vw, 14vh) scale(0.92); border-radius: 48% 52% 57% 43% / 55% 45% 50% 50%; }
	75%  { transform: translate(8vw, 6vh) scale(1.08);  border-radius: 52% 48% 45% 55% / 48% 52% 55% 45%; }
	100% { transform: translate(-6vw, -4vh) scale(1.04); border-radius: 45% 55% 52% 48% / 52% 48% 48% 52%; }
}
@keyframes blob-b {
	0%   { transform: translate(0, 0) scale(1);    border-radius: 55% 45% 48% 52% / 52% 48% 50% 50%; }
	25%  { transform: translate(-9vw, 10vh) scale(1.1);  border-radius: 48% 52% 55% 45% / 45% 55% 48% 52%; }
	50%  { transform: translate(7vw, -6vh) scale(0.94);   border-radius: 52% 48% 43% 57% / 55% 45% 52% 48%; }
	75%  { transform: translate(-4vw, -12vh) scale(1.06); border-radius: 43% 57% 52% 48% / 48% 52% 55% 45%; }
	100% { transform: translate(5vw, 8vh) scale(1.02);   border-radius: 50% 50% 45% 55% / 52% 48% 50% 50%; }
}
@keyframes blob-c {
	0%   { transform: translate(0, 0) scale(1);    border-radius: 50% 50% 55% 45% / 45% 55% 48% 52%; }
	25%  { transform: translate(6vw, 12vh) scale(1.15);  border-radius: 45% 55% 50% 50% / 52% 48% 55% 45%; }
	50%  { transform: translate(-10vw, -4vh) scale(0.96); border-radius: 55% 45% 43% 57% / 48% 52% 50% 50%; }
	75%  { transform: translate(3vw, -8vh) scale(1.05);   border-radius: 43% 57% 52% 48% / 55% 45% 43% 57%; }
	100% { transform: translate(-7vw, 10vh) scale(0.98);  border-radius: 52% 48% 55% 45% / 50% 50% 52% 48%; }
}
@keyframes blob-d {
	0%   { transform: translate(0, 0) scale(1);    border-radius: 48% 52% 43% 57% / 55% 45% 52% 48%; }
	25%  { transform: translate(-7vw, -10vh) scale(1.08); border-radius: 52% 48% 57% 43% / 43% 57% 48% 52%; }
	50%  { transform: translate(12vw, 5vh) scale(0.93);   border-radius: 43% 57% 48% 52% / 50% 50% 55% 45%; }
	75%  { transform: translate(-3vw, 9vh) scale(1.13);   border-radius: 57% 43% 55% 45% / 48% 52% 43% 57%; }
	100% { transform: translate(5vw, -7vh) scale(1.01);   border-radius: 50% 50% 50% 50% / 52% 48% 48% 52%; }
}
@keyframes blob-e {
	0%   { transform: translate(0, 0) scale(1);    border-radius: 52% 48% 50% 50% / 43% 57% 52% 48%; }
	25%  { transform: translate(8vw, 6vh) scale(1.06);   border-radius: 45% 55% 43% 57% / 55% 45% 48% 52%; }
	50%  { transform: translate(-11vw, -9vh) scale(1.14); border-radius: 48% 52% 57% 43% / 52% 48% 55% 45%; }
	75%  { transform: translate(4vw, -11vh) scale(0.95);  border-radius: 55% 45% 48% 52% / 43% 57% 50% 50%; }
	100% { transform: translate(-5vw, 4vh) scale(1.08);   border-radius: 43% 57% 52% 48% / 48% 52% 43% 57%; }
}
@keyframes blob-f {
	0%   { transform: translate(0, 0) scale(1);    border-radius: 45% 55% 52% 48% / 50% 50% 45% 55%; }
	25%  { transform: translate(-6vw, 11vh) scale(1.11); border-radius: 50% 50% 45% 55% / 55% 45% 52% 48%; }
	50%  { transform: translate(9vw, -7vh) scale(0.97);  border-radius: 55% 45% 50% 50% / 43% 57% 48% 52%; }
	75%  { transform: translate(-8vw, -3vh) scale(1.09); border-radius: 43% 57% 55% 45% / 50% 50% 55% 45%; }
	100% { transform: translate(3vw, 6vh) scale(1.03);   border-radius: 52% 48% 48% 52% / 55% 45% 50% 50%; }
}
</style>
