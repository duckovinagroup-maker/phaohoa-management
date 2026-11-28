'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function ReportsPage() {
  const [period, setPeriod] = useState('today')
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [topProducts, setTopProducts] = useState<any[]>([])

  useEffect(() => { loadData() }, [period])

  async function loadData() {
    setLoading(true)
    const now = new Date()
    let from = new Date()

    if (period === 'today') from = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    else if (period === 'week') from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    else if (period === 'month') from = new Date(now.getFullYear(), now.getMonth(), 1)

    const { data: orderData } = await supabase.from('orders').select('*').gte('created_at', from.toISOString()).eq('status', 'completed').order('created_at')
    setOrders(orderData || [])

    // Top sản phẩm
    const { data: items } = await supabase.from('order_items').select('product_name, quantity, total_price, orders!inner(created_at, status)').gte('orders.created_at', from.toISOString()).eq('orders.status', 'completed')
    if (items) {
      const map: Record<string, { qty: number; revenue: number }> = {}
      items.forEach((item: any) => {
        if (!map[item.product_name]) map[item.product_name] = { qty: 0, revenue: 0 }
        map[item.product_name].qty += item.quantity
        map[item.product_name].revenue += item.total_price
      })
      const sorted = Object.entries(map).sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 5)
      setTopProducts(sorted)
    }

    setLoading(false)
  }

  const totalRevenue = orders.reduce((s, o) => s + o.final_amount, 0)
  const totalCost = orders.reduce((s, o) => s + (o.total_amount - o.discount) * 0.7, 0) // ước tính
  const totalOrders = orders.length

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📈 Báo cáo doanh thu</h1>
        <div className="flex gap-2">
          {[{ key: 'today', label: 'Hôm nay' }, { key: 'week', label: '7 ngày' }, { key: 'month', label: 'Tháng này' }].map(p => (
            <button key={p.key} onClick={() => setPeriod(p.key)} className="px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all" style={{borderColor: period === p.key ? '#c8102e' : '#e5e7eb', background: period === p.key ? '#fef2f2' : 'white', color: period === p.key ? '#c8102e' : '#6b7280'}}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">💰 Doanh thu</div>
          <div className="text-2xl font-bold" style={{color: '#c8102e'}}>{loading ? '...' : totalRevenue.toLocaleString('vi-VN')}₫</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">📋 Số đơn hoàn thành</div>
          <div className="text-2xl font-bold text-blue-600">{loading ? '...' : totalOrders}</div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">📊 Doanh thu TB/đơn</div>
          <div className="text-2xl font-bold text-green-600">{loading || !totalOrders ? '...' : (totalRevenue / totalOrders).toLocaleString('vi-VN')}₫</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top products */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h2 className="font-bold text-gray-800 mb-4">🏆 Sản phẩm bán chạy nhất</h2>
          {loading ? <div className="text-gray-400 text-sm">Đang tải...</div>
            : topProducts.length === 0 ? <div className="text-gray-400 text-sm text-center py-6">Chưa có dữ liệu</div>
            : topProducts.map(([name, stats], i) => (
            <div key={name} className="flex items-center gap-3 py-3 border-b border-gray-50 last:border-0">
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{background: i === 0 ? '#f5a623' : i === 1 ? '#9ca3af' : i === 2 ? '#cd7c2a' : '#e5e7eb', color: i < 3 ? 'white' : '#6b7280'}}>
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-800 leading-tight">{name}</div>
                <div className="text-xs text-gray-400">Số lượng: {stats.qty}</div>
              </div>
              <div className="text-sm font-bold" style={{color: '#c8102e'}}>{stats.revenue.toLocaleString('vi-VN')}₫</div>
            </div>
          ))}
        </div>

        {/* Orders list */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h2 className="font-bold text-gray-800 mb-4">📋 Đơn hàng hoàn thành</h2>
          <div className="max-h-72 overflow-y-auto space-y-2">
            {loading ? <div className="text-gray-400 text-sm">Đang tải...</div>
              : orders.length === 0 ? <div className="text-gray-400 text-sm text-center py-6">Chưa có đơn hàng hoàn thành</div>
              : orders.map(o => (
              <div key={o.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <div className="text-sm font-medium text-gray-800">{o.customer_name}</div>
                  <div className="text-xs text-gray-400">{new Date(o.created_at).toLocaleString('vi-VN')}</div>
                </div>
                <div className="text-sm font-bold" style={{color: '#c8102e'}}>{o.final_amount.toLocaleString('vi-VN')}₫</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
