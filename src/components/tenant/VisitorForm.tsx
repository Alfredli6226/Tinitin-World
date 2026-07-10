'use client'

type VisitorInfo = {
  name: string
  phone: string
  email: string
}

type VisitorFormProps = {
  visitor: VisitorInfo
  onChange: (visitor: VisitorInfo) => void
  showEmail?: boolean
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  border: '1px solid #ddd',
  borderRadius: '8px',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
}

export default function VisitorForm({ visitor, onChange, showEmail = true }: VisitorFormProps) {
  const update = (field: keyof VisitorInfo, value: string) => {
    onChange({ ...visitor, [field]: value })
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '25px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
      border: '1px solid #f0f0f0',
    }}>
      <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
        📋 Visitor Information
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
        <div style={{ gridColumn: 'span 2' as any }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
            Full Name <span style={{ color: '#d32f2f' }}>*</span>
          </label>
          <input
            type="text"
            value={visitor.name}
            onChange={(e) => update('name', e.target.value)}
            style={inputStyle}
            placeholder="Enter your full name"
            required
          />
        </div>
        <div>
          <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
            Phone Number <span style={{ color: '#d32f2f' }}>*</span>
          </label>
          <input
            type="tel"
            value={visitor.phone}
            onChange={(e) => update('phone', e.target.value)}
            style={inputStyle}
            placeholder="e.g. 012-345 6789"
            required
          />
        </div>
        {showEmail && (
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
              Email Address <span style={{ color: '#d32f2f' }}>*</span>
            </label>
            <input
              type="email"
              value={visitor.email}
              onChange={(e) => update('email', e.target.value)}
              style={inputStyle}
              placeholder="you@example.com"
              required
            />
          </div>
        )}
      </div>
    </div>
  )
}
