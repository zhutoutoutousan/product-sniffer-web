import React, { useState } from 'react';
import './Section.css';

function ApiCallsSection({ report }) {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const toggleExpand = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const formatBody = (body) => {
    if (typeof body === 'string') {
      try {
        const parsed = JSON.parse(body);
        return JSON.stringify(parsed, null, 2);
      } catch {
        return body;
      }
    }
    return JSON.stringify(body, null, 2);
  };

  return (
    <div className="section">
      <h3>API Calls ({report.apiCalls.total})</h3>
      
      {report.apiCalls.items.length === 0 ? (
        <div className="empty-state">No API calls detected</div>
      ) : (
        <div className="api-calls-list">
          {report.apiCalls.items.map((api, index) => (
            <div key={index} className="api-call-item">
              <div className="api-call-header" onClick={() => toggleExpand(index)}>
                <div className="api-call-method">{api.method}</div>
                <div className="api-call-url">{api.url}</div>
                <div className={`api-call-status status-${Math.floor(api.status / 100)}xx`}>
                  {api.status}
                </div>
                <div className="api-call-toggle">
                  {expandedIndex === index ? '▼' : '▶'}
                </div>
              </div>

              {expandedIndex === index && (
                <div className="api-call-details">
                  <div className="detail-row">
                    <strong>Content-Type:</strong> {api.contentType}
                  </div>
                  
                  {api.requestBody && (
                    <div className="detail-section">
                      <strong>Request Body:</strong>
                      <pre className="code-block">{api.requestBody}</pre>
                    </div>
                  )}

                  {api.responseBody && (
                    <div className="detail-section">
                      <strong>Response Body:</strong>
                      <pre className="code-block">{formatBody(api.responseBody)}</pre>
                    </div>
                  )}

                  {api.headers && Object.keys(api.headers).length > 0 && (
                    <div className="detail-section">
                      <strong>Headers:</strong>
                      <pre className="code-block">
                        {JSON.stringify(api.headers, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ApiCallsSection;

