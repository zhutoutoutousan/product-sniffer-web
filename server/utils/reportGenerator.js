/**
 * Generates a formatted report from analysis data
 * @param {Object} data - Analysis data
 * @returns {string} Formatted report
 */
function generateReport(data) {
  let report = `# Product Intelligence Report\n\n`;
  report += `**URL:** ${data.url}\n`;
  report += `**Title:** ${data.title}\n`;
  report += `**Domain:** ${data.baseDomain}\n`;
  report += `**Generated:** ${data.timestamp}\n\n`;

  report += `## Summary\n\n`;
  report += `- **Total Links:** ${data.links.total}\n`;
  report += `- **Unique Links:** ${data.links.unique}\n`;
  report += `- **Images:** ${data.images.total}\n`;
  report += `- **API Calls:** ${data.apiCalls.total}\n`;
  report += `- **Scripts:** ${data.scripts.total}\n`;
  report += `- **Stylesheets:** ${data.stylesheets.total}\n\n`;

  if (data.insights.databaseDesign.length > 0) {
    report += `## Database Design Insights\n\n`;
    data.insights.databaseDesign.forEach(insight => {
      report += `### ${insight.type}\n`;
      report += `- **Endpoint:** ${insight.endpoint}\n`;
      report += `- **Structure:** ${insight.structure}\n`;
      if (insight.sampleKeys.length > 0) {
        report += `- **Sample Keys:** ${insight.sampleKeys.join(', ')}\n`;
      }
      report += `\n`;
    });
  }

  if (data.insights.productDesign.length > 0) {
    report += `## Product Design Insights\n\n`;
    data.insights.productDesign.forEach(insight => {
      report += `### ${insight.type}\n`;
      report += `- **Count:** ${insight.count}\n`;
      report += `- **Examples:**\n`;
      insight.examples.forEach(example => {
        report += `  - ${example}\n`;
      });
      report += `\n`;
    });
  }

  if (data.apiCalls.items.length > 0) {
    report += `## API Calls\n\n`;
    data.apiCalls.items.forEach((api, index) => {
      report += `### ${index + 1}. ${api.method} ${api.url}\n`;
      report += `- **Status:** ${api.status}\n`;
      report += `- **Content-Type:** ${api.contentType}\n`;
      if (api.requestBody) {
        report += `- **Request Body:** ${api.requestBody.substring(0, 200)}...\n`;
      }
      if (api.responseBody) {
        const bodyStr = typeof api.responseBody === 'string' 
          ? api.responseBody 
          : JSON.stringify(api.responseBody, null, 2);
        report += `- **Response:** \`\`\`json\n${bodyStr.substring(0, 500)}${bodyStr.length > 500 ? '...' : ''}\n\`\`\`\n`;
      }
      report += `\n`;
    });
  }

  return report;
}

module.exports = { generateReport };

