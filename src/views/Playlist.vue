<!--
 * @Author       : lastshrek
 * @Date         : 2023-09-03 00:14:23
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-01-20 16:06:21
 * @FilePath     : /src/views/Playlist.vue
 * @Description  : Playlist
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-03 00:14:23
-->
<template>
	<div class="w-full">
		<div class="bg-black md:bg-[#070709] w-full pt-14 md:pt-16 pb-28 md:pb-20 md:h-screen">
			<div ref="scrollContainer" class="h-full md:container md:mx-auto md:overflow-y-scroll flex flex-col text-[#f4f4f6] px-0 md:px-6 pt-0 md:pt-8">
				<!-- title card -->
				<template v-if="!isLoading">
					<div class="flex flex-col w-full" v-if="!isDailyTracks && playlistType !== 'trends'">
						<!-- 移动端沉浸全宽头 + 吸顶操作条（方案 C） -->
						<div class="md:hidden relative w-full min-h-[250px] flex flex-col justify-end overflow-hidden">
							<img v-lazy="playlist.cover" class="absolute inset-0 w-full h-full object-cover opacity-75" />
							<div
								class="absolute inset-0 bg-gradient-to-b from-black/20 via-black/55 to-black"
							></div>
							<div class="relative z-10 px-4 pt-16 pb-4">
								<h1 class="text-2xl font-bold mb-1.5 leading-tight album-title">{{ playlist.title }}</h1>
								<div
									class="text-xs font-medium mb-1.5 flex flex-wrap items-center text-white/90 player-text"
									v-if="playlistType == 'netease-album'"
								>
									<div
										v-for="(artist, index) in playlist.artists"
										:key="artist.id"
										@click.stop="handleArtistClick(artist.id)"
									>
										<span class="cursor-pointer hover:underline">{{ artist.name }}</span>
										<span v-if="index < playlist.artists.length - 1 && playlist.artists.length > 1" class="mx-1">/</span>
									</div>
								</div>
								<p class="text-xs text-gray-300 mb-2 player-text">
									{{ playlistType == 'netease-album' ? '发行时间：' : '最后更新于' }}{{ updateTime }} ·
									{{ playlist.count || playlist.tracks.length }}首歌
								</p>
								<p
									v-if="playlist.content"
									class="text-xs text-gray-300/90 line-clamp-2 player-text"
									v-html="playlist.content"
								></p>
								<button
									v-if="description.length > 80"
									@click="toggleShowMore"
									class="text-white text-xs mt-1 player-text"
								>
									查看更多
								</button>
							</div>
						</div>

						<!-- 移动端吸顶播放条 -->
						<div
							class="md:hidden sticky top-14 z-20 bg-black/92 backdrop-blur-md border-b border-white/10 px-4 py-2.5 grid grid-cols-2 gap-3"
						>
							<button
								class="bg-white text-black h-10 rounded-full hover:bg-white/90 flex items-center justify-center gap-2 text-sm font-medium player-text"
								@click="playAll"
							>
								<svg class="w-4 h-4" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
									<path
										d="M732.502883 465.602819c-107.883492-82.3454-215.772403-164.681769-323.652282-247.014525-38.414608-29.327534-93.780555-1.929039-93.780555 46.396277v494.029051c0 48.325316 55.365948 75.725617 93.780555 46.398084 107.87988-82.332757 215.76879-164.669126 323.652282-247.014525 30.61356-23.357989 30.61356-69.436372 0-92.794362z"
										fill="currentColor"
									></path>
								</svg>
								<span>播放</span>
							</button>
							<button
								class="bg-white/15 border border-white/40 text-white h-10 rounded-full hover:bg-white/25 flex items-center justify-center gap-2 text-sm font-medium player-text"
								@click="playRandom"
							>
								<svg class="w-4 h-4" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
									<path
										d="M768.863 325.733c-48.775 0-170.409 121.182-259.229 207.077-134.661 130.244-261.862 256.802-363.67 256.802h-62.62C57.75 789.612 37 768.828 37 743.223c0-25.604 20.749-46.387 46.342-46.387h62.622c64.335 0 194.592-129.518 299.256-230.745 127.382-123.198 237.392-233.135 323.643-233.135h59.769l-63.418-61.55c-18.113-18.088-18.142-45.665-0.062-63.788 18.08-18.128 47.422-18.164 65.535-0.07l142.708 142.495A46.306 46.306 0 0 1 987 282.83c0 12.308-4.893 24.06-13.604 32.759l-142.71 142.4c-9.043 9.032-20.89 13.328-32.735 13.328-11.875 0-23.749-4.977-32.799-14.05-18.08-18.121-18.05-48.358 0.062-66.445l63.417-65.09h-59.768z m61.824 238.627c-18.113-18.095-47.456-18.066-65.535 0.062-18.08 18.121-18.05 49.237 0.062 67.323l63.417 65.09h-59.768c-38.06 0-101.643-56.357-164.685-115.353-18.69-17.493-48.021-17.394-65.495 1.306-17.486 18.7-16.507 49.382 2.183 66.87 96.042 89.898 160.826 139.952 227.997 139.952h59.769l-63.418 61.549c-18.113 18.087-18.142 46.552-0.062 64.674 9.051 9.072 20.924 13.167 32.799 13.167 11.845 0 23.692-4.74 32.736-13.773l142.708-142.619c8.71-8.7 13.604-20.56 13.604-32.87a46.44 46.44 0 0 0-13.604-32.842L830.687 564.36zM83.342 325.733h62.622c48.84 0 121.646 62.22 179.612 114.893 8.88 8.065 20.026 12.923 31.147 12.923 12.604 0 25.172-4.677 34.315-14.75 17.208-18.954 15.8-49.839-3.146-67.055-90.646-82.365-166.477-138.787-241.928-138.787H83.342C57.749 232.957 37 253.743 37 279.346s20.75 46.387 46.342 46.387z"
										fill="currentColor"
									></path>
								</svg>
								<span>随机播放</span>
							</button>
						</div>

						<!-- 桌面端头部信息区域 -->
						<div class="hidden md:flex items-end gap-6 w-full">
							<!-- 封面图片 -->
							<div
								class="flex-shrink-0 rounded-2xl overflow-hidden border border-white/10 bg-[#141418]"
								:class="playlistType === 'collection' ? 'aspect-[32/15] h-40' : 'aspect-square w-56'"
							>
								<img v-lazy="playlist.cover" class="w-full h-full object-cover" />
							</div>
							<!-- 右侧信息 -->
							<div class="flex flex-col flex-grow min-w-0">
								<h1 class="text-3xl font-bold mb-2 tracking-tight text-[#f4f4f6] album-title">{{ playlist.title }}</h1>
								<!-- VIP 状态 -->
								<div v-if="playlistType == 'netease-likelist' && vipInfo" class="flex items-center gap-2 mb-2.5">
									<span
										v-if="vipInfo.vipStatus"
										class="text-xs px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#e8b84b] to-[#f5d77b] text-black font-semibold"
									>
										VIP {{ vipInfo.redVipLevel }}
									</span>
									<span v-else class="text-xs text-zinc-500">非 VIP</span>
								</div>
								<!-- 专辑时展示歌手 -->
								<div
									class="text-sm font-medium mb-2.5 flex items-center text-zinc-200 player-text"
									v-if="playlistType == 'netease-album'"
								>
									<div
										v-for="(artist, index) in playlist.artists"
										:key="artist.id"
										@click.stop="handleArtistClick(artist.id)"
									>
										<span class="cursor-pointer hover:underline">
											{{ artist.name }}
										</span>
										<span v-if="index < playlist.artists.length - 1 && playlist.artists.length > 1" class="mx-1 text-zinc-500">
											/
										</span>
									</div>
								</div>
								<!-- 专辑时改成发行时间 -->
								<p class="text-xs text-zinc-400 mb-3 player-text tabular-nums">
									{{ playlistType == 'netease-album' ? '发行时间：' : '最后更新于 ' }}{{ updateTime }} ·
									{{ playlist.count || playlist.tracks.length }} 首歌
								</p>
								<!-- 描述 -->
								<p v-if="playlist.content" class="text-sm text-zinc-400 mb-3 line-clamp-2 max-w-2xl player-text" v-html="playlist.content"></p>
								<div v-if="description.length > 80" class="mb-3">
									<button type="button" @click="toggleShowMore" class="text-zinc-300 hover:text-white hover:underline text-xs player-text desktop-focus">查看更多</button>
								</div>
								<!-- 操作按钮 -->
								<div class="flex items-center gap-3 mt-1">
									<button
										type="button"
										class="bg-[#f4f4f6] hover:bg-white text-[#0d0d10] h-10 px-6 rounded-full flex items-center gap-2 text-sm font-semibold player-text active:scale-[0.98] transition-all desktop-focus"
										@click="playAll"
									>
										<Play class="w-4 h-4 fill-current" />
										<span>播放全部</span>
									</button>
									<button
										type="button"
										class="bg-white/[0.07] border border-white/15 text-[#f4f4f6] hover:bg-white/[0.14] hover:border-white/30 h-10 px-6 rounded-full flex items-center gap-2 text-sm font-medium player-text active:scale-[0.98] transition-all desktop-focus"
										@click="playRandom"
									>
										<Shuffle class="w-4 h-4" />
										<span>随机播放</span>
									</button>
								</div>
							</div>
						</div>

						<!-- 歌曲列表 -->
						<div class="mt-2 md:mt-8 px-2 md:px-0">
							<!-- 列表头部 -->
							<div class="hidden md:grid grid-cols-12 text-zinc-400 text-xs font-medium py-2.5 px-4 border-b border-white/[0.08] player-text">
								<div class="col-span-1">#</div>
								<div class="col-span-5">标题</div>
								<div class="col-span-4">专辑</div>
								<div class="col-span-2 text-right">时长</div>
							</div>
							<!-- 歌曲列表 -->
							<div
								v-for="(item, index) in playlist.tracks"
								:key="'index' + index"
								class="flex md:grid md:grid-cols-12 items-center justify-between gap-2.5 md:gap-0 py-2.5 md:py-3 px-2.5 md:px-4 rounded-xl group player-text cursor-pointer transition-colors"
								:class="{
									'bg-[#f4f4f6] text-[#0d0d10]':
										playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id,
									'hover:bg-white/[0.06]': !(playerStore.currentTrack.type == 'netease'
										? playerStore.currentTrack.nId == item.nId
										: playerStore.currentTrack.id == item.id),
									'opacity-40': item.fee === 1 && !isNeteaseVip,
								}"
								@click="selectTrack(index)"
							>
								<div
									class="hidden md:block col-span-1 text-sm tabular-nums"
									:class="
										(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
											? 'text-black/75 font-semibold'
											: 'text-zinc-400'
									"
								>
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
												:class="
													(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
														? 'bg-black/10 text-[#0d0d10]'
														: 'bg-white/15 text-zinc-200'
												"
											>
												网易
											</span>
											<span v-if="item.fee === 1" class="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-500">VIP</span>
										</p>
										<div
											class="flex items-center flex-wrap text-xs mt-0.5 md:mt-1 truncate"
											:class="
												(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
													? 'text-black/70'
													: 'text-zinc-400'
											"
										>
											<div
												v-for="(artist, index) in item.ar"
												:key="'artist' + artist.id + index"
												class="pointer-events-none md:pointer-events-auto"
												@click.stop="handleArtistClick(artist.id)"
											>
												<span class="md:cursor-pointer md:hover:underline">
													{{ artist.name }}
												</span>
												<span v-if="index < item.ar.length - 1 && item.ar.length > 1" class="mx-1">/</span>
											</div>
											<span v-if="item.album" class="md:hidden ml-1 opacity-75 truncate">· {{ item.album }}</span>
										</div>
									</div>
								</div>
								<div
									class="hidden md:block col-span-4 text-sm truncate"
									:class="
										(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
											? 'text-black/70'
											: 'text-zinc-400'
									"
								>
									{{ item.album || '-' }}
								</div>
								<div
									class="flex-shrink-0 md:col-span-2 flex items-center justify-end space-x-1 md:space-x-4"
									:class="
										(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
											? 'text-black/70'
											: 'text-zinc-400'
									"
								>
									<span class="text-xs md:text-sm tabular-nums">{{ formatTime(item.duration) }}</span>
									<button
										v-if="isLoggedIn || hasArtists(item)"
										type="button"
										aria-label="歌曲操作"
										class="w-9 h-9 -mr-1.5 flex items-center justify-center rounded-full active:bg-white/10 md:w-7 md:h-7 md:mr-0 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
										:class="
											(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
												? 'hover:bg-black/10 text-black/70 hover:text-black'
												: 'hover:bg-white/10 text-zinc-400 hover:text-white'
										"
										@click.stop="showTrackMenu($event, item)"
									>
										<MoreHorizontal class="h-4 w-4" />
									</button>
								</div>
							</div>
						</div>
					</div>

					<!-- 日推 card -->
					<div v-else-if="isDailyTracks" class="flex flex-col">
						<!-- 移动端日推全宽沉浸头 + 吸顶播放条 -->
						<div class="md:hidden relative w-full h-56 flex flex-col justify-end overflow-hidden">
							<img :src="dailyImageSrc" class="absolute inset-0 w-full h-full object-cover opacity-75" />
							<div class="absolute inset-0 bg-gradient-to-b from-black/15 via-black/50 to-black"></div>
							<div class="absolute inset-0 flex items-center justify-center pb-10 pointer-events-none">
								<p class="text-white/90 text-4xl font-bold album-title drop-shadow">{{ today }}</p>
							</div>
							<div class="relative z-10 px-4 pb-4">
								<h1 class="text-2xl font-bold mb-1 album-title">每日歌曲推荐</h1>
								<p class="text-xs text-gray-300 player-text">根据你的口味生成，每天6:00更新</p>
							</div>
						</div>
						<div
							class="md:hidden sticky top-14 z-20 bg-black/92 backdrop-blur-md border-b border-white/10 px-4 py-2.5 grid grid-cols-2 gap-3"
						>
							<button
								class="bg-white text-black h-10 rounded-full hover:bg-white/90 flex items-center justify-center gap-2 text-sm font-medium player-text"
								@click="playAll"
							>
								<svg class="w-4 h-4" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
									<path
										d="M732.502883 465.602819c-107.883492-82.3454-215.772403-164.681769-323.652282-247.014525-38.414608-29.327534-93.780555-1.929039-93.780555 46.396277v494.029051c0 48.325316 55.365948 75.725617 93.780555 46.398084 107.87988-82.332757 215.76879-164.669126 323.652282-247.014525 30.61356-23.357989 30.61356-69.436372 0-92.794362z"
										fill="currentColor"
									></path>
								</svg>
								<span>播放</span>
							</button>
							<button
								class="bg-white/15 border border-white/40 text-white h-10 rounded-full hover:bg-white/25 flex items-center justify-center gap-2 text-sm font-medium player-text"
								@click="playRandom"
							>
								<svg class="w-4 h-4" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
									<path
										d="M768.863 325.733c-48.775 0-170.409 121.182-259.229 207.077-134.661 130.244-261.862 256.802-363.67 256.802h-62.62C57.75 789.612 37 768.828 37 743.223c0-25.604 20.749-46.387 46.342-46.387h62.622c64.335 0 194.592-129.518 299.256-230.745 127.382-123.198 237.392-233.135 323.643-233.135h59.769l-63.418-61.55c-18.113-18.088-18.142-45.665-0.062-63.788 18.08-18.128 47.422-18.164 65.535-0.07l142.708 142.495A46.306 46.306 0 0 1 987 282.83c0 12.308-4.893 24.06-13.604 32.759l-142.71 142.4c-9.043 9.032-20.89 13.328-32.735 13.328-11.875 0-23.749-4.977-32.799-14.05-18.08-18.121-18.05-48.358 0.062-66.445l63.417-65.09h-59.768z m61.824 238.627c-18.113-18.095-47.456-18.066-65.535 0.062-18.08 18.121-18.05 49.237 0.062 67.323l63.417 65.09h-59.768c-38.06 0-101.643-56.357-164.685-115.353-18.69-17.493-48.021-17.394-65.495 1.306-17.486 18.7-16.507 49.382 2.183 66.87 96.042 89.898 160.826 139.952 227.997 139.952h59.769l-63.418 61.549c-18.113 18.087-18.142 46.552-0.062 64.674 9.051 9.072 20.924 13.167 32.799 13.167 11.845 0 23.692-4.74 32.736-13.773l142.708-142.619c8.71-8.7 13.604-20.56 13.604-32.87a46.44 46.44 0 0 0-13.604-32.842L830.687 564.36zM83.342 325.733h62.622c48.84 0 121.646 62.22 179.612 114.893 8.88 8.065 20.026 12.923 31.147 12.923 12.604 0 25.172-4.677 34.315-14.75 17.208-18.954 15.8-49.839-3.146-67.055-90.646-82.365-166.477-138.787-241.928-138.787H83.342C57.749 232.957 37 253.743 37 279.346s20.75 46.387 46.342 46.387z"
										fill="currentColor"
									></path>
								</svg>
								<span>随机播放</span>
							</button>
						</div>

						<!-- 桌面端顶部信息区域 -->
						<div class="hidden md:flex items-end gap-6">
							<!-- 封面图片 -->
							<div class="w-56 h-56 flex-shrink-0 relative rounded-2xl overflow-hidden border border-white/10 bg-[#141418]">
								<img :src="dailyImageSrc" class="w-full h-full object-cover" />
								<div class="absolute inset-0 flex items-center justify-center">
									<p class="text-gray-800 text-4xl font-bold album-title">{{ today }}</p>
								</div>
							</div>
							<!-- 右侧信息 -->
							<div class="flex flex-col flex-grow min-w-0">
								<h1 class="text-3xl font-bold mb-2 tracking-tight text-[#f4f4f6] album-title">每日歌曲推荐</h1>
								<p class="text-sm text-zinc-400 mb-4 player-text">根据你的口味生成，每天6:00更新</p>
								<!-- 操作按钮 -->
								<div class="flex items-center gap-3 mt-1">
									<button
										type="button"
										class="bg-[#f4f4f6] hover:bg-white text-[#0d0d10] h-10 px-6 rounded-full flex items-center gap-2 text-sm font-semibold player-text active:scale-[0.98] transition-all desktop-focus"
										@click="playAll"
									>
										<Play class="w-4 h-4 fill-current" />
										<span>播放全部</span>
									</button>
									<button
										type="button"
										class="bg-white/[0.07] border border-white/15 text-[#f4f4f6] hover:bg-white/[0.14] hover:border-white/30 h-10 px-6 rounded-full flex items-center gap-2 text-sm font-medium player-text active:scale-[0.98] transition-all desktop-focus"
										@click="playRandom"
									>
										<Shuffle class="w-4 h-4" />
										<span>随机播放</span>
									</button>
								</div>
							</div>
						</div>

						<!-- 歌曲列表部分与上面相同 -->
						<div class="mt-2 md:mt-8 px-2 md:px-0">
							<!-- 列表头部 -->
							<div class="hidden md:grid grid-cols-12 text-zinc-400 text-xs font-medium py-2.5 px-4 border-b border-white/[0.08] player-text">
								<div class="col-span-1">#</div>
								<div class="col-span-5">标题</div>
								<div class="col-span-4">专辑</div>
								<div class="col-span-2 text-right">时长</div>
							</div>
							<!-- 歌曲列表 -->
							<div
								v-for="(item, index) in playlist.tracks"
								:key="'index' + index"
								class="flex md:grid md:grid-cols-12 items-center justify-between gap-2.5 md:gap-0 py-2.5 md:py-3 px-2.5 md:px-4 rounded-xl group player-text cursor-pointer transition-colors"
								:class="{
									'bg-[#f4f4f6] text-[#0d0d10]':
										playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id,
									'hover:bg-white/[0.06]': !(playerStore.currentTrack.type == 'netease'
										? playerStore.currentTrack.nId == item.nId
										: playerStore.currentTrack.id == item.id),
									'opacity-40': item.fee === 1 && !isNeteaseVip,
								}"
								@click="selectTrack(index)"
							>
								<div
									class="hidden md:block col-span-1 text-sm tabular-nums"
									:class="
										(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
											? 'text-black/75 font-semibold'
											: 'text-zinc-400'
									"
								>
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
												:class="
													(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
														? 'bg-black/10 text-[#0d0d10]'
														: 'bg-white/15 text-zinc-200'
												"
											>
												网易
											</span>
											<span v-if="item.fee === 1" class="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-500">VIP</span>
										</p>
										<div
											class="flex items-center flex-wrap text-xs mt-0.5 md:mt-1 truncate"
											:class="
												(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
													? 'text-black/70'
													: 'text-zinc-400'
											"
										>
											<div
												v-for="(artist, index) in item.ar"
												:key="'artist' + artist.id + index"
												class="pointer-events-none md:pointer-events-auto"
												@click.stop="handleArtistClick(artist.id)"
											>
												<span class="md:cursor-pointer md:hover:underline">
													{{ artist.name }}
												</span>
												<span v-if="index < item.ar.length - 1 && item.ar.length > 1" class="mx-1">/</span>
											</div>
											<span v-if="item.album" class="md:hidden ml-1 opacity-75 truncate">· {{ item.album }}</span>
										</div>
									</div>
								</div>
								<div
									class="hidden md:block col-span-4 text-sm truncate"
									:class="
										(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
											? 'text-black/70'
											: 'text-zinc-400'
									"
								>
									{{ item.album || '-' }}
								</div>
								<div
									class="flex-shrink-0 md:col-span-2 flex items-center justify-end space-x-1 md:space-x-4"
									:class="
										(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
											? 'text-black/70'
											: 'text-zinc-400'
									"
								>
									<span class="text-xs md:text-sm tabular-nums">{{ formatTime(item.duration) }}</span>
									<button
										v-if="isLoggedIn || hasArtists(item)"
										type="button"
										aria-label="歌曲操作"
										class="w-9 h-9 -mr-1.5 flex items-center justify-center rounded-full active:bg-white/10 md:w-7 md:h-7 md:mr-0 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
										:class="
											(playerStore.currentTrack.type == 'netease' ? playerStore.currentTrack.nId == item.nId : playerStore.currentTrack.id == item.id)
												? 'hover:bg-black/10 text-black/70 hover:text-black'
												: 'hover:bg-white/10 text-zinc-400 hover:text-white'
										"
										@click.stop="showTrackMenu($event, item)"
									>
										<MoreHorizontal class="h-4 w-4" />
									</button>
								</div>
							</div>
						</div>
					</div>
				</template>
				<template v-else>
					<!-- Skeleton Loading -->
					<div class="md:hidden flex flex-col w-full">
						<div class="w-full h-56 bg-gray-800/50 animate-pulse"></div>
						<div class="px-4 py-3 grid grid-cols-2 gap-3 border-b border-white/10">
							<div class="h-10 bg-gray-800/50 animate-pulse rounded-full"></div>
							<div class="h-10 bg-gray-800/50 animate-pulse rounded-full"></div>
						</div>
						<div class="px-4 py-3 space-y-3">
							<div v-for="n in 8" :key="n" class="flex items-center gap-3">
								<div class="w-10 h-10 bg-gray-800/50 animate-pulse rounded"></div>
								<div class="flex-1 space-y-2">
									<div class="h-3.5 w-2/3 bg-gray-800/50 animate-pulse rounded"></div>
									<div class="h-3 w-1/2 bg-gray-800/50 animate-pulse rounded"></div>
								</div>
							</div>
						</div>
					</div>
					<div class="hidden md:flex flex-col w-full">
						<div class="flex items-end gap-6 w-full">
							<!-- 封面图片 skeleton -->
							<div class="w-56 aspect-square bg-[#18181f] animate-pulse rounded-2xl"></div>
							<!-- 右侧信息 skeleton -->
							<div class="flex flex-col flex-grow w-full">
								<div class="h-8 w-64 bg-[#1d1d25] animate-pulse rounded-md mb-4"></div>
								<div class="h-4 w-48 bg-[#18181f] animate-pulse rounded mb-4"></div>
								<div class="h-4 w-96 bg-[#18181f] animate-pulse rounded mb-4"></div>
								<div class="flex items-center gap-3">
									<div class="h-10 w-28 bg-[#22222b] animate-pulse rounded-full"></div>
									<div class="h-10 w-28 bg-[#1a1a21] animate-pulse rounded-full"></div>
								</div>
							</div>
						</div>

						<!-- 列表 skeleton -->
						<div class="mt-8">
							<div class="grid grid-cols-12 text-zinc-400 text-xs py-2.5 px-4 border-b border-white/[0.08]">
								<div class="col-span-1">#</div>
								<div class="col-span-5">标题</div>
								<div class="col-span-4">专辑</div>
								<div class="col-span-2 text-right">时长</div>
							</div>
							<div v-for="n in 10" :key="n" class="grid grid-cols-12 items-center py-3 px-4 rounded-xl">
								<div class="col-span-1">
									<div class="h-4 w-4 bg-[#1d1d25] animate-pulse rounded"></div>
								</div>
								<div class="col-span-5 flex items-center space-x-3">
									<div class="w-10 h-10 bg-[#1d1d25] animate-pulse rounded-lg"></div>
									<div class="flex-1">
										<div class="h-4 w-48 bg-[#22222b] animate-pulse rounded mb-2"></div>
										<div class="h-3 w-32 bg-[#18181f] animate-pulse rounded"></div>
									</div>
								</div>
								<div class="col-span-4">
									<div class="h-4 w-32 bg-[#18181f] animate-pulse rounded"></div>
								</div>
								<div class="col-span-2 flex justify-end">
									<div class="h-4 w-16 bg-[#18181f] animate-pulse rounded"></div>
								</div>
							</div>
						</div>
					</div>
				</template>

				<!-- 歌单简介（移动端 Bottom Sheet / 桌面端深色弹窗） -->
				<Sheet v-if="!isDesktop" :open="isModalOpen" @update:open="isModalOpen = $event">
					<SheetContent
						side="bottom"
						class="z-[60] !bg-[#161616] border-t border-white/10 !text-white rounded-t-2xl px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] max-h-[75vh] overflow-y-auto focus:outline-none"
					>
						<div class="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
						<SheetHeader class="text-left pr-6">
							<SheetTitle class="text-base font-semibold text-white album-title">
								{{ playlist.title || '简介' }}
							</SheetTitle>
						</SheetHeader>
						<SheetDescription class="mt-3 text-sm leading-relaxed text-gray-200 whitespace-pre-line player-text">
							{{ description }}
						</SheetDescription>
					</SheetContent>
				</Sheet>
				<Dialog v-else :open="isModalOpen" @update:open="isModalOpen = $event">
					<DialogContent
						class="sm:max-w-lg rounded-xl !bg-[#1A1A1A] border-gray-800 text-white max-h-[75vh] overflow-y-auto"
					>
						<DialogHeader>
							<DialogTitle class="text-lg font-semibold text-white album-title">{{ playlist.title || '简介' }}</DialogTitle>
						</DialogHeader>
						<DialogDescription class="text-sm leading-relaxed text-gray-200 whitespace-pre-line player-text">
							{{ description }}
						</DialogDescription>
					</DialogContent>
				</Dialog>

				<!-- 歌曲操作菜单 -->
				<TrackActionSheet
					v-model:open="showTrackMenuDialog"
					:track="selectedTrack"
					:is-logged-in="isLoggedIn"
				/>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { MoreHorizontal, Play, Shuffle } from 'lucide-vue-next'
import TrackActionSheet from '@/components/track/TrackActionSheet.vue'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
	tracks,
	neteasePlaylist,
	neteaseAlbum,
	neteaseDailyTracks,
	neteaseLikelist,
	neteaseVipInfo,
	weeklyTrends,
	neteasePlaylistDetail,
} from '@/api/index'
import { formatTime, handlePromise, showError, getCurrentDate } from '@/utils/index'
import { usePlayerStore } from '@/store/modules/player'
import { Artist } from '@/interfaces/artist'
import dailyImageSrc from '@/assets/images/daily.png'
import heartIcon from '@/assets/images/heart.png'
import type { Track } from '@/interfaces/track'
let playlist = reactive({
	title: '',
	cover: '',
	content: '',
	artists: [] as Artist[],
	count: 0,
	updated_at: '',
	currentIndex: -1,
	tracks: [] as Track[],
})
// 路由
const route = useRoute()
const router = useRouter()
const isDesktop = useMediaQuery('(min-width: 768px)')
// 加载中
const isLoading = ref(true)
// 是否是网易日推
const isDailyTracks = ref(false)
// 模态框
const isModalOpen = ref(false)
// 歌单类型
const playlistType = ref('')
// 描述
const description = ref('')
// 更新时间
const updateTime = ref('')
// VIP 信息
const vipInfo = ref<any>(null)
// 当前用户是否为网易云 VIP（响应式，初始从缓存读取）
const neteaseVipLevel = ref(JSON.parse(localStorage.getItem('netease-vip') || '{}').vipStatus || 0)
const isNeteaseVip = computed(() => {
	const status = neteaseVipLevel.value
	return status === 1 || status === 101 || status === 2
})
const updateVipStatus = (vipRes: any) => {
	const d = vipRes.data
	const associator = d?.associator?.vipCode || 0
	const musicPackage = d?.musicPackage?.vipCode || 0
	const vipStatus = associator > 0 || musicPackage > 0 ? 1 : 0
	const redVipLevel = d?.redVipLevel || 0
	neteaseVipLevel.value = vipStatus
	vipInfo.value = { vipStatus, redVipLevel }
	localStorage.setItem('netease-vip', JSON.stringify({ vipStatus, redVipLevel }))
}
// 当前播放歌曲索引
const active_el = ref(-1)
// 今天
const today = getCurrentDate()
// 添加歌单相关
const isLoggedIn = ref(!!localStorage.getItem('token'))
const showTrackMenuDialog = ref(false)
const selectedTrack = ref<any>(null)
const playerStore = usePlayerStore()
const scrollContainer = ref<HTMLElement | null>(null)

const scrollDetailToTop = () => {
	if (scrollContainer.value) {
		scrollContainer.value.scrollTop = 0
	}
	document.querySelectorAll('#app').forEach(el => {
		el.scrollTop = 0
	})
}

watch(
	() => route.fullPath,
	() => {
		scrollDetailToTop()
		nextTick(scrollDetailToTop)
	}
)

onMounted(async () => {
	scrollDetailToTop()
	const url = route.fullPath
	const id = route.params.id as string
	// 所有网易云页面都获取 VIP 信息
	const neteaseCookie = localStorage.getItem('netease-cookie')
	if (neteaseCookie) {
		const [vipRes] = await handlePromise(neteaseVipInfo(neteaseCookie))
		console.log('【VIP】原始响应:', vipRes, 'data字段:', vipRes?.data)
		if (vipRes) updateVipStatus(vipRes)
	}
	try {
		// 站内歌单/专辑
		if (url.indexOf('netease') === -1 && url.indexOf('trends') === -1) {
			const [res] = await handlePromise(tracks(id))
			// 把res.playlist的内容拷贝给playlist
			Object.assign(playlist, res.playlist)
			playlist.tracks = res.tracks
			description.value = playlist.content
			// 设置类型
			playlistType.value = res.playlist.type || ''
			return
		}
		// 网易歌单
		if (url.indexOf('netease-playlist') !== -1) {
			// 网易歌单
			playlistType.value = 'netease-playlist'
			const [res, err] = await handlePromise(neteasePlaylist(id))
			if (err) showError('获取歌单详情失败')
			Object.assign(playlist, res.playlist)
			playlist.tracks = res.tracks
			description.value = playlist.content
			return
		}
		// 网易专辑
		if (url.indexOf('netease-album') !== -1) {
			// 网易专辑
			playlistType.value = 'netease-album'
			const [res, err] = await handlePromise(neteaseAlbum(id))
			if (err) showError('获取歌单详情失败')
			Object.assign(playlist, res.playlist)
			playlist.tracks = res.tracks
			description.value = playlist.content
			return
		}
		// 网易日推
		if (url.indexOf('netease-daily-tracks') !== -1) {
			isDailyTracks.value = true
			playlistType.value = 'netease-daily-tracks'
			const cookie = localStorage.getItem('netease-cookie')
			if (!cookie) return
			const [res] = await handlePromise(
				neteaseDailyTracks({
					cookie,
				})
			)
			console.log('res', res)
			if (!res) return
			Object.assign(playlist, res)
			playlist.tracks = res
			return
		}
		// 网易喜欢列表
		if (url.indexOf('netease-likelist') !== -1) {
			playlistType.value = 'netease-likelist'
			const cookie = localStorage.getItem('netease-cookie')
			if (!cookie) return
			const [res, likeErr] = await handlePromise(neteaseLikelist(cookie))
			if (likeErr || !res) return
			playlist.title = '我喜欢的音乐'
			playlist.cover = heartIcon
			playlist.tracks = res
			// 获取 VIP 信息
			const [vipRes] = await handlePromise(neteaseVipInfo(cookie))
			if (vipRes) updateVipStatus(vipRes)
			return
		}
		// 周榜
		if (url.indexOf('trends') !== -1) {
			playlistType.value = 'trends'
			const [res] = await handlePromise(weeklyTrends())
			if (!res) return
			Object.assign(playlist, res.playlist)
			playlist.tracks = res.tracks
			return
		}
		// 网易日推歌单
		playlistType.value = 'netease-daily'
		const [res, err] = await handlePromise(neteasePlaylistDetail(id))
		if (err) showError('获取歌单详情失败')
		playlist = res.playlist
		playlist.tracks = res.tracks
	} catch (error: any) {
		showError(error.message)
	} finally {
		isLoading.value = false
	}
})
const getActiveTrack = (tracks: Track[]) => {
	if (tracks.length == 0) return
	for (let index = 0; index < tracks.length; index++) {
		const element = tracks[index]
		if (element.id === playerStore.currentTrack.id) {
			active_el.value = playerStore.currentTrack.id
			console.log('active_el', active_el.value)
			break
		}
	}
}
const toggleShowMore = () => {
	isModalOpen.value = !isModalOpen.value
}
const hasArtists = (track: any) => {
	return Array.isArray(track?.ar) && track.ar.some((a: any) => a && a.id && a.name)
}
const handleArtistClick = (artistId: number) => {
	if (!artistId) return
	router.push({
		path: `/artist/${artistId}`,
	})
}
const selectTrack = (index: number) => {
	playlist.currentIndex = index
	playerStore.setGlobalQueue(playlist.tracks, index)
	active_el.value = playlist.tracks[index].id
}
watch(
	() => playlist,
	newValue => {
		// 格式化时间
		const updateAt = new Date(newValue.updated_at).getTime()
		const time = new Date(updateAt)
		updateTime.value = time.getFullYear() + '年' + `${time.getMonth() + 1}` + '月' + time.getDate() + '日'
	},
	{ deep: true }
)
watch(
	() => playerStore.queue,
	() => {
		getActiveTrack(playlist.tracks)
	},
	{ deep: true }
)
// 歌曲菜单
const showTrackMenu = (e: MouseEvent, track: any) => {
	e.stopPropagation()
	selectedTrack.value = track
	showTrackMenuDialog.value = true
}

// 播放全部
const playAll = () => {
	if (playlist.tracks.length === 0) return
	playerStore.setGlobalQueue(playlist.tracks, 0)
}
// 随机播放
const playRandom = () => {
	if (playlist.tracks.length === 0) return
	const randomIndex = Math.floor(Math.random() * playlist.tracks.length)
	playerStore.setGlobalQueue(playlist.tracks, randomIndex)
}
</script>

<style scoped lang="scss">
.active {
	border-radius: 5px;
	background: #ffffff;
	color: black !important;
}

.custom-truncate {
	display: -webkit-box;
	-webkit-line-clamp: 4;
	line-clamp: 4;
	-webkit-box-orient: vertical;
	overflow: hidden;
}

.fade-enter-active,
.fade-leave-active {
	transition: opacity 0.7s;
}

.fade-enter,
.fade-leave-to {
	opacity: 0;
}
</style>
