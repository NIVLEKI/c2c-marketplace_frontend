// src/app/(main)/products/[id]/page.tsx

'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  MapPin, Eye, ArrowLeft, MessageCircle,
  Tag, Heart, Share2, ChevronLeft, ChevronRight,
  Shield, Zap, Clock
} from 'lucide-react'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import Spinner from '@/components/ui/Spinner'

const CONDITION_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  NEW:      { color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200',  label: '✨ New' },
  LIKE_NEW: { color: 'text-teal-700',    bg: 'bg-teal-50 border-teal-200',        label: '💎 Like New' },
  GOOD:     { color: 'text-blue-700',    bg: 'bg-blue-50 border-blue-200',         label: '👍 Good' },
  FAIR:     { color: 'text-amber-700',   bg: 'bg-amber-50 border-amber-200',       label: '🔶 Fair' },
  POOR:     { color: 'text-red-700',     bg: 'bg-red-50 border-red-200',           label: '⚠ Poor' },
}

const CATEGORY_LABELS: Record<string, string> = {
  ELECTRICALS:    '⚡ Electricals',
  FURNITURE:      '🪑 Furniture',
  MOTOR_VEHICLES: '🚗 Motor Vehicles',
  OTHERS:         '📦 Others',
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()

  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [orderLoading, setOrderLoading] = useState(false)
  const [wishlisted, setWishlisted] = useState(false)
  const [showCopied, setShowCopied] = useState(false)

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
      router.push(`/chat/${res.data.order.id}`)
    } catch (err: any) {
      if (err.response?.data?.orderId) {
        router.push(`/chat/${err.response.data.orderId}`)
      } else if (err.response?.data?.order?.id) {
        router.push(`/chat/${err.response.data.order.id}`)
      }
    } finally {
      setOrderLoading(false)
    }
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    setShowCopied(true)
    setTimeout(() => setShowCopied(false), 2000)
  }

  const nextImage = () =>
    setActiveImage((i) => (i + 1) % product.imageUrls.length)
  const prevImage = () =>
    setActiveImage((i) => (i - 1 + product.imageUrls.length) % product.imageUrls.length)

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-32 gap-4">
      <div className="w-12 h-12 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
      <p className="text-slate-400 text-sm">Loading listing...</p>
    </div>
  )

  if (!product) return null

  const isSeller = user?.id === product.sellerId
  const condition = CONDITION_CONFIG[product.condition] || CONDITION_CONFIG.GOOD
  const hasImages = product.imageUrls?.length > 0

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">

      {/* Back button */}
      <button onClick={() => router.back()}
        className="flex items-center gap-2 text-slate-500 hover:text-violet-600 mb-6 group transition-colors">
        <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center group-hover:border-violet-300 group-hover:bg-violet-50 transition-all shadow-sm">
          <ArrowLeft className="h-4 w-4" />
        </div>
        <span className="text-sm font-medium">Back to listings</span>
      </button>

      <div className="grid lg:grid-cols-2 gap-8">

        {/* ── LEFT: Images ─────────────────────────────── */}
        <div className="flex flex-col gap-3">

          {/* Main image */}
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-slate-100 shadow-card group">
            {hasImages ? (
              <>
                <img
                  src={product.imageUrls[activeImage]}
                  alt={product.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Navigation arrows */}
                {product.imageUrls.length > 1 && (
                  <>
                    <button onClick={prevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white transition-all opacity-0 group-hover:opacity-100">
                      <ChevronLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <button onClick={nextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:bg-white transition-all opacity-0 group-hover:opacity-100">
                      <ChevronRight className="h-5 w-5 text-slate-700" />
                    </button>

                    {/* Dots */}
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {product.imageUrls.map((_: any, i: number) => (
                        <button key={i} onClick={() => setActiveImage(i)}
                          className={`h-1.5 rounded-full transition-all duration-300
                            ${i === activeImage
                              ? 'w-6 bg-white'
                              : 'w-1.5 bg-white/50 hover:bg-white/80'}`} />
                      ))}
                    </div>
                  </>
                )}

                {/* Image counter */}
                {product.imageUrls.length > 1 && (
                  <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full">
                    {activeImage + 1} / {product.imageUrls.length}
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-3">
                <Tag className="h-16 w-16" />
                <span className="text-sm font-medium text-slate-400">No photos yet</span>
              </div>
            )}
          </div>

          {/* Thumbnail strip */}
          {product.imageUrls?.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {product.imageUrls.map((url: string, i: number) => (
                <button key={i} onClick={() => setActiveImage(i)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200
                    ${activeImage === i
                      ? 'border-violet-500 shadow-violet scale-95'
                      : 'border-transparent hover:border-violet-300 opacity-70 hover:opacity-100'}`}>
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: Shield, label: 'Verified Listing' },
              { icon: Zap,    label: 'Instant Chat' },
              { icon: Clock,  label: 'Quick Response' },
            ].map(({ icon: Icon, label }) => (
              <div key={label}
                className="flex flex-col items-center gap-1.5 p-3 bg-violet-50 rounded-2xl border border-violet-100">
                <Icon className="h-4 w-4 text-violet-500" />
                <span className="text-xs font-medium text-violet-700 text-center">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT: Details ────────────────────────────── */}
        <div className="flex flex-col gap-5">

          {/* Header */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-card p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-100 px-3 py-1 rounded-full">
                  {CATEGORY_LABELS[product.category]}
                </span>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${condition.bg} ${condition.color}`}>
                  {condition.label}
                </span>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => setWishlisted(!wishlisted)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all
                    ${wishlisted
                      ? 'bg-red-50 border-red-200 text-red-500'
                      : 'bg-white border-slate-200 text-slate-400 hover:border-red-200 hover:text-red-500'}`}>
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
                <button onClick={handleShare}
                  className="w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-violet-300 hover:text-violet-600 flex items-center justify-center transition-all relative">
                  <Share2 className="h-4 w-4" />
                  {showCopied && (
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-2 py-1 rounded-lg whitespace-nowrap">
                      Copied!
                    </span>
                  )}
                </button>
              </div>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 leading-snug mb-3">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-violet-600">
                Ksh {Number(product.price).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {/* Meta stats */}
            <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-slate-50">
              <span className="flex items-center gap-1.5 text-xs text-slate-400">
                <Eye className="h-3.5 w-3.5" />
                {product.viewCount} views
              </span>
              {product.location && (
                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  {product.location}
                </span>
              )}
              <span className="flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                {new Date(product.createdAt).toLocaleDateString('nl-NL', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-card p-6">
            <h2 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <span className="w-1 h-5 bg-gradient-to-b from-violet-500 to-indigo-500 rounded-full inline-block" />
              Description
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
              {product.description}
            </p>
          </div>

          {/* Seller Card */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-card p-6">
            <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-gradient-to-b from-violet-500 to-indigo-500 rounded-full inline-block" />
              Seller
            </h2>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-white font-bold text-xl shadow-violet flex-shrink-0">
                {product.seller?.username?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900">{product.seller?.username}</p>
                {product.seller?.location && (
                  <p className="text-sm text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3" />
                    {product.seller.location}
                  </p>
                )}
                <p className="text-xs text-slate-400 mt-0.5">
                  Member since {new Date(product.seller?.createdAt).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' })}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                  ● Active
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="sticky bottom-4">
            {!isSeller && product.isAvailable && (
              <button
                onClick={handleShowInterest}
                disabled={orderLoading}
                className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 disabled:opacity-60 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-violet hover:shadow-lg hover:scale-[1.02] active:scale-100 text-base"
              >
                {orderLoading ? (
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <MessageCircle className="h-5 w-5" />
                )}
                {orderLoading ? 'Opening Chat...' : 'Show Interest / Chat with Seller'}
              </button>
            )}

            {!isAuthenticated && (
              <button onClick={() => router.push('/login')}
                className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold py-4 px-6 rounded-2xl transition-all shadow-violet hover:shadow-lg hover:scale-[1.02] active:scale-100 text-base mt-2">
                <MessageCircle className="h-5 w-5" />
                Sign In to Contact Seller
              </button>
            )}

            {isSeller && (
              <div className="w-full flex items-center justify-center gap-2 bg-violet-50 border-2 border-violet-100 text-violet-700 font-semibold py-4 px-6 rounded-2xl text-sm">
                <Shield className="h-4 w-4" />
                This is your listing
              </div>
            )}

            {!product.isAvailable && !isSeller && (
              <div className="w-full flex items-center justify-center bg-slate-100 text-slate-500 font-semibold py-4 rounded-2xl text-sm">
                This item is no longer available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related listings placeholder */}
      <div className="mt-12 pt-8 border-t border-slate-100">
        <h2 className="text-xl font-bold text-slate-900 mb-2">More from the Marketplace</h2>
        <p className="text-slate-400 text-sm mb-6">Browse more listings in {CATEGORY_LABELS[product.category]}</p>
        <button
          onClick={() => router.push(`/dashboard?category=${product.category}`)}
          className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 font-semibold px-6 py-3 rounded-2xl hover:border-violet-300 hover:text-violet-600 transition-all shadow-sm hover:shadow-md">
          Browse {CATEGORY_LABELS[product.category]} →
        </button>
      </div>
    </div>
  )
}