<!--
 * @Author       : lastshrek
 * @Date         : 2023-09-01 21:16:34
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-02-04 13:13:04
 * @FilePath     : /src/components/navbar/NavBar.vue
 * @Description  : 
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-01 21:16:34
-->
<template>
	<div
		class="fixed top-0 left-0 w-full h-14 md:h-16 z-50 bg-black/95 md:bg-[#0a0a0e]/90 backdrop-blur-md surface-chrome-blur shadow-md border-b border-white/5 md:border-white/[0.07]"
		style="-webkit-app-region: drag"
		@mousedown="handleNavbarDrag"
	>
		<div class="w-full md:container md:mx-auto flex items-center justify-between gap-2 md:gap-0 px-2.5 md:px-4 h-full">
			<!-- navigator button -->
			<div class="flex items-center pl-0 md:pl-20 space-x-0 md:space-x-2 flex-shrink-0" style="-webkit-app-region: no-drag">
				<button
					type="button"
					aria-label="后退"
					class="w-7 h-8 md:w-8 md:h-8 rounded-full inline-flex items-center justify-center text-zinc-300 hover:text-white md:bg-white/[0.05] md:border md:border-white/[0.08] md:hover:bg-white/[0.12] md:hover:border-white/[0.16] active:scale-95 transition-colors desktop-focus"
					@click="go('back')"
				>
					<ChevronLeft class="w-5 h-5 md:w-4 md:h-4" />
				</button>
				<button
					type="button"
					aria-label="前进"
					class="w-7 h-8 md:w-8 md:h-8 rounded-full inline-flex items-center justify-center text-zinc-300 hover:text-white md:bg-white/[0.05] md:border md:border-white/[0.08] md:hover:bg-white/[0.12] md:hover:border-white/[0.16] active:scale-95 transition-colors desktop-focus"
					@click="go('forward')"
				>
					<ChevronRight class="w-5 h-5 md:w-4 md:h-4" />
				</button>
			</div>

			<!-- middle navigator -->
			<div
				class="flex-1 min-w-0 md:w-full md:max-w-md md:mx-auto md:absolute md:left-1/2 md:-translate-x-1/2"
				style="-webkit-app-region: no-drag"
			>
				<div class="relative w-full">
					<div class="w-full h-9 rounded-full bg-[#1A1A1A] md:bg-[#141419] md:border md:border-white/[0.08] md:focus-within:border-white/30 md:focus-within:bg-[#18181f] transition-colors flex items-center">
						<Search class="absolute left-3.5 h-4 w-4 text-zinc-500 shrink-0" />
						<input
							type="text"
							placeholder="Search for songs you want to listen to"
							v-model="searchQuery"
							@keydown.enter="handleSearch"
							class="w-full h-full pl-9 pr-3 md:pr-4 bg-transparent border-none text-xs md:text-sm text-[#f4f4f6] placeholder:text-zinc-500 focus:outline-none focus:ring-0 player-text"
						/>
					</div>
				</div>
			</div>

			<!-- user profile -->
			<div class="relative z-10 flex-shrink-0" style="-webkit-app-region: no-drag">
				<div class="flex items-center space-x-1.5 md:space-x-3">
					<!-- 下载客户端按钮 -->
					<Button
						v-if="!isElectron && officialSiteUrl"
						variant="ghost"
						title="下载客户端"
						class="text-zinc-200 hover:text-white md:hover:bg-white/[0.07] md:border md:border-white/[0.08] md:rounded-full flex items-center gap-1.5 px-2 md:px-3.5 h-8 md:h-8 text-xs"
						@click="downloadClient"
					>
						<Download class="w-3.5 h-3.5" />
						<span class="hidden md:inline">下载客户端</span>
					</Button>

					<!-- 未登录时显示登录按钮 -->
					<Button
						v-if="!isUserExist"
						variant="ghost"
						class="h-8 md:h-8 px-2.5 md:px-4 text-xs font-medium rounded-full bg-white/15 border border-white/40 text-white md:bg-[#f4f4f6] md:border-0 md:text-[#0d0d10] md:hover:bg-white"
						@click="router.push('/login')"
					>
						Login
					</Button>

					<!-- 已登录时显示用户菜单 -->
					<DropdownMenu v-else>
						<DropdownMenuTrigger
							class="flex items-center justify-end cursor-pointer hover:text-white group p-1 md:px-2.5 md:py-1 rounded-full md:bg-white/[0.04] md:border md:border-white/[0.07] md:hover:bg-white/[0.09] md:hover:border-white/[0.14] transition-colors desktop-focus"
						>
							<div class="w-7 h-7 md:w-8 md:h-8 rounded-full overflow-hidden mr-0 md:mr-2 border border-gray-800">
								<template v-if="avatarUrl">
									<img
										:src="avatarUrl"
										alt="Avatar"
										class="w-full h-full object-cover"
										@error="handleAvatarError"
									/>
								</template>
								<template v-else>
									<div class="w-full h-full bg-black/50 flex items-center justify-center">
										<UserCircle2 class="w-5 h-5 text-gray-500" />
									</div>
								</template>
							</div>

							<div class="hidden md:flex flex-col items-end" v-if="isUserExist">
								<p class="text-xs font-semibold text-right text-white album-title">
									{{
										userData.nickname
											? userData.nickname
											: isNeteaseLogin
											? neteaseUser.nickname
											: '欢迎你 ' + formatPhone(userPhone)
									}}
								</p>
								<p
									v-if="userData.intro || (isNeteaseLogin && !userData.intro)"
									class="text-xs text-gray-400 text-right truncate max-w-[150px] player-text"
								>
									{{ userData.intro || (isNeteaseLogin ? neteaseUser.signature : '') }}
								</p>
							</div>
							<ChevronDown
								class="hidden md:block h-4 w-4 text-gray-400 transition-transform duration-200 ml-2"
								:class="{ 'rotate-180': showUserMenu }"
							/>
						</DropdownMenuTrigger>

						<DropdownMenuContent class="w-52 bg-[#141419] border border-white/10 rounded-xl shadow-2xl p-1">
							<!-- 网易云账号信息 -->
							<DropdownMenuLabel v-if="isNeteaseLogin" class="border-b border-white/[0.08] mb-1 pb-2">
								<div class="flex items-center gap-2 text-zinc-400">
									<img :src="NeteaseIcon" alt="网易云账号" class="h-4 w-4 rounded" />
									<span class="text-xs font-medium text-[#f4f4f6] truncate">{{ neteaseUser.nickname }}</span>
								</div>
							</DropdownMenuLabel>
							<DropdownMenuItem
								v-if="isNeteaseLogin"
								class="text-zinc-300 rounded-lg hover:bg-white/[0.08] hover:text-white focus:bg-white/[0.08] focus:text-white cursor-pointer"
								@click="handleNeteaseClick"
							>
								<Link class="h-4 w-4 mr-2" />
								<span>ReLink Netease</span>
							</DropdownMenuItem>

							<!-- 菜单项 -->
							<DropdownMenuItem
								v-if="!isNeteaseLogin"
								class="text-zinc-300 rounded-lg hover:bg-white/[0.08] hover:text-white focus:bg-white/[0.08] focus:text-white cursor-pointer"
								@click="handleNeteaseClick"
							>
								<Link class="h-4 w-4 mr-2" />
								<span>Link Netease</span>
							</DropdownMenuItem>

							<DropdownMenuItem class="text-zinc-300 rounded-lg hover:bg-white/[0.08] hover:text-white focus:bg-white/[0.08] focus:text-white cursor-pointer" @click="handleEditProfile">
								<User class="h-4 w-4 mr-2" />
								<span>Edit Profile</span>
							</DropdownMenuItem>

							<DropdownMenuItem class="text-zinc-300 rounded-lg hover:bg-white/[0.08] hover:text-white focus:bg-white/[0.08] focus:text-white cursor-pointer" @click="handleLogout">
								<LogOut class="h-4 w-4 mr-2" />
								<span>Log Out</span>
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>
		</div>
	</div>

	<!-- 添加确认对话框 -->
	<AlertDialog :open="showLogoutConfirm">
		<AlertDialogContent class="w-[90vw] sm:max-w-[425px] rounded-2xl bg-[#141419] border border-white/10 text-[#f4f4f6]">
			<AlertDialogHeader>
				<AlertDialogTitle class="text-lg font-semibold">确认退出</AlertDialogTitle>
				<AlertDialogDescription class="text-sm text-zinc-400">
					您确定要退出登录吗？退出后需要重新登录才能使用完整功能。
				</AlertDialogDescription>
			</AlertDialogHeader>
			<AlertDialogFooter class="gap-2">
				<AlertDialogCancel
					class="rounded-full bg-transparent border border-white/15 hover:bg-white/[0.08] hover:text-white text-zinc-300"
					@click="showLogoutConfirm = false"
				>
					取消
				</AlertDialogCancel>
				<AlertDialogAction class="rounded-full bg-[#f4f4f6] hover:bg-white text-[#0d0d10] border-0" @click="confirmLogout">
					确认退出
				</AlertDialogAction>
			</AlertDialogFooter>
		</AlertDialogContent>
	</AlertDialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Button } from '@/components/ui/button'
