// frontend/src/hooks/useSocket.ts

import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '@/store/authStore'

let socketInstance: Socket | null = null

export const useSocket = () => {
  const { token } = useAuthStore()
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (!token) return

    if (!socketInstance) {
      socketInstance = io(
        process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000',
        {
          auth: { token },
          transports: ['websocket'],
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
        }
      )
    }

    socketRef.current = socketInstance

    socketInstance.on('connect', () => {
      console.log('✅ Socket connected:', socketInstance?.id)
    })

    socketInstance.on('connect_error', (err) => {
      console.error('Socket error:', err.message)
    })

    return () => {}
  }, [token])

  return socketRef.current
}

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect()
    socketInstance = null
  }
}