// src/app/(main)/chats/page.tsx

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle, Package } from 'lucide-react'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import Spinner from '@/components/ui/Spinner'

const STATUS_STYLES: Record<string, string> = {
  PENDING:     'bg-yellow-100 text-yellow-700',
  NEGOTIATING: 'bg-blue-100 text-blue-700',
  AGREED:      'bg-green-100 text-green-700',
  CANCELLED:   'bg-red-100 text-red-700',
  COMPLETED:   'bg-gray-100 text-gray-600',
}

export default function ChatsPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) { router.push('/login'); return }
    api.get('/orders')
      .then((res) => setOrders(res.data.orders))
      .finally(() => setLoading(false))
  }, [isAuthenticated])

  if (loading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <MessageCircle className="h-6 w-6 text-indigo-600" />
        My Chats
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-24 text-gray-400 flex flex-col items-center gap-4">
          <MessageCircle className="h-16 w-16 text-gray-200" />
          <p className="text-lg font-medium text-gray-500">No active chats</p>
          <p className="text-sm">Show interest in a product to start chatting with a seller.</p>
          <button onClick={() => router.push('/dashboard')}
            className="mt-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition">
            Browse Listings
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => {
            const isSeller = order.product.sellerId === user?.id
            const otherParty = isSeller ? order.buyer.username : 'Seller'
            const lastMsg = order.messages?.[0]
            const image = order.product.imageUrls?.[0]

            return (
              <button key={order.id}
                onClick={() => router.push(`/chat/${order.id}`)}
                className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all p-4 flex items-center gap-4 text-left">

                {/* Product image */}
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                  {image
                    ? <img src={image} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-6 w-6 text-gray-300" />
                      </div>
                  }
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="font-semibold text-gray-900 text-sm truncate">
                      {order.product.title}
                    </p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${STATUS_STYLES[order.status]}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">
                    {isSeller ? `Buyer: ${order.buyer.username}` : 'Chat with Seller'}
                  </p>
                  {lastMsg && (
                    <p className="text-xs text-gray-400 truncate">{lastMsg.content}</p>
                  )}
                </div>

                {/* Price */}
                <p className="text-indigo-600 font-bold text-sm flex-shrink-0">
                  €{Number(order.product.price).toLocaleString('nl-NL', { minimumFractionDigits: 2 })}
                </p>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}