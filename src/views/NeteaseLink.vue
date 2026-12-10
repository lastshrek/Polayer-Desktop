<template>
	<div class="flex flex-col min-h-[100dvh] w-full bg-black md:bg-[#070709] px-4 pt-14 pb-28 md:pt-16 md:pb-20 overflow-y-auto">
		<div class="w-full max-w-md my-auto mx-auto p-5 sm:p-8 bg-[#1A1A1A] md:bg-[#121216] rounded-2xl md:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)] border border-white/[0.08]">
			<h1 class="text-xl sm:text-2xl font-semibold text-[#f4f4f6] text-center tracking-tight mb-2 sm:mb-3 album-title">扫码登录网易云</h1>
			<p class="text-sm text-zinc-400 text-center mb-6 sm:mb-8 player-text">请使用网易云音乐 App 扫码登录</p>

			<div class="flex items-center justify-center">
				<div v-if="isLoading" class="flex items-center justify-center w-52 h-52 sm:w-64 sm:h-64 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
					<Loader2 class="h-8 w-8 animate-spin text-[#f4f4f6]" />
				</div>
				<div v-else class="w-52 h-52 sm:w-64 sm:h-64 bg-[#f4f4f6] p-3 sm:p-4 rounded-2xl">
					<img :src="qrCodeUrl" alt="QR Code" class="w-full h-full object-contain" />
				</div>
			</div>

			<div class="mt-6 sm:mt-8 flex justify-center">
				<Button variant="ghost" class="w-full sm:w-auto h-10 px-6 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08]" @click="handleBack">
					返回
				</Button>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-vue-next'
import { neteaseQrCode, neteaseQrCodeStatus, neteaseLoginStatus } from '@/api'
import { handlePromise } from '@/utils'
import { toast } from '@/utils/toast'

const router = useRouter()
const isLoading = ref(true)
const qrCodeUrl = ref('')
const qrKey = ref('')
let checkStatusInterval: NodeJS.Timer | null = null
let isLoggedIn = false
let isActive = true

const loadQRCode = async () => {
	if (!isActive || isLoggedIn) return
	isLoading.value = true
	try {
		const [res] = await handlePromise(neteaseQrCode())
		if (!res) return
		qrCodeUrl.value = res.qrimg
		qrKey.value = res.key
		startStatusCheck()
	} catch (error) {
		console.error('Failed to load QR code:', error)
	} finally {
		isLoading.value = false
	}
}

const checkLoginStatus = async () => {
	if (!isActive || !qrKey.value) return

	const [res] = await handlePromise(neteaseQrCodeStatus(qrKey.value))
	if (!isActive || !res) return

	console.log('Login status:', res)

	switch (res.code) {
		case 800:
			// 二维码过期，如果已登录则不再刷新
			if (!isActive || isLoggedIn) return
			console.log('QR code expired')
			clearInterval(checkStatusInterval!)
			loadQRCode() // 重新加载二维码
			break
		case 803:
			// 登录成功
			isLoggedIn = true
			console.log('Login successful')
			clearInterval(checkStatusInterval!)
			console.log('res.cookie', res.cookie)
			// 获取登录状态
			const [loginRes] = await handlePromise(neteaseLoginStatus(res.cookie))
			if (!isActive || !loginRes) return
			console.log('Login response:', loginRes)

			try {
				// 保存用户信息和 cookie
				const user = loginRes.profile
				localStorage.setItem('netease-user', JSON.stringify(user))
				localStorage.setItem('netease-cookie', res.cookie)

				// 触发全局事件，通知 navbar 更新
				window.dispatchEvent(
					new CustomEvent('netease-login', {
						detail: {
							user,
							cookie: res.cookie,
						},
					})
				)

				// 显示成功提示
				toast({
					title: '网易云登录成功',
					description: '欢迎使用网易云音乐！',
				})

				// 确保清理定时器
				if (checkStatusInterval) {
					clearInterval(checkStatusInterval)
				}

				// 使用 nextTick 确保状态更新后再跳转
				nextTick(() => {
					router.replace('/') // 使用 replace 而不是 push，这样返回时不会回到登录页
				})
			} catch (error) {
				console.error('Error handling login success:', error)
				toast({
					title: '登录失败',
					description: '处理登录信息时出错，请重试',
					type: 'error',
				})
			}
			break
	}
}

const startStatusCheck = () => {
	if (!isActive) return
	// 清除可能存在的旧定时器
	if (checkStatusInterval) {
		clearInterval(checkStatusInterval)
		checkStatusInterval = null
	}

	// 设置新的定时器，每秒检查一次
	checkStatusInterval = setInterval(checkLoginStatus, 1000)
}

const handleBack = () => {
	if (checkStatusInterval) {
		clearInterval(checkStatusInterval)
	}
	router.back()
}

onMounted(() => {
	isActive = true
	qrCodeUrl.value = ''
	loadQRCode()
})

onUnmounted(() => {
	// 组件卸载时清除定时器
	isActive = false
	if (checkStatusInterval) {
		clearInterval(checkStatusInterval)
		checkStatusInterval = null
	}
})
</script>
