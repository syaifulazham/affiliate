import { useState, useEffect } from 'react';
import { Search, Filter, FileText, Eye, Phone, Mail, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import '../styles/AdminPages.css';

interface Quotation {
  id: string;
  quoteNumber: string;
  customerName: string;
  email: string;
  phone: string;
  productName: string;
  affiliateName: string;
  referralCode: string;
  status: string;
  submittedAt: string;
  contactedAt?: string;
}

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    // TODO: Fetch quotations from API
    // Placeholder data for now
    const mockQuotations: Quotation[] = [
      {
        id: '1',
        quoteNumber: 'QUO-2024-001',
        customerName: 'Ahmad bin Hassan',
        email: 'ahmad@example.com',
        phone: '+60123456789',
        productName: 'Tokio Marine Motor Plus',
        affiliateName: 'Syaiful Azham',
        referralCode: 'SYAZA26ULC',
        status: 'PENDING',
        submittedAt: new Date().toISOString()
      },
      {
        id: '2',
        quoteNumber: 'QUO-2024-002',
        customerName: 'Siti Nurhaliza',
        email: 'siti@example.com',
        phone: '+60198765432',
        productName: 'Allianz Travel Shield',
        affiliateName: 'John Doe',
        referralCode: 'JOHND1234',
        status: 'CONTACTED',
        submittedAt: new Date(Date.now() - 86400000).toISOString(),
        contactedAt: new Date(Date.now() - 43200000).toISOString()
      },
      {
        id: '3',
        quoteNumber: 'QUO-2024-003',
        customerName: 'Lee Wei Ming',
        email: 'lee@example.com',
        phone: '+60167654321',
        productName: 'PRUMed Protect',
        affiliateName: 'Syaiful Azham',
        referralCode: 'SYAZA26ULC',
        status: 'QUOTED',
        submittedAt: new Date(Date.now() - 172800000).toISOString(),
        contactedAt: new Date(Date.now() - 129600000).toISOString()
      },
      {
        id: '4',
        quoteNumber: 'QUO-2024-004',
        customerName: 'Fatimah Abdullah',
        email: 'fatimah@example.com',
        phone: '+60123334444',
        productName: 'Allianz Home Protect',
        affiliateName: 'John Doe',
        referralCode: 'JOHND1234',
        status: 'CONVERTED',
        submittedAt: new Date(Date.now() - 259200000).toISOString(),
        contactedAt: new Date(Date.now() - 216000000).toISOString()
      },
      {
        id: '5',
        quoteNumber: 'QUO-2024-005',
        customerName: 'Raj Kumar',
        email: 'raj@example.com',
        phone: '+60155556666',
        productName: 'Tokio Marine Motor Plus',
        affiliateName: 'Jane Smith',
        referralCode: 'JANES9876',
        status: 'LOST',
        submittedAt: new Date(Date.now() - 345600000).toISOString(),
        contactedAt: new Date(Date.now() - 302400000).toISOString()
      }
    ];

    setTimeout(() => {
      setQuotations(mockQuotations);
      setLoading(false);
    }, 500);
  }, []);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'status-badge status-pending';
      case 'CONTACTED':
        return 'status-badge status-processing';
      case 'QUOTED':
        return 'status-badge';
      case 'CONVERTED':
        return 'status-badge status-completed';
      case 'LOST':
        return 'status-badge status-cancelled';
      default:
        return 'status-badge';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock size={16} />;
      case 'CONTACTED':
        return <Phone size={16} />;
      case 'QUOTED':
        return <Mail size={16} />;
      case 'CONVERTED':
        return <CheckCircle size={16} />;
      case 'LOST':
        return <XCircle size={16} />;
      default:
        return <AlertCircle size={16} />;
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

  const filteredQuotations = quotations.filter(quotation => {
    const matchesSearch = 
      quotation.quoteNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.affiliateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quotation.referralCode.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || quotation.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const conversionRate = quotations.length > 0 
    ? ((quotations.filter(q => q.status === 'CONVERTED').length / quotations.length) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Quotation Requests</h1>
          <p className="page-subtitle">Manage quote requests from affiliate links</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(3, 1fr)', 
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
                {quotations.filter(q => q.status === 'PENDING').length}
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
              <Phone size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: 500 }}>Contacted</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
                {quotations.filter(q => q.status === 'CONTACTED').length}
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
              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
              width: '48px',
              height: '48px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              flexShrink: 0
            }}>
              <Mail size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: 500 }}>Quoted</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
                {quotations.filter(q => q.status === 'QUOTED').length}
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
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: 500 }}>Converted</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>
                {quotations.filter(q => q.status === 'CONVERTED').length}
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
              <FileText size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: 500 }}>Total</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>{quotations.length}</div>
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
              background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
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
              <div style={{ fontSize: '0.8125rem', color: '#6b7280', marginBottom: '0.25rem', fontWeight: 500 }}>Conv. Rate</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#111827' }}>{conversionRate}%</div>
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
            placeholder="Search by quote number, customer, product, or affiliate..."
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
            <option value="CONTACTED">Contacted</option>
            <option value="QUOTED">Quoted</option>
            <option value="CONVERTED">Converted</option>
            <option value="LOST">Lost</option>
          </select>
        </div>
      </div>

      {/* Quotations Table */}
      {loading ? (
        <div className="loading-state">Loading quotations...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Quote #</th>
                <th>Customer</th>
                <th>Contact</th>
                <th>Product</th>
                <th>Affiliate</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuotations.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>
                    {searchTerm || statusFilter !== 'all' 
                      ? 'No quotations found matching your filters'
                      : 'No quotation requests yet'
                    }
                  </td>
                </tr>
              ) : (
                filteredQuotations.map((quotation) => (
                  <tr key={quotation.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={16} style={{ color: '#6b7280' }} />
                        <strong>{quotation.quoteNumber}</strong>
                      </div>
                    </td>
                    <td>
                      <div>
                        <div style={{ fontWeight: 600 }}>{quotation.customerName}</div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.875rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#6b7280' }}>
                          <Mail size={12} />
                          <span>{quotation.email}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#6b7280', marginTop: '0.25rem' }}>
                          <Phone size={12} />
                          <span>{quotation.phone}</span>
                        </div>
                      </div>
                    </td>
                    <td>{quotation.productName}</td>
                    <td>
                      <div>
                        <div style={{ fontWeight: 500 }}>{quotation.affiliateName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{quotation.referralCode}</div>
                      </div>
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(quotation.status)}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          {getStatusIcon(quotation.status)}
                          {quotation.status}
                        </span>
                      </span>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.875rem' }}>
                        <div>{formatDate(quotation.submittedAt)}</div>
                        {quotation.contactedAt && (
                          <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                            Contacted: {formatDate(quotation.contactedAt)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <button
                        className="btn-icon btn-primary-icon"
                        title="View Details"
                        onClick={() => alert('Quotation details coming soon!')}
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
      {!loading && quotations.length === 0 && (
        <div className="empty-state" style={{ 
          textAlign: 'center', 
          padding: '4rem 2rem',
          background: 'white',
          borderRadius: '12px',
          marginTop: '2rem'
        }}>
          <FileText size={64} style={{ color: '#d1d5db', marginBottom: '1rem' }} />
          <h3 style={{ color: '#374151', marginBottom: '0.5rem' }}>No Quotation Requests Yet</h3>
          <p style={{ color: '#6b7280' }}>Quote requests will appear here when customers submit through affiliate links</p>
        </div>
      )}
    </div>
  );
}
