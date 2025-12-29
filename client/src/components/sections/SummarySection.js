import React from 'react';
import './Section.css';

function SummarySection({ report }) {
  const stats = [
    { label: 'Total Links', value: report.links.total, icon: '🔗' },
    { label: 'Unique Links', value: report.links.unique, icon: '✨' },
    { label: 'API Calls', value: report.apiCalls.total, icon: '🌐' },
    { label: 'Images', value: report.images.total, icon: '🖼️' },
    { label: 'Scripts', value: report.scripts.total, icon: '📜' },
    { label: 'Stylesheets', value: report.stylesheets.total, icon: '🎨' },
  ];

  return (
    <div className="section">
      <h3>Summary Statistics</h3>
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      {report.metaTags && Object.keys(report.metaTags).length > 0 && (
        <div className="meta-tags">
          <h4>Meta Tags</h4>
          <div className="meta-tags-grid">
            {Object.entries(report.metaTags).map(([key, value]) => (
              <div key={key} className="meta-tag-item">
                <strong>{key}:</strong> {value}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default SummarySection;

