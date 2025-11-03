import { useState, useEffect } from 'react';
import { Search, Filter, ShoppingCart, Eye, CheckCircle, XCircle, Clock, Package } from 'lucide-react';
import '../styles/AdminPages.css';

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  productName: string;
  amount: number;
  status: string;
  createdAt: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    // TODO: Fetch orders from API
    // Placeholder data for now
    const mockOrders: Order[] = [
      {
        id: '1',
        orderNumber: 'ORD-2024-001',
        customerName: 'Ahmad bin Hassan',
        productName: 'GreatLink Platinum',
        amount: 3000,
        status: 'PENDING',
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        orderNumber: 'ORD-2024-002',
        customerName: 'Siti Nurhaliza',
        productName: 'PRUMed Protect',
        amount: 2200,
        status: 'PROCESSING',
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: '3',
        orderNumber: 'ORD-2024-003',
        customerName: 'Lee Wei Ming',
        productName: 'Allianz Motor Comprehensive',
        amount: 1500,
        status: 'COMPLETED',
        createdAt: new Date(Date.now() - 172800000).toISOString()
      }
    ];

    setTimeout(() => {
      setOrders(mockOrders);
      setLoading(false);
    }, 500);
  }, []);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'status-badge status-pending';
      case 'PROCESSING':
        return 'status-badge status-processing';
      case 'COMPLETED':
        return 'status-badge status-completed';
      case 'CANCELLED':
        return 'status-badge status-cancelled';
      default:
        return 'status-badge';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock size={16} />;
      case 'PROCESSING':
        return <Package size={16} />;
      case 'COMPLETED':
        return <CheckCircle size={16} />;
      case 'CANCELLED':
        return <XCircle size={16} />;
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-MY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount: number) => {
    return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.productName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p className="page-subtitle">Manage and process customer orders</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(4, 1fr)', 
        gap: '1rem', 
        marginBottom: '1.5rem' 
      }}>
        <div style={{ 
          background: 'white',
          borderRadius: '12px',
          padding: '1.25rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          transition: 'transform 0.2s, box-shadow 0.2s',
          cursor: 'default'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div style={{ 
              background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
              width: '48px',
              height: '48px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              flexShrink: 0
            }}>
              <Clock size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: 500 }}>Pending</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
                {orders.filter(o => o.status === 'PENDING').length}
              </div>
            </div>
          </div>
        </div>

        <div style={{ 
          background: 'white',
          borderRadius: '12px',
          padding: '1.25rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          transition: 'transform 0.2s, box-shadow 0.2s',
          cursor: 'default'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div style={{ 
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              width: '48px',
              height: '48px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              flexShrink: 0
            }}>
              <Package size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: 500 }}>Processing</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
                {orders.filter(o => o.status === 'PROCESSING').length}
              </div>
            </div>
          </div>
        </div>

        <div style={{ 
          background: 'white',
          borderRadius: '12px',
          padding: '1.25rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          transition: 'transform 0.2s, box-shadow 0.2s',
          cursor: 'default'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div style={{ 
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              width: '48px',
              height: '48px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              flexShrink: 0
            }}>
              <CheckCircle size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: 500 }}>Completed</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
                {orders.filter(o => o.status === 'COMPLETED').length}
              </div>
            </div>
          </div>
        </div>

        <div style={{ 
          background: 'white',
          borderRadius: '12px',
          padding: '1.25rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
          transition: 'transform 0.2s, box-shadow 0.2s',
          cursor: 'default'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <div style={{ 
              background: 'linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)',
              width: '48px',
              height: '48px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              flexShrink: 0
            }}>
              <ShoppingCart size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: 500 }}>Total</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>{orders.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by order number, customer, or product..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <Filter size={20} />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="PROCESSING">Processing</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="loading-state">Loading orders...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>
                    {searchTerm || statusFilter !== 'all' 
                      ? 'No orders found matching your filters'
                      : 'No orders yet'
                    }
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ShoppingCart size={16} style={{ color: '#6b7280' }} />
                        <strong>{order.orderNumber}</strong>
                      </div>
                    </td>
                    <td>{order.customerName}</td>
                    <td>{order.productName}</td>
                    <td>
                      <strong style={{ color: '#059669' }}>
                        {formatCurrency(order.amount)}
                      </strong>
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(order.status)}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          {getStatusIcon(order.status)}
                          {order.status}
                        </span>
                      </span>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <button
                        className="btn-icon btn-primary-icon"
                        title="View Details"
                        onClick={() => alert('Order details coming soon!')}
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty State */}
      {!loading && orders.length === 0 && (
        <div className="empty-state" style={{ 
          textAlign: 'center', 
          padding: '4rem 2rem',
          background: 'white',
          borderRadius: '12px',
          marginTop: '2rem'
        }}>
          <ShoppingCart size={64} style={{ color: '#d1d5db', marginBottom: '1rem' }} />
          <h3 style={{ color: '#374151', marginBottom: '0.5rem' }}>No Orders Yet</h3>
          <p style={{ color: '#6b7280' }}>Orders will appear here once customers start purchasing products</p>
        </div>
      )}
    </div>
  );
}
