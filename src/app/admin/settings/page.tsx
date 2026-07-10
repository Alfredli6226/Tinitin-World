'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'

type TenantSettings = {
  hours: Record<string, { open: string; close: string; closed: boolean }>
  contact: { phone: string; email: string; address: string }
  payment_gateway: string
  social_links: Record<string, string>
}

type Tenant = {
  id: string
  name: string
  slug: string
  logo_url: string | null
  favicon_url: string | null
  primary_color: string
  secondary_color: string
  domain: string | null
  domain_verified: boolean
  contact_phone: string | null
  contact_email: string | null
  contact_address: string | null
  social_links: Record<string, string>
  hours_of_operation: Record<string, { open: string; close: string; closed: boolean }>
  feature_flags: Record<string, boolean>
  active: boolean
}

type Tab = 'branding' | 'domain' | 'hours' | 'features' | 'contact' | 'payment'

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const WEEKDAY_LABELS: Record<string, string> = {
  monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday',
  thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday',
}

const ALL_FEATURES = [
  { key: 'tickets', label: '🎟️ Tickets', desc: 'Online ticket booking' },
  { key: 'party', label: '🎉 Party Packages', desc: 'Birthday party bookings' },
  { key: 'school_trip', label: '🏫 School Trips', desc: 'School field trip bookings' },
  { key: 'classes', label: '🎨 Kids Classes', desc: 'Activity classes enrollment' },
  { key: 'membership', label: '👑 Membership', desc: 'Membership plans & perks' },
  { key: 'vouchers', label: '🎁 Gift Vouchers', desc: 'Voucher purchase & redeem' },
  { key: 'restaurant', label: '🍽️ F&B', desc: 'Restaurant menu ordering' },
  { key: 'merch', label: '🛍️ Merch', desc: 'Merchandise store' },
]

const DEFAULT_SETTINGS: TenantSettings = {
  hours: {
    monday: { open: '09:00', close: '18:00', closed: false },
    tuesday: { open: '09:00', close: '18:00', closed: false },
    wednesday: { open: '09:00', close: '18:00', closed: false },
    thursday: { open: '09:00', close: '18:00', closed: false },
    friday: { open: '09:00', close: '18:00', closed: false },
    saturday: { open: '10:00', close: '20:00', closed: false },
    sunday: { open: '10:00', close: '18:00', closed: false },
  },
  contact: { phone: '+6012-345 6789', email: 'info@tenant.com', address: 'Kuala Lumpur, Malaysia' },
  payment_gateway: 'simulated',
  social_links: { facebook: '', instagram: '', tiktok: '' },
}

