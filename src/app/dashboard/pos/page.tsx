'use client'
import { useEffect, useState } from 'react'
import { supabase, Product } from '@/lib/supabase'

interface CartItem extends Product { qty: number }

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [search, setSearch] = useState('')
  const [customer, setCustomer] = useState({ name: '', phone: '' })
  const [payment, setPayment] = useState<'cash' | 'transfer'>('cash')
  const [discount, setDiscount] = useState(0)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    supabase.from('products').select('*').eq('is_active', true).gt('stock_quantity', 0).order('name').then(({ data }) => setProducts(data || []))
  }, [])

  function addToCart(p: Product) {
    setCart(prev => {
      const exist = prev.find(c => c.id === p.id)
      if (exist) return prev.map(c => c.id === p.id ? { ...c, qty: c.qty + 1 } : c)
      return [...prev, { ...p, qty: 1 }]
    })
  }

  function updateQty(id: number, qty: number) {
    if (qty <= 0) setCart(prev => prev.filter(c => c.id !== id))
    else setCart(prev => prev.map(c => c.id === id ? { ...c, qty } : c))
  }

  const subtotal = cart.reduce((sum, c) => sum + c.sell_price * c.qty, 0)
  const total = subtotal - discount

  async function handleOrder() {
    if (!customer.name) return alert('Vui lòng nhập tên khách hàng')
    if (cart.length === 0) return alert('Chưa có sản phẩm trong giỏ hàng')
    setLoading(true)

    const orderCode = 'DH' + Date.now().toString().slice(-8)
    const { data: order, error } = await supabase.from('orders').insert({
      order_code: orderCode,
      customer_name: customer.name,
      customer_phone: customer.phone,
      status: 'completed',
      payment_method: payment,
      total_amount: subtotal,
      discount: discount,
      final_amount: total,
      note,
    }).select().single()

    if (error || !order) { alert('Lỗi tạo đơn hàng: ' + error?.message); setLoading(false); return }

    await supabase.from('order_items').insert(
      cart.map(c => ({ order_id: order.id, product_id: c.id, product_name: c.name, quantity: c.qty, unit_price: c.sell_price, total_price: c.sell_price * c.qty }))
    )

    // Trừ tồn kho
    for (const c of cart) {
      await supabase.from('products').update({ stock_quantity: c.stock_quantity - c.qty }).eq('id', c.id)
    }

    setSuccess(`✅ Đơn hàng ${orderCode} đã tạo thành công!\nTổng tiền: ${total.toLocaleString('vi-VN')}₫`)
    setCart([])
    setCustomer({ name: '', phone: '' })
    setDiscount(0)
    setNote('')
    setLoading(false)
    // Reload products
    supabase.from('products').select('*').eq('is_active', true).gt('stock_quantity', 0).order('name').then(({ data }) => setProducts(data || []))
  }

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="flex gap-4 h-full">
      {/* Product list */}
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">🛒 Bán hàng (POS)</h1>
        <input
          type="text"
          placeholder="🔍 Tìm sản phẩm..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-4 py-2.5 mb-4 focus:outline-none focus:ring-2 focus:ring-red-200 bg-white shadow-sm"
        />
        <div className="grid grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map(p => (
            <button key={p.id} onClick={() => addToCart(p)}
              className="bg-white rounded-xl p-4 text-left shadow-sm hover:shadow-md border-2 border-transparent hover:border-red-200 transition-all">
              <div className="text-2xl mb-2">🎆</div>
              <div className="font-semibold text-gray-800 text-sm leading-tight mb-1">{p.name}</div>
              <div className="text-xs text-gray-400 mb-2">{p.code}</div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm" style={{color: '#c8102e'}}>{p.sell_price.toLocaleString('vi-VN')}₫</span>
                <span className="text-xs text-gray-400">Còn: {p.stock_quantity}</span>
              </div>
            </button>
          ))}
          {filtered.length === 0 && <div className="col-span-3 text-center py-10 text-gray-400">Không tìm thấy sản phẩm</div>}
        </div>
      </div>

      {/* Cart */}
      <div className="w-80 flex flex-col gap-4">
        {/* Customer */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-3">👤 Thông tin khách</h3>
          <input value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})} placeholder="Tên khách hàng *" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-red-200" />
          <input value={customer.phone} onChange={e => setCustomer({...customer, phone: e.target.value})} placeholder="Số điện thoại" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200" />
        </div>

        {/* Cart items */}
        <div className="bg-white rounded-xl p-4 shadow-sm flex-1">
          <h3 className="font-bold text-gray-800 mb-3">🛒 Giỏ hàng ({cart.length})</h3>
          {cart.length === 0 ? (
            <div className="text-center py-6 text-gray-400 text-sm">Chưa có sản phẩm<br/>Nhấn vào sản phẩm bên trái để thêm</div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {cart.map(c => (
                <div key={c.id} className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-gray-800 leading-tight truncate">{c.name}</div>
                    <div className="text-xs text-gray-500">{c.sell_price.toLocaleString('vi-VN')}₫/cái</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(c.id, c.qty - 1)} className="w-6 h-6 rounded bg-gray-100 text-gray-600 text-xs font-bold hover:bg-gray-200">-</button>
                    <span className="w-6 text-center text-xs font-bold">{c.qty}</span>
                    <button onClick={() => updateQty(c.id, c.qty + 1)} className="w-6 h-6 rounded bg-gray-100 text-gray-600 text-xs font-bold hover:bg-gray-200">+</button>
                  </div>
                  <div className="text-xs font-bold text-right w-16 shrink-0" style={{color: '#c8102e'}}>{(c.sell_price * c.qty).toLocaleString('vi-VN')}₫</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <div className="space-y-2 mb-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Tạm tính:</span>
              <span className="font-medium">{subtotal.toLocaleString('vi-VN')}₫</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Giảm giá:</span>
              <input type="number" value={discount} onChange={e => setDiscount(Number(e.target.value))} className="w-28 border border-gray-200 rounded px-2 py-1 text-xs text-right focus:outline-none focus:ring-1 focus:ring-red-200" />
            </div>
            <div className="flex justify-between font-bold border-t pt-2">
              <span>Tổng cộng:</span>
              <span className="text-lg" style={{color: '#c8102e'}}>{total.toLocaleString('vi-VN')}₫</span>
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            {(['cash', 'transfer'] as const).map(m => (
              <button key={m} onClick={() => setPayment(m)} className="flex-1 py-1.5 rounded-lg text-xs font-medium border-2 transition-all" style={{borderColor: payment === m ? '#c8102e' : '#e5e7eb', background: payment === m ? '#fef2f2' : 'white', color: payment === m ? '#c8102e' : '#6b7280'}}>
                {m === 'cash' ? '💵 Tiền mặt' : '🏦 Chuyển khoản'}
              </button>
            ))}
          </div>
          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Ghi chú đơn hàng..." rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs mb-3 focus:outline-none focus:ring-1 focus:ring-red-200" />
          <button onClick={handleOrder} disabled={loading || cart.length === 0} className="w-full text-white py-3 rounded-xl font-bold text-sm shadow-md transition-all hover:opacity-90 disabled:opacity-50" style={{background: '#c8102e'}}>
            {loading ? '⏳ Đang xử lý...' : '✅ Tạo đơn hàng'}
          </button>
        </div>

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-700 text-sm whitespace-pre-line">
            {success}
            <button onClick={() => setSuccess('')} className="block mt-2 text-xs underline">Đóng</button>
          </div>
        )}
      </div>
    </div>
  )
}
