'use client'
import { useEffect, useState } from 'react'
import { supabase, Order } from '@/lib/supabase'

const statusLabel: Record<string, string> = { new: 'Mới', processing: 'Đang xử lý', completed: 'Hoàn thành', cancelled: 'Đã huỷ' }
const statusColor: Record<string, string> = { new: '#1d4ed8', processing: '#d97706', completed: '#16a34a', cancelled: '#dc2626' }
const statusBg: Record<string, string> = { new: '#dbeafe', processing: '#fef3c7', completed: '#dcfce7', cancelled: '#fee2e2' }

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [selected, setSelected] = useState<Order | null>(null)
  const [items, setItems] = useState<any[]>([])

  const newWebOrders = orders.filter(o => o.status === 'new' && o.order_code.startsWith('PH')).length

  useEffect(() => { loadOrders() }, [])

  async function loadOrders() {
    setLoading(true)
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
    setOrders(data || [])
    setLoading(false)
  }

  async function viewOrder(o: Order) {
    setSelected(o)
    const { data } = await supabase.from('order_items').select('*').eq('order_id', o.id)
    setItems(data || [])
  }

  async function updateStatus(id: number, status: string) {
    await supabase.from('orders').update({ status }).eq('id', id)
    loadOrders()
    if (selected?.id === id) setSelected({ ...selected, status: status as Order['status'] })
  }

  const filtered = orders.filter(o => {
    const matchSearch = o.customer_name.toLowerCase().includes(search.toLowerCase()) || o.order_code.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !filterStatus || o.status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">📋 Quản lý đơn hàng</h1>
      {newWebOrders > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4 flex items-center gap-3">
          <span className="text-2xl">🌐</span>
          <div>
            <div className="font-semibold text-blue-700">Có {newWebOrders} đơn hàng mới từ website!</div>
            <div className="text-sm text-blue-600">Khách đặt qua trang giới thiệu sản phẩm — cần liên hệ xác nhận</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm mb-4 flex gap-3 flex-wrap">
        <input type="text" placeholder="🔍 Tìm theo tên hoặc mã đơn..." value={search} onChange={e => setSearch(e.target.value)} className="border border-gray-200 rounded-lg px-4 py-2 text-sm flex-1 min-w-48 focus:outline-none focus:ring-2 focus:ring-red-200" />
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200">
          <option value="">Tất cả trạng thái</option>
          <option value="new">Mới</option>
          <option value="processing">Đang xử lý</option>
          <option value="completed">Hoàn thành</option>
          <option value="cancelled">Đã huỷ</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead style={{background: '#fef2f2'}}>
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Mã đơn</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Khách hàng</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Thời gian</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Tổng tiền</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-700">Thanh toán</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-700">Trạng thái</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-700">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Đang tải...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Không có đơn hàng nào</td></tr>
            ) : filtered.map((o, i) => (
              <tr key={o.id} style={{background: i % 2 === 0 ? 'white' : '#fafafa'}} className="border-b border-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-gray-500">
                  {o.order_code}
                  {o.order_code.startsWith('PH') && <div className="text-blue-500 text-xs mt-0.5">🌐 Website</div>}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-800">{o.customer_name}</div>
                  {o.customer_phone && <div className="text-xs text-gray-400">{o.customer_phone}</div>}
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">{new Date(o.created_at).toLocaleString('vi-VN')}</td>
                <td className="px-4 py-3 text-right font-bold" style={{color: '#c8102e'}}>{o.final_amount.toLocaleString('vi-VN')}₫</td>
                <td className="px-4 py-3 text-center text-xs text-gray-500">{o.payment_method === 'cash' ? '💵 Tiền mặt' : '🏦 CK'}</td>
                <td className="px-4 py-3 text-center">
                  <span className="px-2 py-1 rounded-full text-xs font-medium" style={{background: statusBg[o.status], color: statusColor[o.status]}}>
                    {statusLabel[o.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => viewOrder(o)} className="text-blue-500 hover:text-blue-700 text-xs px-2 py-1 rounded border border-blue-200 hover:border-blue-400 transition-colors">Chi tiết</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{background: 'rgba(0,0,0,0.5)'}}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl m-4 max-h-screen overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-800">Chi tiết đơn {selected.order_code}</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between"><span className="text-gray-500">Khách hàng:</span><span className="font-medium">{selected.customer_name}</span></div>
              {selected.customer_phone && <div className="flex justify-between"><span className="text-gray-500">SĐT:</span><span>{selected.customer_phone}</span></div>}
              <div className="flex justify-between"><span className="text-gray-500">Thanh toán:</span><span>{selected.payment_method === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Giảm giá:</span><span>{selected.discount.toLocaleString('vi-VN')}₫</span></div>
              <div className="flex justify-between font-bold border-t pt-2"><span>Tổng cộng:</span><span style={{color: '#c8102e'}}>{selected.final_amount.toLocaleString('vi-VN')}₫</span></div>
              {selected.note && <div className="mt-2 p-3 bg-blue-50 rounded-lg text-xs text-blue-700 whitespace-pre-line"><strong>📝 Ghi chú:</strong><br/>{selected.note}</div>}
            </div>
            <div className="border rounded-lg overflow-hidden mb-4">
              <table className="w-full text-xs">
                <thead className="bg-gray-50"><tr>
                  <th className="text-left px-3 py-2">Sản phẩm</th>
                  <th className="text-center px-3 py-2">SL</th>
                  <th className="text-right px-3 py-2">Đơn giá</th>
                  <th className="text-right px-3 py-2">Thành tiền</th>
                </tr></thead>
                <tbody>{items.map(item => (
                  <tr key={item.id} className="border-t">
                    <td className="px-3 py-2">{item.product_name}</td>
                    <td className="px-3 py-2 text-center">{item.quantity}</td>
                    <td className="px-3 py-2 text-right">{item.unit_price.toLocaleString('vi-VN')}₫</td>
                    <td className="px-3 py-2 text-right font-medium">{item.total_price.toLocaleString('vi-VN')}₫</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Cập nhật trạng thái:</label>
              <div className="flex gap-2 flex-wrap">
                {['new', 'processing', 'completed', 'cancelled'].map(s => (
                  <button key={s} onClick={() => updateStatus(selected.id, s)} className="px-3 py-1.5 rounded-lg text-xs font-medium border-2 transition-all" style={{borderColor: selected.status === s ? statusColor[s] : '#e5e7eb', background: selected.status === s ? statusBg[s] : 'white', color: selected.status === s ? statusColor[s] : '#6b7280'}}>
                    {statusLabel[s]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
