<template>
	<div class="min-h-[100dvh] md:h-screen w-full pt-14 pb-28 md:pt-16 md:pb-20 px-4 flex flex-col bg-black md:bg-[#070709] overflow-y-auto">
		<Card class="w-full max-w-[420px] my-auto mx-auto border border-gray-800/60 md:border-white/[0.08] bg-[#111114] md:bg-[#121216] backdrop-blur-xl rounded-2xl md:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
			<CardHeader class="pb-4">
				<CardTitle class="text-2xl font-bold text-[#f4f4f6] text-center tracking-tight album-title">PoTunes</CardTitle>
				<CardDescription class="text-zinc-400 text-center player-text">
					{{ activeTab === 'login' ? '登录你的账号' : activeTab === 'register' ? '注册新账号' : '重置登录密码' }}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<!-- Tabs -->
				<div class="flex border-b border-white/[0.08] mb-6">
					<button
						v-for="tab in tabs"
						:key="tab.key"
						type="button"
						class="flex-1 min-h-[40px] pb-2 text-sm font-medium transition-colors desktop-focus"
						:class="activeTab === tab.key ? 'text-[#f4f4f6] border-b-2 border-[#f4f4f6]' : 'text-zinc-500 hover:text-zinc-300'"
						@click="activeTab = tab.key"
					>
						{{ tab.label }}
					</button>
				</div>

				<!-- Error -->
				<div v-if="error" class="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
					{{ error }}
				</div>

				<!-- Login form -->
				<form v-if="activeTab === 'login'" @submit.prevent="handleLogin">
					<div class="space-y-4">
						<div>
							<Label class="text-zinc-200 text-sm">账号或手机号</Label>
							<Input
								v-model="loginForm.account"
								placeholder="请输入用户名或手机号"
								class="mt-1.5 h-11 md:h-10 text-base md:text-sm bg-white/[0.04] border-white/10 text-[#f4f4f6] placeholder:text-zinc-500 focus:border-white/40 focus:ring-0 rounded-xl"
							/>
						</div>
						<div>
							<Label class="text-zinc-200 text-sm">密码</Label>
							<Input
								v-model="loginForm.password"
								type="password"
								placeholder="请输入密码"
								class="mt-1.5 h-11 md:h-10 text-base md:text-sm bg-white/[0.04] border-white/10 text-[#f4f4f6] placeholder:text-zinc-500 focus:border-white/40 focus:ring-0 rounded-xl"
							/>
						</div>
						<Button class="w-full h-11 md:h-10 bg-[#f4f4f6] hover:bg-white text-[#0d0d10] font-semibold rounded-xl md:rounded-full" type="submit" :disabled="isLoading">
							<Loader2 v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
							{{ isLoading ? '登录中...' : '登录' }}
						</Button>
					</div>
				</form>

				<!-- Register form -->
				<form v-if="activeTab === 'register'" @submit.prevent="handleRegister">
					<div class="space-y-4">
						<div>
							<Label class="text-zinc-200 text-sm">用户名</Label>
							<Input
								v-model="registerForm.username"
								placeholder="4-20 位字符"
								class="mt-1.5 h-11 md:h-10 text-base md:text-sm bg-white/[0.04] border-white/10 text-[#f4f4f6] placeholder:text-zinc-500 focus:border-white/40 focus:ring-0 rounded-xl"
							/>
						</div>
						<div>
							<Label class="text-zinc-200 text-sm">密码</Label>
							<Input
								v-model="registerForm.password"
								type="password"
								placeholder="至少 6 位"
								class="mt-1.5 h-11 md:h-10 text-base md:text-sm bg-white/[0.04] border-white/10 text-[#f4f4f6] placeholder:text-zinc-500 focus:border-white/40 focus:ring-0 rounded-xl"
							/>
						</div>
						<div>
							<Label class="text-zinc-200 text-sm">确认密码</Label>
							<Input
								v-model="registerForm.confirmPassword"
								type="password"
								placeholder="再次输入密码"
								class="mt-1.5 h-11 md:h-10 text-base md:text-sm bg-white/[0.04] border-white/10 text-[#f4f4f6] placeholder:text-zinc-500 focus:border-white/40 focus:ring-0 rounded-xl"
							/>
						</div>
						<div class="flex items-center gap-2">
							<input
								id="bindPhone"
								type="checkbox"
								v-model="registerForm.bindPhone"
								class="rounded border-white/20 bg-white/5 text-white focus:ring-white"
							/>
							<Label for="bindPhone" class="text-zinc-400 text-sm cursor-pointer">绑定已有手机号</Label>
						</div>
						<div v-if="registerForm.bindPhone">
							<Label class="text-zinc-200 text-sm">原手机号</Label>
							<Input
								v-model="registerForm.oldPhone"
								placeholder="请输入手机号"
								class="mt-1.5 h-11 md:h-10 text-base md:text-sm bg-white/[0.04] border-white/10 text-[#f4f4f6] placeholder:text-zinc-500 focus:border-white/40 focus:ring-0 rounded-xl"
							/>
						</div>
						<Button class="w-full h-11 md:h-10 bg-[#f4f4f6] hover:bg-white text-[#0d0d10] font-semibold rounded-xl md:rounded-full" type="submit" :disabled="isLoading">
							<Loader2 v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
							{{ isLoading ? '注册中...' : '创建账号' }}
						</Button>
					</div>
				</form>

				<!-- Forgot password form -->
				<form v-if="activeTab === 'forgot'" @submit.prevent="handleResetPassword">
					<div class="space-y-4">
						<div>
							<Label class="text-zinc-200 text-sm">手机号</Label>
							<Input
								v-model="forgotForm.phone"
								placeholder="请输入已注册的手机号"
								class="mt-1.5 h-11 md:h-10 text-base md:text-sm bg-white/[0.04] border-white/10 text-[#f4f4f6] placeholder:text-zinc-500 focus:border-white/40 focus:ring-0 rounded-xl"
							/>
						</div>
						<div>
							<Label class="text-zinc-200 text-sm">新密码</Label>
							<Input
								v-model="forgotForm.password"
								type="password"
								placeholder="至少 6 位"
								class="mt-1.5 h-11 md:h-10 text-base md:text-sm bg-white/[0.04] border-white/10 text-[#f4f4f6] placeholder:text-zinc-500 focus:border-white/40 focus:ring-0 rounded-xl"
							/>
						</div>
						<div>
							<Label class="text-zinc-200 text-sm">确认新密码</Label>
							<Input
								v-model="forgotForm.confirmPassword"
								type="password"
								placeholder="再次输入新密码"
								class="mt-1.5 h-11 md:h-10 text-base md:text-sm bg-white/[0.04] border-white/10 text-[#f4f4f6] placeholder:text-zinc-500 focus:border-white/40 focus:ring-0 rounded-xl"
							/>
						</div>
						<Button class="w-full h-11 md:h-10 bg-[#f4f4f6] hover:bg-white text-[#0d0d10] font-semibold rounded-xl md:rounded-full" type="submit" :disabled="isLoading">
							<Loader2 v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
							{{ isLoading ? '重置中...' : '重置密码' }}
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	</div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2 } from 'lucide-vue-next'
import { useToast } from '@/composables/useToast'
import { resetPassword } from '@/api'
import { useAuthStore } from '@/store/modules/auth'
import { sha256 } from '@/utils/crypto'

