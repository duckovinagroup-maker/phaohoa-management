'use client'
import { useEffect, useState } from 'react'
import { supabase, Product } from '@/lib/supabase'

export default function WarehousePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ product_id: '', quantity: '', cost_price: '', supplier_id: '', note: '' })
  const [saving, setSaving] = useState(false)
  const [history, setHistory] = useState<any[]>([])

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setLoading(true)
    const [{ data: prods }, { data: sups }, { data: hist }] = await Promise.all([
      supabase.from('products').select('*').eq('is_active', true).order('name'),
      supabase.from('suppliers').select('*'),
      supabase.from('stock_in').select('*, products(name), suppliers(name)').order('created_at', { ascending: false }).limit(20),
    ])
    setProducts(prods || [])
    setSuppliers(sups || [])
    setHistory(hist || [])
    setLoading(false)
  }

  async function handleImport(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const { data: { session } } = await supabase.auth.getSession()
    const qty = Number(form.quantity)
    const cost = Number(form.cost_price)
    const pid = Number(form.product_id)

    await supabase.from('stock_in').insert({ product_id: pid, quantity: qty, cost_price: cost, supplier_id: form.supplier_id ? Number(form.supplier_id) : null, note: form.note, created_by: session?.user.id })

    // Cộng tồn kho
    const prod = products.find(p => p.id === pid)
    if (prod) {
      await supabase.from('products').update({ stock_quantity: prod.stock_quantity + qty, cost_price: cost }).eq('id', pid)
    }

    setSaving(false)
    setShowForm(false)
    setForm({ product_id: '', quantity: '', cost_price: '', supplier_id: '', note: '' })
    loadData()
  }

  const lowStock = products.filter(p => p.stock_quantity <= p.min_stock)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🏪 Quản lý kho hàng</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold shadow-md hover:opacity-90 transition-all" style={{background: '#16a34a'}}>
          📦 Nhập hàng
        </button>
      </div>

      {/* Low stock warning */}
      {lowStock.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-4">
          <div className="font-semibold text-orange-700 mb-2">⚠️ {lowStock.length} sản phẩm sắp hết hàng:</div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map(p => (
              <span key={p.id} className="text-xs bg-orange-100 text-orange-700 px-3 py-1 rounded-full">
                {p.name}: còn {p.stock_quantity} {p.unit}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Stock table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-gray-100 font-bold text-gray-800">📊 Tồn kho hiện tại</div>
        <table className="w-full text-sm">
          <thead style={{background: '#f0fdf4'}}>
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Sản phẩm</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Mã SP</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Tồn kho</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Tối thiểu</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Giá nhập</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Giá bán</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-700">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={7} className="text-center py-10 text-gray-400">Đang tải...</td></tr>
              : products.map((p, i) => {
              const isLow = p.stock_quantity <= p.min_stock
              return (
                <tr key={p.id} style={{background: i % 2 === 0 ? 'white' : '#fafafa'}} className="border-b border-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-400">{p.code}</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-bold ${isLow ? 'text-orange-500' : 'text-gray-800'}`}>{p.stock_quantity} {p.unit}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500">{p.min_stock}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{p.cost_price.toLocaleString('vi-VN')}₫</td>
                  <td className="px-4 py-3 text-right font-semibold" style={{color: '#c8102e'}}>{p.sell_price.toLocaleString('vi-VN')}₫</td>
                  <td className="px-4 py-3 text-center">
                    {isLow
                      ? <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-600">⚠️ Sắp hết</span>
                      : <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-600">✅ Đủ hàng</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Import history */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 font-bold text-gray-800">📜 Lịch sử nhập kho (20 lần gần nhất)</div>
        <table className="w-full text-sm">
          <thead style={{background: '#f9fafb'}}>
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Thời gian</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Sản phẩm</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Số lượng</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Giá nhập</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Nhà cung cấp</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-8 text-gray-400">Chưa có lịch sử nhập kho</td></tr>
            ) : history.map((h, i) => (
              <tr key={h.id} style={{background: i % 2 === 0 ? 'white' : '#fafafa'}} className="border-b border-gray-50">
                <td className="px-4 py-3 text-xs text-gray-500">{new Date(h.created_at).toLocaleString('vi-VN')}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{h.products?.name}</td>
                <td className="px-4 py-3 text-right font-bold text-green-600">+{h.quantity}</td>
                <td className="px-4 py-3 text-right text-gray-600">{h.cost_price.toLocaleString('vi-VN')}₫</td>
                <td className="px-4 py-3 text-gray-500">{h.suppliers?.name || '-'}</td>
                <td className="px-4 py-3 text-gray-400 text-xs">{h.note || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Import modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{background: 'rgba(0,0,0,0.5)'}}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl m-4">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800">📦 Nhập hàng vào kho</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleImport} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Sản phẩm *</label>
                <select required value={form.product_id} onChange={e => { const p = products.find(p => p.id === Number(e.target.value)); setForm({...form, product_id: e.target.value, cost_price: p ? String(p.cost_price) : ''}) }} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-200">
                  <option value="">-- Chọn sản phẩm --</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (Tồn: {p.stock_quantity})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Số lượng nhập *</label>
                  <input required type="number" min="1" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-200" placeholder="0" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Giá nhập (₫)</label>
                  <input type="number" value={form.cost_price} onChange={e => setForm({...form, cost_price: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-200" placeholder="0" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Nhà cung cấp</label>
                <select value={form.supplier_id} onChange={e => setForm({...form, supplier_id: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-200">
                  <option value="">-- Chọn nhà cung cấp --</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Ghi chú</label>
                <textarea value={form.note} onChange={e => setForm({...form, note: e.target.value})} rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-200" placeholder="Ghi chú nhập hàng..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 rounded-lg py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">Huỷ</button>
                <button type="submit" disabled={saving} className="flex-1 text-white rounded-lg py-2.5 text-sm font-semibold hover:opacity-90 transition-all" style={{background: '#16a34a'}}>
                  {saving ? 'Đang lưu...' : '📦 Xác nhận nhập kho'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
