# Headless Testing Setup Guide

This guide helps you set up and run tests in headless environments (CI/CD, Docker, servers without displays).

## Quick Start

### Try Different Browsers

```bash
# Chrome (default - most compatible)
npm test

# Firefox (alternative if Chrome fails)
npm run test:firefox

# Chrome with CI optimizations
npm run test:ci
```

## Common Headless Environment Issues

### Issue 1: Chrome Not Found

**Error:**
```
Error: No binary for ChromeHeadless browser on your platform.
```

**Solutions:**

#### Option A: Install Chrome/Chromium

**Ubuntu/Debian:**
```bash
# Install Chrome
wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | sudo apt-key add -
sudo sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list'
sudo apt-get update
sudo apt-get install -y google-chrome-stable

# Or install Chromium
sudo apt-get install -y chromium-browser
```

**Alpine Linux (Docker):**
```bash
apk add --no-cache chromium
```

**macOS:**
```bash
brew install --cask google-chrome
```

#### Option B: Use Firefox Instead

```bash
# Install Firefox
sudo apt-get install -y firefox

# Run tests with Firefox
npm run test:firefox
```

### Issue 2: Chrome Crashes in Docker/CI

**Error:**
```
Chrome failed to start: crashed
```

**Solution:** Use the `ChromeHeadlessCI` configuration (already set as default)

The `karma.conf.js` includes these critical flags:
```javascript
ChromeHeadlessCI: {
  base: 'ChromeHeadless',
  flags: [
    '--no-sandbox',              // Required for Docker/CI
    '--disable-gpu',             // Disable GPU hardware acceleration
    '--disable-dev-shm-usage',   // Overcome limited resource problems
    '--disable-software-rasterizer',
    '--disable-extensions'
  ]
}
```

### Issue 3: Timeout Errors

**Error:**
```
Disconnected, because no message in 30000 ms
```

**Solution:** Already configured with extended timeouts in `karma.conf.js`:
```javascript
browserDisconnectTimeout: 10000,
browserDisconnectTolerance: 3,
browserNoActivityTimeout: 60000,
captureTimeout: 210000
```

If still timing out, increase these values in `karma.conf.js`.

## Docker Setup

### Dockerfile Example

```dockerfile
FROM node:20-alpine

# Install Chromium and dependencies
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont

# Set Chrome path for Puppeteer/Karma
ENV CHROME_BIN=/usr/bin/chromium-browser
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy application
COPY . .

# Run tests
CMD ["npm", "test"]
```

### Docker Compose Example

```yaml
version: '3.8'
services:
  test:
    build: .
    environment:
      - CHROME_BIN=/usr/bin/chromium-browser
    command: npm test
```

## CI/CD Configuration

### GitHub Actions

```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Chrome
        run: |
          wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | sudo apt-key add -
          sudo sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list'
          sudo apt-get update
          sudo apt-get install -y google-chrome-stable
      
      - name: Run tests
        run: npm run test:ci
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/clinical-trial-portal/lcov.info
```

### GitLab CI

```yaml
test:
  image: node:20
  before_script:
    - apt-get update
    - apt-get install -y wget gnupg
    - wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add -
    - echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list
    - apt-get update
    - apt-get install -y google-chrome-stable
    - npm ci
  script:
    - npm run test:ci
  artifacts:
    reports:
      coverage_report:
        coverage_format: cobertura
        path: coverage/clinical-trial-portal/cobertura-coverage.xml
```

### CircleCI

```yaml
version: 2.1

orbs:
  browser-tools: circleci/browser-tools@1.4

jobs:
  test:
    docker:
      - image: cimg/node:20-browsers
    steps:
      - checkout
      - browser-tools/install-chrome
      - run: npm ci
      - run: npm run test:ci
      - store_artifacts:
          path: coverage
```

### Jenkins

