import { ref, onUnmounted } from 'vue'
import { io, Socket } from 'socket.io-client'
import { usePlayerStore } from '@/store/modules/player'
import { emitter } from '@/utils/mitt'
import { env } from '@/config/env'

let socket: Socket | null = null
let reconnectTimer: ReturnType<typeof setTimeout> | null = null

export function useLikeSync() {
  const connected = ref(false)
  const playerStore = usePlayerStore()

  function connect() {
    const token = localStorage.getItem('token')
    if (env.isMockMode || !env.wsUrl || !token || socket?.connected) return

    socket = io(`${env.wsUrl}/ws/likes`, {
      query: { token },
      transports: ['websocket'],
      reconnection: false,
    })

    socket.on('connect', () => {
      connected.value = true
    })

    socket.on('like-update', (data: { trackId: number; nId: number; liked: boolean }) => {
      const current = playerStore.currentTrack
      if (current && Number(data.trackId) === Number(current.id) && Number(data.nId) === Number(current.nId)) {
        playerStore.updateLikeStatus(data.liked)
      }
      emitter.emit('like-update', data)
    })

    socket.on('disconnect', () => {
      connected.value = false
      scheduleReconnect()
    })

    socket.on('connect_error', () => {
      connected.value = false
      scheduleReconnect()
    })
  }

  function scheduleReconnect() {
    if (reconnectTimer) return
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null
      if (!socket?.connected) {
        connect()
      }
    }, 5000)
  }

  function disconnect() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    if (socket) {
      socket.removeAllListeners()
      socket.disconnect()
      socket = null
    }
    connected.value = false
  }

  onUnmounted(() => {
    disconnect()
  })

  return { connected, connect, disconnect }
}
