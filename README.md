# Product Sniffer - Intelligence Tool

A powerful web application that analyzes URLs to extract product intelligence, including links, API calls, and insights about database design and product architecture.

## Features

- 🔍 **URL Analysis**: Analyze any URL and extract comprehensive intelligence
- 🔗 **Link Extraction**: Extract all links from a page with intelligent deduplication
- 🌐 **API Call Capture**: Intercept and capture all API calls and responses
- 💡 **Product Insights**: Automatically detect database structures, product patterns, and technologies
- 📊 **Comprehensive Reports**: Beautiful, interactive reports with multiple sections
- ✨ **Smart Deduplication**: Automatically removes pagination and similar URLs
- 📄 **Export Functionality**: Export reports in AI-readable compact formats (TXT/JSON) to save tokens

## Tech Stack

- **Backend**: Node.js, Express, Puppeteer
- **Frontend**: React
- **Key Libraries**: 
  - Puppeteer for browser automation and network interception
  - Cheerio for HTML parsing
  - Express for API server

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Setup

1. **Clone the repository** (if applicable) or navigate to the project directory

2. **Install backend dependencies**:
   ```bash
   npm install
   ```

3. **Install frontend dependencies**:
   ```bash
   cd client
   npm install
   cd ..
   ```

## Running the Application

### Development Mode

Run both backend and frontend concurrently:

```bash
npm run dev
```

Or run them separately:

**Terminal 1 - Backend**:
```bash
npm run server
```

**Terminal 2 - Frontend**:
```bash
npm run client
```

### Production Mode

1. Build the frontend:
   ```bash
   npm run build
   ```

2. Start the server:
   ```bash
   npm start
   ```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## Usage

1. Open the application in your browser (http://localhost:3000)
2. Enter a URL to analyze (e.g., `https://www.mianshiya.com/bank/1860871861809897474`)
3. Click "Analyze" and wait for the report
4. Explore the report sections:
   - **Summary**: Overview statistics and meta tags
   - **Links**: All extracted links (deduplicated)
   - **API Calls**: All captured API requests and responses
   - **Insights**: Database design and product architecture insights
5. **Export the report** using the export buttons (TXT or JSON format) for AI analysis

## API Endpoints

### POST /api/analyze

Analyze a URL and return a comprehensive report.

**Request Body**:
```json
{
  "url": "https://example.com"
}
```

**Response**:
```json
{
  "url": "https://example.com",
  "title": "Page Title",
  "baseDomain": "example.com",
  "timestamp": "2025-01-XX...",
  "links": {
    "total": 100,
    "unique": 85,
    "items": [...]
  },
  "apiCalls": {
    "total": 15,
    "items": [...]
  },
  "insights": {
    "databaseDesign": [...],
    "productDesign": [...],
    "technologies": [...]
  }
}
```

### GET /api/health

Health check endpoint.

## How It Works

1. **URL Input**: User provides a URL to analyze
2. **Browser Automation**: Puppeteer launches a headless browser
3. **Network Interception**: All network requests and responses are captured
4. **Content Extraction**: HTML is parsed to extract links, images, scripts, etc.
5. **Deduplication**: URLs are deduplicated by removing pagination and similar patterns
6. **Analysis**: API calls are analyzed for database structures and product patterns
7. **Report Generation**: A comprehensive report is generated and displayed

## URL Deduplication

The tool intelligently removes:
- Pagination parameters (`page`, `p`, `offset`, `limit`, etc.)
- Tracking parameters (`utm_*`, `ref`, `source`)
- Similar URLs with different query parameters
- Pagination patterns in URLs (`/page/1`, `/p/2`, etc.)

## Limitations

- Some websites may block automated browsers
- JavaScript-heavy sites may require additional wait time
- Large pages may take longer to analyze
- Some API calls may be missed if they occur before page load

## Troubleshooting

### Puppeteer Installation Issues

If you encounter issues with Puppeteer, you may need to install Chromium manually:

```bash
npm install puppeteer --save
```

Or use a system-installed Chrome:

```bash
export PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
npm install puppeteer
```

### CORS Issues

If you encounter CORS issues, ensure the backend is running and the frontend is configured to connect to `http://localhost:5000`.

### Timeout Issues

For slow-loading pages, you can increase the timeout in `server/services/scraper.js`:

```javascript
await page.goto(targetUrl, {
  waitUntil: 'networkidle2',
  timeout: 60000 // Increase from 30000
});
```

## License

MIT License - see LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

