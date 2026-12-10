import { createMockState } from './mockData'

let state: ReturnType<typeof createMockState> | null = null
let fmCursor = 0

function getState() {
	if (!state) {
		state = createMockState()
	}
	return state
}

function normalizePath(url: string): string {
	const cleaned = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0]
	return cleaned.startsWith('/') ? cleaned : `/${cleaned}`
}

function syncLikes<T extends { id: number; isLike: boolean }>(list: T[]): T[] {
	const { likedIds } = getState()
	return list.map(item => ({ ...item, isLike: likedIds.has(item.id) }))
}

export async function mockRequest<T = any>(
	method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
	url: string,
	payload?: any
): Promise<T> {
	// 轻量模拟网络异步微延迟，保证加载骨架屏与动画自然过渡
	await new Promise(resolve => setTimeout(resolve, 60))

	const s = getState()
	const path = normalizePath(url)

	// 首页相关接口
	if (method === 'GET' && path === '/v1/playlists/collection/latest') {
		return s.collections as unknown as T
	}
	if (method === 'GET' && path === '/v1/playlists/final/latest') {
		return s.finalPlaylist as unknown as T
	}
	if (method === 'GET' && path === '/v1/playlists/album/latest') {
		return s.albums as unknown as T
	}
	if (method === 'GET' && (path === '/playlists' || path === '/v1/playlists/collection/all')) {
		return s.collections as unknown as T
	}
	if (method === 'GET' && (path === '/playlists/finals' || path === '/v1/playlists/finals')) {
		return [s.finalPlaylist] as unknown as T
	}
	if (method === 'GET' && (path === '/playlists/albums' || path === '/v1/playlists/albums')) {
		return s.albums as unknown as T
	}
	if (method === 'GET' && path === '/playlists/home') {
		return {
			collections: s.collections,
			finals: [s.finalPlaylist],
			albums: s.albums,
			tracks: syncLikes(s.tracks),
		} as unknown as T
	}

	// 站内歌单 / 专辑详情
	if (method === 'GET' && path.startsWith('/playlists/by/')) {
		const id = Number(path.split('/').pop()) || 1
		const allPlaylists = [...s.collections, s.finalPlaylist, ...s.albums]
		const playlist = allPlaylists.find(p => p.id === id) || s.collections[0]
		return {
			playlist,
			tracks: syncLikes(s.tracks),
		} as unknown as T
	}

	// 歌词获取
	if (method === 'GET' && path.startsWith('/v1/lyrics/')) {
		const parts = path.split('/').filter(Boolean)
		const trackId = Number(parts[2]) || 101
		const lrcEntry = s.getLyricsByTrackId(trackId)
		return {
			lrc: lrcEntry.lrc,
			lrc_cn: lrcEntry.lrc_cn,
			isLike: s.likedIds.has(trackId),
		} as unknown as T
	}

	// 私人 FM（单首 Track 对象）
	if (method === 'GET' && path === '/v1/tracks/fm') {
		const track = syncLikes(s.tracks)[fmCursor % s.tracks.length]
		fmCursor++
		return { ...track, playMode: 'fm' } as unknown as T
	}

	// 热门趋势周榜
	if (method === 'GET' && path === '/tracks/topCharts/week') {
		return syncLikes(s.tracks) as unknown as T
	}

	// 用户喜欢的音乐
	if (method === 'GET' && path === '/v1/users/favs') {
		return syncLikes(s.tracks.filter(t => s.likedIds.has(t.id))) as unknown as T
	}

	// 收藏/取消收藏
	if (method === 'POST' && path === '/v1/tracks/like') {
		const id = Number(payload?.id || 0)
		const currentlyLiked = s.likedIds.has(id)
		if (currentlyLiked) {
			s.likedIds.delete(id)
		} else if (id > 0) {
			s.likedIds.add(id)
		}
		return { isLike: !currentlyLiked, liked: !currentlyLiked } as unknown as T
	}

	// 播放次数上报
	if (method === 'POST' && path === '/v1/tracks/play_count') {
		return { ok: true } as unknown as T
	}

	// 搜索
	if (method === 'GET' && path === '/search') {
		const kw = String(payload?.keyword || '').trim().toLowerCase()
		const matched = syncLikes(s.tracks).filter(
			t =>
				!kw ||
				t.name.toLowerCase().includes(kw) ||
				t.artist.toLowerCase().includes(kw) ||
				t.album.toLowerCase().includes(kw)
		)
		return {
			tracks: matched,
			pagination: { total: matched.length, page: 1, totalPages: 1 },
		} as unknown as T
	}

	// 用户自定义歌单
	if (method === 'GET' && path === '/v1/user-playlists') {
		return s.userPlaylists.map(p => ({ id: p.id, title: p.title, count: p.tracks.length })) as unknown as T
	}
	if (method === 'POST' && path === '/v1/user-playlists') {
		const nextId = 900 + s.userPlaylists.length + 1
		const created = { id: nextId, title: String(payload?.title || '新建歌单'), tracks: [] }
		s.userPlaylists.push(created)
		return { id: created.id, title: created.title, count: 0 } as unknown as T
	}
	if (method === 'GET' && /^\/v1\/user-playlists\/\d+$/.test(path)) {
		const pid = Number(path.split('/').pop())
		const found = s.userPlaylists.find(p => p.id === pid) || s.userPlaylists[0]
		return { playlist: { id: found.id, title: found.title }, tracks: syncLikes(found.tracks) } as unknown as T
	}
	if (method === 'DELETE' && /^\/v1\/user-playlists\/\d+$/.test(path)) {
		const pid = Number(path.split('/').pop())
		s.userPlaylists = s.userPlaylists.filter(p => p.id !== pid)
		return { deleted: true } as unknown as T
	}
	if (method === 'POST' && /^\/v1\/user-playlists\/\d+\/tracks$/.test(path)) {
		const pid = Number(path.split('/')[3])
		const found = s.userPlaylists.find(p => p.id === pid)
		const incoming = Array.isArray(payload?.tracks) ? payload.tracks : []
		if (found) {
			for (const tr of incoming) {
				if (!found.tracks.some(x => x.id === tr.id)) {
					found.tracks.push(tr)
				}
			}
		}
		return { added: incoming.length } as unknown as T
	}

	// 网易云演示兜底
	if (method === 'GET' && path === '/netease/toplist') {
		return s.neteaseTopLists as unknown as T
	}
	if (method === 'GET' && path === '/netease/top_album') {
		return s.neteaseTopAlbums as unknown as T
	}
	if (method === 'GET' && (path.startsWith('/netease/toplist/') || path.startsWith('/netease/playlist_detail/'))) {
		return { playlist: s.neteaseTopLists[0], tracks: syncLikes(s.tracks) } as unknown as T
	}
	if (method === 'GET' && path.startsWith('/netease/album/')) {
		return {
			playlist: { ...s.albums[0], type: 'netease-album' },
			tracks: syncLikes(s.tracks.slice(0, 4)),
		} as unknown as T
	}

	// 登录 / 注册离线演示反馈
	if (method === 'POST' && (path === '/users/login' || path === '/users/register')) {
		throw new Error('当前处于离线 Mock 演示模式，如需账号登录请配置 VITE_API_BASE_URL')
	}

	return {} as T
}
