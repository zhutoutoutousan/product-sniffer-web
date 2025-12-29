/**
 * Exports report data in a compact, AI-readable format
 * Optimized for token efficiency while maintaining readability
 */
export function exportToCompactFormat(report) {
  const lines = [];

  // Header
  lines.push(`# Product Intelligence Report`);
  lines.push(`URL: ${report.url}`);
  lines.push(`Domain: ${report.baseDomain}`);
  lines.push(`Title: ${report.title || 'N/A'}`);
  lines.push(`Timestamp: ${report.timestamp}`);
  lines.push('');

  // Summary Stats (compact)
  lines.push(`## Summary`);
  lines.push(`Links: ${report.links.unique}/${report.links.total} (unique/total)`);
  lines.push(`API Calls: ${report.apiCalls.total}`);
  lines.push(`Images: ${report.images.total}`);
  lines.push(`Scripts: ${report.scripts.total}`);
  lines.push('');

  // Key Links (first 30 unique, most important)
  if (report.links.items.length > 0) {
    lines.push(`## Key Links (${Math.min(30, report.links.items.length)} of ${report.links.unique})`);
    report.links.items.slice(0, 30).forEach(link => {
      const text = link.text ? ` [${link.text.substring(0, 50)}]` : '';
      lines.push(`- ${link.url}${text}`);
    });
    if (report.links.items.length > 30) {
      lines.push(`... and ${report.links.items.length - 30} more links`);
    }
    lines.push('');
  }

  // API Calls (compact format)
  if (report.apiCalls.items.length > 0) {
    lines.push(`## API Calls (${report.apiCalls.total})`);
    report.apiCalls.items.forEach((api, idx) => {
      lines.push(`### API ${idx + 1}: ${api.method} ${api.url}`);
      lines.push(`Status: ${api.status}`);
      
      // Request body (truncated)
      if (api.requestBody) {
        const reqBody = typeof api.requestBody === 'string' 
          ? api.requestBody.substring(0, 200) 
          : JSON.stringify(api.requestBody).substring(0, 200);
        lines.push(`Request: ${reqBody}${reqBody.length >= 200 ? '...' : ''}`);
      }

      // Response body (compact, key fields only)
      if (api.responseBody) {
        if (typeof api.responseBody === 'object') {
          // Extract key structure info
          if (Array.isArray(api.responseBody)) {
            lines.push(`Response: Array[${api.responseBody.length}]`);
            if (api.responseBody.length > 0 && api.responseBody[0]) {
              const keys = Object.keys(api.responseBody[0]);
              lines.push(`Keys: ${keys.slice(0, 15).join(', ')}${keys.length > 15 ? '...' : ''}`);
              // Show sample values for first item
              if (api.responseBody.length > 0) {
                const sample = api.responseBody[0];
                const sampleData = Object.entries(sample)
                  .slice(0, 5)
                  .map(([k, v]) => `${k}:${typeof v === 'string' ? v.substring(0, 30) : v}`)
                  .join(', ');
                if (sampleData) {
                  lines.push(`Sample: {${sampleData}}`);
                }
              }
            }
          } else {
            const topKeys = Object.keys(api.responseBody).slice(0, 15);
            lines.push(`Response: Object with keys: ${topKeys.join(', ')}${Object.keys(api.responseBody).length > 15 ? '...' : ''}`);
            // Show sample values
            const sampleData = Object.entries(api.responseBody)
              .slice(0, 5)
              .map(([k, v]) => `${k}:${typeof v === 'string' ? v.substring(0, 30) : v}`)
              .join(', ');
            if (sampleData) {
              lines.push(`Sample: {${sampleData}}`);
            }
          }
        } else {
          const respBody = api.responseBody.substring(0, 400);
          lines.push(`Response: ${respBody}${respBody.length >= 400 ? '...' : ''}`);
        }
      }
      lines.push('');
    });
  }

  // Insights (most important)
  if (report.insights) {
    lines.push(`## Insights`);
    
    // Database Design
    if (report.insights.databaseDesign && report.insights.databaseDesign.length > 0) {
      lines.push(`### Database Design`);
      report.insights.databaseDesign.forEach(insight => {
        lines.push(`- ${insight.type}: ${insight.endpoint}`);
        lines.push(`  Structure: ${insight.structure}`);
        if (insight.sampleKeys && insight.sampleKeys.length > 0) {
          lines.push(`  Keys: ${insight.sampleKeys.slice(0, 20).join(', ')}${insight.sampleKeys.length > 20 ? '...' : ''}`);
        }
      });
      lines.push('');
    }

    // Product Design
    if (report.insights.productDesign && report.insights.productDesign.length > 0) {
      lines.push(`### Product Design`);
      report.insights.productDesign.forEach(insight => {
        lines.push(`- ${insight.type}: ${insight.count} pages`);
        if (insight.examples && insight.examples.length > 0) {
          lines.push(`  Examples: ${insight.examples.slice(0, 5).join(', ')}${insight.examples.length > 5 ? '...' : ''}`);
        }
      });
      lines.push('');
    }

    // Technologies
    if (report.insights.technologies && report.insights.technologies.length > 0) {
      lines.push(`### Technologies`);
      report.insights.technologies.forEach(tech => {
        lines.push(`- ${tech.type}: ${tech.value}`);
      });
      lines.push('');
    }
  }

  // Meta tags (key ones only)
  if (report.metaTags && Object.keys(report.metaTags).length > 0) {
    const importantMeta = ['description', 'keywords', 'og:title', 'og:description', 'og:type', 'generator', 'author'];
    const hasImportant = importantMeta.some(key => report.metaTags[key]);
    if (hasImportant) {
      lines.push(`## Key Meta Tags`);
      importantMeta.forEach(key => {
        if (report.metaTags[key]) {
          const value = report.metaTags[key].substring(0, 150);
          lines.push(`${key}: ${value}${report.metaTags[key].length > 150 ? '...' : ''}`);
        }
      });
    }
  }

  return lines.join('\n');
}