const router = useRouter()
const toast = useToast()
const auth = useAuthStore()

const tabs = [
	{ key: 'login', label: '登录' },
	{ key: 'register', label: '注册' },
	{ key: 'forgot', label: '重置密码' },
]
const activeTab = ref('login')
const isLoading = ref(false)
const error = ref('')

const loginForm = reactive({ account: '', password: '' })
const registerForm = reactive({ username: '', password: '', confirmPassword: '', bindPhone: false, oldPhone: '' })
const forgotForm = reactive({ phone: '', password: '', confirmPassword: '' })

const handleLogin = async () => {
	error.value = ''
	const { account, password } = loginForm
	if (!account) { error.value = '请输入用户名或手机号'; return }
	if (!password) { error.value = '请输入密码'; return }
	isLoading.value = true
	try {
		await auth.login(account, password)
		toast.success('欢迎回来！')
		router.push('/')
	} catch (e: any) {
		error.value = e?.message || '登录失败，请检查账号或密码'
	} finally {
		isLoading.value = false
	}
}

const handleRegister = async () => {
	error.value = ''
	const { username, password, confirmPassword, bindPhone, oldPhone } = registerForm
	if (!username || username.length < 4 || username.length > 20) {
		error.value = '用户名长度需为 4-20 位'; return
	}
	if (password.length < 6) { error.value = '密码长度至少为 6 位'; return }
	if (password !== confirmPassword) { error.value = '两次输入的密码不一致'; return }
	if (bindPhone && !oldPhone) { error.value = '请输入需要绑定的手机号'; return }
	isLoading.value = true
	try {
		await auth.register(username, password, bindPhone ? oldPhone : undefined)
		toast.success('账号创建成功！')
		router.push('/')
	} catch (e: any) {
		error.value = e?.message || '注册失败，请稍后重试'
	} finally {
		isLoading.value = false
	}
}

const handleResetPassword = async () => {
	error.value = ''
	const { phone, password, confirmPassword } = forgotForm
	if (!phone) { error.value = '请输入已注册的手机号'; return }
	if (password.length < 6) { error.value = '新密码长度至少为 6 位'; return }
	if (password !== confirmPassword) { error.value = '两次输入的密码不一致'; return }
	isLoading.value = true
	try {
		const hashed = await sha256(password)
		await resetPassword(phone, hashed)
		toast.success('密码重置成功，请登录')
		activeTab.value = 'login'
		forgotForm.password = ''
		forgotForm.confirmPassword = ''
	} catch (e: any) {
		error.value = e?.message || '重置密码失败'
	} finally {
		isLoading.value = false
	}
}
</script>
