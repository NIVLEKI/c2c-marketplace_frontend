// src/app/(main)/chat/[orderId]/page.tsx

'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Send, Package } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useSocket } from '@/hooks/useSocket'
import api from '@/lib/axios'
import Spinner from '@/components/ui/Spinner'

interface Message {
  id: string
  content: string
  createdAt: string
  isRead: boolean
  sender: { id: string; username: string; avatarUrl?: string }
}

interface Order {
  id: string
  status: string
  buyerId: string
  product: {
    id: string
    title: string
    imageUrls: string[]
    price: number
    sellerId: string
  }
  buyer: { id: string; username: string; avatarUrl?: string }
}

export default function ChatPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const socket = useSocket()

  const [order, setOrder] = useState<Order | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [typingUser, setTypingUser] = useState('')
  const [isConnected, setIsConnected] = useState(false)

  const bottomRef = useRef<HTMLDivElement>(null)
  const typingTimeout = useRef<NodeJS.Timeout>()

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => { scrollToBottom() }, [messages])

  // Load order info
  useEffect(() => {
    if (!isAuthenticated) { router.push('/login'); return }
    api.get(`/orders/${orderId}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => router.push('/dashboard'))
      .finally(() => setLoading(false))
  }, [orderId, isAuthenticated])

  // Socket setup
  useEffect(() => {
    if (!socket || !orderId) return

    socket.emit('join_room', { orderId })
    setIsConnected(true)

    socket.on('message_history', (history: Message[]) => {
      setMessages(history)
    })

    socket.on('new_message', (message: Message) => {
      setMessages((prev) => {
        const exists = prev.find((m) => m.id === message.id)
        return exists ? prev : [...prev, message]
      })
    })

    socket.on('user_typing', ({ username, isTyping }: any) => {
      if (username !== user?.username) {
        setTypingUser(isTyping ? username : '')
      }
    })

    return () => {
      socket.off('message_history')
      socket.off('new_message')
      socket.off('user_typing')
    }
  }, [socket, orderId, user])

  const sendMessage = () => {
    if (!input.trim() || !socket) return
    socket.emit('send_message', { orderId, content: input.trim() })
    setInput('')
    socket.emit('typing', { orderId, isTyping: false })
  }

  const handleTyping = (value: string) => {
    setInput(value)
    if (!socket) return
    socket.emit('typing', { orderId, isTyping: true })
    clearTimeout(typingTimeout.current)
    typingTimeout.current = setTimeout(() => {
      socket.emit('typing', { orderId, isTyping: false })
    }, 1500)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (loading) return (
    <div className="flex justify-center py-32"><Spinner size="lg" /></div>
  )

  if (!order) return null

  const isSeller = user?.id === order.product.sellerId
  const otherParty = isSeller ? order.buyer : { username: 'Seller' }
  const productImage = order.product.imageUrls?.[0]

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[85vh]">

      {/* Header */}
      <div className="bg-white rounded-t-2xl border border-b-0 border-gray-100 shadow-sm p-4 flex items-center gap-3">
        <button onClick={() => router.back()}
          className="text-gray-400 hover:text-indigo-600 transition">
          <ArrowLeft className="h-5 w-5" />
        </button>

        {/* Product thumb */}
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
          {productImage
            ? <img src={productImage} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center">
                <Package className="h-5 w-5 text-gray-300" />
              </div>
          }
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">{order.product.title}</p>
          <p className="text-xs text-gray-400">
            Chat with <strong>{otherParty.username}</strong>
          </p>
        </div>

        <div className="flex flex-col items-end gap-1">
          <p className="text-indigo-600 font-bold text-sm">
            Ksh {Number(order.product.price).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
          </p>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium
            ${isConnected ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
            {isConnected ? '● Live' : 'Connecting...'}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-gray-50 border border-t-0 border-b-0 border-gray-100 px-4 py-4 flex flex-col gap-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">
              <Send className="h-7 w-7 text-indigo-300" />
            </div>
            <p className="text-sm font-medium text-gray-500">Start the conversation!</p>
            <p className="text-xs text-center text-gray-400 max-w-xs">
              Ask about the item, propose a price, or arrange a meeting.
            </p>
          </div>
        )}

        {messages.map((msg) => {
          const isMe = msg.sender.id === user?.id
          return (
            <div key={msg.id}
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex flex-col max-w-[75%] gap-1 ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && (
                  <span className="text-xs text-gray-400 px-1">{msg.sender.username}</span>
                )}
                <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                  ${isMe
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm shadow-sm'
                  }`}>
                  {msg.content}
                </div>
                <span className="text-xs text-gray-400 px-1">
                  {new Date(msg.createdAt).toLocaleTimeString('nl-NL', {
                    hour: '2-digit', minute: '2-digit',
                  })}
                  {isMe && (
                    <span className="ml-1">{msg.isRead ? '✓✓' : '✓'}</span>
                  )}
                </span>
              </div>
            </div>
          )
        })}

        {/* Typing indicator */}
        {typingUser && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-2.5 shadow-sm">
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-400">{typingUser} is typing</span>
                <span className="flex gap-0.5 ml-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i}
                      className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="bg-white rounded-b-2xl border border-t-0 border-gray-100 shadow-sm p-4">
        <div className="flex gap-3 items-end">
          <textarea
            value={input}
            onChange={(e) => handleTyping(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message… (Enter to send)"
            rows={1}
            className="flex-1 resize-none rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition max-h-32"
            style={{ minHeight: '44px' }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim()}
            className="flex-shrink-0 w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          Press <kbd className="px-1 py-0.5 bg-gray-100 rounded text-gray-500 font-mono text-xs">Enter</kbd> to send,{' '}
          <kbd className="px-1 py-0.5 bg-gray-100 rounded text-gray-500 font-mono text-xs">Shift+Enter</kbd> for new line
        </p>
      </div>
    </div>
  )
}