import {
	ChevronRight,
	ChevronLeft,
	ChevronDown,
	User,
	Search,
	Link,
	LogOut,
	UserCircle2,
	Download,
} from 'lucide-vue-next'
import { toast } from '@/components/ui/toast'
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import NeteaseIcon from '@/assets/images/netease.png'
import { emitter } from '@/utils/mitt'
import { isElectron as checkIsElectron } from '@/utils/platform'
import { useAuthStore } from '@/store/modules/auth'
import { env } from '@/config/env'
import type { User as UserType } from '@/interfaces/user'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const neteaseUser = ref({}) as any
const isNeteaseLogin = ref(false)
const searchQuery = ref('')
const showUserMenu = ref(false)
const showQRCode = ref(false)

// 返回前进按钮
const go = (where: string) => {
	if (where === route.path) return

	switch (where) {
		case 'back':
			router.go(-1)
			break
		case 'forward':
			router.go(1)
			break
		case 'login':
			if (isUserExist.value) {
				// 如果已登录，显示二维码
				showQRCode.value = true
			} else {
				// 未登录，跳转到登录页
				router.push({ name: where })
			}
			break
		default:
			break
	}
}

// 修改拖动处理函数
const handleNavbarDrag = (event: MouseEvent) => {
	const target = event.target as HTMLElement
	if (!target.closest('[style*="-webkit-app-region: no-drag"]')) {
		showUserMenu.value = false
	}
}

