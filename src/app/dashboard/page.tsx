'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

interface Stats {
  totalProducts: number
  totalOrders: number
  todayRevenue: number
  lowStock: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ totalProducts: 0, totalOrders: 0, todayRevenue: 0, lowStock: 0 })
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const today = new Date().toISOString().split('T')[0]

      const [products, orders, todayOrders, lowStock] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact' }).eq('is_active', true),
        supabase.from('orders').select('id', { count: 'exact' }),
        supabase.from('orders').select('final_amount').gte('created_at', today).eq('status', 'completed'),
        supabase.from('products').select('id', { count: 'exact' }).filter('stock_quantity', 'lte', 'min_stock'),
      ])

      const revenue = todayOrders.data?.reduce((sum, o) => sum + (o.final_amount || 0), 0) || 0

      setStats({
        totalProducts: products.count || 0,
        totalOrders: orders.count || 0,
        todayRevenue: revenue,
        lowStock: lowStock.count || 0,
      })

      const { data: recent } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(5)
      setRecentOrders(recent || [])
      setLoading(false)
    }
    loadData()
  }, [])

  const statCards = [
    { label: 'Sản phẩm', value: stats.totalProducts, icon: '🎆', color: '#c8102e', link: '/dashboard/products' },
    { label: 'Tổng đơn hàng', value: stats.totalOrders, icon: '📋', color: '#2563eb', link: '/dashboard/orders' },
    { label: 'Doanh thu hôm nay', value: stats.todayRevenue.toLocaleString('vi-VN') + '₫', icon: '💰', color: '#16a34a', link: '/dashboard/reports' },
    { label: 'Sắp hết hàng', value: stats.lowStock, icon: '⚠️', color: '#d97706', link: '/dashboard/warehouse' },
  ]

  const statusLabel: Record<string, string> = { new: 'Mới', processing: 'Đang xử lý', completed: 'Hoàn thành', cancelled: 'Đã huỷ' }
  const statusColor: Record<string, string> = { new: '#1d4ed8', processing: '#d97706', completed: '#16a34a', cancelled: '#dc2626' }
  const statusBg: Record<string, string> = { new: '#dbeafe', processing: '#fef3c7', completed: '#dcfce7', cancelled: '#fee2e2' }

  return (
    <div>
      {recentOrders.filter(o => o.status === 'new' && o.order_code?.startsWith('PH')).length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🌐</span>
            <div>
              <div className="font-semibold text-blue-700">Có đơn hàng mới từ website!</div>
              <div className="text-sm text-blue-600">Khách đặt qua trang giới thiệu — cần liên hệ xác nhận</div>
            </div>
          </div>
          <a href="/dashboard/orders" className="text-sm font-semibold text-blue-700 border border-blue-300 rounded-lg px-3 py-1.5 hover:bg-blue-100">Xem ngay →</a>
        </div>
      )}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Tổng quan</h1>
          <p className="text-gray-500 text-sm">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <Link href="/dashboard/pos" className="flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold shadow-md transition-all hover:opacity-90" style={{background: '#c8102e'}}>
          🛒 Tạo đơn bán hàng
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map(card => (
          <Link key={card.label} href={card.link} className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow block">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
              <div className="w-2 h-8 rounded-full" style={{background: card.color}} />
            </div>
            <div className="text-2xl font-bold text-gray-800">{loading ? '...' : card.value}</div>
            <div className="text-sm text-gray-500 mt-1">{card.label}</div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h2 className="font-bold text-gray-800 mb-4">⚡ Thao tác nhanh</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { href: '/dashboard/pos', icon: '🛒', label: 'Bán hàng', color: '#c8102e' },
              { href: '/dashboard/products', icon: '➕', label: 'Thêm sản phẩm', color: '#2563eb' },
              { href: '/dashboard/warehouse', icon: '📦', label: 'Nhập kho', color: '#16a34a' },
              { href: '/dashboard/reports', icon: '📊', label: 'Xem báo cáo', color: '#7c3aed' },
            ].map(a => (
              <Link key={a.href} href={a.href} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style={{background: a.color + '15'}}>
                  {a.icon}
                </div>
                <span className="text-sm font-medium text-gray-700">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">📋 Đơn hàng gần đây</h2>
            <Link href="/dashboard/orders" className="text-sm text-red-600 hover:underline">Xem tất cả</Link>
          </div>
          {loading ? (
            <div className="text-gray-400 text-sm text-center py-4">Đang tải...</div>
          ) : recentOrders.length === 0 ? (
            <div className="text-gray-400 text-sm text-center py-8">Chưa có đơn hàng nào</div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map(order => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <div className="text-sm font-medium text-gray-800">{order.customer_name}</div>
                    <div className="text-xs text-gray-400">{order.order_code}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold" style={{color: '#c8102e'}}>{order.final_amount?.toLocaleString('vi-VN')}₫</div>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{background: statusBg[order.status], color: statusColor[order.status]}}>
                      {statusLabel[order.status]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
