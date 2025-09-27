import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, LineChart, Line, PieChart, Pie, Cell
} from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

const Navigation = () => {
  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-white p-2 rounded-lg">
            <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold">Advanced Analytics</h1>
        </div>
        <div className="flex space-x-6">
          <Link to="/" className="hover:text-blue-200 transition-colors font-medium">
            Dashboard
          </Link>
          <Link to="/segments" className="hover:text-blue-200 transition-colors font-medium">
            Segments
          </Link>
          <Link to="/analytics" className="text-blue-200 font-medium">
            Analytics
          </Link>
          <Link to="/scoring" className="hover:text-blue-200 transition-colors font-medium">
            Live Scoring
          </Link>
        </div>
      </div>
    </nav>
  );
};

const Analytics = () => {
  const [visualizationData, setVisualizationData] = useState(null);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const [vizRes, overviewRes] = await Promise.all([
        axios.get(`${API}/data/visualization`),
        axios.get(`${API}/analysis/overview`)
      ]);
      
      setVisualizationData(vizRes.data);
      setOverview(overviewRes.data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto py-8 px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-xl shadow-lg">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-64 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Prepare data for visualizations
  const segmentData = Object.entries(overview?.segments || {}).map(([name, value]) => ({
    name: name.replace(/([A-Z])/g, ' $1').trim(),
    value,
    percentage: ((value / overview.total_customers) * 100).toFixed(1)
  }));

  const ltvData = Object.entries(overview?.avg_ltv_by_segment || {}).map(([name, value]) => ({
    name: name.replace(/([A-Z])/g, ' $1').trim(),
    ltv: value
  }));

  const churnData = Object.entries(visualizationData?.churn_distribution || {}).map(([risk, count]) => ({
    risk,
    count,
    percentage: ((count / overview.total_customers) * 100).toFixed(1)
  }));

  // RFM Scatter plot data (sample of customers)
  const rfmScatterData = visualizationData?.rfm_data?.map(customer => ({
    recency: customer.Recency,
    frequency: customer.Frequency,
    monetary: customer.Monetary,
    segment: customer.Segment
  })) || [];

  // LTV distribution data
  const ltvDistribution = ltvData.map(item => ({
    ...item,
    customers: overview.segments[item.name.replace(/ /g, '')] || 0
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Page Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Advanced Customer Analytics</h2>
              <p className="text-gray-600 mt-2">
                Deep dive into customer behavior patterns and business insights
              </p>
            </div>
            <button 
              onClick={fetchAnalyticsData}
              className="btn-primary"
            >
              Refresh Data
            </button>
          </div>
        </div>

        {/* RFM Analysis Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">RFM Analysis Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="metric-card">
              <h4 className="font-semibold text-blue-900 mb-2">Recency Analysis</h4>
              <p className="text-sm text-blue-700">
                Days since last purchase - Lower is better for customer engagement
              </p>
              <div className="mt-3">
                <div className="text-2xl font-bold text-blue-900">
                  {rfmScatterData.length > 0 ? 
                    Math.round(rfmScatterData.reduce((sum, c) => sum + c.recency, 0) / rfmScatterData.length) 
                    : 0
                  }
                </div>
                <p className="text-xs text-blue-600">Average days</p>
              </div>
            </div>
            
            <div className="metric-card bg-gradient-to-br from-purple-50 to-pink-100 border-purple-200">
              <h4 className="font-semibold text-purple-900 mb-2">Frequency Analysis</h4>
              <p className="text-sm text-purple-700">
                Number of purchases - Higher frequency indicates loyalty
              </p>
              <div className="mt-3">
                <div className="text-2xl font-bold text-purple-900">
                  {rfmScatterData.length > 0 ? 
                    Math.round(rfmScatterData.reduce((sum, c) => sum + c.frequency, 0) / rfmScatterData.length) 
                    : 0
                  }
                </div>
                <p className="text-xs text-purple-600">Average purchases</p>
              </div>
            </div>
            
            <div className="metric-card bg-gradient-to-br from-green-50 to-emerald-100 border-green-200">
              <h4 className="font-semibold text-green-900 mb-2">Monetary Analysis</h4>
              <p className="text-sm text-green-700">
                Total spent - Higher value customers are more profitable
              </p>
              <div className="mt-3">
                <div className="text-2xl font-bold text-green-900">
                  ${rfmScatterData.length > 0 ? 
                    Math.round(rfmScatterData.reduce((sum, c) => sum + c.monetary, 0) / rfmScatterData.length) 
                    : 0
                  }
                </div>
                <p className="text-xs text-green-600">Average spend</p>
              </div>
            </div>
          </div>
        </div>

        {/* Chart Visualizations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          
          {/* Segment Distribution */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Customer Segment Distribution</h3>
            <div className="chart-container-large">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segmentData}
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percentage }) => `${name}: ${percentage}%`}
                  >
                    {segmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* LTV by Segment */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Lifetime Value by Segment</h3>
            <div className="chart-container-large">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ltvData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    angle={-45} 
                    textAnchor="end" 
                    height={80}
                    fontSize={12}
                  />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value.toFixed(2)}`, 'Average LTV']} />
                  <Bar dataKey="ltv" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Churn Risk Distribution */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Churn Risk Distribution</h3>
            <div className="chart-container-large">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={churnData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="risk" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#ff8042" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* RFM Scatter Plot */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">RFM Scatter Analysis</h3>
            <div className="chart-container-large">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart
                  data={rfmScatterData.slice(0, 50)} // Limit points for performance
                  margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                >
                  <CartesianGrid />
                  <XAxis 
                    type="number" 
                    dataKey="recency" 
                    name="Recency"
                    label={{ value: 'Recency (Days)', position: 'insideBottom', offset: -10 }}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="frequency" 
                    name="Frequency"
                    label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Scatter name="Customers" dataKey="monetary" fill="#8884d8" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Detailed Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Customer Value Distribution */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Value Distribution</h3>
            <div className="space-y-4">
              {ltvDistribution.map((segment, index) => (
                <div key={segment.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{segment.name}</p>
                    <p className="text-sm text-gray-600">{segment.customers} customers</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">${segment.ltv.toFixed(0)}</p>
                    <p className="text-xs text-gray-500">Avg LTV</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Segment Performance */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Segment Performance</h3>
            <div className="space-y-4">
              {Object.entries(overview?.segments || {}).map(([segment, count]) => {
                const avgLTV = overview.avg_ltv_by_segment[segment] || 0;
                const revenue = avgLTV * count;
                
                return (
                  <div key={segment} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium text-gray-900">{segment}</h4>
                      <span className="text-sm text-gray-600">{count} customers</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Revenue Impact:</span>
                      <span className="font-semibold text-green-600">${revenue.toFixed(0)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Key Metrics Summary */}
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Key Metrics</h3>
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                <p className="text-sm text-blue-600">Total Revenue Potential</p>
                <p className="text-2xl font-bold text-blue-900">
                  ${Object.entries(overview?.avg_ltv_by_segment || {}).reduce((sum, [segment, ltv]) => {
                    return sum + (ltv * (overview.segments[segment] || 0));
                  }, 0).toFixed(0)}
                </p>
              </div>
              
              <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                <p className="text-sm text-green-600">High Value Customers</p>
                <p className="text-2xl font-bold text-green-900">
                  {overview?.high_value_customers || 0}
                </p>
                <p className="text-xs text-green-600">
                  {((overview?.high_value_customers / overview?.total_customers) * 100).toFixed(1)}% of total
                </p>
              </div>
              
              <div className="p-3 bg-red-50 rounded-lg border-l-4 border-red-500">
                <p className="text-sm text-red-600">At-Risk Revenue</p>
                <p className="text-2xl font-bold text-red-900">
                  ${(overview?.churn_risk_customers * 
                    (Object.values(overview?.avg_ltv_by_segment || {}).reduce((a, b) => a + b, 0) / 
                     Object.keys(overview?.avg_ltv_by_segment || {}).length || 1)).toFixed(0)}
                </p>
              </div>
              
              <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                <p className="text-sm text-purple-600">Customer Segments</p>
                <p className="text-2xl font-bold text-purple-900">
                  {Object.keys(overview?.segments || {}).length}
                </p>
                <p className="text-xs text-purple-600">Active segments identified</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;