// 修改生命周期钩子
onMounted(() => {
	if (localStorage.getItem('netease-cookie')) {
		isNeteaseLogin.value = true
		neteaseUser.value = JSON.parse(localStorage.getItem('netease-user') || '{}')
	}

	window.addEventListener('netease-login', ((event: CustomEvent) => {
		const { user } = event.detail
		isNeteaseLogin.value = true
		neteaseUser.value = user
	}) as EventListener)

	window.addEventListener('storage', updateUserData)
	window.addEventListener('user-updated', updateUserData)

	emitter.on('login-success', () => {
		isNeteaseLogin.value = false
		neteaseUser.value = {}
	})
})

onUnmounted(() => {
	window.removeEventListener('netease-login', (() => {}) as EventListener)
	window.removeEventListener('storage', updateUserData)
	window.removeEventListener('user-updated', updateUserData)
	emitter.off('login-success')
})

// 添加格式化手机号的函数
const formatPhone = (phone: string) => {
	if (!phone) return ''
	return `${phone.slice(-4)}`
}

// 修改确认对话框状态
const showLogoutConfirm = ref(false)

// 修改退出登录处理函数
const handleLogout = (event?: MouseEvent) => {
	event?.preventDefault()
	event?.stopPropagation()
	console.log('Opening logout confirm dialog')
	showLogoutConfirm.value = true
	showUserMenu.value = false
}

// 修改确认退出处理函数
const confirmLogout = () => {
	console.log('Confirming logout...')

	auth.logout()

	if (isNeteaseLogin.value) {
		localStorage.removeItem('netease-cookie')
		localStorage.removeItem('netease-user')
	}

	// 重置网易云状态
	isNeteaseLogin.value = false
	neteaseUser.value = {}
	showUserMenu.value = false
	showLogoutConfirm.value = false

	toast({
		title: '退出成功',
		description: '您已成功退出登录',
	})

	router.push('/')
}

// 添加鼠标状态标记
let isMouseInMenu = false

// 鼠标事件处理函数
const handleMouseEnter = () => {
	showUserMenu.value = true
}

const handleMouseLeave = () => {
	setTimeout(() => {
		if (!isMouseInMenu) {
			showUserMenu.value = false
		}
	}, 100)
}

