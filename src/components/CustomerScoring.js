import React, { useState } from 'react';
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
          <h1 className="text-2xl font-bold">Real-Time Customer Scoring</h1>
        </div>
        <div className="flex space-x-6">
          <Link to="/" className="hover:text-blue-200 transition-colors font-medium">
            Dashboard
          </Link>
          <Link to="/segments" className="hover:text-blue-200 transition-colors font-medium">
            Segments
          </Link>
          <Link to="/analytics" className="hover:text-blue-200 transition-colors font-medium">
            Analytics
          </Link>
          <Link to="/scoring" className="text-blue-200 font-medium">
            Live Scoring
          </Link>
        </div>
      </div>
    </nav>
  );
};

const CustomerScoring = () => {
  const [formData, setFormData] = useState({
    customer_id: '',
    recency: '',
    frequency: '',
    monetary: ''
  });
  const [scoring, setScoring] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setScoring(true);
    setError(null);
    setResult(null);

    try {
      const requestData = {
        customer_id: formData.customer_id,
        recency: parseFloat(formData.recency),
        frequency: parseInt(formData.frequency),
        monetary: parseFloat(formData.monetary)
      };

      const response = await axios.post(`${API}/customers/score`, requestData);
      setResult(response.data);
    } catch (error) {
      console.error('Error scoring customer:', error);
      setError(error.response?.data?.detail || 'Failed to score customer');
    } finally {
      setScoring(false);
    }
  };

  const handleReset = () => {
    setFormData({
      customer_id: '',
      recency: '',
      frequency: '',
      monetary: ''
    });
    setResult(null);
    setError(null);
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
    if (probability < 0.3) return 'Low Risk';
    if (probability < 0.7) return 'Medium Risk';
    return 'High Risk';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-6xl mx-auto py-8 px-4">
        {/* Page Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">Real-Time Customer Scoring</h2>
            <p className="text-gray-600 mt-2">
              Analyze individual customers using RFM metrics to predict segment, LTV, and churn risk
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Customer Information</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="form-label">Customer ID</label>
                <input
                  type="text"
                  name="customer_id"
                  value={formData.customer_id}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter unique customer identifier"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="form-label">
                    Recency (Days)
                    <span className="block text-xs text-gray-500 font-normal">
                      Days since last purchase
                    </span>
                  </label>
                  <input
                    type="number"
                    name="recency"
                    value={formData.recency}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="e.g., 30"
                    min="0"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">
                    Frequency
                    <span className="block text-xs text-gray-500 font-normal">
                      Number of purchases
                    </span>
                  </label>
                  <input
                    type="number"
                    name="frequency"
                    value={formData.frequency}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="e.g., 5"
                    min="1"
                    required
                  />
                </div>

                <div>
                  <label className="form-label">
                    Monetary ($)
                    <span className="block text-xs text-gray-500 font-normal">
                      Total amount spent
                    </span>
                  </label>
                  <input
                    type="number"
                    name="monetary"
                    value={formData.monetary}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="e.g., 1200.00"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={scoring}
                  className={`flex-1 py-3 px-4 rounded-lg font-semibold text-white transition-all ${
                    scoring 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transform hover:scale-105'
                  }`}
                >
                  {scoring ? (
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Analyzing...
                    </div>
                  ) : (
                    'Score Customer'
                  )}
                </button>
                
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition-colors"
                >
                  Reset
                </button>
              </div>
            </form>

            {/* Example Values */}
            <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">Example Values</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p><strong>High-Value Customer:</strong> Recency: 15, Frequency: 20, Monetary: $5000</p>
                <p><strong>At-Risk Customer:</strong> Recency: 200, Frequency: 5, Monetary: $800</p>
                <p><strong>New Customer:</strong> Recency: 10, Frequency: 1, Monetary: $150</p>
              </div>
            </div>
          </div>

          {/* Results Panel */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Analysis Results</h3>
            
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-red-800">{error}</p>
                </div>
              </div>
            )}

            {result ? (
              <div className="space-y-6">
                {/* Customer Segment */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">Customer Segment</h4>
                    <span className={getSegmentBadgeClass(result.segment)}>
                      {result.segment}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{result.segment_description}</p>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <h4 className="font-semibold text-green-900">Predicted LTV</h4>
                    <p className="text-2xl font-bold text-green-700">${result.ltv_prediction.toLocaleString()}</p>
                  </div>
                  
                  <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                    <h4 className="font-semibold text-red-900">Churn Risk</h4>
                    <div className="flex items-center justify-between">
                      <p className="text-2xl font-bold text-red-700">{(result.churn_probability * 100).toFixed(1)}%</p>
                      <span className={getChurnRiskClass(result.churn_probability)}>
                        {getChurnRiskLabel(result.churn_probability)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-900 mb-3">Personalized Recommendations</h4>
                  <div className="space-y-2">
                    {result.recommendations && result.recommendations.length > 0 ? (
                      result.recommendations.map((recommendation, index) => (
                        <div key={index} className="flex items-start">
                          <svg className="w-4 h-4 text-blue-600 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="text-sm text-blue-800">{recommendation}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-blue-800">Standard engagement strategy recommended</p>
                    )}
                  </div>
                </div>

                {/* RFM Breakdown */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-3">RFM Analysis Breakdown</h4>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-sm text-gray-600">Recency</p>
                      <p className="text-lg font-bold text-gray-900">{formData.recency} days</p>
                      <p className="text-xs text-gray-500">
                        {parseInt(formData.recency) <= 30 ? 'Recent' : 
                         parseInt(formData.recency) <= 90 ? 'Moderate' : 'Distant'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Frequency</p>
                      <p className="text-lg font-bold text-gray-900">{formData.frequency} purchases</p>
                      <p className="text-xs text-gray-500">
                        {parseInt(formData.frequency) >= 10 ? 'High' : 
                         parseInt(formData.frequency) >= 3 ? 'Medium' : 'Low'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Monetary</p>
                      <p className="text-lg font-bold text-gray-900">${parseFloat(formData.monetary).toLocaleString()}</p>
                      <p className="text-xs text-gray-500">
                        {parseFloat(formData.monetary) >= 1000 ? 'High Value' : 
                         parseFloat(formData.monetary) >= 300 ? 'Medium Value' : 'Low Value'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="text-gray-500">Enter customer data and click "Score Customer" to see analysis results</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerScoring;