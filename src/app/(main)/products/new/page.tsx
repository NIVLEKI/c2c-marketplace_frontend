// src/app/(main)/products/new/page.tsx

'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import {
  Camera, Upload, X, Plus, ArrowLeft,
  Tag, CheckCircle, AlertCircle
} from 'lucide-react'
import api from '@/lib/axios'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

const CATEGORIES = [
  { value: 'ELECTRICALS',    label: 'Electricals',    emoji: '⚡', desc: 'TVs, phones, appliances' },
  { value: 'FURNITURE',      label: 'Furniture',      emoji: '🪑', desc: 'Tables, chairs, sofas' },
  { value: 'MOTOR_VEHICLES', label: 'Motor Vehicles', emoji: '🚗', desc: 'Cars, bikes, parts' },
  { value: 'OTHERS',         label: 'Others',         emoji: '📦', desc: 'Everything else' },
]

const CONDITIONS = [
  { value: 'NEW',      label: 'New',      desc: 'Never used',          color: 'emerald' },
  { value: 'LIKE_NEW', label: 'Like New', desc: 'Barely used',         color: 'teal' },
  { value: 'GOOD',     label: 'Good',     desc: 'Minor wear',          color: 'blue' },
  { value: 'FAIR',     label: 'Fair',     desc: 'Visible wear',        color: 'amber' },
  { value: 'POOR',     label: 'Poor',     desc: 'Heavy wear',          color: 'red' },
]

interface ProductForm {
  title: string
  description: string
  price: string
  category: string
  condition: string
  location: string
}

