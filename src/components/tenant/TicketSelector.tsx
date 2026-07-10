'use client'

type TicketType = {
  id: string
  name: string
  description: string | null
  base_price: number
  min_age: number | null
  max_age: number | null
  category: string | null
}

type TicketSelectorProps = {
  ticket: TicketType
  quantity: number
  onChange: (quantity: number) => void
  primaryColor: string
}

const AGE_LABELS: Record<string, { label: string; emoji: string }> = {
  infant: { label: '0-1 years', emoji: '👶' },
  toddler: { label: '2-4 years', emoji: '🧒' },
  kid: { label: '5-12 years', emoji: '👦' },
  teen: { label: '13-17 years', emoji: '🧑' },
  adult: { label: '18-59 years', emoji: '👨' },
  senior: { label: '60+ years', emoji: '👴' },
}

const AGE_EMOJIS: Record<string, string> = {
  infant: '👶', toddler: '🧒', kid: '👦', teen: '🧑', adult: '👨', senior: '👴',
}

export default function TicketSelector({ ticket, quantity, onChange, primaryColor }: TicketSelectorProps) {
  const guestLabel = ticket.category && AGE_LABELS[ticket.category]
    ? AGE_LABELS[ticket.category].label
    : ticket.min_age != null && ticket.max_age != null
      ? `${ticket.min_age}-${ticket.max_age} years`
      : ticket.description || ''

  const emoji = ticket.category && AGE_EMOJIS[ticket.category] ? AGE_EMOJIS[ticket.category] : '🎟️'

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
      border: '1px solid #f0f0f0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '15px',
      flexWrap: 'wrap',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1, minWidth: '180px' }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: '12px',
          background: `${primaryColor}12`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '24px', minWidth: '48px',
        }}>
          {emoji}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '16px', color: '#222' }}>{ticket.name}</div>
          {guestLabel && <div style={{ fontSize: '13px', color: '#888' }}>{guestLabel}</div>}
        </div>
      </div>

      <div style={{ fontSize: '22px', fontWeight: 800, color: primaryColor, minWidth: '80px', textAlign: 'center' }}>
        RM {ticket.base_price}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          onClick={() => onChange(Math.max(0, quantity - 1))}
          disabled={quantity === 0}
          style={{
            width: '36px', height: '36px', borderRadius: '50%',
            border: `1px solid ${quantity === 0 ? '#ddd' : primaryColor}`,
            background: quantity === 0 ? '#f5f5f5' : `${primaryColor}10`,
            color: quantity === 0 ? '#ccc' : primaryColor,
            cursor: quantity === 0 ? 'not-allowed' : 'pointer',
            fontSize: '18px', fontWeight: 700, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          −
        </button>
        <span style={{
          minWidth: '30px', textAlign: 'center', fontWeight: 700,
          fontSize: '18px', color: '#222',
        }}>
          {quantity}
        </span>
        <button
          onClick={() => onChange(quantity + 1)}
          style={{
            width: '36px', height: '36px', borderRadius: '50%',
            border: `1px solid ${primaryColor}`,
            background: primaryColor,
            color: 'white', cursor: 'pointer',
            fontSize: '18px', fontWeight: 700, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          +
        </button>
      </div>
    </div>
  )
}
