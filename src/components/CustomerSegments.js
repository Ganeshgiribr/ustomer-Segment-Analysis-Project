import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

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
          <h1 className="text-2xl font-bold">Customer Segments</h1>
        </div>
        <div className="flex space-x-6">
          <Link to="/" className="hover:text-blue-200 transition-colors font-medium">
            Dashboard
          </Link>
          <Link to="/segments" className="text-blue-200 font-medium">
            Segments
          </Link>
          <Link to="/analytics" className="hover:text-blue-200 transition-colors font-medium">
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

const CustomerSegments = () => {
  const [segments, setSegments] = useState([]);
  const [filteredSegments, setFilteredSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSegment, setSelectedSegment] = useState('All');
  const [sortBy, setSortBy] = useState('ltv_prediction');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSegments();
  }, []);

  useEffect(() => {
    filterAndSortSegments();
  }, [segments, selectedSegment, searchTerm, sortBy, sortOrder]);

  const fetchSegments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/customers/segments`);
      setSegments(response.data);
    } catch (error) {
      console.error('Error fetching segments:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortSegments = () => {
    let filtered = segments;

    // Filter by segment
    if (selectedSegment !== 'All') {
      filtered = filtered.filter(customer => customer.segment === selectedSegment);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(customer => 
        customer.customer_id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort
    filtered = filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredSegments(filtered);
  };

  const getSegmentBadgeClass = (segment) => {
    const classes = {
      'Champions': 'segment-badge segment-champions',
      'Loyal Customers': 'segment-badge segment-loyal',
      'Potential Loyalists': 'segment-badge segment-potential',
      'New Customers': 'segment-badge segment-new',
      'At Risk': 'segment-badge segment-at-risk',
      'Lost Customers': 'segment-badge segment-lost',
      'Regular Customers': 'segment-badge segment-regular'
    };
    return classes[segment] || 'segment-badge segment-regular';
  };

  const getChurnRiskClass = (probability) => {
    if (probability < 0.3) return 'segment-badge churn-low';
    if (probability < 0.7) return 'segment-badge churn-medium';
    return 'segment-badge churn-high';
  };

  const getChurnRiskLabel = (probability) => {
    if (probability < 0.3) return 'Low';
    if (probability < 0.7) return 'Medium';
    return 'High';
  };

  const uniqueSegments = [...new Set(segments.map(s => s.segment))].filter(Boolean);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto py-8 px-4">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
              <div className="space-y-2">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="h-16 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto py-8 px-4">
        {/* Filters and Controls */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="form-label">Filter by Segment</label>
              <select 
                value={selectedSegment} 
                onChange={(e) => setSelectedSegment(e.target.value)}
                className="form-input"
              >
                <option value="All">All Segments</option>
                {uniqueSegments.map(segment => (
                  <option key={segment} value={segment}>{segment}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="form-label">Sort by</label>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="form-input"
              >
                <option value="ltv_prediction">LTV Prediction</option>
                <option value="churn_probability">Churn Risk</option>
                <option value="monetary">Monetary Value</option>
                <option value="frequency">Frequency</option>
                <option value="recency">Recency</option>
              </select>
            </div>
            
            <div>
              <label className="form-label">Sort Order</label>
              <select 
                value={sortOrder} 
                onChange={(e) => setSortOrder(e.target.value)}
                className="form-input"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
            
            <div>
              <label className="form-label">Search Customer ID</label>
              <input
                type="text"
                placeholder="Enter customer ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
              />
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Customer Analysis Results
              </h3>
              <p className="text-gray-600">
                Showing {filteredSegments.length} of {segments.length} customers
                {selectedSegment !== 'All' && ` in ${selectedSegment} segment`}
              </p>
            </div>
            <button 
              onClick={fetchSegments}
              className="btn-primary"
            >
              Refresh Data
            </button>
          </div>
        </div>

        {/* Customer Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer ID</th>
                  <th>Segment</th>
                  <th>Recency (Days)</th>
                  <th>Frequency</th>
                  <th>Monetary ($)</th>
                  <th>LTV Prediction ($)</th>
                  <th>Churn Risk</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSegments.map((customer) => (
                  <tr key={customer.customer_id}>
                    <td className="font-mono text-sm">{customer.customer_id}</td>
                    <td>
                      <span className={getSegmentBadgeClass(customer.segment)}>
                        {customer.segment}
                      </span>
                    </td>
                    <td>{customer.recency}</td>
                    <td>{customer.frequency}</td>
                    <td>${customer.monetary.toLocaleString()}</td>
                    <td>${customer.ltv_prediction.toLocaleString()}</td>
                    <td>
                      <span className={getChurnRiskClass(customer.churn_probability)}>
                        {getChurnRiskLabel(customer.churn_probability)} ({(customer.churn_probability * 100).toFixed(1)}%)
                      </span>
                    </td>
                    <td>
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Segment Insights */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {uniqueSegments.map(segment => {
            const segmentCustomers = segments.filter(s => s.segment === segment);
            const avgLTV = segmentCustomers.reduce((sum, c) => sum + c.ltv_prediction, 0) / segmentCustomers.length;
            const avgChurn = segmentCustomers.reduce((sum, c) => sum + c.churn_probability, 0) / segmentCustomers.length;
            
            return (
              <div key={segment} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-gray-900">{segment}</h4>
                  <span className={getSegmentBadgeClass(segment)}>
                    {segmentCustomers.length}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg LTV:</span>
                    <span className="font-semibold">${avgLTV.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Avg Churn Risk:</span>
                    <span className="font-semibold">{(avgChurn * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Customers:</span>
                    <span className="font-semibold">{segmentCustomers.length}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CustomerSegments;