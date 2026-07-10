'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useCustomerAuth } from '@/lib/customer-auth-context'
import { useTenant } from '@/lib/tenant-context'
import ComingSoon from '@/components/tenant/ComingSoon'

type ClassItem = {
  id: string
  title: string
  description: string | null
  instructor: string | null
  date_time: string
  capacity: number
  enrolled: number
  price: number
  category: string | null
  image_url: string | null
  location: string | null
  duration_minutes: number | null
}

const primaryColor = '#FF6B00'

const CATEGORIES = ['all', 'art', 'music', 'sports', 'dance', 'stem', 'language', 'other']

export default function ClassesPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.tenant as string
  const { user } = useCustomerAuth()
  const { isFeatureEnabled, primaryColor } = useTenant()

  if (!isFeatureEnabled('classes')) {
    return <ComingSoon featureName="Kids Classes" primaryColor={primaryColor} icon="🎨" />
  }

  const [classes, setClasses] = useState<ClassItem[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('all')
  const [enrolling, setEnrolling] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const url = category === 'all'
          ? `/api/${slug}/classes`
          : `/api/${slug}/classes?category=${category}`
        const res = await fetch(url)
        const data = await res.json()
        if (res.ok && data.classes) setClasses(data.classes)
        else setClasses([])
      } catch {}
      setLoading(false)
    }
    load()
  }, [slug, category])

  const handleEnroll = async (classItem: ClassItem) => {
    if (!user) {
      router.push(`/${slug}/login?redirect=/${slug}/classes`)
      return
    }
    if (classItem.enrolled >= classItem.capacity) {
      setMessage('This class is full!')
      return
    }
    setEnrolling(classItem.id)
    setMessage('')
    try {
      const res = await fetch(`/api/${slug}/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ class_id: classItem.id, customer_id: user.id }),
      })
      const data = await res.json()
      if (res.ok) {
        setMessage(`✅ Enrolled in "${classItem.title}"!`)
        // Refresh list
        const refresh = await fetch(category === 'all' ? `/api/${slug}/classes` : `/api/${slug}/classes?category=${category}`)
        const refreshData = await refresh.json()
        if (refresh.ok && refreshData.classes) setClasses(refreshData.classes)
      } else {
        setMessage(data.error || 'Failed to enroll')
      }
    } catch {
      setMessage('Failed to enroll. Please try again.')
    }
    setEnrolling(null)
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, marginBottom: '10px', color: '#222' }}>
        🎨 Kids Activity Classes
      </h1>
      <p style={{ color: '#666', marginBottom: '25px' }}>
        Browse and enroll in fun activity classes for children of all ages.
      </p>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: message.startsWith('✅') ? '#e8f5e9' : '#fff0f0',
          color: message.startsWith('✅') ? '#2e7d32' : '#d32f2f',
          fontSize: '13px',
        }}>
          {message}
        </div>
      )}

      {/* Category filter */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '25px', flexWrap: 'wrap' }}>
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setCategory(cat)}
            style={{
              padding: '6px 16px', borderRadius: '20px', border: 'none',
              background: category === cat ? primaryColor : '#f0f0f0',
              color: category === cat ? 'white' : '#666',
              fontWeight: 600, fontSize: '13px', cursor: 'pointer',
              textTransform: 'capitalize',
            }}>
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading classes...</div>
      ) : classes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#888' }}>
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>🎨</div>
          <h3 style={{ fontWeight: 600, marginBottom: '5px', color: '#555' }}>No classes available yet</h3>
          <p style={{ fontSize: '13px' }}>Check back soon for upcoming activities!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {classes.map(classItem => {
            const isFull = classItem.enrolled >= classItem.capacity
            const date = new Date(classItem.date_time)
            const dateStr = date.toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
            const timeStr = date.toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' })
            const fillPercent = classItem.capacity > 0 ? (classItem.enrolled / classItem.capacity) * 100 : 0

            return (
              <div key={classItem.id} style={{
                background: 'white', borderRadius: '12px', padding: '25px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                      <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#222', margin: 0 }}>
                        {classItem.title}
                      </h3>
                      {classItem.category && (
                        <span style={{
                          padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600,
                          background: `${primaryColor}12`, color: primaryColor, textTransform: 'capitalize',
                        }}>
                          {classItem.category}
                        </span>
                      )}
                    </div>
                    {classItem.description && (
                      <p style={{ fontSize: '14px', color: '#666', margin: '5px 0 10px' }}>{classItem.description}</p>
                    )}
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', fontSize: '13px', color: '#777' }}>
                      {classItem.instructor && <span>👨‍🏫 {classItem.instructor}</span>}
                      <span>📅 {dateStr}</span>
                      <span>⏰ {timeStr}</span>
                      {classItem.duration_minutes && <span>⏱️ {classItem.duration_minutes} min</span>}
                      {classItem.location && <span>📍 {classItem.location}</span>}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', minWidth: '150px' }}>
                    <div style={{ fontSize: '26px', fontWeight: 800, color: primaryColor }}>
                      RM {classItem.price}
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      <div style={{
                        background: '#f0f0f0', borderRadius: '10px', height: '8px', overflow: 'hidden', marginBottom: '4px',
                      }}>
                        <div style={{
                          width: `${Math.min(fillPercent, 100)}%`,
                          height: '100%',
                          background: isFull ? '#e74c3c' : fillPercent > 70 ? '#f39c12' : '#2ecc71',
                          borderRadius: '10px',
                          transition: 'width 0.3s',
                        }} />
                      </div>
                      <span style={{ fontSize: '12px', color: isFull ? '#e74c3c' : '#888' }}>
                        {classItem.enrolled}/{classItem.capacity} enrolled
                      </span>
                    </div>
                    <button
                      onClick={() => handleEnroll(classItem)}
                      disabled={isFull || enrolling === classItem.id}
                      style={{
                        marginTop: '12px', padding: '10px 24px', width: '100%',
                        background: isFull ? '#ccc' : primaryColor,
                        color: 'white', border: 'none', borderRadius: '6px',
                        fontWeight: 700, fontSize: '14px',
                        cursor: isFull || enrolling === classItem.id ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {isFull ? 'Full' : enrolling === classItem.id ? 'Enrolling...' : user ? 'Enroll Now' : 'Login to Enroll'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
