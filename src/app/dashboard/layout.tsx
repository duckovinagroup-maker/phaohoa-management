'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Sidebar from '@/components/Sidebar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [userName, setUserName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/login')
      } else {
        supabase.from('profiles').select('full_name').eq('id', session.user.id).single()
          .then(({ data }) => {
            setUserName(data?.full_name || session.user.email || '')
            setLoading(false)
          })
      }
    })
  }, [router])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{background: '#1a0a0a'}}>
      <div className="text-white text-center">
        <div className="text-4xl mb-4">🎆</div>
        <div>Đang tải...</div>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen" style={{background: '#f5f5f5'}}>
      <Sidebar userName={userName} />
      <main className="flex-1" style={{marginLeft: '240px'}}>
        <div className="p-6">{children}</div>
      </main>
    </div>
  )
}
