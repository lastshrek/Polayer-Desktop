import type { Track } from '@/interfaces/track'
import type { Playlist } from '@/interfaces/collection'
import type { NeteaseAlbum } from '@/interfaces/netease_album'
import { getDemoAudioUrl } from './demoAudio'
import { getDemoCoverUrl } from './demoCovers'

export interface MockLyricsEntry {
	lrc: string
	lrc_cn: string
}

const DEMO_LRC_TEMPLATES: MockLyricsEntry[] = [
	{
		lrc: [
			'[00:00.00] Midnight Horizon (Demo)',
			'[00:02.50] City lights drift across the glass',
			'[00:06.00] Soft neon echoes in the quiet room',
			'[00:10.00] Hold the rhythm till the morning comes',
			'[00:14.00] Every colour breathes inside the sound',
			'[00:18.50] Floating softly through the crimson haze',
			'[00:23.00] This quiet melody stays with us',
		].join('\n'),
		lrc_cn: [
			'[00:00.00] 午夜地平线（演示曲目）',
			'[00:02.50] 城市灯火缓缓掠过窗沿',
			'[00:06.00] 柔和霓虹在静谧夜色中回响',
			'[00:10.00] 守住这份节拍直到晨光微亮',
			'[00:14.00] 每一束色彩都在旋律里呼吸流动',
			'[00:18.50] 轻盈穿行于绯红暮色光影之间',
			'[00:23.00] 这段安静的旋律会一直陪着我们',
		].join('\n'),
	},
	{
		lrc: [
			'[00:00.00] Velvet Resonance (Demo)',
			'[00:02.50] Warm synth waves paint the obsidian sky',
			'[00:06.20] No noise outside, just stereo light',
			'[00:10.20] Watch the comet trace across the bar',
			'[00:14.20] Breathing slowly with the bassline glow',
			'[00:18.50] Every word illuminates the stage',
			'[00:23.00] Stay in the moment, let the music play',
		].join('\n'),
		lrc_cn: [
			'[00:00.00] 丝绒共鸣（演示曲目）',
			'[00:02.50] 温润合成器声浪染亮深邃夜空',
			'[00:06.20] 喧嚣褪去，只剩立体光影随行',
			'[00:10.20] 看彗星尾迹沿着进度条缓缓前行',
			'[00:14.20] 随着低音律动一起舒缓呼吸',
			'[00:18.50] 每个音节都在舞台中央点亮微光',
			'[00:23.00] 停驻此刻，任音乐悄然流淌',
		].join('\n'),
	},
	{
		lrc: [
			'[00:00.00] Deep Teal Echo (Demo)',
			'[00:02.50] 海风穿过寂静的玻璃走廊',
			'[00:06.00] 雨滴敲打着深夜的黑胶唱盘',
			'[00:10.00] 在微弱的星光下轻轻哼唱',
			'[00:14.00] 所有思绪随着弦乐渐渐沉淀',
			'[00:18.50] 直到天际泛起一抹浅蓝微曦',
			'[00:23.00] 留住这首属于午夜的温柔回声',
		].join('\n'),
		lrc_cn: '',
	},
]

function makeTrack(
	id: number,
	name: string,
	artist: string,
	album: string,
	playlistId: number,
	coverIndex: number,
	lrcIndex: number
): Track {
	const artistId = 9000 + (id % 5)
	const albumId = 8000 + playlistId
	return {
		id,
		nId: 100000 + id,
		name,
		artist,
		album,
		original_album: album,
		original_album_id: albumId,
		playlist_id: playlistId,
		cover_url: getDemoCoverUrl(coverIndex),
		url: getDemoAudioUrl(id, 28),
		duration: 28000,
		mv: 0,
		type: 'potunes',
		ar: [
			{
				id: artistId,
				name: artist,
				alias: [],
				trans: null,
				picUrl: getDemoCoverUrl(coverIndex),
				fansGroup: null,
			},
		],
		isLike: id % 2 === 1,
		playMode: 'sequence',
	}
}