/**
 * Exports to JSON format (compact, no pretty printing)
 */
export function exportToCompactJSON(report) {
  // Create a compact version with abbreviated keys
  const compact = {
    url: report.url,
    domain: report.baseDomain,
    title: report.title,
    ts: report.timestamp,
    stats: {
      links: { u: report.links.unique, t: report.links.total },
      apis: report.apiCalls.total,
      imgs: report.images.total,
      scripts: report.scripts.total
    },
    links: report.links.items.slice(0, 100).map(l => ({
      u: l.url,
      t: l.text ? l.text.substring(0, 80) : ''
    })),
    apis: report.apiCalls.items.map(api => {
      const apiData = {
        m: api.method,
        u: api.url,
        s: api.status
      };
      
      if (api.requestBody) {
        apiData.req = typeof api.requestBody === 'string' 
          ? api.requestBody.substring(0, 300) 
          : JSON.stringify(api.requestBody).substring(0, 300);
      }
      
      if (api.responseBody) {
        if (typeof api.responseBody === 'object') {
          if (Array.isArray(api.responseBody)) {
            apiData.res = {
              t: 'array',
              l: api.responseBody.length,
              keys: api.responseBody[0] ? Object.keys(api.responseBody[0]).slice(0, 20) : [],
              sample: api.responseBody[0] ? Object.fromEntries(
                Object.entries(api.responseBody[0]).slice(0, 10).map(([k, v]) => [
                  k, 
                  typeof v === 'string' ? v.substring(0, 100) : v
                ])
              ) : null
            };
          } else {
            apiData.res = {
              t: 'object',
              keys: Object.keys(api.responseBody).slice(0, 20),
              sample: Object.fromEntries(
                Object.entries(api.responseBody).slice(0, 10).map(([k, v]) => [
                  k,
                  typeof v === 'string' ? v.substring(0, 100) : v
                ])
              )
            };
          }
        } else {
          apiData.res = api.responseBody.substring(0, 500);
        }
      }
      
      return apiData;
    }),
    insights: {
      db: (report.insights.databaseDesign || []).map(i => ({
        type: i.type,
        endpoint: i.endpoint,
        structure: i.structure,
        keys: i.sampleKeys ? i.sampleKeys.slice(0, 20) : []
      })),
      product: (report.insights.productDesign || []).map(i => ({
        type: i.type,
        count: i.count,
        examples: i.examples ? i.examples.slice(0, 5) : []
      })),
      tech: report.insights.technologies || []
    }
  };

  return JSON.stringify(compact, null, 0); // No indentation to save space
}

