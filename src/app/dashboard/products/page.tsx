'use client'
import { useEffect, useState } from 'react'
import { supabase, Product } from '@/lib/supabase'

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState({ code: '', name: '', category_id: '', unit: 'cái', cost_price: '', sell_price: '', stock_quantity: '', min_stock: '5', description: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setLoading(true)
    const { data: prods, error } = await supabase.from('products').select('*').order('id', { ascending: false })
    if (error) console.error('Products error:', error)
    console.log('Products loaded:', prods?.length, prods)
    setProducts(prods || [])
    const { data: cats } = await supabase.from('categories').select('*')
    setCategories(cats || [])
    setLoading(false)
  }

  function openAdd() {
    setEditing(null)
    setForm({ code: '', name: '', category_id: '', unit: 'cái', cost_price: '', sell_price: '', stock_quantity: '', min_stock: '5', description: '' })
    setShowForm(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({ code: p.code, name: p.name, category_id: String(p.category_id || ''), unit: p.unit, cost_price: String(p.cost_price), sell_price: String(p.sell_price), stock_quantity: String(p.stock_quantity), min_stock: String(p.min_stock), description: p.description || '' })
    setShowForm(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const payload = { code: form.code, name: form.name, category_id: form.category_id ? Number(form.category_id) : null, unit: form.unit, cost_price: Number(form.cost_price), sell_price: Number(form.sell_price), stock_quantity: Number(form.stock_quantity), min_stock: Number(form.min_stock), description: form.description }
    if (editing) {
      await supabase.from('products').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('products').insert(payload)
    }
    setSaving(false)
    setShowForm(false)
    loadData()
  }

  async function toggleActive(p: Product) {
    await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id)
    loadData()
  }

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🎆 Quản lý sản phẩm</h1>
        <button onClick={openAdd} className="flex items-center gap-2 text-white px-5 py-2.5 rounded-lg font-semibold shadow-md hover:opacity-90 transition-all" style={{background: '#c8102e'}}>
          ➕ Thêm sản phẩm
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl p-4 shadow-sm mb-4">
        <input
          type="text"
          placeholder="🔍 Tìm theo tên hoặc mã sản phẩm..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-200"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead style={{background: '#fef2f2'}}>
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Mã SP</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Tên sản phẩm</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Danh mục</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Giá bán</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Tồn kho</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-700">Trạng thái</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-700">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Đang tải...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Chưa có sản phẩm nào</td></tr>
            ) : filtered.map((p, i) => (
              <tr key={p.id} style={{background: i % 2 === 0 ? 'white' : '#fafafa'}} className="border-b border-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.code}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{p.name}</td>
                <td className="px-4 py-3 text-gray-500">{(p as any).categories?.name || '-'}</td>
                <td className="px-4 py-3 text-right font-semibold" style={{color: '#c8102e'}}>{p.sell_price.toLocaleString('vi-VN')}₫</td>
                <td className="px-4 py-3 text-right">
                  <span className={`font-bold ${p.stock_quantity <= p.min_stock ? 'text-orange-500' : 'text-gray-800'}`}>
                    {p.stock_quantity} {p.unit}
                    {p.stock_quantity <= p.min_stock && ' ⚠️'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="px-2 py-1 rounded-full text-xs font-medium" style={{background: p.is_active ? '#dcfce7' : '#f3f4f6', color: p.is_active ? '#16a34a' : '#6b7280'}}>
                    {p.is_active ? 'Đang bán' : 'Ngừng bán'}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => openEdit(p)} className="text-blue-500 hover:text-blue-700 text-xs px-2 py-1 rounded border border-blue-200 hover:border-blue-400 transition-colors">Sửa</button>
                    <button onClick={() => toggleActive(p)} className="text-xs px-2 py-1 rounded border transition-colors" style={{color: p.is_active ? '#d97706' : '#16a34a', borderColor: p.is_active ? '#fde68a' : '#bbf7d0'}}>
                      {p.is_active ? 'Ẩn' : 'Hiện'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{background: 'rgba(0,0,0,0.5)'}}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-screen overflow-y-auto m-4">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800">{editing ? '✏️ Sửa sản phẩm' : '➕ Thêm sản phẩm mới'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Mã sản phẩm *</label>
                  <input required value={form.code} onChange={e => setForm({...form, code: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" placeholder="SP001" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Đơn vị</label>
                  <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200">
                    <option value="cái">cái</option>
                    <option value="hộp">hộp</option>
                    <option value="thùng">thùng</option>
                    <option value="bộ">bộ</option>
                    <option value="giàn">giàn</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Tên sản phẩm *</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" placeholder="Giàn Phun Viên D16x25" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Danh mục</label>
                <select value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200">
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Giá nhập (₫)</label>
                  <input type="number" value={form.cost_price} onChange={e => setForm({...form, cost_price: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" placeholder="0" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Giá bán (₫) *</label>
                  <input required type="number" value={form.sell_price} onChange={e => setForm({...form, sell_price: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" placeholder="425000" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Tồn kho hiện tại</label>
                  <input type="number" value={form.stock_quantity} onChange={e => setForm({...form, stock_quantity: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" placeholder="0" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Cảnh báo tồn kho thấp</label>
                  <input type="number" value={form.min_stock} onChange={e => setForm({...form, min_stock: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" placeholder="5" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Mô tả</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" placeholder="Mô tả sản phẩm..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 rounded-lg py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">Huỷ</button>
                <button type="submit" disabled={saving} className="flex-1 text-white rounded-lg py-2.5 text-sm font-semibold hover:opacity-90 transition-all" style={{background: '#c8102e'}}>
                  {saving ? 'Đang lưu...' : '💾 Lưu sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
