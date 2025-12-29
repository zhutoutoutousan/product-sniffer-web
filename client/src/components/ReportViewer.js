import React, { useState } from 'react';
import './ReportViewer.css';
import LinksSection from './sections/LinksSection';
import ApiCallsSection from './sections/ApiCallsSection';
import InsightsSection from './sections/InsightsSection';
import SummarySection from './sections/SummarySection';
import { exportToCompactFormat, exportToCompactJSON } from '../utils/exportUtils';

function ReportViewer({ report }) {
  const [activeTab, setActiveTab] = useState('summary');

  const handleExport = (format) => {
    let content, filename, mimeType;
    
    if (format === 'txt') {
      content = exportToCompactFormat(report);
      filename = `product-intelligence-${report.baseDomain}-${Date.now()}.txt`;
      mimeType = 'text/plain';
    } else if (format === 'json') {
      content = exportToCompactJSON(report);
      filename = `product-intelligence-${report.baseDomain}-${Date.now()}.json`;
      mimeType = 'application/json';
    }
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: 'summary', label: 'Summary', icon: '📊' },
    { id: 'links', label: 'Links', icon: '🔗' },
    { id: 'api', label: 'API Calls', icon: '🌐' },
    { id: 'insights', label: 'Insights', icon: '💡' },
  ];

  return (
    <div className="report-viewer">
      <div className="report-header">
        <div className="report-header-top">
          <h2>Analysis Report</h2>
          <div className="export-buttons">
            <button 
              className="export-btn" 
              onClick={() => handleExport('txt')}
              title="Export as compact text (AI-readable)"
            >
              📄 Export TXT
            </button>
            <button 
              className="export-btn" 
              onClick={() => handleExport('json')}
              title="Export as compact JSON"
            >
              📦 Export JSON
            </button>
          </div>
        </div>
        <div className="report-meta">
          <span className="meta-item">
            <strong>URL:</strong> {report.url}
          </span>
          <span className="meta-item">
            <strong>Title:</strong> {report.title || 'N/A'}
          </span>
          <span className="meta-item">
            <strong>Domain:</strong> {report.baseDomain}
          </span>
          <span className="meta-item">
            <strong>Generated:</strong> {new Date(report.timestamp).toLocaleString()}
          </span>
        </div>
      </div>

      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'summary' && <SummarySection report={report} />}
        {activeTab === 'links' && <LinksSection report={report} />}
        {activeTab === 'api' && <ApiCallsSection report={report} />}
        {activeTab === 'insights' && <InsightsSection report={report} />}
      </div>
    </div>
  );
}

export default ReportViewer;

