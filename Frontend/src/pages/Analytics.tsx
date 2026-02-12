import { FiFileText, FiMessageSquare, FiClock, FiTrendingUp, FiBarChart2, FiPieChart } from 'react-icons/fi';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Legend, 
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { StatsCard } from '@/components/analytics/StatsCard';
import { Card } from '@/components/common/Card';
import { Loader } from '@/components/common/Loader';
import { useAnalytics } from '@/hooks/useAnalytics';
import { formatNumber, formatDuration } from '@/utils/formatters';

// Modern Power BI inspired color palette
const COLORS = ['#00B8D4', '#0078D4', '#8764B8', '#E74856', '#00CC6A', '#FFB900', '#FF8C00'];

// Modern Power BI style label for pie chart
const renderCustomLabel = ({ cx, cy, midAngle, outerRadius, percent }: any) => {
  const RADIAN = Math.PI / 180;
  const radius = outerRadius + 25;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  if (percent < 0.03) return null;

  return (
    <text 
      x={x} 
      y={y} 
      fill="#374151" 
      textAnchor={x > cx ? 'start' : 'end'} 
      dominantBaseline="central"
      className="text-xs font-semibold"
    >
      {`${(percent * 100).toFixed(1)}%`}
    </text>
  );
};

// Power BI style tooltip
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-sm px-4 py-3 rounded-lg shadow-2xl border border-gray-200">
        <p className="font-bold text-gray-900 mb-1">{payload[0].name}</p>
        <div className="flex items-center gap-2">
          <div 
            className="w-3 h-3 rounded-full" 
            style={{ backgroundColor: payload[0].fill || payload[0].color }}
          />
          <p className="text-sm text-gray-600">
            <span className="font-semibold text-gray-900">{payload[0].value}</span> documents
          </p>
        </div>
      </div>
    );
  }
  return null;
};

// Bar chart tooltip
const BarTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white px-4 py-3 rounded-lg shadow-2xl border border-gray-700">
        <p className="font-bold mb-1">{payload[0].payload.name}</p>
        <p className="text-sm">
          <span className="font-semibold">{payload[0].value}</span> files
        </p>
      </div>
    );
  }
  return null;
};

export const Analytics = () => {
  const { data: analytics, isLoading } = useAnalytics();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader size="lg" />
      </div>
    );
  }

  const categoryData = analytics?.by_category
    ? Object.entries(analytics.by_category).map(([name, value]) => ({
        name,
        value,
      }))
    : [];

  const extensionData = analytics?.by_extension
    ? Object.entries(analytics.by_extension).map(([name, value]) => ({
        name: name.toUpperCase(),
        value,
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary-600 via-secondary-600 to-primary-700 p-6 text-white shadow-lg">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <FiBarChart2 size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold mb-1">Analytics Dashboard</h1>
            <p className="text-white/90 text-sm">
              System insights and performance metrics
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Documents"
          value={formatNumber(analytics?.total_documents || 0)}
          icon={<FiFileText size={20} />}
          color="primary"
        />
        <StatsCard
          title="Total Queries"
          value={formatNumber(analytics?.total_queries || 0)}
          icon={<FiMessageSquare size={20} />}
          color="secondary"
        />
        <StatsCard
          title="Avg Response Time"
          value={formatDuration(analytics?.avg_response_time || 0)}
          icon={<FiClock size={20} />}
          color="success"
        />
        <StatsCard
          title="Success Rate"
          value={`${Math.round((analytics?.success_rate || 0) * 100)}%`}
          icon={<FiTrendingUp size={20} />}
          color="warning"
        />
      </div>

      {/* Charts - Power BI Style */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution - Modern Donut Chart */}
        <Card className="p-6 bg-gradient-to-br from-white to-gray-50 shadow-xl border-0">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center shadow-lg">
                <FiPieChart className="text-white" size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Documents by Category
                </h2>
                <p className="text-xs text-gray-500">Distribution overview</p>
              </div>
            </div>
          </div>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <defs>
                  {categoryData.map((_, index) => (
                    <filter key={`shadow-${index}`} id={`shadow-${index}`} height="200%">
                      <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
                    </filter>
                  ))}
                </defs>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="45%"
                  labelLine={{
                    stroke: '#9ca3af',
                    strokeWidth: 1,
                  }}
                  label={renderCustomLabel}
                  outerRadius={100}
                  innerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                  paddingAngle={3}
                  animationBegin={0}
                  animationDuration={800}
                >
                  {categoryData.map((_entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      filter={`url(#shadow-${index})`}
                      style={{
                        filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.1))',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  verticalAlign="bottom" 
                  height={50}
                  iconType="circle"
                  iconSize={10}
                  formatter={(value) => (
                    <span className="text-sm font-medium text-gray-700">{value}</span>
                  )}
                  wrapperStyle={{
                    paddingTop: '20px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[320px] flex items-center justify-center">
              <p className="text-center text-gray-500">No data available</p>
            </div>
          )}
        </Card>

        {/* File Type Distribution - Modern Bar Chart */}
        <Card className="p-6 bg-gradient-to-br from-white to-gray-50 shadow-xl border-0">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                <FiBarChart2 className="text-white" size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Documents by File Type
                </h2>
                <p className="text-xs text-gray-500">File format breakdown</p>
              </div>
            </div>
          </div>
          {extensionData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart 
                data={extensionData}
                margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
              >
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.9}/>
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.7}/>
                  </linearGradient>
                  <filter id="barShadow" height="200%">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.25"/>
                  </filter>
                </defs>
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  stroke="#e5e7eb" 
                  vertical={false}
                />
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 13, fontWeight: 600, fill: '#6b7280' }}
                  stroke="#d1d5db"
                  axisLine={{ strokeWidth: 2 }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  stroke="#d1d5db"
                  axisLine={{ strokeWidth: 2 }}
                />
                <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }} />
                <Bar 
                  dataKey="value" 
                  fill="url(#barGradient)" 
                  radius={[10, 10, 0, 0]}
                  filter="url(#barShadow)"
                  maxBarSize={60}
                  animationBegin={0}
                  animationDuration={800}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[320px] flex items-center justify-center">
              <p className="text-center text-gray-500">No data available</p>
            </div>
          )}
        </Card>
      </div>

      {/* System Statistics - Power BI Cards */}
      <Card className="p-6 bg-gradient-to-br from-white to-gray-50 shadow-xl border-0">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-lg">
            <FiTrendingUp className="text-white" size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              System Statistics
            </h2>
            <p className="text-xs text-gray-500">Key performance indicators</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="relative overflow-hidden group">
            <div className="text-center p-5 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10" />
              <p className="text-xs text-white/90 mb-2 font-semibold uppercase tracking-wide">Total Chunks</p>
              <p className="text-3xl font-bold text-white relative z-10">
                {formatNumber(analytics?.total_chunks || 0)}
              </p>
            </div>
          </div>
          <div className="relative overflow-hidden group">
            <div className="text-center p-5 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10" />
              <p className="text-xs text-white/90 mb-2 font-semibold uppercase tracking-wide">Total Size</p>
              <p className="text-3xl font-bold text-white relative z-10">
                {analytics?.total_size_mb.toFixed(1)} MB
              </p>
            </div>
          </div>
          <div className="relative overflow-hidden group">
            <div className="text-center p-5 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10" />
              <p className="text-xs text-white/90 mb-2 font-semibold uppercase tracking-wide">Categories</p>
              <p className="text-3xl font-bold text-white relative z-10">
                {Object.keys(analytics?.by_category || {}).length}
              </p>
            </div>
          </div>
          <div className="relative overflow-hidden group">
            <div className="text-center p-5 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -mr-10 -mt-10" />
              <p className="text-xs text-white/90 mb-2 font-semibold uppercase tracking-wide">File Types</p>
              <p className="text-3xl font-bold text-white relative z-10">
                {Object.keys(analytics?.by_extension || {}).length}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