export default function NewProductPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const [previews, setPreviews] = useState<string[]>([])
  const [files, setFiles] = useState<File[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState(false)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  const { register, handleSubmit, watch, formState: { errors } } = useForm<ProductForm>()
  const selectedCategory = watch('category')
  const selectedCondition = watch('condition')

  if (!isAuthenticated) {
    router.push('/login')
    return null
  }

  const handleFiles = (selected: FileList | null) => {
    if (!selected) return
    const newFiles = Array.from(selected).slice(0, 5 - files.length)
    const newPreviews = newFiles.map((f) => URL.createObjectURL(f))
    setFiles((prev) => [...prev, ...newFiles])
    setPreviews((prev) => [...prev, ...newPreviews])
  }

  const removeImage = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
    setPreviews((prev) => prev.filter((_, i) => i !== index))
  }

  const onSubmit = async (data: ProductForm) => {
    setIsLoading(true)
    setServerError('')
    try {
      const formData = new FormData()
      formData.append('title', data.title)
      formData.append('description', data.description)
      formData.append('price', data.price)
      formData.append('category', data.category)
      formData.append('condition', data.condition)
      formData.append('location', data.location || '')
      files.forEach((file) => formData.append('images', file))

      await api.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      setSuccess(true)
      setTimeout(() => router.push('/dashboard'), 1500)
    } catch (err: any) {
      setServerError(err.response?.data?.message || 'Failed to create listing.')
    } finally {
      setIsLoading(false)
    }
  }

  if (success) return (
    <div className="max-w-md mx-auto flex flex-col items-center justify-center py-24 gap-4 text-center">
      <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center border border-emerald-100">
        <CheckCircle className="h-10 w-10 text-emerald-500" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900">Listing Posted!</h2>
      <p className="text-slate-400">Your item is now live on the marketplace.</p>
      <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin mt-2" />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => router.back()}
          className="w-10 h-10 rounded-2xl bg-white border border-slate-200 flex items-center justify-center hover:border-violet-300 hover:bg-violet-50 transition-all shadow-sm">
          <ArrowLeft className="h-5 w-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Post a Listing</h1>
          <p className="text-slate-400 text-sm">Fill in the details to list your item</p>
        </div>
      </div>

      {/* Progress steps */}
      <div className="flex items-center gap-2 mb-8">
        {['Photos', 'Details', 'Pricing'].map((step, i) => (
          <div key={step} className="flex items-center gap-2 flex-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                {i + 1}
              </div>
              <span className="text-xs font-semibold text-slate-600 hidden sm:block">{step}</span>
            </div>
            {i < 2 && <div className="flex-1 h-px bg-slate-200 mx-2" />}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">

        {/* Error */}
        {serverError && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            {serverError}
          </div>
        )}

        {/* ── SECTION 1: Photos ─────────────────────── */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-card p-6">
          <h2 className="font-bold text-slate-900 mb-1 flex items-center gap-2">
            <span className="w-1 h-5 bg-gradient-to-b from-violet-500 to-indigo-500 rounded-full" />
            Product Photos
            <span className="text-xs font-normal text-slate-400 ml-1">({previews.length}/5)</span>
          </h2>
          <p className="text-xs text-slate-400 mb-4">Add up to 5 photos. First photo is the cover.</p>

          {previews.length > 0 ? (
            <div className="grid grid-cols-3 gap-3">
              {previews.map((src, i) => (
                <div key={i}
                  className={`relative aspect-square rounded-2xl overflow-hidden bg-slate-100 group border-2
                    ${i === 0 ? 'border-violet-400' : 'border-transparent'}`}>
                  <img src={src} alt={`Preview ${i + 1}`}
                    className="w-full h-full object-cover" />
                  {i === 0 && (
                    <div className="absolute bottom-0 left-0 right-0 bg-violet-600/80 text-white text-xs font-semibold text-center py-1">
                      Cover
                    </div>
                  )}
                  <button type="button" onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {previews.length < 5 && (
                <button type="button" onClick={() => galleryInputRef.current?.click()}
                  className="aspect-square rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:border-violet-400 hover:text-violet-500 hover:bg-violet-50 transition-all gap-1">
                  <Plus className="h-6 w-6" />
                  <span className="text-xs font-medium">Add more</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {/* Camera */}
              <button type="button" onClick={() => cameraInputRef.current?.click()}
                className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-violet-200 rounded-2xl hover:border-violet-400 hover:bg-violet-50 transition-all group">
                <div className="w-14 h-14 bg-violet-100 group-hover:bg-violet-200 rounded-2xl flex items-center justify-center transition-colors">
                  <Camera className="h-7 w-7 text-violet-600" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-800">Take Photo</p>
                  <p className="text-xs text-slate-400 mt-0.5">Use your camera</p>
                </div>
              </button>

              {/* Gallery */}
              <button type="button" onClick={() => galleryInputRef.current?.click()}
                className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-slate-200 rounded-2xl hover:border-slate-400 hover:bg-slate-50 transition-all group">
                <div className="w-14 h-14 bg-slate-100 group-hover:bg-slate-200 rounded-2xl flex items-center justify-center transition-colors">
                  <Upload className="h-7 w-7 text-slate-500" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-800">Upload Photo</p>
                  <p className="text-xs text-slate-400 mt-0.5">From your gallery</p>
                </div>
              </button>
            </div>
          )}

          {/* Hidden inputs */}
          <input ref={cameraInputRef} type="file" accept="image/*"
            capture="environment" multiple className="hidden"
            onChange={(e) => handleFiles(e.target.files)} />
          <input ref={galleryInputRef} type="file" accept="image/*"
            multiple className="hidden"
            onChange={(e) => handleFiles(e.target.files)} />
        </div>

        {/* ── SECTION 2: Category ───────────────────── */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-card p-6">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-gradient-to-b from-violet-500 to-indigo-500 rounded-full" />
            Category
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat) => (
              <label key={cat.value} className="cursor-pointer">
                <input type="radio" value={cat.value} className="peer sr-only"
                  {...register('category', { required: 'Please select a category' })} />
                <div className={`p-4 rounded-2xl border-2 transition-all duration-200
                  peer-checked:border-violet-500 peer-checked:bg-violet-50
                  border-slate-200 hover:border-violet-300 hover:bg-violet-50/50`}>
                  <div className="text-2xl mb-2">{cat.emoji}</div>
                  <p className="font-bold text-slate-900 text-sm">{cat.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{cat.desc}</p>
                </div>
              </label>
            ))}
          </div>
          {errors.category && (
            <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" /> {errors.category.message}
            </p>
          )}
        </div>

        {/* ── SECTION 3: Condition ──────────────────── */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-card p-6">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="w-1 h-5 bg-gradient-to-b from-violet-500 to-indigo-500 rounded-full" />
            Condition
          </h2>
          <div className="flex flex-col gap-2">
            {CONDITIONS.map((cond) => (
              <label key={cond.value} className="cursor-pointer">
                <input type="radio" value={cond.value} className="peer sr-only"
                  {...register('condition', { required: 'Please select a condition' })} />
                <div className="flex items-center gap-4 p-3.5 rounded-2xl border-2 border-slate-100 hover:border-violet-300 peer-checked:border-violet-500 peer-checked:bg-violet-50 transition-all duration-200">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0
                    ${cond.color === 'emerald' ? 'bg-emerald-500' :
                      cond.color === 'teal'    ? 'bg-teal-500' :
                      cond.color === 'blue'    ? 'bg-blue-500' :
                      cond.color === 'amber'   ? 'bg-amber-500' : 'bg-red-500'}`} />
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900 text-sm">{cond.label}</p>
                    <p className="text-xs text-slate-400">{cond.desc}</p>
                  </div>
                  <div className="w-5 h-5 rounded-full border-2 border-slate-200 peer-checked:border-violet-500 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-violet-500 hidden peer-checked:block" />
                  </div>
                </div>
              </label>
            ))}
          </div>
          {errors.condition && (
            <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" /> {errors.condition.message}
            </p>
          )}
        </div>

        {/* ── SECTION 4: Details ───────────────────── */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-card p-6 flex flex-col gap-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <span className="w-1 h-5 bg-gradient-to-b from-violet-500 to-indigo-500 rounded-full" />
            Listing Details
          </h2>

          <Input
            label="Title"
            placeholder="e.g. Samsung 55-inch 4K Smart TV — barely used"
            error={errors.title?.message}
            {...register('title', {
              required: 'Title is required',
              minLength: { value: 5, message: 'At least 5 characters' },
            })}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700">Description</label>
            <textarea rows={4} placeholder="Describe your item honestly — specs, reason for selling, any defects..."
              className={`rounded-xl border px-4 py-3 text-sm outline-none transition-all resize-none
                placeholder:text-slate-400 hover:border-slate-300
                focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500
                ${errors.description ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'}`}
              {...register('description', {
                required: 'Description is required',
                minLength: { value: 20, message: 'At least 20 characters' },
              })} />
            {errors.description && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700">Price (Ksh)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-xs">Ksh</span>
                  <input type="number" step="1" min="0" placeholder="0"
                  className={`w-full rounded-xl border pl-8 pr-4 py-2.5 text-sm outline-none transition-all
                    placeholder:text-slate-400 hover:border-slate-300
                    focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500
                    ${errors.price ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'}`}
                  {...register('price', { required: 'Price is required', min: { value: 0, message: 'Must be positive' } })} />
              </div>
              {errors.price && (
                <p className="text-xs text-red-500">{errors.price.message}</p>
              )}
            </div>

            <Input
              label="Location (optional)"
              placeholder="e.g. Rotterdam"
              {...register('location')}
            />
          </div>
        </div>

        {/* Submit */}
        <Button type="submit" isLoading={isLoading} fullWidth size="lg">
          {isLoading ? 'Uploading & Publishing...' : '🚀 Publish Listing'}
        </Button>

        <p className="text-center text-xs text-slate-400 pb-4">
          By posting you agree to our community guidelines. Keep it honest!
        </p>
      </form>
    </div>
  )
}