<!--
 * @Author       : lastshrek
 * @Date         : 2023-09-02 19:21:07
 * @LastEditors  : lastshrek
 * @LastEditTime : 2023-09-12 20:47:14
 * @FilePath     : /src/components/headertitle/HeaderTitle.vue
 * @Description  : HeaderTitle
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-02 19:21:07
-->
<template>
	<div class="mt-6 mb-2 flex items-center justify-between">
		<h2 class="text-lg font-semibold text-[#f4f4f6] tracking-tight album-title">{{ title }}</h2>
		<span class="text-zinc-400 text-xs hover:text-white transition-colors cursor-pointer" v-show="showmore">查看更多</span>
	</div>
</template>

<script setup lang="ts">
defineProps({
	title: String,
	showmore: {
		type: Boolean,
		default: true,
	},
})
</script>

<style scoped></style>
