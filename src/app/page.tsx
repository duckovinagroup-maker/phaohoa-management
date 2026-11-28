'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

const PRODUCTS_STATIC = [
  { code: 'SP001', name: 'Giàn phun viên D16x25', sell_price: 290000, unit: 'giàn', description: 'Tầm cao 20-25m, thời gian ~45 giây' },
  { code: 'SP002', name: 'Giàn nhấp nháy D16x25', sell_price: 290000, unit: 'giàn', description: 'Hiệu ứng nhấp nháy lung linh, tầm cao 20-25m' },
  { code: 'SP003', name: 'Giàn phun hoa D16x25', sell_price: 300000, unit: 'giàn', description: 'Hoa pháo đa sắc, tầm cao 25-30m' },
  { code: 'SP004', name: 'Giàn phun viên D16x36', sell_price: 350000, unit: 'giàn', description: 'Tầm cao 30m, thời gian ~60 giây' },
  { code: 'SP005', name: 'Giàn nhấp nháy D16x36', sell_price: 350000, unit: 'giàn', description: 'Nhấp nháy dài hơn, hiệu ứng mạnh mẽ' },
  { code: 'SP006', name: 'Giàn phun hoa D16x36', sell_price: 380000, unit: 'giàn', description: 'Hoa pháo lớn, nhiều tầng sáng rực' },
  { code: 'SP007', name: 'Ống phun nước bạc ngoài trời', sell_price: 24000, unit: 'ống', description: 'Phù hợp ngoài trời, hiệu ứng nước bạc đẹp' },
  { code: 'SP008', name: 'Ống phun nước bạc hiệu ứng bóng lửa', sell_price: 45000, unit: 'ống', description: 'Kết hợp nước bạc và bóng lửa ấn tượng' },
  { code: 'SP009', name: 'Ống phun hoa lửa cầm tay 200mm', sell_price: 6500, unit: 'ống', description: 'Cầm tay tiện lợi, an toàn, dài 200mm' },
  { code: 'SP010', name: 'Ống phun hoa lửa cầm tay 150mm', sell_price: 6200, unit: 'ống', description: 'Cầm tay tiện lợi, an toàn, dài 150mm' },
  { code: 'SP011', name: 'Cây hoa lửa', sell_price: 1200, unit: 'cây', description: 'Nhỏ gọn, phù hợp sinh nhật và lễ nhỏ' },
  { code: 'SP012', name: 'Cánh hoa xoay', sell_price: 54000, unit: 'bộ', description: 'Hiệu ứng cánh hoa xoay tròn đẹp mắt' },
  { code: 'SP013', name: 'Thác nước bạc loại 2m', sell_price: 340000, unit: 'ây', description: 'Thác nước bạc rực rỡ, chiều dài 2m' },
  { code: 'SP014', name: 'Thác nước bạc loại 3m', sell_price: 440000, unit: 'ây', description: 'Thác nước bạc hoành tráng, chiều dài 3m' },
]

const EMOJI_MAP: Record<string, string> = {
  'Giàn': '🎆', 'Ống': '✨', 'Cây': '🌟', 'Cánh': '🌸', 'Thác': '💫'
}

function getEmoji(name: string) {
  for (const [k, v] of Object.entries(EMOJI_MAP)) {
    if (name.startsWith(k)) return v
  }
  return '🎇'
}

