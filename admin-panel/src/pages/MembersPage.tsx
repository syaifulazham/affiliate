import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { Network, ChevronLeft, ChevronRight, Search, Filter } from 'lucide-react';
import '../styles/AdminPages.css';

interface Member {
  id: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  createdAt: string;
  profile?: {
    firstName?: string;
    lastName?: string;
  };
  referralCode?: {
    code: string;
  };
  _count?: {
    referrals: number;
  };
}

interface PaginationData {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function MembersPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchMembers();
  }, [pagination.page, pagination.limit, statusFilter]);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllMembers({
        page: pagination.page,
        limit: pagination.limit,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: searchTerm
      });

      if (response.success) {
        setMembers(response.data.members);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Failed to fetch members:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPagination({ ...pagination, page: 1 });
    fetchMembers();
  };

  const handlePageChange = (newPage: number) => {
    setPagination({ ...pagination, page: newPage });
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'status-badge status-active';
      case 'INACTIVE':
        return 'status-badge status-inactive';
      case 'SUSPENDED':
        return 'status-badge status-suspended';
      case 'PENDING_VERIFICATION':
        return 'status-badge status-pending';
      default:
        return 'status-badge';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-MY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Affiliate Members</h1>
          <p className="page-subtitle">Manage affiliate members and their networks</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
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
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="PENDING_VERIFICATION">Pending</option>
          </select>
        </div>

        <button className="btn-primary" onClick={handleSearch}>
          Search
        </button>
      </div>

      {/* Members Table */}
      {loading ? (
        <div className="loading-state">Loading members...</div>
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Referral Code</th>
                  <th>Status</th>
                  <th>Downlines</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>
                      No members found
                    </td>
                  </tr>
                ) : (
                  members.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <div className="member-name">
                          <div className="member-avatar">
                            {member.profile?.firstName?.[0] || member.email[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="name-primary">
                              {member.profile?.firstName && member.profile?.lastName
                                ? `${member.profile.firstName} ${member.profile.lastName}`
                                : member.email}
                            </div>
                            {member.profile?.firstName && (
                              <div className="name-secondary">{member.email}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{member.email}</td>
                      <td>{member.phone}</td>
                      <td>
                        <code className="referral-code">
                          {member.referralCode?.code || '-'}
                        </code>
                      </td>
                      <td>
                        <span className={getStatusBadgeClass(member.status)}>
                          {member.status}
                        </span>
                      </td>
                      <td className="text-center">
                        {member._count?.referrals || 0}
                      </td>
                      <td>{formatDate(member.createdAt)}</td>
                      <td>
                        <button
                          className="btn-icon"
                          onClick={() => navigate(`/members/${member.id}/network`)}
                          title="View Network"
                        >
                          <Network size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination">
            <div className="pagination-info">
              Showing {members.length > 0 ? ((pagination.page - 1) * pagination.limit) + 1 : 0} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} members
            </div>

            <div className="pagination-controls">
              <button
                className="btn-pagination"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <div className="page-numbers">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum;
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.page >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i;
                  } else {
                    pageNum = pagination.page - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      className={`page-number ${pagination.page === pageNum ? 'active' : ''}`}
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                className="btn-pagination"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
