'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { ShoppingBag, LogOut, PlusCircle, MessageCircle, User } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-violet-200 transition-shadow">
              <ShoppingBag className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">
              Market<span className="text-violet-600">Place</span>
            </span>
          </Link>

          {/* Nav Actions */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link href="/products/new"
                  className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all shadow-md hover:shadow-violet-200 hover:scale-105 active:scale-100">
                  <PlusCircle className="h-4 w-4" />
                  <span className="hidden sm:block">Sell Item</span>
                </Link>

                <Link href="/chats"
                  className={`flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-xl transition-all
                    ${pathname === '/chats'
                      ? 'bg-violet-50 text-violet-600'
                      : 'text-slate-600 hover:text-violet-600 hover:bg-slate-100'}`}>
                  <MessageCircle className="h-4 w-4" />
                  <span className="hidden sm:block">Chats</span>
                </Link>

                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center text-violet-700 font-bold text-sm border border-violet-200">
                    {user?.username?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-slate-700 hidden sm:block">
                    {user?.username}
                  </span>
                </div>

                <button onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-500 hover:bg-red-50 px-3 py-2 rounded-xl transition-all">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:block">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/login"
                  className="text-sm font-medium text-slate-600 hover:text-violet-600 px-4 py-2 rounded-xl hover:bg-slate-100 transition-all">
                  Sign In
                </Link>
                <Link href="/register"
                  className="text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 px-4 py-2 rounded-xl transition-all shadow-md hover:shadow-violet-200">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}