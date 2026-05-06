// src/app/(main)/dashboard/page.tsx

'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { PlusCircle, PackageOpen } from 'lucide-react'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import ProductCard from '@/components/products/ProductCard'
import FilterBar from '@/components/products/FilterBar'
import Spinner from '@/components/ui/Spinner'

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
  seller: { username: string; avatarUrl?: string }
  _count?: { orders: number }
}

interface Pagination {
  total: number
  page: number
  totalPages: number
  limit: number
}

export default function DashboardPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()

  const [products, setProducts] = useState<Product[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('recent')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(t)
  }, [search])

  // Reset to page 1 on filter change
  useEffect(() => { setPage(1) }, [category, sort, debouncedSearch])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params: Record<string, string> = {
        sort,
        page: String(page),
        limit: '12',
      }
      if (category) params.category = category
      if (debouncedSearch) params.search = debouncedSearch

      const res = await api.get('/products', { params })
      setProducts(res.data.products)
      setPagination(res.data.pagination)
    } catch {
      setError('Failed to load products. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }, [category, sort, debouncedSearch, page])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  return (
    <div className="flex flex-col gap-8">

      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg">
        <div>
          <h1 className="text-3xl font-bold mb-2">Find Great Deals 🛍️</h1>
          <p className="text-indigo-100 text-sm">
            Browse thousands of listings from your community
          </p>
        </div>
        {isAuthenticated && (
          <button
            onClick={() => router.push('/products/new')}
            className="flex items-center gap-2 bg-white text-indigo-600 font-semibold px-6 py-3 rounded-2xl hover:bg-indigo-50 transition shadow-sm whitespace-nowrap"
          >
            <PlusCircle className="h-5 w-5" />
            Sell an Item
          </button>
        )}
      </div>

      {/* Filters */}
      <FilterBar
        activeCategory={category}
        activeSort={sort}
        search={search}
        onCategoryChange={setCategory}
        onSortChange={setSort}
        onSearchChange={setSearch}
      />

      {/* Results count */}
      {pagination && !loading && (
        <p className="text-sm text-gray-500 -mt-4">
          Showing <strong>{products.length}</strong> of{' '}
          <strong>{pagination.total}</strong> listings
          {category && ` in ${category.replace('_', ' ')}`}
          {debouncedSearch && ` matching "${debouncedSearch}"`}
        </p>
      )}

      {/* States */}
      {loading && (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      )}

      {error && (
        <div className="text-center py-20 text-red-500 bg-red-50 rounded-2xl border border-red-100">
          <p className="font-medium">{error}</p>
          <button onClick={fetchProducts}
            className="mt-3 text-sm text-red-600 underline hover:no-underline">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-gray-400 gap-4">
          <PackageOpen className="h-16 w-16 text-gray-200" />
          <p className="text-lg font-medium text-gray-500">No listings found</p>
          <p className="text-sm">
            {category || debouncedSearch
              ? 'Try adjusting your filters or search query.'
              : 'Be the first to post a listing!'}
          </p>
          {isAuthenticated && (
            <button onClick={() => router.push('/products/new')}
              className="mt-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition">
              Post a Listing
            </button>
          )}
        </div>
      )}

      {/* Product Grid */}
      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && !loading && (
        <div className="flex justify-center items-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            ← Previous
          </button>

          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === pagination.totalPages ||
              (p >= page - 1 && p <= page + 1))
            .reduce<(number | string)[]>((acc, p, idx, arr) => {
              if (idx > 0 && (arr[idx - 1] as number) !== p - 1) acc.push('...')
              acc.push(p)
              return acc
            }, [])
            .map((p, i) =>
              p === '...' ? (
                <span key={`ellipsis-${i}`} className="px-2 text-gray-400">…</span>
              ) : (
                <button key={p}
                  onClick={() => setPage(Number(p))}
                  className={`w-9 h-9 rounded-xl text-sm font-medium transition
                    ${page === p
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  {p}
                </button>
              )
            )}

          <button
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages}
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}