'use client'

type OrderItem = {
  name: string
  quantity: number
  unitPrice: number
  subtotal: number
}

type OrderSummaryProps = {
  items: OrderItem[]
  total: number
  primaryColor: string
}

export default function OrderSummary({ items, total, primaryColor }: OrderSummaryProps) {
  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '25px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
      border: '1px solid #f0f0f0',
    }}>
      <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
        🛒 Order Summary
      </h3>

      <div style={{ marginBottom: '15px' }}>
        {items.map((item, i) => (
          <div key={i} style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 0',
            borderBottom: i < items.length - 1 ? '1px solid #f0f0f0' : 'none',
          }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#333' }}>{item.name}</div>
              <div style={{ fontSize: '12px', color: '#999' }}>Qty: {item.quantity}</div>
            </div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#222' }}>
              RM {item.subtotal.toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        borderTop: '2px solid #eee',
        paddingTop: '15px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontSize: '16px', fontWeight: 700, color: '#222' }}>Total</span>
        <span style={{ fontSize: '24px', fontWeight: 800, color: primaryColor }}>
          RM {total.toFixed(2)}
        </span>
      </div>
    </div>
  )
}
