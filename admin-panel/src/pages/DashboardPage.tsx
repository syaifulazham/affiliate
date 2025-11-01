import { useAuthStore } from '../store/authStore';
import { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { 
  Users, 
  Package, 
  DollarSign, 
  TrendingUp
} from 'lucide-react';

interface DashboardStats {
  totalUsers: number;
  activeProducts: number;
  totalProducts: number;
  totalCommissions: number;
  totalRevenue: number;
  trends: {
    userGrowth: {
      current: number;
      previous: number;
      percentage: string;
      isPositive: boolean;
    };
  };
}

interface Activity {
  type: string;
  title: string;
  description: string;
  time: string;
  relativeTime: string;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, activityResponse] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.getRecentActivity(10)
      ]);

      if (statsResponse.success) {
        setStats(statsResponse.data);
      }

      if (activityResponse.success) {
        setActivities(activityResponse.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) {
      return `RM ${(amount / 1000000).toFixed(1)}M`;
    }
    if (amount >= 1000) {
      return `RM ${(amount / 1000).toFixed(1)}K`;
    }
    return `RM ${amount.toLocaleString('en-MY')}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.profile?.firstName}!
          </h2>
          <p className="text-gray-600 mt-1">
            Here's what's happening with your affiliate platform today.
          </p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="text-center py-8">Loading dashboard...</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                title="Total Users"
                value={stats?.totalUsers.toLocaleString() || '0'}
                icon={<Users className="w-6 h-6" />}
                trend={stats?.trends.userGrowth ? `${stats.trends.userGrowth.isPositive ? '+' : ''}${stats.trends.userGrowth.percentage}%` : '0%'}
                trendUp={stats?.trends.userGrowth?.isPositive ?? true}
              />
              <StatCard
                title="Active Products"
                value={stats?.activeProducts.toString() || '0'}
                icon={<Package className="w-6 h-6" />}
                trend={`${stats?.totalProducts || 0} total`}
                trendUp={true}
              />
              <StatCard
                title="Total Commissions"
                value={formatCurrency(stats?.totalCommissions || 0)}
                icon={<DollarSign className="w-6 h-6" />}
                trend="Approved"
                trendUp={true}
              />
              <StatCard
                title="Revenue"
                value={formatCurrency(stats?.totalRevenue || 0)}
                icon={<TrendingUp className="w-6 h-6" />}
                trend="Completed"
                trendUp={true}
              />
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {activities.length > 0 ? (
                  activities.map((activity, index) => (
                    <ActivityItem
                      key={index}
                      title={activity.title}
                      description={activity.description}
                      time={activity.relativeTime}
                    />
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">No recent activity</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
  );
}

// Stat Card Component
function StatCard({ 
  title, 
  value, 
  icon, 
  trend, 
  trendUp 
}: { 
  title: string; 
  value: string; 
  icon: React.ReactNode; 
  trend: string; 
  trendUp: boolean;
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
          {icon}
        </div>
        <span className={`text-sm font-medium ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
          {trend}
        </span>
      </div>
      <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

// Activity Item Component
function ActivityItem({ 
  title, 
  description, 
  time 
}: { 
  title: string; 
  description: string; 
  time: string;
}) {
  return (
    <div className="flex items-start gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
      <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
      <div className="flex-1">
        <p className="font-medium text-gray-900">{title}</p>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
        <p className="text-xs text-gray-500 mt-1">{time}</p>
      </div>
    </div>
  );
}
