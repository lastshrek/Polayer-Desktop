/**
 * 本地离线演示音频生成器（22.05kHz 16-bit PCM WAV Blob URL）
 * 零外部 CDN 依赖、零版权风险、确保 <audio> 可真实播放并推进时间轴与神光歌词
 */

const SAMPLE_RATE = 22050
const audioCache = new Map<number, string>()

// 四组柔和的和弦进行（Hz），对应不同演示曲目情绪
const CHORD_SETS: number[][] = [
	[261.63, 329.63, 392.0, 493.88], // Cmaj7（温暖晴朗）
	[220.0, 261.63, 329.63, 392.0], // Am7（深夜独白）
	[174.61, 220.0, 261.63, 329.63], // Fmaj7（霓虹微光）
	[196.0, 246.94, 293.66, 349.23], // G7sus4（清晨星轨）
]

function writeAscii(view: DataView, offset: number, text: string) {
	for (let i = 0; i < text.length; i++) {
		view.setUint8(offset + i, text.charCodeAt(i))
	}
}

export function getDemoAudioUrl(trackId: number, durationSec = 28): string {
	const variant = Math.abs(trackId) % CHORD_SETS.length
	const cacheKey = variant * 1000 + durationSec
	const cached = audioCache.get(cacheKey)
	if (cached) return cached

	const totalSamples = SAMPLE_RATE * durationSec
	const dataByteLength = totalSamples * 2
	const buffer = new ArrayBuffer(44 + dataByteLength)
	const view = new DataView(buffer)

	// RIFF / WAVE Header
	writeAscii(view, 0, 'RIFF')
	view.setUint32(4, 36 + dataByteLength, true)
	writeAscii(view, 8, 'WAVE')
	writeAscii(view, 12, 'fmt ')
	view.setUint32(16, 16, true) // PCM chunk size
	view.setUint16(20, 1, true) // PCM format
	view.setUint16(22, 1, true) // Mono
	view.setUint32(24, SAMPLE_RATE, true)
	view.setUint32(28, SAMPLE_RATE * 2, true)
	view.setUint16(32, 2, true)
	view.setUint16(34, 16, true)
	writeAscii(view, 36, 'data')
	view.setUint32(40, dataByteLength, true)

	const freqs = CHORD_SETS[variant]
	for (let i = 0; i < totalSamples; i++) {
		const t = i / SAMPLE_RATE
		// 两秒温和淡入，末尾两秒温和淡出，叠加轻微呼吸律动
		const fadeIn = Math.min(1, t / 1.5)
		const fadeOut = Math.min(1, (durationSec - t) / 1.8)
		const breath = 0.72 + 0.28 * Math.sin(2 * Math.PI * 0.25 * t)

		let sample = 0
		for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
			const f = freqs[fIdx]
			const weight = fIdx === 0 ? 0.36 : 0.2
			sample += Math.sin(2 * Math.PI * f * t) * weight
		}

		const pcm = Math.max(-1, Math.min(1, sample * fadeIn * fadeOut * breath * 0.28))
		view.setInt16(44 + i * 2, Math.floor(pcm * 32767), true)
	}

	const blob = new Blob([buffer], { type: 'audio/wav' })
	const url = URL.createObjectURL(blob)
	audioCache.set(cacheKey, url)
	return url
}
