import React from 'react';
import './Section.css';

function InsightsSection({ report }) {
  const { insights } = report;

  return (
    <div className="section">
      <h3>Product Intelligence Insights</h3>

      {insights.databaseDesign && insights.databaseDesign.length > 0 && (
        <div className="insight-category">
          <h4>🗄️ Database Design Insights</h4>
          <div className="insights-list">
            {insights.databaseDesign.map((insight, index) => (
              <div key={index} className="insight-item">
                <div className="insight-type">{insight.type}</div>
                <div className="insight-endpoint">{insight.endpoint}</div>
                <div className="insight-structure">Structure: {insight.structure}</div>
                {insight.sampleKeys && insight.sampleKeys.length > 0 && (
                  <div className="insight-keys">
                    <strong>Sample Keys:</strong> {insight.sampleKeys.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {insights.productDesign && insights.productDesign.length > 0 && (
        <div className="insight-category">
          <h4>🎨 Product Design Insights</h4>
          <div className="insights-list">
            {insights.productDesign.map((insight, index) => (
              <div key={index} className="insight-item">
                <div className="insight-type">{insight.type}</div>
                <div className="insight-count">Count: {insight.count}</div>
                {insight.examples && insight.examples.length > 0 && (
                  <div className="insight-examples">
                    <strong>Examples:</strong>
                    <ul>
                      {insight.examples.map((example, i) => (
                        <li key={i}>
                          <a href={example} target="_blank" rel="noopener noreferrer">
                            {example}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {insights.technologies && insights.technologies.length > 0 && (
        <div className="insight-category">
          <h4>⚙️ Technologies Detected</h4>
          <div className="insights-list">
            {insights.technologies.map((tech, index) => (
              <div key={index} className="insight-item">
                <div className="insight-type">{tech.type}</div>
                <div className="insight-value">{tech.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(!insights.databaseDesign || insights.databaseDesign.length === 0) &&
       (!insights.productDesign || insights.productDesign.length === 0) &&
       (!insights.technologies || insights.technologies.length === 0) && (
        <div className="empty-state">No insights available</div>
      )}
    </div>
  );
}

export default InsightsSection;

