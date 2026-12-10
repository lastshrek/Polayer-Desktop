/*
 * @Author       : lastshrek
 * @Date         : 2023-09-02 15:51:57
 * @LastEditors  : lastshrek
 * @LastEditTime : 2025-02-04 12:49:28
 * @FilePath     : /src/router/index.ts
 * @Description  : router
 * Copyright 2023 lastshrek, All Rights Reserved.
 * 2023-09-02 15:51:57
 */
import { nextTick } from 'vue'
import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'
import Home from '@/views/Home.vue'
import Playlist from '@/views/Playlist.vue'
import Favourites from '@/views/Favourites.vue'
import Albums from '@/views/Albums.vue'
import Trends from '@/views/Trends.vue'
import Suggestion from '@/views/Suggestion.vue'
import Artist from '@/views/Artist.vue'
import Login from '@/views/Login.vue'
import NeteaseLink from '@/views/NeteaseLink.vue'
import EditProfile from '@/views/EditProfile.vue'
import History from '@/views/History.vue'
import Search from '@/views/Search.vue'
import UserPlaylistDetail from '@/views/UserPlaylistDetail.vue'
const routes: Array<RouteRecordRaw> = [
	{
		path: '/',
		name: 'home',
		component: Home,
		meta: {
			keepAlive: true,
			title: '首页',
			requiresAuth: false,
		},
	},
	{
		path: '/playlist/:id',
		name: 'playlist',
		component: Playlist,
		meta: {
			keepAlive: false,
		},
	},
	{
		path: '/netease-playlist/:id',
		name: 'netease-playlist',
		component: Playlist,
	},
	{
		path: '/netease-daily/:id',
		name: 'netease-daily',
		component: Playlist,
	},
	{
		path: '/netease-likelist',
		name: 'netease-likelist',
		component: Playlist,
	},
	{
		path: '/netease-daily-tracks',
		name: 'netease-daily-tracks',
		component: Playlist,
	},
	{
		path: '/netease-album/:id',
		name: 'netease-album',
		component: Playlist,
	},
	{
		path: '/favourites',
		name: 'favourites',
		component: Favourites,
		meta: { keepAlive: false },
	},
	{
		path: '/albums/:type',
		name: 'albums',
		component: Albums,
		props: true,
	},
	{
		path: '/trends',
		name: 'trends',
		component: Trends,
		meta: { keepAlive: false },
	},
	{
		path: '/feature',
		name: 'feature',
		component: Suggestion,
		meta: { keepAlive: true },
	},
	{
		path: '/artist/:id',
		name: 'artist',
		component: Artist,
	},
	{
		path: '/login',
		name: 'login',
		component: Login,
		meta: { keepAlive: true },
	},
	{
		path: '/netease-link',
		name: 'netease-link',
		component: NeteaseLink,
		meta: { keepAlive: false },
	},
	{
		path: '/edit-profile',
		name: 'edit-profile',
		component: EditProfile,
		meta: { keepAlive: false },
	},
	{
		path: '/history',
		name: 'history',
		component: History,
		meta: { keepAlive: false },
	},
	{
		path: '/search',
		name: 'search',
		component: Search,
		meta: { keepAlive: false },
	},
	{
		path: '/user-playlist/:id',
		name: 'user-playlist-detail',
		component: UserPlaylistDetail,
		meta: { keepAlive: false },
	},
]

const router = createRouter({
	history: createWebHashHistory(),
	routes,
})

router.beforeEach((to, _from, next) => {
	next()
})

const resetScrollPosition = () => {
	document.querySelectorAll('#app').forEach(el => {
		el.scrollTop = 0
	})
	document.documentElement.scrollTop = 0
	document.body.scrollTop = 0
	window.scrollTo(0, 0)
}

router.afterEach((to, from) => {
	if (to.fullPath === from.fullPath) return
	resetScrollPosition()
	nextTick(() => {
		resetScrollPosition()
	})
})

router.onError(err => {
	if (err.name !== 'NavigationDuplicated') {
		console.error('Router error:', err)
	}
})

export default router
