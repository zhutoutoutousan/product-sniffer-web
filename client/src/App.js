import React, { useState } from 'react';
import './App.css';
import ReportViewer from './components/ReportViewer';
import UrlInput from './components/UrlInput';

function App() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async (url) => {
    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to analyze URL');
      }

      const data = await response.json();
      setReport(data);
    } catch (err) {
      setError(err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🔍 Product Sniffer</h1>
        <p>Intelligence Tool for Product Analysis</p>
      </header>

      <main className="App-main">
        <UrlInput onAnalyze={handleAnalyze} loading={loading} />
        
        {error && (
          <div className="error-message">
            <strong>Error:</strong> {error}
          </div>
        )}

        {report && <ReportViewer report={report} />}
      </main>
    </div>
  );
}

export default App;