const handleMenuEnter = () => {
	isMouseInMenu = true
}

const handleMenuLeave = () => {
	isMouseInMenu = false
	showUserMenu.value = false
}

// 修改编辑个人资料处理函数
const handleEditProfile = () => {
	showUserMenu.value = false
	router.push('/edit-profile')
}

// 添加鼠标按下处理函数
const handleNeteaseMouseDown = (event: MouseEvent) => {
	event.stopPropagation()
}

// 修改导航函数
const handleNeteaseClick = (event: MouseEvent) => {
	event.preventDefault()
	event.stopPropagation()
	console.log('Netease link clicked')

	showUserMenu.value = false
	nextTick(() => {
		console.log('Attempting navigation')
		router.push('/netease-link')
	})
}

// 添加用户数据响应式引用 — 跟随 auth store
const userData = computed(() => auth.user || {} as UserType)
const isUserExist = computed(() => auth.isLoggedIn)
const userPhone = computed(() => auth.user?.phone || '')
const avatarBroken = ref(false)
const avatarUrl = computed(() => {
	if (avatarBroken.value) return ''
	const raw = auth.user?.avatar
	if (!raw) return ''
	// 兼容历史缓存: 如果被 fileServerUrl 误拼了 data: URI, 提取 data: 之后的部分
	if (raw.includes('data:image') && !raw.startsWith('data:')) {
		const idx = raw.indexOf('data:image')
		return raw.slice(idx)
	}
	if (raw.startsWith('data:') || raw.startsWith('http://') || raw.startsWith('https://')) return raw
	return `data:image/png;base64,${raw}`
})

// 修改更新用户数据的函数
const updateUserData = () => {
	const token = localStorage.getItem('token')
	const user = localStorage.getItem('user')
	try {
		if (token && user) {
			auth.setUser(JSON.parse(user))
		} else {
			auth.logout()
		}
	} catch (error) {
		console.error('Error updating user data:', error)
	}
}

// 添加头像加载错误处理
const handleAvatarError = (e: any) => {
	console.warn('Avatar load failed, falling back to default')
	avatarBroken.value = true
}

// 当用户信息更新时重试头像
watch(() => auth.user, () => { avatarBroken.value = false })

// 搜索回车跳转
const handleSearch = () => {
	const q = searchQuery.value.trim()
	if (q) {
		router.push({ name: 'search', query: { q } })
	}
}

// 创建响应式的 electron 环境检测
const isElectron = ref(checkIsElectron())
const officialSiteUrl = env.officialSiteUrl

// 下载客户端
const downloadClient = () => {
	if (!officialSiteUrl) return
	window.open(officialSiteUrl, '_blank')
}
</script>

<style scoped>
/* 更新搜索框样式 */
:deep(.command) {
	@apply border-none;
}

:deep(.command-input) {
	@apply bg-transparent;
}

:deep(.command-input input) {
	@apply placeholder:text-gray-500;
}

:deep(.command-list) {
	@apply bg-[#1A1A1A] border-t border-gray-800;
}

:deep(.command-group-heading) {
	@apply text-xs font-medium text-gray-400 px-2 py-2;
}

:deep(.command-item) {
	@apply px-2 py-1.5;
}

:deep(.command-item[data-selected='true']) {
	@apply bg-white/5;
}

:deep(.command-empty) {
	@apply p-4 text-sm text-gray-400;
}

/* 移除输入框的默认样式 */
input:focus {
	outline: none;
	box-shadow: none;
}

/* 添加过渡效果 */
.absolute {
	transition: all 0.2s ease;
}

/* 隐藏滚动条但保持功能 */
.overflow-x-auto {
	scrollbar-width: none;
	-ms-overflow-style: none;
}

.overflow-x-auto::-webkit-scrollbar {
	display: none;
}

/* 添加过渡效果 */
.rotate-180 {
	transform: rotate(180deg);
}

/* 添加菜单过渡效果 */
.user-menu {
	@apply relative;
}

.rotate-180 {
	transform: rotate(180deg);
}

/* 确保菜单在其他元素之上 */
.z-50 {
	z-index: 50;
}

/* 添加头像过渡效果 */
.user-menu img {
	transition: all 0.2s ease-in-out;
}

.user-menu:hover img {
	transform: scale(1.05);
}
</style>
