<!--
 * @Author       : lastshrek
 * @Date         : 2023-09-05 16:30:59
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-01-25 21:24:09
 * @FilePath     : /src/views/Suggestion.vue
 * @Description  : Suggestions
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-05 16:30:59
-->
<template>
	<div class="pt-14 md:pt-16 pb-32 md:pb-24 w-full bg-black md:bg-[#070709]">
		<!-- 桌面端吸顶标题 -->
		<div class="hidden md:block sticky top-16 z-10 bg-[#070709]/92 backdrop-blur-md surface-chrome-blur border-b border-white/[0.08]">
			<div class="md:container md:mx-auto px-6 py-4">
				<h1 class="text-[#f4f4f6] text-2xl font-bold tracking-tight album-title">建议反馈</h1>
			</div>
		</div>

		<!-- 移动端吸顶标题 -->
		<div class="md:hidden sticky top-14 z-10 bg-black/92 backdrop-blur-md border-b border-white/10 px-4 py-3">
			<h1 class="text-white text-lg font-bold leading-tight album-title">建议反馈</h1>
			<p class="text-gray-400 text-xs mt-0.5 player-text">欢迎提出功能建议或问题反馈</p>
		</div>

		<div class="w-full md:container md:mx-auto px-4 md:px-6 pt-5 md:pt-10 flex flex-col items-center">
			<form @submit.prevent="handleSubmit" class="w-full max-w-2xl md:bg-[#121216] md:border md:border-white/[0.08] md:rounded-2xl md:p-6">
				<div class="space-y-4">
					<div>
						<label class="block text-sm font-medium text-zinc-300 mb-2 player-text">你的建议</label>
						<textarea
							v-model="suggestion"
							rows="6"
							class="w-full rounded-xl bg-[#141418] md:bg-white/[0.04] border border-white/10 text-[#f4f4f6] text-base md:text-sm resize-none p-3.5 focus:outline-none focus:border-white/40 player-text placeholder:text-zinc-500"
							placeholder="请输入你的建议或问题反馈..."
						></textarea>
					</div>
					<div class="flex justify-end">
						<button
							type="submit"
							:disabled="isSubmitting || !suggestion.trim()"
							class="w-full md:w-auto h-11 md:h-10 bg-[#f4f4f6] text-[#0d0d10] px-6 rounded-full hover:bg-white active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 player-text font-semibold desktop-focus"
						>
							<span v-if="isSubmitting">提交中...</span>
							<span v-else>提交反馈</span>
						</button>
					</div>
				</div>
			</form>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from '@/composables/useToast'

const toast = useToast()
const suggestion = ref('')
const isSubmitting = ref(false)

const handleSubmit = async () => {
	if (!suggestion.value.trim()) return

	isSubmitting.value = true
	try {
		// TODO: 实现提交建议的 API 调用
		await new Promise(resolve => setTimeout(resolve, 1000)) // 模拟 API 调用
		toast.success('感谢您的建议！')
		suggestion.value = ''
	} catch (error) {
		toast.error('提交失败，请稍后重试')
	} finally {
		isSubmitting.value = false
	}
}
</script>

<style scoped>
.album-title {
	font-family: 'Outfit', sans-serif;
}

.player-text {
	font-family: 'Inter', sans-serif;
}
</style>