export function createMockState() {
	const tracks: Track[] = [
		makeTrack(101, 'Midnight Horizon (Demo)', 'Luna & Atlas', 'Demo Collection · Crimson', 1, 0, 0),
		makeTrack(102, 'Velvet Resonance (Demo)', 'Mira Studio', 'Demo Collection · Crimson', 1, 1, 1),
		makeTrack(103, 'Deep Teal Echo (Demo)', '泊岸信号', 'Demo Collection · Teal', 2, 2, 2),
		makeTrack(104, 'Amber Afterglow (Demo)', 'Sora & Kaito', 'Demo Collection · Amber', 3, 3, 0),
		makeTrack(105, 'Starlight Drift (Demo)', 'Nocturne Collective', '2026 年终演示精选', 4, 4, 1),
		makeTrack(106, 'Spring Breeze Prelude (Demo)', 'Nora Lin', 'Emerald Session', 5, 5, 2),
	]

	const collections: Playlist[] = [
		{
			id: 1,
			nId: 1,
			title: 'Demo Collection · Vol.01',
			type: 'collection',
			cover: getDemoCoverUrl(0, 'VOL.01 CRIMSON'),
			is_ready: true,
			count: 4,
			content: '开源离线演示月度精选：内置本地合成和弦与双语 LRC 歌词，用于体验完整播放控制与神光歌词舞台。',
			updated_at: '2026-12-01',
			duration: 112,
		},
		{
			id: 2,
			nId: 2,
			title: 'Demo Collection · Vol.02',
			type: 'collection',
			cover: getDemoCoverUrl(2, 'VOL.02 TEAL'),
			is_ready: true,
			count: 3,
			content: '开源离线演示曲库第二期：深海青碧主题取色示例。',
			updated_at: '2026-11-15',
			duration: 84,
		},
		{
			id: 3,
			nId: 3,
			title: 'Demo Collection · Vol.03',
			type: 'collection',
			cover: getDemoCoverUrl(3, 'VOL.03 AMBER'),
			is_ready: true,
			count: 3,
			content: '开源离线演示曲库第三期：琥珀暖阳氛围音景。',
			updated_at: '2026-10-20',
			duration: 84,
		},
	]

	const finalPlaylist: Playlist = {
		id: 4,
		nId: 4,
		title: '2026 年终演示精选 (Demo Final)',
		type: 'final',
		cover: getDemoCoverUrl(4, 'FINAL 2026'),
		is_ready: true,
		count: 4,
		content: '年终精选集合离线演示示例。',
		updated_at: '2026-12-08',
		duration: 112,
	}

	const albums: Playlist[] = [
		{
			id: 5,
			nId: 5,
			title: 'Emerald Session (Demo Album)',
			type: 'album',
			cover: getDemoCoverUrl(5, 'EMERALD'),
			is_ready: true,
			count: 3,
			content: '本地示例专辑，用于验证专辑列表、详情页与 ColorThief 背景取色。',
			updated_at: '2026-11-01',
			duration: 84,
		},
		{
			id: 6,
			nId: 6,
			title: 'Neon Magenta Tapes',
			type: 'album',
			cover: getDemoCoverUrl(1, 'MAGENTA'),
			is_ready: true,
			count: 3,
			content: '品红霓虹电子合成示例专辑。',
			updated_at: '2026-10-12',
			duration: 84,
		},
	]

	const neteaseTopLists: Playlist[] = [
		{
			id: 7,
			nId: 3778678,
			title: 'Demo 热门榜',
			type: 'netease-playlist',
			cover: getDemoCoverUrl(0, 'HOT CHARTS'),
			is_ready: true,
			count: 6,
			content: '离线演示榜单（无需真实接口与登录凭证）。',
			updated_at: '2026-12-09',
		},
	]

	const neteaseTopAlbums: NeteaseAlbum[] = [
		{
			id: 8001,
			name: 'Crimson Horizon (Demo)',
			type: '专辑',
			picUrl: getDemoCoverUrl(0, 'CRIMSON'),
			artist: { id: 9001, name: 'Luna & Atlas' },
			artists: [{ id: 9001, name: 'Luna & Atlas' }],
			company: 'PoTunes Open Demo',
			publishTime: Date.now() - 86400000 * 14,
			size: 4,
		},
		{
			id: 8002,
			name: 'Velvet Pulse (Demo)',
			type: '专辑',
			picUrl: getDemoCoverUrl(1, 'VELVET'),
			artist: { id: 9002, name: 'Mira Studio' },
			artists: [{ id: 9002, name: 'Mira Studio' }],
			company: 'PoTunes Open Demo',
			publishTime: Date.now() - 86400000 * 30,
			size: 4,
		},
	]

	const userPlaylists = [
		{
			id: 901,
			title: '离线示例歌单',
			tracks: [tracks[0], tracks[1], tracks[4]],
		},
	]

	const likedIds = new Set<number>(tracks.filter(t => t.isLike).map(t => t.id))

	function getLyricsByTrackId(trackId: number): MockLyricsEntry {
		const idx = Math.abs(trackId) % DEMO_LRC_TEMPLATES.length
		return DEMO_LRC_TEMPLATES[idx]
	}

	return {
		tracks,
		collections,
		finalPlaylist,
		albums,
		neteaseTopLists,
		neteaseTopAlbums,
		userPlaylists,
		likedIds,
		getLyricsByTrackId,
	}
}
