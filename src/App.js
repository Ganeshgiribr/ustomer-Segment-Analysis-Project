import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import axios from "axios";
import Dashboard from "./components/Dashboard";
import CustomerSegments from "./components/CustomerSegments";
import Analytics from "./components/Analytics";
import CustomerScoring from "./components/CustomerScoring";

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
          <h1 className="text-2xl font-bold">Customer Analytics Hub</h1>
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
          <Link to="/scoring" className="hover:text-blue-200 transition-colors font-medium">
            Live Scoring
          </Link>
        </div>
      </div>
    </nav>
  );
};

const Home = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStatus, setProcessStatus] = useState(null);
  const [dataProcessed, setDataProcessed] = useState(false);

  const checkDataStatus = async () => {
    try {
      const response = await axios.get(`${API}/analysis/overview`);
      if (response.data) {
        setDataProcessed(true);
      }
    } catch (error) {
      setDataProcessed(false);
    }
  };

  const processData = async () => {
    setIsProcessing(true);
    try {
      const response = await axios.post(`${API}/data/process`);
      setProcessStatus(response.data);
      setDataProcessed(true);
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('Error processing data:', error);
      setProcessStatus({ status: 'error', message: error.response?.data?.detail || 'Processing failed' });
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    checkDataStatus();
  }, []);

  if (!dataProcessed && !processStatus) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto py-12 px-4">
          <div className="text-center">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="mb-6">
                <svg className="w-24 h-24 text-blue-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Customer Segmentation & LTV Analysis
                </h2>
                <p className="text-lg text-gray-600 mb-8">
                  Welcome to your comprehensive customer analytics platform. Get ready to unlock powerful insights
                  about your customers through advanced segmentation and lifetime value analysis.
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">RFM Analysis</h3>
                  <p className="text-sm text-blue-700">Recency, Frequency, and Monetary value segmentation</p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-purple-900 mb-2">ML Clustering</h3>
                  <p className="text-sm text-purple-700">AI-powered customer segmentation using K-Means</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">LTV Prediction</h3>
                  <p className="text-sm text-green-700">Lifetime value forecasting and churn prediction</p>
                </div>
              </div>
              
              <button
                onClick={processData}
                disabled={isProcessing}
                className={`px-8 py-3 rounded-lg font-semibold text-white text-lg transition-all ${
                  isProcessing 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transform hover:scale-105'
                }`}
              >
                {isProcessing ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing Data...
                  </div>
                ) : (
                  'Start Analysis'
                )}
              </button>
              
              <p className="text-sm text-gray-500 mt-4">
                This will download the Online Retail Dataset and perform comprehensive customer analysis
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (processStatus && processStatus.status === 'success') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto py-12 px-4">
          <div className="text-center">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="mb-6">
                <svg className="w-24 h-24 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Analysis Complete!</h2>
                <p className="text-lg text-gray-600 mb-6">
                  Successfully processed {processStatus.total_records} records and analyzed {processStatus.total_customers} customers.
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                {Object.entries(processStatus.segments_created).map(([segment, count]) => (
                  <div key={segment} className="bg-gray-50 p-3 rounded-lg">
                    <span className="font-semibold">{segment}:</span> {count} customers
                  </div>
                ))}
              </div>
              
              <p className="text-sm text-gray-500">Redirecting to dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <Dashboard />;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/segments" element={<CustomerSegments />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/scoring" element={<CustomerScoring />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;