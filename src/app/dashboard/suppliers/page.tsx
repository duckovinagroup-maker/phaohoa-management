'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('suppliers').select('*').order('name')
    setSuppliers(data || [])
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await supabase.from('suppliers').insert(form)
    setSaving(false)
    setShowForm(false)
    setForm({ name: '', phone: '', email: '', address: '' })
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🚚 Nhà cung cấp</h1>
        <button onClick={() => setShowForm(true)} className="text-white px-5 py-2.5 rounded-lg font-semibold shadow-md hover:opacity-90 transition-all" style={{background: '#c8102e'}}>
          ➕ Thêm nhà cung cấp
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map(s => (
          <div key={s.id} className="bg-white rounded-xl p-5 shadow-sm">
            <div className="text-lg font-bold text-gray-800 mb-2">🏭 {s.name}</div>
            {s.phone && <div className="text-sm text-gray-600">📞 {s.phone}</div>}
            {s.email && <div className="text-sm text-gray-600">✉️ {s.email}</div>}
            {s.address && <div className="text-sm text-gray-500 mt-1">📍 {s.address}</div>}
          </div>
        ))}
        {suppliers.length === 0 && <div className="col-span-3 text-center py-10 text-gray-400">Chưa có nhà cung cấp nào</div>}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{background: 'rgba(0,0,0,0.5)'}}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl m-4">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-800">➕ Thêm nhà cung cấp</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div><label className="text-xs font-medium text-gray-600 mb-1 block">Tên nhà cung cấp *</label><input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" /></div>
              <div><label className="text-xs font-medium text-gray-600 mb-1 block">Số điện thoại</label><input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" /></div>
              <div><label className="text-xs font-medium text-gray-600 mb-1 block">Email</label><input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" /></div>
              <div><label className="text-xs font-medium text-gray-600 mb-1 block">Địa chỉ</label><input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" /></div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 rounded-lg py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">Huỷ</button>
                <button type="submit" disabled={saving} className="flex-1 text-white rounded-lg py-2.5 text-sm font-semibold hover:opacity-90" style={{background: '#c8102e'}}>{saving ? 'Đang lưu...' : '💾 Lưu'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
