'use client'

import { AuthProvider, useAuth } from '@/lib/auth-context'
import { useEffect, useState, useCallback } from 'react'

type OrderItem = {
  id: string
  order_id: string
  ticket_type_id: string | null
  package_id: string | null
  quantity: number
  unit_price: number
  subtotal: number
  ticket_type_name?: string
}

type PaymentTxn = {
  id: string
  order_id: string
  amount: number
  payment_method: string
  status: string
  reference: string | null
}

type Order = {
  id: string
  tenant_id: string
  customer_id: string
  status: string
  total_amount: number
  discount_amount: number
  payment_status: string
  created_at: string
  tt_customers: { name: string; email: string | null; phone: string | null }
  tt_order_items: OrderItem[]
  tt_payment_txns: PaymentTxn[]
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#ff9800',
  confirmed: '#2196f3',
  completed: '#4caf50',
  cancelled: '#d32f2f',
  refunded: '#9c27b0',
}

const TENANT_SLUG = 'tinitin-town'

function OrdersContent() {
  const { user, loading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [message, setMessage] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const loadOrders = useCallback(async () => {
    setLoadingData(true)
    try {
      const params = new URLSearchParams({ tenant: TENANT_SLUG })
      if (statusFilter) params.set('status', statusFilter)
      const res = await fetch(`/api/admin/orders?${params}`)
      const data = await res.json()
      if (res.ok) setOrders(data.orders || [])
      else setMessage('Failed to load orders.')
    } catch { setMessage('Failed to load orders.') }
    setLoadingData(false)
  }, [statusFilter])

  useEffect(() => {
    if (!loading && user) loadOrders()
  }, [user, loading, loadOrders])

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-MY', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    })
  }

  const formatMoney = (amount: number) => {
    return `RM ${Number(amount).toFixed(2)}`
  }

  return (
    <div style={{ padding: '30px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>📋 Orders</h1>
        <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>View and manage customer orders</p>
      </div>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#555' }}>Filter by status:</span>
        {['', 'pending', 'confirmed', 'completed', 'cancelled', 'refunded'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              border: statusFilter === status ? '2px solid #FF6B00' : '1px solid #ddd',
              background: statusFilter === status ? '#fff3e0' : 'white',
              color: statusFilter === status ? '#FF6B00' : '#666',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: statusFilter === status ? 700 : 400,
              textTransform: 'capitalize',
            }}
          >
            {status || 'All'}
          </button>
        ))}
      </div>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: '#fff0f0', color: '#d32f2f', fontSize: '13px', border: '1px solid #ffcdd2',
        }}>
          {message}
        </div>
      )}

      {loadingData ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading orders...</div>
      ) : orders.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '40px', textAlign: 'center', boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '15px' }}>📋</div>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#555', marginBottom: '5px' }}>
            {statusFilter ? 'No orders with this status' : 'No orders yet'}
          </h3>
          <p style={{ fontSize: '13px', color: '#999' }}>Orders will appear here once customers start purchasing tickets.</p>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 5px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee' }}>
                <th style={thStyle}>Order #</th>
                <th style={thStyle}>Customer</th>
                <th style={thStyle}>Items</th>
                <th style={thStyle}>Total</th>
                <th style={thStyle}>Payment</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Date</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ ...tdStyle, fontFamily: 'monospace', fontSize: '11px' }}>
                    #{order.id.slice(0, 8)}
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>{order.tt_customers?.name || 'Unknown'}</div>
                    <div style={{ fontSize: '11px', color: '#888' }}>{order.tt_customers?.email || ''}</div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontSize: '12px' }}>
                      {(order.tt_order_items || []).map((item, i) => (
                        <div key={item.id}>
                          {item.ticket_type_name || 'Ticket'} x{item.quantity}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td style={{ ...tdStyle, fontWeight: 700, color: '#FF6B00' }}>
                    {formatMoney(order.total_amount)}
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600,
                      background: order.payment_status === 'paid' ? '#e8f5e9' : '#fff3e0',
                      color: order.payment_status === 'paid' ? '#2e7d32' : '#e65100',
                    }}>
                      {order.payment_status || 'unpaid'}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 600,
                      background: STATUS_COLORS[order.status] ? `${STATUS_COLORS[order.status]}15` : '#f5f5f5',
                      color: STATUS_COLORS[order.status] || '#999',
                    }}>
                      {order.status}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontSize: '11px', color: '#888' }}>
                    {formatDate(order.created_at)}
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    <button onClick={() => setSelectedOrder(order)}
                      style={{ padding: '4px 12px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }} onClick={() => setSelectedOrder(null)}>
          <div style={{
            background: 'white', borderRadius: '12px', padding: '30px', maxWidth: '600px', width: '90%',
            maxHeight: '80vh', overflowY: 'auto',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#333' }}>
                  Order #{selectedOrder.id.slice(0, 8)}
                </h2>
                <p style={{ fontSize: '13px', color: '#888' }}>{formatDate(selectedOrder.created_at)}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)}
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#888' }}>
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#999', textTransform: 'uppercase', marginBottom: '4px' }}>Customer</div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>{selectedOrder.tt_customers?.name}</div>
                <div style={{ fontSize: '12px', color: '#888' }}>{selectedOrder.tt_customers?.email}</div>
                <div style={{ fontSize: '12px', color: '#888' }}>{selectedOrder.tt_customers?.phone}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#999', textTransform: 'uppercase', marginBottom: '4px' }}>Status</div>
                <div>
                  <span style={{
                    padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                    background: STATUS_COLORS[selectedOrder.status] ? `${STATUS_COLORS[selectedOrder.status]}15` : '#f5f5f5',
                    color: STATUS_COLORS[selectedOrder.status] || '#999',
                    textTransform: 'capitalize',
                  }}>
                    {selectedOrder.status}
                  </span>
                </div>
                <div style={{ marginTop: '10px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#999', textTransform: 'uppercase', marginBottom: '4px' }}>Payment</div>
                  <span style={{
                    padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600,
                    background: selectedOrder.payment_status === 'paid' ? '#e8f5e9' : '#fff3e0',
                    color: selectedOrder.payment_status === 'paid' ? '#2e7d32' : '#e65100',
                    textTransform: 'capitalize',
                  }}>
                    {selectedOrder.payment_status || 'unpaid'}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#999', marginBottom: '10px', textTransform: 'uppercase' }}>
                Order Items
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #eee' }}>
                    <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: '11px', color: '#888', fontWeight: 600 }}>Item</th>
                    <th style={{ textAlign: 'center', padding: '8px 12px', fontSize: '11px', color: '#888', fontWeight: 600 }}>Qty</th>
                    <th style={{ textAlign: 'right', padding: '8px 12px', fontSize: '11px', color: '#888', fontWeight: 600 }}>Price</th>
                    <th style={{ textAlign: 'right', padding: '8px 12px', fontSize: '11px', color: '#888', fontWeight: 600 }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedOrder.tt_order_items || []).map((item) => (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                      <td style={{ padding: '8px 12px', fontSize: '13px' }}>{item.ticket_type_name || 'Item'}</td>
                      <td style={{ padding: '8px 12px', fontSize: '13px', textAlign: 'center' }}>{item.quantity}</td>
                      <td style={{ padding: '8px 12px', fontSize: '13px', textAlign: 'right' }}>{formatMoney(item.unit_price)}</td>
                      <td style={{ padding: '8px 12px', fontSize: '13px', textAlign: 'right', fontWeight: 600 }}>{formatMoney(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  {selectedOrder.discount_amount > 0 && (
                    <tr>
                      <td colSpan={3} style={{ padding: '8px 12px', fontSize: '12px', textAlign: 'right', color: '#888' }}>Discount</td>
                      <td style={{ padding: '8px 12px', fontSize: '13px', textAlign: 'right', color: '#d32f2f' }}>
                        -{formatMoney(selectedOrder.discount_amount)}
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td colSpan={3} style={{ padding: '10px 12px', fontSize: '13px', textAlign: 'right', fontWeight: 700 }}>Total</td>
                    <td style={{ padding: '10px 12px', fontSize: '16px', textAlign: 'right', fontWeight: 800, color: '#FF6B00' }}>
                      {formatMoney(selectedOrder.total_amount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {(selectedOrder.tt_payment_txns || []).length > 0 && (
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#999', marginBottom: '10px', textTransform: 'uppercase' }}>
                  Payment Transactions
                </div>
                {(selectedOrder.tt_payment_txns || []).map((txn) => (
                  <div key={txn.id} style={{
                    padding: '10px 15px', background: '#f9f9f9', borderRadius: '6px', marginBottom: '5px',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600 }}>{formatMoney(txn.amount)} via {txn.payment_method}</div>
                      {txn.reference && <div style={{ fontSize: '11px', color: '#888' }}>Ref: {txn.reference}</div>}
                    </div>
                    <span style={{
                      padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600,
                      background: txn.status === 'success' ? '#e8f5e9' : '#fff3e0',
                      color: txn.status === 'success' ? '#2e7d32' : '#e65100',
                    }}>
                      {txn.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function AdminOrdersPage() {
  return (
    <AuthProvider>
      <OrdersContent />
    </AuthProvider>
  )
}

const thStyle: React.CSSProperties = {
  textAlign: 'left', padding: '14px 20px', fontSize: '13px', color: '#888', fontWeight: 600, whiteSpace: 'nowrap',
}

const tdStyle: React.CSSProperties = {
  padding: '14px 20px', fontSize: '13px', color: '#333',
}
