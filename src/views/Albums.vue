<!--
 * @Author       : lastshrek
 * @Date         : 2023-09-05 16:26:25
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-02-04 14:05:50
 * @FilePath     : /src/views/Albums.vue
 * @Description  : Albums
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-05 16:26:25
-->
<template>
	<div class="pt-14 md:pt-16 pb-32 md:pb-24 w-full bg-[#070709]">
		<!-- 桌面端吸顶标题：与侧栏宽度解耦 -->
		<div class="hidden md:block sticky top-16 z-10 bg-[#070709]/92 backdrop-blur-md surface-chrome-blur border-b border-white/[0.08]">
			<div class="md:container md:mx-auto px-6 py-4">
				<h1 class="text-[#f4f4f6] text-2xl font-bold tracking-tight album-title">
					{{ typeTitle }}
				</h1>
			</div>
		</div>

		<!-- 移动端吸顶标题 -->
		<div class="md:hidden sticky top-14 z-10 bg-black/92 backdrop-blur-md border-b border-white/10 px-4 py-3">
			<h1 class="text-white text-lg font-bold leading-tight">
				{{ typeTitle }}
			</h1>
		</div>

		<div
			v-if="!isLoading"
			class="grid w-full md:container md:mx-auto px-3.5 md:px-6 pt-3.5 md:pt-6"
			:class="type === 'collections' ? 'grid-cols-1 gap-3.5 md:grid-cols-4 md:gap-5' : 'grid-cols-2 gap-3 md:grid-cols-4 md:gap-5'"
		>
			<div v-for="album in albums" :key="album.id" class="min-w-0">
				<router-link :to="{ name: 'playlist', params: { id: album.id } }">
					<AlbumCard
						class="!p-2.5 md:!p-3.5 !basis-auto w-full"
						:name="album.title"
						:cover_url="album.cover"
						max_width="w-full md:max-w-md"
						@click="selectItem(album.id)"
						:useColorThief="false"
						:showPlayButton="true"
						:image-ratio="type === 'collections' ? '' : 'square'"
						:id="album.id"
					></AlbumCard>
				</router-link>
			</div>
		</div>

		<div
			v-else
			class="grid w-full md:container md:mx-auto px-3.5 md:px-6 pt-3.5 md:pt-6"
			:class="type === 'collections' ? 'grid-cols-1 gap-3.5 md:grid-cols-4 md:gap-5' : 'grid-cols-2 gap-3 md:grid-cols-4 md:gap-5'"
		>
			<div v-for="n in 12" :key="n" class="flex flex-col p-2.5 md:p-3.5 rounded-xl bg-[#121216] border border-white/[0.06]">
				<div
					:class="[
						'bg-[#222229] animate-pulse rounded-lg mb-3',
						type === 'collections' ? 'aspect-[32/15]' : 'aspect-square',
					]"
				></div>
				<div class="h-4 bg-[#24242c] animate-pulse rounded w-3/4 mb-1.5"></div>
				<div class="h-3 bg-[#1e1e25] animate-pulse rounded w-1/2"></div>
			</div>
		</div>

		<router-view></router-view>
	</div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { playlists, finals, innerAlbums } from '@/api/index'
import { handlePromise, showError } from '@/utils/index'
import AlbumCard from '@/components/albumcard/AlbumCard.vue'
// TODO: add type
const albums = ref([] as any[])
const isLoading = ref(true)
const router = useRouter()
const route = useRoute()
const type = ref('collections')

// 根据type计算显示的标题
const typeTitle = computed(() => {
	switch (type.value) {
		case 'collections':
			return 'Collections - 月度精选'
		case 'finals':
			return 'Finals - 年终精选'
		case 'albums':
			return 'Albums - 专辑'
		default:
			return 'Albums - 专辑'
	}
})

// 点击专辑
const selectItem = (id: string) => {
	router.push({ name: 'playlist', params: { id } })
}

// 获取数据的函数
const fetchData = async (albumType: string) => {
	isLoading.value = true
	try {
		switch (albumType) {
			case 'collections':
				const [pRes, pErr] = await handlePromise(playlists())
				if (pErr) return showError(pErr)
				albums.value = pRes
				break
			case 'finals':
				const [fRes, fErr] = await handlePromise(finals())
				if (fErr) return showError(fErr)
				albums.value = fRes
				break
			case 'albums':
				const [aRes, aErr] = await handlePromise(innerAlbums())
				if (aErr) return showError(aErr)
				albums.value = aRes
				break
			default:
				break
		}
	} finally {
		isLoading.value = false
	}
}

// 监听路由参数变化
watch(
	() => route.params.type,
	newType => {
		if (newType) {
			type.value = newType as string
			fetchData(type.value)
		}
	}
)

onMounted(async () => {
	type.value = route.params.type as string
	await fetchData(type.value)
})
</script>

<style scoped lang="scss">
.album-title {
	font-family: 'Outfit', sans-serif;
}
</style>
