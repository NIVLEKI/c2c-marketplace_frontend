// src/components/products/ProductCard.tsx

'use client'

import Link from 'next/link'
import { MapPin, Eye, Tag } from 'lucide-react'

interface Product {
  id: string
  title: string
  price: number
  category: string
  condition: string
  imageUrls: string[]
  location?: string
  viewCount: number
  createdAt: string
  seller: {
    username: string
    avatarUrl?: string
  }
  _count?: { orders: number }
}

const CATEGORY_LABELS: Record<string, string> = {
  ELECTRICALS:    '⚡ Electricals',
  FURNITURE:      '🪑 Furniture',
  MOTOR_VEHICLES: '🚗 Motor Vehicles',
  OTHERS:         '📦 Others',
}

const CONDITION_COLORS: Record<string, string> = {
  NEW:      'bg-green-100 text-green-700',
  LIKE_NEW: 'bg-teal-100 text-teal-700',
  GOOD:     'bg-blue-100 text-blue-700',
  FAIR:     'bg-yellow-100 text-yellow-700',
  POOR:     'bg-red-100 text-red-700',
}

export default function ProductCard({ product }: { product: Product }) {
  const image = product.imageUrls?.[0]

  return (
    <Link href={`/products/${product.id}`}
      className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">

      {/* Image */}
      <div className="aspect-square bg-gray-100 overflow-hidden relative">
        {image ? (
          <img src={image} alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
            <Tag className="h-10 w-10 mb-2" />
            <span className="text-xs">No image</span>
          </div>
        )}
        {/* Condition badge */}
        <span className={`absolute top-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full ${CONDITION_COLORS[product.condition] || 'bg-gray-100 text-gray-600'}`}>
          {product.condition.replace('_', ' ')}
        </span>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <p className="text-xs text-indigo-600 font-medium">
          {CATEGORY_LABELS[product.category] || product.category}
        </p>
        <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors">
          {product.title}
        </h3>
        <p className="text-lg font-bold text-gray-900 mt-auto">
          Ksh {Number(product.price).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
        </p>

        {/* Meta */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-50">
          <div className="flex items-center gap-1 text-xs text-gray-400">
            {product.location && (
              <>
                <MapPin className="h-3 w-3" />
                <span className="truncate max-w-[80px]">{product.location}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Eye className="h-3 w-3" />
            <span>{product.viewCount}</span>
          </div>
        </div>

        <p className="text-xs text-gray-400">by {product.seller?.username}</p>
      </div>
    </Link>
  )
}