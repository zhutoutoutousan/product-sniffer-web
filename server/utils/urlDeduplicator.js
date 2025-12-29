const { URL } = require('url');

/**
 * Deduplicates URLs by removing pagination, query parameters, and similar variations
 * @param {string[]} urls - Array of URLs to deduplicate
 * @returns {string[]} Array of unique URLs
 */
function deduplicateUrls(urls) {
  const seen = new Set();
  const uniqueUrls = [];
  const baseUrls = new Map(); // Track base URLs to detect pagination

  urls.forEach(url => {
    try {
      const parsed = new URL(url);
      const baseUrl = `${parsed.protocol}//${parsed.hostname}${parsed.pathname}`;
      
      // Remove common pagination parameters
      const paginationParams = [
        'page', 'p', 'offset', 'limit', 'per_page',
        'start', 'skip', 'cursor', 'after', 'before'
      ];
      
      // Remove pagination and tracking parameters
      const cleanParams = new URLSearchParams();
      parsed.searchParams.forEach((value, key) => {
        const lowerKey = key.toLowerCase();
        // Keep important params, remove pagination and tracking
        if (!paginationParams.includes(lowerKey) &&
            !lowerKey.startsWith('utm_') &&
            !lowerKey.startsWith('_') &&
            lowerKey !== 'ref' &&
            lowerKey !== 'source') {
          cleanParams.append(key, value);
        }
      });

      // Create normalized URL
      const normalized = `${baseUrl}${cleanParams.toString() ? '?' + cleanParams.toString() : ''}${parsed.hash}`;
      
      // Check for pagination patterns
      const paginationPattern = /\/page\/\d+|\/p\/\d+|\/p\d+|\?page=\d+/i;
      if (paginationPattern.test(url)) {
        // Use base URL without pagination
        const baseWithoutPagination = baseUrl.replace(/\/page\/\d+|\/p\/\d+|\/p\d+/i, '');
        if (!seen.has(baseWithoutPagination)) {
          seen.add(baseWithoutPagination);
          uniqueUrls.push(baseWithoutPagination);
        }
        return;
      }

      // Check for similar URLs (same path with different query params)
      if (!seen.has(normalized)) {
        seen.add(normalized);
        uniqueUrls.push(normalized);
      }
    } catch (e) {
      // Skip invalid URLs
    }
  });

  return uniqueUrls;
}

/**
 * Groups similar URLs together
 * @param {string[]} urls - Array of URLs
 * @returns {Object} Grouped URLs
 */
function groupSimilarUrls(urls) {
  const groups = new Map();

  urls.forEach(url => {
    try {
      const parsed = new URL(url);
      const basePath = parsed.pathname.split('/').slice(0, -1).join('/');
      const key = `${parsed.hostname}${basePath}`;
      
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key).push(url);
    } catch (e) {
      // Skip invalid URLs
    }
  });

  return Object.fromEntries(groups);
}

module.exports = { deduplicateUrls, groupSimilarUrls };

