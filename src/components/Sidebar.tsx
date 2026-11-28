'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const menu = [
  { href: '/dashboard', icon: '📊', label: 'Tổng quan' },
  { href: '/dashboard/products', icon: '🎆', label: 'Sản phẩm' },
  { href: '/dashboard/pos', icon: '🛒', label: 'Bán hàng (POS)' },
  { href: '/dashboard/orders', icon: '📋', label: 'Đơn hàng' },
  { href: '/dashboard/warehouse', icon: '🏪', label: 'Kho hàng' },
  { href: '/dashboard/reports', icon: '📈', label: 'Báo cáo' },
  { href: '/dashboard/suppliers', icon: '🚚', label: 'Nhà cung cấp' },
]

export default function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="fixed left-0 top-0 h-full z-40 flex flex-col" style={{width: '240px', background: 'linear-gradient(180deg, #1a0505 0%, #2d0f0f 100%)'}}>
      {/* Logo */}
      <div className="p-5 border-b border-red-900">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎆</span>
          <div>
            <div className="text-white font-bold text-sm leading-tight">PHÁO HOA BQP</div>
            <div className="text-red-400 text-xs">Quản lý nội bộ</div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {menu.map(item => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-5 py-3 text-sm transition-all duration-150"
              style={{
                background: active ? 'rgba(200,16,46,0.3)' : 'transparent',
                color: active ? '#ff8fa3' : '#d1a0a0',
                borderRight: active ? '3px solid #c8102e' : '3px solid transparent',
              }}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-red-900">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{background: '#c8102e'}}>
            {userName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <span className="text-red-200 text-sm truncate">{userName}</span>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left text-red-400 text-xs hover:text-red-200 transition-colors py-1"
        >
          🚪 Đăng xuất
        </button>
      </div>
    </aside>
  )
}
