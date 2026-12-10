<template>
	<div
		class="w-full h-full min-h-[224px] md:min-h-0 p-4 md:p-5 rounded-xl bg-[#141418] flex flex-col justify-between"
		aria-busy="true"
		aria-label="加载最新精选合集"
	>
		<!-- 顶部时间徽章与指示器骨架 -->
		<div class="flex items-center justify-between gap-3">
			<Skeleton class="h-6 w-28 rounded-full bg-[#24242a]" />
			<div class="flex items-center gap-1.5">
				<Skeleton class="h-1.5 w-5 rounded-full bg-[#2c2c34]" />
				<Skeleton class="h-1.5 w-1.5 rounded-full bg-[#24242a]" />
				<Skeleton class="h-1.5 w-1.5 rounded-full bg-[#24242a]" />
			</div>
		</div>

		<!-- 底部标题、元信息、按钮与缩略图骨架 -->
		<div class="mt-5 md:mt-6">
			<Skeleton class="h-6 md:h-7 w-2/3 max-w-[220px] rounded-md bg-[#28282f]" />
			<Skeleton class="h-3.5 w-36 mt-1.5 rounded bg-[#222228]" />
			<div class="mt-3 flex items-end justify-between gap-2 md:gap-4">
				<div class="flex items-center gap-2 shrink-0">
					<Skeleton class="h-9 md:h-10 w-24 rounded-full bg-[#2c2c34]" />
					<Skeleton class="h-9 md:h-10 w-9 md:w-10 rounded-full bg-[#24242a]" />
				</div>
				<div class="flex items-end gap-1.5 md:gap-2 shrink-0">
					<Skeleton class="w-11 sm:w-14 md:w-24 lg:w-16 xl:w-28 aspect-[32/15] rounded-md md:rounded-lg bg-[#24242a]" />
					<Skeleton class="w-11 sm:w-14 md:w-24 lg:w-16 xl:w-28 aspect-[32/15] rounded-md md:rounded-lg bg-[#24242a]" />
				</div>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'
</script>
