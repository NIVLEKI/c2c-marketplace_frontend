// src/components/products/FilterBar.tsx

'use client'

import { SlidersHorizontal } from 'lucide-react'

const CATEGORIES = [
  { value: '', label: '🏠 All' },
  { value: 'ELECTRICALS', label: '⚡ Electricals' },
  { value: 'FURNITURE', label: '🪑 Furniture' },
  { value: 'MOTOR_VEHICLES', label: '🚗 Motor Vehicles' },
  { value: 'OTHERS', label: '📦 Others' },
]

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'popular', label: 'Most Viewed' },
]

interface FilterBarProps {
  activeCategory: string
  activeSort: string
  search: string
  onCategoryChange: (cat: string) => void
  onSortChange: (sort: string) => void
  onSearchChange: (q: string) => void
}

export default function FilterBar({
  activeCategory, activeSort, search,
  onCategoryChange, onSortChange, onSearchChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-4">

      {/* Search */}
      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="🔍  Search listings..."
        className="w-full rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition"
      />

      {/* Category Pills + Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button key={cat.value}
              onClick={() => onCategoryChange(cat.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border
                ${activeCategory === cat.value
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-gray-400" />
          <select
            value={activeSort}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}