export default function ShowcasePage() {
  const [products, setProducts] = useState(PRODUCTS_STATIC)
  const [form, setForm] = useState({ name: '', phone: '', address: '', note: '' })
  const [cart, setCart] = useState<{ code: string; name: string; price: number; qty: number }[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    supabase.from('products').select('*').eq('is_active', true).order('id').then(({ data }) => {
      if (data && data.length > 0) setProducts(data.map(p => ({ ...p, sell_price: p.sell_price })))
    })
  }, [])

  function addToCart(p: typeof PRODUCTS_STATIC[0]) {
    setCart(prev => {
      const ex = prev.find(x => x.code === p.code)
      if (ex) return prev.map(x => x.code === p.code ? { ...x, qty: x.qty + 1 } : x)
      return [...prev, { code: p.code, name: p.name, price: p.sell_price, qty: 1 }]
    })
  }

  function removeFromCart(code: string) {
    setCart(prev => prev.filter(x => x.code !== code))
  }

  const totalCart = cart.reduce((s, x) => s + x.price * x.qty, 0)

  async function handleOrder(e: React.FormEvent) {
    e.preventDefault()
    if (cart.length === 0) return alert('Vui lòng chọn ít nhất 1 sản phẩm!')
    setSubmitting(true)
    const orderNote = `${form.note}\nSản phẩm: ${cart.map(x => `${x.name} x${x.qty}`).join(', ')}\nĐịa chỉ: ${form.address}`
    await supabase.from('orders').insert({
      order_code: 'PH' + Date.now(),
      customer_name: form.name,
      customer_phone: form.phone,
      status: 'new',
      payment_method: 'cash',
      total_amount: totalCart,
      discount: 0,
      final_amount: totalCart,
      note: orderNote,
    })
    setSubmitting(false)
    setSubmitted(true)
    setCart([])
  }

  return (
    <div style={{ fontFamily: 'sans-serif', background: '#0a0005', minHeight: '100vh', color: 'white' }}>

      {/* Header */}
      <header style={{ background: 'linear-gradient(135deg, #1a0505 0%, #3d0a0a 50%, #1a0505 100%)', borderBottom: '2px solid #c8102e', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 2px 20px rgba(200,16,46,0.4)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img src="https://hoikythuatnominvietnam.vn/uploads/images/setting/2024/09/07/ktnm-1725725394.jpg" alt="Logo Hội Kỹ Thuật Nổ Mìn Việt Nam" style={{ width: 54, height: 54, objectFit: 'contain', borderRadius: 8, background: 'white', padding: 3 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
            <div>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#f5a623', letterSpacing: 1, lineHeight: 1.2 }}>PHÁO HOA BQP</div>
              <div style={{ fontSize: 10, color: '#ffcccc', letterSpacing: 0.5 }}>HỘI KỸ THUẬT NỔ MÌN VIỆT NAM</div>
            </div>
          </div>
          <nav style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[['home', '🏠 Trang chủ'], ['products', '🎆 Sản phẩm'], ['order', '📋 Đặt hàng'], ['contact', '📞 Liên hệ']].map(([id, label]) => (
              <button key={id} onClick={() => { setActiveSection(id); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }}
                style={{ background: activeSection === id ? '#c8102e' : 'transparent', color: 'white', border: '1px solid rgba(200,16,46,0.5)', borderRadius: 6, padding: '6px 14px', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
                {label}
              </button>
            ))}
            <Link href="/login" style={{ background: 'rgba(255,255,255,0.1)', color: '#ccc', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 6, padding: '6px 14px', fontSize: 11, textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
              🔐 Quản lý
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section id="home" style={{ background: 'linear-gradient(180deg, #2d0808 0%, #0a0005 100%)', padding: '60px 20px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(200,16,46,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(245,166,35,0.1) 0%, transparent 50%)' }} />
        <div style={{ position: 'relative', maxWidth: 700, margin: '0 auto' }}>
          <div style={{ fontSize: 60, marginBottom: 10 }}>🎆🎇🎆</div>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 900, color: '#f5a623', margin: '0 0 12px', textShadow: '0 0 30px rgba(245,166,35,0.5)', lineHeight: 1.2 }}>
            PHÁO HOA BQP<br />
            <span style={{ color: 'white', fontSize: '60%' }}>Hội Kỹ Thuật Nổ Mìn Việt Nam</span>
          </h1>
          <p style={{ color: '#ffaaaa', fontSize: 15, margin: '0 0 30px', lineHeight: 1.7 }}>
            Pháo hoa Z121 Bộ Quốc Phòng — <strong style={{ color: '#f5a623' }}>hợp pháp, an toàn</strong> theo Nghị định 137/2020/NĐ-CP.<br />
            Dùng cho lễ hội, cưới hỏi, sinh nhật, sự kiện doanh nghiệp.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
              style={{ background: '#c8102e', color: 'white', border: 'none', borderRadius: 10, padding: '14px 32px', fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 20px rgba(200,16,46,0.5)' }}>
              🎆 Xem sản phẩm
            </button>
            <button onClick={() => document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' })}
              style={{ background: 'transparent', color: '#f5a623', border: '2px solid #f5a623', borderRadius: 10, padding: '14px 32px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
              📋 Đặt hàng ngay
            </button>
          </div>

          {/* Trust badges */}
          <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 40, flexWrap: 'wrap' }}>
            {[['✅', 'Có giấy phép', 'NĐ 137/2020'], ['🏭', 'Chính hãng Z121', 'Bộ Quốc Phòng'], ['🚚', 'Giao hàng', 'Toàn quốc'], ['🔒', 'An toàn', '100% hợp pháp']].map(([icon, title, sub]) => (
              <div key={title} style={{ textAlign: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: '14px 20px', border: '1px solid rgba(200,16,46,0.3)', minWidth: 100 }}>
                <div style={{ fontSize: 24 }}>{icon}</div>
                <div style={{ fontWeight: 700, fontSize: 12, color: '#f5a623', marginTop: 4 }}>{title}</div>
                <div style={{ fontSize: 10, color: '#aaa' }}>{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" style={{ padding: '50px 20px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <h2 style={{ fontSize: 28, fontWeight: 900, color: '#f5a623', margin: 0 }}>🎆 BẢNG GIÁ SẢN PHẨM</h2>
          <p style={{ color: '#aaa', marginTop: 8, fontSize: 13 }}>Theo thông báo giá của Công ty TNHH Một Thành Viên Hoá Chất 21</p>
          <p style={{ color: '#888', fontSize: 12 }}>Giá có thể thay đổi — liên hệ để được báo giá chính xác nhất</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {products.map((p: any) => (
            <div key={p.code} style={{ background: 'linear-gradient(135deg, #1a0505, #2d0a0a)', borderRadius: 14, padding: '18px', border: '1px solid rgba(200,16,46,0.3)', transition: 'transform 0.2s, border-color 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = '#c8102e'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(200,16,46,0.3)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)' }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>{getEmoji(p.name)}</div>
              <div style={{ fontSize: 10, color: '#888', fontFamily: 'monospace', marginBottom: 4 }}>{p.code}</div>
              <div style={{ fontWeight: 700, color: 'white', fontSize: 14, marginBottom: 6, lineHeight: 1.4 }}>{p.name}</div>
              <div style={{ fontSize: 11, color: '#aaa', marginBottom: 12, lineHeight: 1.5 }}>{(p as any).description || ''}</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: '#f5a623' }}>{p.sell_price.toLocaleString('vi-VN')}₫</div>
                  <div style={{ fontSize: 10, color: '#888' }}>/{p.unit}</div>
                </div>
                <button onClick={() => addToCart(p)}
                  style={{ background: '#c8102e', color: 'white', border: 'none', borderRadius: 8, padding: '8px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                  + Chọn
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Order Form */}
      <section id="order" style={{ padding: '50px 20px', background: 'linear-gradient(180deg, #0a0005, #150005)' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <h2 style={{ fontSize: 28, fontWeight: 900, color: '#f5a623', margin: 0 }}>📋 ĐẶT HÀNG</h2>
            <p style={{ color: '#aaa', marginTop: 8, fontSize: 13 }}>Chọn sản phẩm rồi điền thông tin — chúng tôi sẽ liên hệ xác nhận</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: cart.length > 0 ? '1fr 1fr' : '1fr', gap: 24 }}>
            {/* Cart */}
            {cart.length > 0 && (
              <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 14, padding: 20, border: '1px solid rgba(200,16,46,0.3)' }}>
                <div style={{ fontWeight: 700, color: '#f5a623', marginBottom: 14, fontSize: 15 }}>🛒 Giỏ hàng ({cart.length} sản phẩm)</div>
                {cart.map(x => (
                  <div key={x.code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, color: 'white', fontWeight: 600 }}>{x.name}</div>
                      <div style={{ fontSize: 11, color: '#f5a623' }}>x{x.qty} = {(x.price * x.qty).toLocaleString('vi-VN')}₫</div>
                    </div>
                    <button onClick={() => removeFromCart(x.code)} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: 16 }}>✕</button>
                  </div>
                ))}
                <div style={{ marginTop: 14, padding: '12px 0', borderTop: '1px solid rgba(200,16,46,0.4)', fontWeight: 900, color: '#f5a623', fontSize: 16 }}>
                  Tổng: {totalCart.toLocaleString('vi-VN')}₫
                </div>
                <div style={{ fontSize: 10, color: '#888', marginTop: 4 }}>* Giá tham khảo, chưa bao gồm phí vận chuyển</div>
              </div>
            )}

            {/* Form */}
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 14, padding: 20, border: '1px solid rgba(200,16,46,0.3)' }}>
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <div style={{ fontSize: 50 }}>🎉</div>
                  <div style={{ color: '#4ade80', fontWeight: 700, fontSize: 18, marginTop: 12 }}>Đặt hàng thành công!</div>
                  <div style={{ color: '#aaa', fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>Chúng tôi sẽ liên hệ xác nhận đơn trong vòng 30 phút.<br />Cảm ơn quý khách!</div>
                  <button onClick={() => { setSubmitted(false); setForm({ name: '', phone: '', address: '', note: '' }) }}
                    style={{ marginTop: 20, background: '#c8102e', color: 'white', border: 'none', borderRadius: 8, padding: '10px 24px', cursor: 'pointer', fontWeight: 700 }}>
                    Đặt thêm
                  </button>
                </div>
              ) : (
                <form onSubmit={handleOrder}>
                  <div style={{ fontWeight: 700, color: '#f5a623', marginBottom: 16, fontSize: 15 }}>📝 Thông tin đặt hàng</div>
                  {cart.length === 0 && <div style={{ color: '#f5a623', fontSize: 12, marginBottom: 12, padding: '8px 12px', background: 'rgba(245,166,35,0.1)', borderRadius: 6 }}>⬅ Vui lòng chọn sản phẩm từ danh sách bên trên</div>}
                  {[
                    ['Họ và tên *', 'name', 'text', 'Nguyễn Văn A'],
                    ['Số điện thoại *', 'phone', 'tel', '0912 345 678'],
                    ['Địa chỉ nhận hàng', 'address', 'text', 'Số nhà, đường, phường/xã, quận/huyện, tỉnh'],
                  ].map(([label, field, type, placeholder]) => (
                    <div key={field} style={{ marginBottom: 14 }}>
                      <label style={{ display: 'block', fontSize: 12, color: '#ccc', marginBottom: 5 }}>{label}</label>
                      <input required={field !== 'address'} type={type} placeholder={placeholder}
                        value={(form as any)[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}
                        style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, padding: '10px 12px', color: 'white', fontSize: 13, boxSizing: 'border-box' }} />
                    </div>
                  ))}
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 12, color: '#ccc', marginBottom: 5 }}>Ghi chú thêm</label>
                    <textarea rows={3} placeholder="Thời gian giao hàng, yêu cầu đặc biệt..."
                      value={form.note} onChange={e => setForm({ ...form, note: e.target.value })}
                      style={{ width: '100%', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, padding: '10px 12px', color: 'white', fontSize: 13, resize: 'none', boxSizing: 'border-box' }} />
                  </div>
                  <button type="submit" disabled={submitting}
                    style={{ width: '100%', background: cart.length > 0 ? '#c8102e' : '#555', color: 'white', border: 'none', borderRadius: 10, padding: '14px', fontSize: 15, fontWeight: 700, cursor: cart.length > 0 ? 'pointer' : 'not-allowed', boxShadow: cart.length > 0 ? '0 4px 20px rgba(200,16,46,0.5)' : 'none' }}>
                    {submitting ? 'Đang gửi...' : '🚀 Gửi đơn hàng'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" style={{ padding: '50px 20px', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <h2 style={{ fontSize: 28, fontWeight: 900, color: '#f5a623', margin: 0 }}>📞 LIÊN HỆ</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[
            ['📞', 'Hotline', '0912.108.729', 'tel:0912108729'],
            ['✉️', 'Email', 'ktnmvn@gmail.com', 'mailto:ktnmvn@gmail.com'],
            ['📍', 'Địa chỉ', 'P.502-C12, ĐH Mỏ - Địa chất\n18 Phố Viên, Đông Ngạc, Hà Nội', null],
            ['🏛️', 'Tổ chức', 'Hội Kỹ Thuật Nổ Mìn Việt Nam\nThành lập năm 2010', null],
          ].map(([icon, title, value, href]) => (
            <div key={title} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(200,16,46,0.3)', borderRadius: 14, padding: 20, textAlign: 'center' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
              <div style={{ color: '#f5a623', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>{title}</div>
              {href ? (
                <a href={href} style={{ color: '#ddd', fontSize: 13, textDecoration: 'none', whiteSpace: 'pre-line' }}>{value}</a>
              ) : (
                <div style={{ color: '#ddd', fontSize: 12, whiteSpace: 'pre-line', lineHeight: 1.6 }}>{value}</div>
              )}
            </div>
          ))}
        </div>

        {/* Legal note */}
        <div style={{ marginTop: 30, background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.3)', borderRadius: 12, padding: 16, textAlign: 'center' }}>
          <div style={{ color: '#f5a623', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>⚠️ Quy định pháp lý</div>
          <div style={{ color: '#aaa', fontSize: 12, lineHeight: 1.7 }}>
            Pháo hoa Z121 BQP là pháo hoa <strong style={{ color: 'white' }}>không tiếng nổ</strong>, được phép sử dụng theo Nghị định 137/2020/NĐ-CP.<br />
            Người dân được phép mua và sử dụng tại nhà, cơ sở, không cần xin phép.
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#0d0003', borderTop: '1px solid rgba(200,16,46,0.3)', padding: '24px 20px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 10 }}>
          <img src="https://hoikythuatnominvietnam.vn/uploads/images/setting/2024/09/07/ktnm-1725725394.jpg" alt="Logo" style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 6, background: 'white', padding: 2 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
          <div style={{ color: '#f5a623', fontWeight: 800, fontSize: 15 }}>PHÁO HOA BQP</div>
        </div>
        <div style={{ color: '#555', fontSize: 11 }}>Hội Kỹ Thuật Nổ Mìn Việt Nam · Z121 Vina Pyrotech · Bộ Quốc Phòng</div>
        <div style={{ color: '#333', fontSize: 10, marginTop: 6 }}>© 2026 Pháo Hoa BQP. Sử dụng hợp pháp theo NĐ 137/2020/NĐ-CP</div>
      </footer>

      {/* Floating cart button */}
      {cart.length > 0 && (
        <div onClick={() => document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' })}
          style={{ position: 'fixed', bottom: 24, right: 24, background: '#c8102e', color: 'white', borderRadius: '50px', padding: '14px 20px', cursor: 'pointer', boxShadow: '0 4px 20px rgba(200,16,46,0.6)', fontWeight: 700, fontSize: 14, zIndex: 200, display: 'flex', alignItems: 'center', gap: 8 }}>
          🛒 {cart.length} SP · {totalCart.toLocaleString('vi-VN')}₫
        </div>
      )}
    </div>
  )
}
