'use client'

import Link from 'next/link'
import { AuthProvider, useAuth } from '@/lib/auth-context'

function DashboardContent() {
  const { user, isSuperAdmin } = useAuth()

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 700 }}>Dashboard</h2>
            <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>
              Welcome back, {user?.name || 'Admin'} · <span style={{ color: '#FF6B00', textTransform: 'uppercase', fontWeight: 600 }}>{user?.role?.replace('_', ' ') || '—'}</span>
            </p>
          </div>
          <Link href="/" style={{ padding: '8px 16px', background: '#333', color: 'white', textDecoration: 'none', borderRadius: '6px', fontSize: '13px' }}>
            View Site →
          </Link>
        </div>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <StatCard label="Active Tenants" value="1" color="#FF6B00" href="/admin/tenants" />
          <StatCard label="Tickets" value="7" color="#2196F3" href="/admin/tickets" />
          <StatCard label="Packages" value="—" color="#4CAF50" href="/admin/packages" />
          <StatCard label="Customers" value="—" color="#9C27B0" href="/admin/customers" />
        </div>

        {/* Management Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          <Card title="🎟️ Tickets" href="/admin/tickets" desc="Manage ticket types, pricing, and categories" color="#2196F3" />
          <Card title="📦 Packages" href="/admin/packages" desc="Create and manage visit packages" color="#4CAF50" />
          <Card title="👥 Customers" href="/admin/customers" desc="View and manage customer records" color="#9C27B0" />
          <Card title="✏️ CMS Editor" href="/admin/cms-editor" desc="Edit website content and banners" color="#FF6B00" />
          {isSuperAdmin && (
            <Card title="⚙️ Tenants" href="/admin/tenants" desc="Manage tenant configurations" color="#e74c3c" />
          )}
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  )
}

function StatCard({ label, value, color, href }: { label: string; value: string; color: string; href: string }) {
  return (
    <Link href={href} style={{ background: 'white', borderRadius: '8px', padding: '25px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', textDecoration: 'none', display: 'block' }}>
      <div style={{ fontSize: '13px', color: '#888', marginBottom: '5px' }}>{label}</div>
      <div style={{ fontSize: '36px', fontWeight: 800, color }}>{value}</div>
    </Link>
  )
}

function Card({ title, href, desc, color }: { title: string; href: string; desc: string; color: string }) {
  return (
    <Link href={href} style={{
      background: 'white', borderRadius: '8px', padding: '25px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      textDecoration: 'none', display: 'block', borderLeft: `4px solid ${color}`, transition: 'transform 0.2s',
    }}>
      <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#333', marginBottom: '5px' }}>{title}</h3>
      <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>{desc}</p>
    </Link>
  )
}
