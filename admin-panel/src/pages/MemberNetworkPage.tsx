import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { ArrowLeft, ChevronUp, ChevronDown, User, Users2 } from 'lucide-react';
import '../styles/NetworkPage.css';

interface NetworkMember {
  id: string;
  email: string;
  phone: string;
  status: string;
  profile?: {
    firstName?: string;
    lastName?: string;
  };
  referralCode?: string;
  downlineCount?: number;
  level?: number;
  children?: NetworkMember[];
}

interface NetworkData {
  member: NetworkMember & { stats: any };
  upline: NetworkMember[];
  downline: NetworkMember[];
  metadata: {
    uplineDepth: number;
    downlineDepth: number;
  };
}

export default function MemberNetworkPage() {
  const { memberId } = useParams<{ memberId: string }>();
  const navigate = useNavigate();
  const [networkData, setNetworkData] = useState<NetworkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [uplineDepth, setUplineDepth] = useState(2);
  const [downlineDepth, setDownlineDepth] = useState(2);

  useEffect(() => {
    if (memberId) {
      fetchNetwork();
    }
  }, [memberId, uplineDepth, downlineDepth]);

  const fetchNetwork = async () => {
    try {
      setLoading(true);
      const response = await apiService.getMemberNetwork(memberId!, uplineDepth, downlineDepth);
      if (response.success) {
        setNetworkData(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch network:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMemberName = (member: NetworkMember) => {
    if (member.profile?.firstName && member.profile?.lastName) {
      return `${member.profile.firstName} ${member.profile.lastName}`;
    }
    return member.email;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return '#10b981';
      case 'INACTIVE': return '#6b7280';
      case 'SUSPENDED': return '#ef4444';
      case 'PENDING_VERIFICATION': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const renderMemberNode = (member: NetworkMember, type: 'central' | 'upline' | 'downline') => {
    const isClickable = type !== 'central';
    
    return (
      <div
        className={`member-node ${type}`}
        style={{ borderColor: getStatusColor(member.status) }}
        onClick={() => isClickable && navigate(`/members/${member.id}/network`)}
        title={isClickable ? 'Click to view this member\'s network' : ''}
      >
        <div className="member-avatar-network">
          <User size={type === 'central' ? 32 : 24} />
        </div>
        <div className="member-info-network">
          <div className="member-name-network">{getMemberName(member)}</div>
          <div className="member-email-network">{member.email}</div>
          {member.referralCode && (
            <code className="member-code">{member.referralCode}</code>
          )}
          {member.downlineCount !== undefined && member.downlineCount > 0 && (
            <div className="member-team">
              <Users2 size={12} /> {member.downlineCount}
            </div>
          )}
        </div>
        <div 
          className="member-status-indicator" 
          style={{ backgroundColor: getStatusColor(member.status) }}
          title={member.status}
        />
      </div>
    );
  };

  const renderUplineChain = (upline: NetworkMember[]) => {
    if (upline.length === 0) {
      return <div className="empty-message">No upline</div>;
    }

    return (
      <div className="upline-chain">
        {upline.map((member, index) => (
          <div key={member.id} className="upline-level">
            <div className="level-label">Level -{member.level || (upline.length - index)}</div>
            {renderMemberNode(member, 'upline')}
            {index < upline.length - 1 && (
              <div className="connector upline-connector">
                <ChevronUp size={20} />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderDownlineTree = (downline: NetworkMember[], level: number = 1) => {
    if (downline.length === 0) {
      return null;
    }

    return (
      <div className="downline-level-container">
        <div className="level-label">Level {level}</div>
        <div className="downline-grid">
          {downline.map((member) => (
            <div key={member.id} className="downline-branch">
              {renderMemberNode(member, 'downline')}
              {member.children && member.children.length > 0 && (
                <div className="downline-children">
                  <div className="connector downline-connector">
                    <ChevronDown size={20} />
                  </div>
                  {renderDownlineTree(member.children, level + 1)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="admin-page">
        <div className="loading-state">Loading network...</div>
      </div>
    );
  }

  if (!networkData) {
    return (
      <div className="admin-page">
        <div className="error-state">Failed to load network data</div>
      </div>
    );
  }

  return (
    <div className="admin-page network-page">
      {/* Header */}
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/members')}>
          <ArrowLeft size={20} />
          Back to Members
        </button>
        <div>
          <h1>Network Diagram</h1>
          <p className="page-subtitle">
            {getMemberName(networkData.member)} - {networkData.member.email}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="network-controls">
        <div className="control-group">
          <label>Upline Depth</label>
          <select 
            value={uplineDepth} 
            onChange={(e) => setUplineDepth(Number(e.target.value))}
            className="depth-select"
          >
            {[0, 1, 2, 3, 4, 5].map(n => (
              <option key={n} value={n}>{n} {n === 1 ? 'level' : 'levels'}</option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label>Downline Depth</label>
          <select 
            value={downlineDepth} 
            onChange={(e) => setDownlineDepth(Number(e.target.value))}
            className="depth-select"
          >
            {[0, 1, 2, 3, 4, 5].map(n => (
              <option key={n} value={n}>{n} {n === 1 ? 'level' : 'levels'}</option>
            ))}
          </select>
        </div>

        <div className="network-stats">
          <div className="stat-item">
            <span className="stat-label">Direct Referrals:</span>
            <span className="stat-value">{networkData.member.stats.directReferrals}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Total Commissions:</span>
            <span className="stat-value">{networkData.member.stats.totalCommissions}</span>
          </div>
        </div>
      </div>

      {/* Network Diagram */}
      <div className="network-diagram">
        {/* Upline Section */}
        {uplineDepth > 0 && (
          <div className="network-section upline-section">
            <h3 className="section-title">Upline (Sponsors)</h3>
            {renderUplineChain(networkData.upline)}
          </div>
        )}

        {/* Central Member */}
        <div className="network-section central-section">
          <h3 className="section-title">Current Member</h3>
          {renderMemberNode(networkData.member, 'central')}
        </div>

        {/* Downline Section */}
        {downlineDepth > 0 && (
          <div className="network-section downline-section">
            <h3 className="section-title">Downline (Team)</h3>
            {networkData.downline.length === 0 ? (
              <div className="empty-message">No downline</div>
            ) : (
              renderDownlineTree(networkData.downline)
            )}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="network-legend">
        <h4>Status Colors:</h4>
        <div className="legend-items">
          <div className="legend-item">
            <div className="color-box" style={{ backgroundColor: '#10b981' }} />
            <span>Active</span>
          </div>
          <div className="legend-item">
            <div className="color-box" style={{ backgroundColor: '#f59e0b' }} />
            <span>Pending</span>
          </div>
          <div className="legend-item">
            <div className="color-box" style={{ backgroundColor: '#6b7280' }} />
            <span>Inactive</span>
          </div>
          <div className="legend-item">
            <div className="color-box" style={{ backgroundColor: '#ef4444' }} />
            <span>Suspended</span>
          </div>
        </div>
      </div>
    </div>
  );
}
