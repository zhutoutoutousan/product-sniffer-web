const puppeteer = require('puppeteer');
const { URL } = require('url');
const cheerio = require('cheerio');
const { deduplicateUrls } = require('../utils/urlDeduplicator');

/**
 * Analyzes a URL and extracts product intelligence
 * @param {string} targetUrl - The URL to analyze
 * @returns {Promise<Object>} Analysis report
 */
async function analyzeUrl(targetUrl) {
  let browser;
  const networkRequests = [];
  const networkResponses = new Map();
  
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu'
      ]
    });

    const page = await browser.newPage();
    
    // Set user agent to avoid bot detection
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    // Intercept network requests
    page.on('request', (request) => {
      const requestData = {
        url: request.url(),
        method: request.method(),
        headers: request.headers(),
        postData: request.postData(),
        resourceType: request.resourceType(),
        timestamp: Date.now()
      };
      networkRequests.push(requestData);
    });

    // Intercept network responses
    page.on('response', async (response) => {
      const url = response.url();
      const status = response.status();
      
      try {
        // Only capture JSON and API-like responses
        const contentType = response.headers()['content-type'] || '';
        if (
          contentType.includes('application/json') ||
          contentType.includes('application/xml') ||
          url.includes('/api/') ||
          url.includes('/graphql') ||
          status >= 400
        ) {
          let body = null;
          try {
            body = await response.text();
            // Try to parse as JSON
            try {
              body = JSON.parse(body);
            } catch (e) {
              // Keep as string if not JSON
            }
          } catch (e) {
            body = 'Unable to read response body';
          }

          networkResponses.set(url, {
            url,
            status,
            headers: response.headers(),
            body,
            contentType,
            timestamp: Date.now()
          });
        }
      } catch (error) {
        console.error(`Error capturing response for ${url}:`, error.message);
      }
    });

    // Navigate to the page
    console.log(`Navigating to ${targetUrl}...`);
    await page.goto(targetUrl, {
      waitUntil: 'networkidle2',
      timeout: 30000
    });

    // Wait a bit for dynamic content to load
    await page.waitForTimeout(2000);

    // Get page content
    const html = await page.content();
    const $ = cheerio.load(html);

    // Extract all links
    const allLinks = [];
    $('a[href]').each((i, elem) => {
      const href = $(elem).attr('href');
      if (href) {
        try {
          // Convert relative URLs to absolute
          const absoluteUrl = new URL(href, targetUrl).href;
          allLinks.push({
            url: absoluteUrl,
            text: $(elem).text().trim(),
            title: $(elem).attr('title') || ''
          });
        } catch (e) {
          // Skip invalid URLs
        }
      }
    });

    // Extract images
    const images = [];
    $('img[src]').each((i, elem) => {
      const src = $(elem).attr('src');
      if (src) {
        try {
          const absoluteUrl = new URL(src, targetUrl).href;
          images.push({
            url: absoluteUrl,
            alt: $(elem).attr('alt') || '',
            title: $(elem).attr('title') || ''
          });
        } catch (e) {
          // Skip invalid URLs
        }
      }
    });

    // Extract meta tags
    const metaTags = {};
    $('meta').each((i, elem) => {
      const name = $(elem).attr('name') || $(elem).attr('property') || $(elem).attr('itemprop');
      const content = $(elem).attr('content');
      if (name && content) {
        metaTags[name] = content;
      }
    });

    // Extract scripts
    const scripts = [];
    $('script[src]').each((i, elem) => {
      const src = $(elem).attr('src');
      if (src) {
        try {
          const absoluteUrl = new URL(src, targetUrl).href;
          scripts.push(absoluteUrl);
        } catch (e) {
          // Skip invalid URLs
        }
      }
    });

    // Extract stylesheets
    const stylesheets = [];
    $('link[rel="stylesheet"]').each((i, elem) => {
      const href = $(elem).attr('href');
      if (href) {
        try {
          const absoluteUrl = new URL(href, targetUrl).href;
          stylesheets.push(absoluteUrl);
        } catch (e) {
          // Skip invalid URLs
        }
      }
    });

    // Deduplicate links
    const uniqueLinks = deduplicateUrls(allLinks.map(l => l.url));
    const deduplicatedLinks = allLinks.filter(link => 
      uniqueLinks.includes(link.url)
    );

    // Get page title
    const title = $('title').text() || '';

    // Get base URL
    const baseUrl = new URL(targetUrl);

    // Prepare API calls data
    const apiCalls = Array.from(networkResponses.values())
      .filter(response => {
        // Filter for API-like endpoints
        return response.url.includes('/api/') ||
               response.url.includes('/graphql') ||
               response.contentType.includes('application/json') ||
               response.status >= 400;
      })
      .map(response => ({
        url: response.url,
        method: networkRequests.find(r => r.url === response.url)?.method || 'GET',
        status: response.status,
        headers: response.headers,
        requestBody: networkRequests.find(r => r.url === response.url)?.postData || null,
        responseBody: response.body,
        contentType: response.contentType,
        timestamp: response.timestamp
      }));

    // Generate insights
    const insights = generateInsights(apiCalls, deduplicatedLinks, metaTags);

    return {
      url: targetUrl,
      title,
      baseDomain: baseUrl.hostname,
      timestamp: new Date().toISOString(),
      links: {
        total: allLinks.length,
        unique: deduplicatedLinks.length,
        items: deduplicatedLinks
      },
      images: {
        total: images.length,
        items: images
      },
      scripts: {
        total: scripts.length,
        items: scripts
      },
      stylesheets: {
        total: stylesheets.length,
        items: stylesheets
      },
      apiCalls: {
        total: apiCalls.length,
        items: apiCalls
      },
      metaTags,
      insights
    };

  } catch (error) {
    console.error('Error during scraping:', error);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Generate insights from the collected data
 */
function generateInsights(apiCalls, links, metaTags) {
  const insights = {
    databaseDesign: [],
    productDesign: [],
    architecture: [],
    technologies: []
  };

  // Analyze API calls for database design
  apiCalls.forEach(api => {
    if (api.responseBody && typeof api.responseBody === 'object') {
      // Look for database-like structures
      if (Array.isArray(api.responseBody)) {
        insights.databaseDesign.push({
          type: 'Array Response',
          endpoint: api.url,
          structure: 'Array of items',
          sampleKeys: api.responseBody[0] ? Object.keys(api.responseBody[0]) : []
        });
      } else if (api.responseBody.data) {
        insights.databaseDesign.push({
          type: 'Data Object',
          endpoint: api.url,
          structure: 'Nested data object',
          sampleKeys: Object.keys(api.responseBody.data)
        });
      }
    }
  });

  // Analyze links for product structure
  const linkPatterns = {
    product: /product|item|detail|view/i,
    category: /category|cat|type|tag/i,
    user: /user|profile|account|member/i,
    search: /search|query|filter/i
  };

  Object.entries(linkPatterns).forEach(([type, pattern]) => {
    const matches = links.filter(link => pattern.test(link.url));
    if (matches.length > 0) {
      insights.productDesign.push({
        type: `${type.charAt(0).toUpperCase() + type.slice(1)} Pages`,
        count: matches.length,
        examples: matches.slice(0, 5).map(l => l.url)
      });
    }
  });

  // Detect technologies from meta tags and scripts
  if (metaTags['generator']) {
    insights.technologies.push({
      type: 'CMS/Generator',
      value: metaTags['generator']
    });
  }

  return insights;
}

module.exports = { analyzeUrl };

