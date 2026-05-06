// src/app/(main)/chats/page.tsx

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MessageCircle, Package, ArrowRight } from 'lucide-react'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import Spinner from '@/components/ui/Spinner'

const STATUS_STYLES: Record<string, string> = {
  PENDING:     'bg-amber-50 text-amber-600 border border-amber-200',
  NEGOTIATING: 'bg-blue-50 text-blue-600 border border-blue-200',
  AGREED:      'bg-emerald-50 text-emerald-600 border border-emerald-200',
  CANCELLED:   'bg-red-50 text-red-600 border border-red-200',
  COMPLETED:   'bg-slate-50 text-slate-600 border border-slate-200',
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

  if (loading) return (
    <div className="flex justify-center py-32"><Spinner size="lg" /></div>
  )

  return (
    <div className="max-w-2xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-md">
          <MessageCircle className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Chats</h1>
          <p className="text-slate-400 text-sm">{orders.length} active conversation{orders.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-24 flex flex-col items-center gap-4 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center">
            <MessageCircle className="h-10 w-10 text-slate-300" />
          </div>
          <div>
            <p className="text-lg font-bold text-slate-700">No chats yet</p>
            <p className="text-slate-400 text-sm mt-1">Show interest in a product to start chatting</p>
          </div>
          <button onClick={() => router.push('/dashboard')}
            className="mt-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-2xl text-sm font-semibold hover:from-violet-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-violet-200">
            Browse Listings
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => {
            const isSeller = order.product.sellerId === user?.id
            const lastMsg = order.messages?.[0]
            const image = order.product.imageUrls?.[0]

            return (
              <button key={order.id}
                onClick={() => router.push(`/chat/${order.id}`)}
                className="w-full bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:shadow-slate-200/50 hover:-translate-y-0.5 transition-all duration-200 p-4 flex items-center gap-4 text-left group">

                {/* Image */}
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-100">
                  {image
                    ? <img src={image} alt="" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center">
                        <Package className="h-6 w-6 text-slate-300" />
                      </div>
                  }
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="font-semibold text-slate-900 text-sm truncate">
                      {order.product.title}
                    </p>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg flex-shrink-0 ${STATUS_STYLES[order.status]}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-1">
                    {isSeller ? `Buyer: ${order.buyer.username}` : 'Chat with Seller'}
                  </p>
                  {lastMsg
                    ? <p className="text-xs text-slate-400 truncate italic">"{lastMsg.content}"</p>
                    : <p className="text-xs text-violet-400 font-medium">Start the conversation →</p>
                  }
                </div>

                {/* Price + Arrow */}
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <p className="text-violet-600 font-bold text-sm">
                   Ksh {Number(order.product.price).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                  </p>
                  <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-violet-500 group-hover:translate-x-0.5 transition-all" />
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}