export default function AdminSettingsPage() {
  const { user, loading: authLoading, hasRole, isSuperAdmin } = useAuth()
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<Tab>('branding')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error'>('success')
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [selectedTenantId, setSelectedTenantId] = useState<string>('')
  const [settings, setSettings] = useState<TenantSettings>(DEFAULT_SETTINGS)

  // Form state
  const [tenantName, setTenantName] = useState('')
  const [tenantSlug, setTenantSlug] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [faviconUrl, setFaviconUrl] = useState('')
  const [primaryColor, setPrimaryColor] = useState('#FF6B00')
  const [secondaryColor, setSecondaryColor] = useState('#333')
  const [domain, setDomain] = useState('')
  const [domainVerified, setDomainVerified] = useState(false)
  const [featureFlags, setFeatureFlags] = useState<Record<string, boolean>>({})

  const [contactPhone, setContactPhone] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactAddress, setContactAddress] = useState('')
  const [socialFacebook, setSocialFacebook] = useState('')
  const [socialInstagram, setSocialInstagram] = useState('')
  const [socialTiktok, setSocialTiktok] = useState('')
  const [paymentGateway, setPaymentGateway] = useState('simulated')
  const [hoursOfOp, setHoursOfOp] = useState(DEFAULT_SETTINGS.hours)

  const [loadingTenants, setLoadingTenants] = useState(true)

  // Load tenants list
  useEffect(() => {
    async function loadTenants() {
      try {
        const res = await fetch('/api/admin/tenants')
        const data = await res.json()
        if (res.ok && data.tenants) {
          setTenants(data.tenants)
          if (data.tenants.length > 0) {
            setSelectedTenantId(data.tenants[0].id)
          }
        }
      } catch {}
      setLoadingTenants(false)
    }
    loadTenants()
  }, [])

  // Load config when tenant changes
  useEffect(() => {
    if (!selectedTenantId) return
    loadTenantData()
  }, [selectedTenantId])

  const loadTenantData = useCallback(async () => {
    try {
      const tenant = tenants.find(t => t.id === selectedTenantId)
      if (tenant) {
        setTenantName(tenant.name)
        setTenantSlug(tenant.slug)
        setLogoUrl(tenant.logo_url || '')
        setFaviconUrl(tenant.favicon_url || '')
        setPrimaryColor(tenant.primary_color || '#FF6B00')
        setSecondaryColor(tenant.secondary_color || '#333')
        setDomain(tenant.domain || '')
        setDomainVerified(tenant.domain_verified || false)
        setFeatureFlags(tenant.feature_flags || {})
        setContactPhone(tenant.contact_phone || '')
        setContactEmail(tenant.contact_email || '')
        setContactAddress(tenant.contact_address || '')
        setSocialFacebook(tenant.social_links?.facebook || '')
        setSocialInstagram(tenant.social_links?.instagram || '')
        setSocialTiktok(tenant.social_links?.tiktok || '')
        setHoursOfOp(tenant.hours_of_operation || DEFAULT_SETTINGS.hours)
      }

      // Load config from tt_config
      const res = await fetch(`/api/admin/tenants/${selectedTenantId}/config`)
      const data = await res.json()
      if (res.ok && data.config) {
        const cfg = data.config

        if (cfg.tenant_settings) {
          const ts = cfg.tenant_settings as TenantSettings
          if (ts.hours) setHoursOfOp(ts.hours)
          if (ts.contact) {
            setContactPhone(ts.contact.phone || '')
            setContactEmail(ts.contact.email || '')
            setContactAddress(ts.contact.address || '')
          }
          if (ts.payment_gateway) setPaymentGateway(ts.payment_gateway)
          if (ts.social_links) {
            setSocialFacebook(ts.social_links.facebook || '')
            setSocialInstagram(ts.social_links.instagram || '')
            setSocialTiktok(ts.social_links.tiktok || '')
          }
        }

        if (cfg.feature_flags) {
          setFeatureFlags(prev => ({ ...prev, ...(cfg.feature_flags as Record<string, boolean>) }))
        }
      }
    } catch {}
  }, [selectedTenantId, tenants])

  // Auth redirect
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/admin/login')
    }
  }, [user, authLoading, router])

  if (authLoading) return <div style={{ padding: '40px', textAlign: 'center', color: '#888' }}>Loading...</div>
  if (!user) return null

  if (!isSuperAdmin) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '15px' }}>🔒</div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#222' }}>Access Denied</h2>
        <p style={{ color: '#888', fontSize: '14px' }}>Only super admins can access settings.</p>
      </div>
    )
  }

  const showMessage = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage(text)
    setMessageType(type)
    setTimeout(() => setMessage(''), 4000)
  }

  const handleSaveBranding = async () => {
    if (!selectedTenantId) return
    setSaving(true)
    setMessage('')
    try {
      const payload: Record<string, any> = {
        name: tenantName,
        logo_url: logoUrl || null,
        favicon_url: faviconUrl || null,
        primary_color: primaryColor,
        secondary_color: secondaryColor,
        social_links: {
          facebook: socialFacebook,
          instagram: socialInstagram,
          tiktok: socialTiktok,
        },
        contact_phone: contactPhone,
        contact_email: contactEmail,
        contact_address: contactAddress,
      }

      const res = await fetch(`/api/admin/tenants/${selectedTenantId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        showMessage('Branding updated successfully!')
        loadTenantData()
      } else {
        showMessage(data.error || 'Failed to update branding', 'error')
      }
    } catch {
      showMessage('Failed to save branding', 'error')
    }
    setSaving(false)
  }

  const handleSaveDomain = async () => {
    if (!selectedTenantId) return
    setSaving(true)
    setMessage('')
    try {
      const res = await fetch(`/api/admin/tenants/${selectedTenantId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: domain || null }),
      })
      const data = await res.json()
      if (res.ok) {
        showMessage('Domain updated successfully!')
        loadTenantData()
      } else {
        showMessage(data.error || 'Failed to update domain', 'error')
      }
    } catch {
      showMessage('Failed to save domain', 'error')
    }
    setSaving(false)
  }

  const handleVerifyDomain = async () => {
    // Simulated domain verification
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/tenants/${selectedTenantId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain_verified: true }),
      })
      const data = await res.json()
      if (res.ok) {
        setDomainVerified(true)
        showMessage('Domain verified!')
      } else {
        showMessage(data.error || 'Verification failed', 'error')
      }
    } catch {
      showMessage('Verification failed', 'error')
    }
    setSaving(false)
  }

  const handleSaveHours = async () => {
    if (!selectedTenantId) return
    setSaving(true)
    setMessage('')
    try {
      // Save hours to tt_tenants
      await fetch(`/api/admin/tenants/${selectedTenantId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hours_of_operation: hoursOfOp }),
      })

      // Also save to tt_config
      await fetch(`/api/admin/tenants/${selectedTenantId}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: {
            tenant_settings: {
              hours: hoursOfOp,
              contact: { phone: contactPhone, email: contactEmail, address: contactAddress },
              payment_gateway: paymentGateway,
              social_links: { facebook: socialFacebook, instagram: socialInstagram, tiktok: socialTiktok },
            },
          },
        }),
      })

      showMessage('Hours of operation saved!')
    } catch {
      showMessage('Failed to save hours', 'error')
    }
    setSaving(false)
  }

  const handleSaveFeatures = async () => {
    if (!selectedTenantId) return
    setSaving(true)
    setMessage('')
    try {
      // Save feature flags to tt_tenants
      await fetch(`/api/admin/tenants/${selectedTenantId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feature_flags: featureFlags }),
      })

      // Also save to tt_config
      await fetch(`/api/admin/tenants/${selectedTenantId}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: {
            feature_flags: featureFlags,
          },
        }),
      })

      showMessage('Feature flags updated!')
    } catch {
      showMessage('Failed to save feature flags', 'error')
    }
    setSaving(false)
  }

  const handleSaveContact = async () => {
    if (!selectedTenantId) return
    setSaving(true)
    setMessage('')
    try {
      const payload = {
        contact_phone: contactPhone,
        contact_email: contactEmail,
        contact_address: contactAddress,
        social_links: { facebook: socialFacebook, instagram: socialInstagram, tiktok: socialTiktok },
      }

      await fetch(`/api/admin/tenants/${selectedTenantId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      // Also save to config
      await fetch(`/api/admin/tenants/${selectedTenantId}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: {
            tenant_settings: {
              hours: hoursOfOp,
              contact: { phone: contactPhone, email: contactEmail, address: contactAddress },
              payment_gateway: paymentGateway,
              social_links: { facebook: socialFacebook, instagram: socialInstagram, tiktok: socialTiktok },
            },
          },
        }),
      })

      showMessage('Contact information saved!')
    } catch {
      showMessage('Failed to save contact info', 'error')
    }
    setSaving(false)
  }

  const handleSavePayment = async () => {
    if (!selectedTenantId) return
    setSaving(true)
    setMessage('')
    try {
      await fetch(`/api/admin/tenants/${selectedTenantId}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: {
            tenant_settings: {
              hours: hoursOfOp,
              contact: { phone: contactPhone, email: contactEmail, address: contactAddress },
              payment_gateway: paymentGateway,
              social_links: { facebook: socialFacebook, instagram: socialInstagram, tiktok: socialTiktok },
            },
          },
        }),
      })

      showMessage('Payment gateway settings saved!')
    } catch {
      showMessage('Failed to save payment settings', 'error')
    }
    setSaving(false)
  }

  const handleHoursChange = (day: string, field: 'open' | 'close' | 'closed', value: string | boolean) => {
    setHoursOfOp(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }))
  }

  const toggleFeature = (key: string) => {
    setFeatureFlags(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'branding', label: 'Branding', icon: '🎨' },
    { key: 'domain', label: 'Domain', icon: '🌐' },
    { key: 'hours', label: 'Hours of Operation', icon: '⏰' },
    { key: 'features', label: 'Feature Flags', icon: '🚩' },
    { key: 'contact', label: 'Contact & Social', icon: '📞' },
    { key: 'payment', label: 'Payment Gateway', icon: '💳' },
  ]

  return (
    <div style={{ padding: '30px', maxWidth: '900px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#222', margin: 0 }}>
            ⚙️ Settings
          </h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '4px' }}>
            Configure tenant branding, features, and preferences
          </p>
        </div>
        {tenants.length > 0 && (
          <div>
            <label style={{ fontSize: '12px', fontWeight: 600, color: '#888', marginRight: '8px' }}>Tenant:</label>
            <select
              value={selectedTenantId}
              onChange={e => setSelectedTenantId(e.target.value)}
              style={{
                padding: '8px 14px', border: '1px solid #ddd', borderRadius: '8px',
                fontSize: '14px', fontWeight: 600, background: 'white',
              }}
            >
              {tenants.map(t => (
                <option key={t.id} value={t.id}>{t.name} ({t.slug})</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: messageType === 'success' ? '#e8f5e9' : '#fff0f0',
          color: messageType === 'success' ? '#2e7d32' : '#d32f2f',
          fontSize: '13px', border: `1px solid ${messageType === 'success' ? '#c8e6c9' : '#ffcdd2'}`,
        }}>
          {messageType === 'success' ? '✅ ' : '❌ '}{message}
        </div>
      )}

      {/* Tab navigation */}
      <div style={{
        display: 'flex', gap: '4px', marginBottom: '25px', overflowX: 'auto',
        borderBottom: '2px solid #eee', paddingBottom: '0',
      }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '10px 18px', whiteSpace: 'nowrap', border: 'none',
              background: 'none', cursor: 'pointer',
              borderBottom: `3px solid ${activeTab === tab.key ? '#FF6B00' : 'transparent'}`,
              color: activeTab === tab.key ? '#FF6B00' : '#888',
              fontWeight: activeTab === tab.key ? 700 : 500,
              fontSize: '13px', marginBottom: '-2px',
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Branding Tab */}
      {activeTab === 'branding' && (
        <Card>
          <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
            🎨 Branding Settings
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <FormRow label="Tenant Name">
              <input type="text" value={tenantName} onChange={e => setTenantName(e.target.value)} style={inputStyle} placeholder="TiniTin Town" />
            </FormRow>
            <FormRow label="Tenant Slug">
              <input type="text" value={tenantSlug} onChange={e => setTenantSlug(e.target.value)} style={inputStyle} placeholder="tinitin-town" />
            </FormRow>
            <FormRow label="Logo URL (accepts URL)">
              <input type="text" value={logoUrl} onChange={e => setLogoUrl(e.target.value)} style={inputStyle} placeholder="https://example.com/logo.png" />
            </FormRow>
            <FormRow label="Favicon URL (accepts URL)">
              <input type="text" value={faviconUrl} onChange={e => setFaviconUrl(e.target.value)} style={inputStyle} placeholder="https://example.com/favicon.ico" />
            </FormRow>
            <FormRow label="Primary Color">
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input type="color" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)}
                  style={{ width: '50px', height: '40px', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', padding: '2px' }} />
                <input type="text" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} style={{ ...inputStyle, width: '120px', fontFamily: 'monospace' }} />
                <div style={{
                  width: '30px', height: '30px', borderRadius: '6px', background: primaryColor,
                  border: '1px solid #ddd',
                }} />
              </div>
            </FormRow>
            <FormRow label="Secondary Color">
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input type="color" value={secondaryColor} onChange={e => setSecondaryColor(e.target.value)}
                  style={{ width: '50px', height: '40px', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', padding: '2px' }} />
                <input type="text" value={secondaryColor} onChange={e => setSecondaryColor(e.target.value)} style={{ ...inputStyle, width: '120px', fontFamily: 'monospace' }} />
                <div style={{
                  width: '30px', height: '30px', borderRadius: '6px', background: secondaryColor,
                  border: '1px solid #ddd',
                }} />
              </div>
            </FormRow>
          </div>
          <div style={{ marginTop: '20px' }}>
            <button onClick={handleSaveBranding} disabled={saving} style={primaryBtnStyle(saving)}>
              {saving ? 'Saving...' : 'Save Branding'}
            </button>
          </div>
        </Card>
      )}

      {/* Domain Tab */}
      {activeTab === 'domain' && (
        <Card>
          <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
            🌐 Custom Domain
          </h2>
          <FormRow label="Custom Domain">
            <input type="text" value={domain} onChange={e => setDomain(e.target.value)} style={inputStyle} placeholder="playground.yourdomain.com" />
          </FormRow>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '5px' }}>
            <div style={{
              padding: '4px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 600,
              background: domainVerified ? '#e8f5e9' : '#fff8e1',
              color: domainVerified ? '#2e7d32' : '#f57f17',
            }}>
              {domainVerified ? '✅ Verified' : '⏳ Not verified'}
            </div>
            {domain && !domainVerified && (
              <button onClick={handleVerifyDomain} disabled={saving} style={{
                padding: '6px 14px', background: '#FF6B00', color: 'white',
                border: 'none', borderRadius: '6px', fontWeight: 600, fontSize: '12px',
                cursor: saving ? 'not-allowed' : 'pointer',
              }}>
                {saving ? 'Verifying...' : 'Verify Domain'}
              </button>
            )}
          </div>
          <div style={{ marginTop: '20px' }}>
            <button onClick={handleSaveDomain} disabled={saving} style={primaryBtnStyle(saving)}>
              {saving ? 'Saving...' : 'Save Domain'}
            </button>
          </div>
        </Card>
      )}

      {/* Hours Tab */}
      {activeTab === 'hours' && (
        <Card>
          <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
            ⏰ Hours of Operation
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {DAYS.map(day => (
              <div key={day} style={{
                display: 'flex', gap: '12px', alignItems: 'center',
                padding: '12px', borderRadius: '8px', background: '#f9f9f9',
                flexWrap: 'wrap',
              }}>
                <span style={{ minWidth: '100px', fontWeight: 600, fontSize: '14px', color: '#333' }}>
                  {WEEKDAY_LABELS[day]}
                </span>
                <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#666' }}>
                  <input type="checkbox" checked={hoursOfOp[day]?.closed || false}
                    onChange={e => handleHoursChange(day, 'closed', e.target.checked)}
                    style={{ accentColor: '#FF6B00' }} />
                  Closed
                </label>
                {!hoursOfOp[day]?.closed && (
                  <>
                    <input type="time" value={hoursOfOp[day]?.open || '09:00'}
                      onChange={e => handleHoursChange(day, 'open', e.target.value)}
                      style={{ ...inputStyle, width: '150px' }} />
                    <span style={{ color: '#999' }}>to</span>
                    <input type="time" value={hoursOfOp[day]?.close || '18:00'}
                      onChange={e => handleHoursChange(day, 'close', e.target.value)}
                      style={{ ...inputStyle, width: '150px' }} />
                  </>
                )}
              </div>
            ))}
          </div>
          <div style={{ marginTop: '20px' }}>
            <button onClick={handleSaveHours} disabled={saving} style={primaryBtnStyle(saving)}>
              {saving ? 'Saving...' : 'Save Hours'}
            </button>
          </div>
        </Card>
      )}

      {/* Feature Flags Tab */}
      {activeTab === 'features' && (
        <Card>
          <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
            🚩 Feature Flags
          </h2>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '15px' }}>
            Toggle visibility of each module on/off for this tenant. Disabled modules will show a "Coming Soon" page.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {ALL_FEATURES.map(feat => (
              <div key={feat.key} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 16px', borderRadius: '8px', background: '#f9f9f9',
              }}>
                <div>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#222' }}>{feat.label}</span>
                  <span style={{ fontSize: '12px', color: '#999', marginLeft: '8px' }}>{feat.desc}</span>
                </div>
                <label style={{
                  position: 'relative', width: '48px', height: '26px',
                  cursor: 'pointer',
                }}>
                  <input type="checkbox" checked={featureFlags[feat.key] === true}
                    onChange={() => toggleFeature(feat.key)}
                    style={{ opacity: 0, width: 0, height: 0 }} />
                  <span style={{
                    position: 'absolute', inset: 0, borderRadius: '13px',
                    background: featureFlags[feat.key] ? '#FF6B00' : '#ddd',
                    transition: 'background 0.2s',
                  }}>
                    <span style={{
                      position: 'absolute', top: '3px', left: featureFlags[feat.key] ? '24px' : '3px',
                      width: '20px', height: '20px', borderRadius: '50%', background: 'white',
                      transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    }} />
                  </span>
                </label>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '20px' }}>
            <button onClick={handleSaveFeatures} disabled={saving} style={primaryBtnStyle(saving)}>
              {saving ? 'Saving...' : 'Save Feature Flags'}
            </button>
          </div>
        </Card>
      )}

      {/* Contact Tab */}
      {activeTab === 'contact' && (
        <Card>
          <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
            📞 Contact & Social Links
          </h2>

          <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#555', marginBottom: '12px' }}>Contact Information</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
            <FormRow label="Phone">
              <input type="text" value={contactPhone} onChange={e => setContactPhone(e.target.value)} style={inputStyle} placeholder="+6012-345 6789" />
            </FormRow>
            <FormRow label="Email">
              <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} style={inputStyle} placeholder="info@tenant.com" />
            </FormRow>
            <FormRow label="Address">
              <input type="text" value={contactAddress} onChange={e => setContactAddress(e.target.value)} style={inputStyle} placeholder="Kuala Lumpur, Malaysia" />
            </FormRow>
          </div>

          <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#555', marginBottom: '12px' }}>Social Media Links</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <FormRow label="Facebook">
              <input type="text" value={socialFacebook} onChange={e => setSocialFacebook(e.target.value)} style={inputStyle} placeholder="https://facebook.com/..." />
            </FormRow>
            <FormRow label="Instagram">
              <input type="text" value={socialInstagram} onChange={e => setSocialInstagram(e.target.value)} style={inputStyle} placeholder="https://instagram.com/..." />
            </FormRow>
            <FormRow label="TikTok">
              <input type="text" value={socialTiktok} onChange={e => setSocialTiktok(e.target.value)} style={inputStyle} placeholder="https://tiktok.com/..." />
            </FormRow>
          </div>

          <div style={{ marginTop: '20px' }}>
            <button onClick={handleSaveContact} disabled={saving} style={primaryBtnStyle(saving)}>
              {saving ? 'Saving...' : 'Save Contact Info'}
            </button>
          </div>
        </Card>
      )}

      {/* Payment Gateway Tab */}
      {activeTab === 'payment' && (
        <Card>
          <h2 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
            💳 Payment Gateway
          </h2>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '15px' }}>
            Select the payment provider for this tenant.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { value: 'simulated', label: '🔬 Simulated Payment', desc: 'Test mode — no real charges. Perfect for development.' },
              { value: 'revenue_monster', label: '💳 RevenueMonster', desc: 'Real payment processing via RevenueMonster.' },
            ].map(opt => (
              <label key={opt.value} style={{
                display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '16px',
                borderRadius: '8px', border: `2px solid ${paymentGateway === opt.value ? '#FF6B00' : '#eee'}`,
                background: paymentGateway === opt.value ? '#fff3e0' : 'white',
                cursor: 'pointer',
              }}>
                <input type="radio" name="gateway" value={opt.value}
                  checked={paymentGateway === opt.value}
                  onChange={e => setPaymentGateway(e.target.value)}
                  style={{ accentColor: '#FF6B00', marginTop: '2px' }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px', color: '#222' }}>{opt.label}</div>
                  <div style={{ fontSize: '12px', color: '#888', marginTop: '2px' }}>{opt.desc}</div>
                </div>
              </label>
            ))}
          </div>
          <div style={{ marginTop: '20px' }}>
            <button onClick={handleSavePayment} disabled={saving} style={primaryBtnStyle(saving)}>
              {saving ? 'Saving...' : 'Save Payment Settings'}
            </button>
          </div>
        </Card>
      )}
    </div>
  )
}

// ============================================================
// Reusable components
// ============================================================

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      background: 'white', borderRadius: '12px', padding: '30px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0',
    }}>
      {children}
    </div>
  )
}

function FormRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      <label style={{ fontSize: '13px', fontWeight: 600, color: '#555' }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', border: '1px solid #ddd',
  borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
}

function primaryBtnStyle(saving: boolean): React.CSSProperties {
  return {
    padding: '12px 32px', background: saving ? '#ccc' : '#FF6B00',
    color: 'white', border: 'none', borderRadius: '8px',
    fontWeight: 700, fontSize: '15px',
    cursor: saving ? 'not-allowed' : 'pointer',
  }
}
