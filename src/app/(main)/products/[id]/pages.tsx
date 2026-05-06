// src/app/(main)/products/[id]/page.tsx

'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { MapPin, Eye, ArrowLeft, MessageCircle, Tag } from 'lucide-react'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

const CONDITION_COLORS: Record<string, string> = {
  NEW:      'bg-green-100 text-green-700',
  LIKE_NEW: 'bg-teal-100 text-teal-700',
  GOOD:     'bg-blue-100 text-blue-700',
  FAIR:     'bg-yellow-100 text-yellow-700',
  POOR:     'bg-red-100 text-red-700',
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [orderLoading, setOrderLoading] = useState(false)

  useEffect(() => {
    api.get(`/products/${id}`)
      .then((res) => setProduct(res.data.product))
      .catch(() => router.push('/dashboard'))
      .finally(() => setLoading(false))
  }, [id])

  const handleShowInterest = async () => {
    if (!isAuthenticated) { router.push('/login'); return }
    setOrderLoading(true)
    try {
      const res = await api.post('/orders', { productId: product.id })
      // Navigate to chat — built in Step 6
      router.push(`/chat/${res.data.order.id}`)
    } catch (err: any) {
      if (err.response?.data?.orderId) {
        router.push(`/chat/${err.response.data.orderId}`)
      }
    } finally {
      setOrderLoading(false)
    }
  }

  if (loading) return (
    <div className="flex justify-center py-32"><Spinner size="lg" /></div>
  )

  if (!product) return null

  const isSeller = user?.id === product.sellerId

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-6 transition">
        <ArrowLeft className="h-4 w-4" /> Back to listings
      </button>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">

          {/* Images */}
          <div className="bg-gray-50 p-4 flex flex-col gap-3">
            <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100">
              {product.imageUrls?.length > 0 ? (
                <img src={product.imageUrls[activeImage]} alt={product.title}
                  className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                  <Tag className="h-16 w-16 mb-2" />
                  <span className="text-sm">No image</span>
                </div>
              )}
            </div>
            {/* Thumbnail strip */}
            {product.imageUrls?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.imageUrls.map((url: string, i: number) => (
                  <button key={i} onClick={() => setActiveImage(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition
                      ${activeImage === i ? 'border-indigo-500' : 'border-transparent'}`}>
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl font-bold text-gray-900 leading-snug">{product.title}</h1>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${CONDITION_COLORS[product.condition]}`}>
                {product.condition.replace('_', ' ')}
              </span>
            </div>

            <p className="text-3xl font-bold text-indigo-600">
              €{Number(product.price).toLocaleString('nl-NL', { minimumFractionDigits: 2 })}
            </p>

            <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>

            {/* Meta */}
            <div className="flex flex-wrap gap-3 text-xs text-gray-500">
              {product.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />{product.location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />{product.viewCount} views
              </span>
              <span>{new Date(product.createdAt).toLocaleDateString('nl-NL')}</span>
            </div>

            {/* Seller info */}
            <div className="bg-gray-50 rounded-2xl p-4">
              <p className="text-xs text-gray-400 mb-1">Listed by</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                  {product.seller?.username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-800">{product.seller?.username}</p>
                  {product.seller?.location && (
                    <p className="text-xs text-gray-400">{product.seller.location}</p>
                  )}
                </div>
              </div>
            </div>

            {/* CTA */}
            {!isSeller && product.isAvailable && (
              <Button onClick={handleShowInterest} isLoading={orderLoading} fullWidth>
                <MessageCircle className="h-4 w-4" />
                Show Interest / Order
              </Button>
            )}
            {isSeller && (
              <div className="bg-indigo-50 text-indigo-700 text-sm font-medium text-center py-3 rounded-xl">
                This is your listing
              </div>
            )}
            {!product.isAvailable && (
              <div className="bg-gray-100 text-gray-500 text-sm font-medium text-center py-3 rounded-xl">
                This item is no longer available
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}