```groovy
pipeline {
    agent {
        docker {
            image 'node:20'
            args '-u root:root'
        }
    }
    
    stages {
        stage('Install Chrome') {
            steps {
                sh '''
                    apt-get update
                    apt-get install -y wget gnupg
                    wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add -
                    echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list
                    apt-get update
                    apt-get install -y google-chrome-stable
                '''
            }
        }
        
        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }
        
        stage('Test') {
            steps {
                sh 'npm run test:ci'
            }
        }
    }
    
    post {
        always {
            publishHTML([
                reportDir: 'coverage/clinical-trial-portal',
                reportFiles: 'index.html',
                reportName: 'Coverage Report'
            ])
        }
    }
}
```

## Environment Variables

Set these environment variables if needed:

```bash
# Specify Chrome binary location
export CHROME_BIN=/usr/bin/google-chrome

# Or for Chromium
export CHROME_BIN=/usr/bin/chromium-browser

# Skip Puppeteer Chromium download (if using system Chrome)
export PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
```

## Troubleshooting

### Check if Chrome is installed

```bash
# Linux
which google-chrome
google-chrome --version

# Or Chromium
which chromium-browser
chromium-browser --version

# macOS
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --version
```

### Test Chrome manually

```bash
# Try running Chrome headless
google-chrome --headless --disable-gpu --no-sandbox --dump-dom https://www.google.com
```

### Debug Karma Configuration

Add `logLevel: config.LOG_DEBUG` to `karma.conf.js`:

```javascript
module.exports = function (config) {
  config.set({
    // ... other config
    logLevel: config.LOG_DEBUG,
    // ... rest of config
  });
};
```

### Use Firefox as Fallback

If Chrome continues to fail:

```bash
# Install Firefox
sudo apt-get install -y firefox

# Update package.json default
# Change: "test": "ng test --no-watch --browsers=ChromeHeadlessCI",
# To:     "test": "ng test --no-watch --browsers=FirefoxHeadless",
```

## Alternative: Puppeteer with Custom Chrome

If you want more control, install Puppeteer (includes Chrome):

```bash
npm install --save-dev puppeteer karma-chrome-launcher
```

Update `karma.conf.js`:

```javascript
process.env.CHROME_BIN = require('puppeteer').executablePath();

module.exports = function (config) {
  config.set({
    // ... rest of config
  });
};
```

## Testing Without a Browser (Future)

For React migration, consider **Jest with jsdom** (no browser needed):

```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

Jest runs tests in Node.js with jsdom (simulated browser environment), which:
- ✅ Works in any environment (no browser required)
- ✅ Faster test execution
- ✅ Easier CI/CD setup
- ✅ Better developer experience

## Verification

After setup, verify tests work:

```bash
# Run tests
npm test

# Should output:
# Chrome Headless 141.0.0.0 (Mac OS 10.15.7): Executed 11 of 11 SUCCESS
# TOTAL: 11 SUCCESS
```

## Quick Fix Commands

```bash
# Ubuntu/Debian - Full setup
sudo apt-get update && \
sudo apt-get install -y wget gnupg && \
wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | sudo apt-key add - && \
sudo sh -c 'echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google-chrome.list' && \
sudo apt-get update && \
sudo apt-get install -y google-chrome-stable && \
npm test

# Alpine/Docker - Use Chromium
apk add --no-cache chromium && \
export CHROME_BIN=/usr/bin/chromium-browser && \
npm test

# Use Firefox instead
sudo apt-get install -y firefox && \
npm run test:firefox
```

## Summary

**Recommended approach for headless environments:**

1. **Local development**: Use `npm run test:watch` (opens browser)
2. **CI/CD**: Use `npm run test:ci` (ChromeHeadlessCI with optimizations)
3. **Docker**: Install Chromium, set `CHROME_BIN`, use ChromeHeadlessCI
4. **Fallback**: Use Firefox with `npm run test:firefox`
5. **Future**: Migrate to Jest (no browser needed)

---

**Need help?** Check the [TESTING.md](./TESTING.md) guide for more testing information.
