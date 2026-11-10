#!/usr/bin/env node

/**
 * Automated IndexNow Submitter for pythagorasequationsolver.com
 *
 * Pings the IndexNow endpoint (Bing, Yandex, Naver, Seznam) to instantly notify
 * search engines of new or updated pages across all 18 locales.
 */

import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HOST = 'www.pythagorasequationsolver.com';
const KEY = '5e206cda8f52a7193406f02c43987e10';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

// Verify local key file exists in public/
const keyFilePath = path.join(__dirname, '..', 'public', `${KEY}.txt`);
if (!fs.existsSync(keyFilePath)) {
  console.error(`[ERROR] IndexNow key file not found at ${keyFilePath}`);
  process.exit(1);
}

// Read URLs from sitemap or collect primary canonical routes
function getTargetUrls() {
  const routes = [
    '/',
    '/tools/exact-radical-solver/',
    '/tools/pythagorean-triples/',
    '/tools/special-right-triangles/',
    '/tools/coordinate-distance-solver/',
    '/tools/3d-pythagoras-solver/',
    '/calculators/3-4-5-rule-carpentry/',
    '/calculators/tv-screen-dimensions/',
    '/calculators/ladder-safety-angle/',
    '/guides/find-missing-leg/',
    '/guides/common-pythagorean-errors/',
    '/guides/visual-proofs/',
    '/guides/euclids-proof/',
    '/blog/',
    '/blog/3d-pythagorean-theorem-explained/',
    '/blog/converse-of-pythagorean-theorem/',
    '/blog/proofs-of-pythagorean-theorem/',
    '/blog/pythagorean-triples-complete-guide/',
    '/blog/real-world-applications-pythagoras/',
    '/blog/special-right-triangles-30-60-90-45-45-90/',
    '/about-us/',
    '/contact-us/',
    '/privacy/',
    '/terms/'
  ];

  const locales = ['hi', 'es', 'ru', 'fr', 'de', 'it', 'pt', 'bn', 'ja', 'ko', 'ms', 'pl', 'id', 'ar', 'bg', 'tr', 'sv'];

  const urls = [];

  // Add default (en) URLs
  for (const r of routes) {
    urls.push(`https://${HOST}${r}`);
  }

  // Add all 18 localized variants
  for (const loc of locales) {
    for (const r of routes) {
      urls.push(`https://${HOST}/${loc}${r}`);
    }
  }

  return urls;
}

async function pingIndexNow() {
  const urlList = getTargetUrls();
  console.log(`[IndexNow] Preparing to submit ${urlList.length} URLs to api.indexnow.org...`);

  const payload = JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: urlList
  });

  const options = {
    hostname: 'api.indexnow.org',
    port: 443,
    path: '/indexnow',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload)
    }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => {
        console.log(`[IndexNow] Response status: ${res.statusCode} ${res.statusMessage}`);
        if (res.statusCode === 200 || res.statusCode === 202) {
          console.log('[IndexNow] Success! Search engines have received the URL set for instant indexing.');
          resolve({ status: res.statusCode, body });
        } else {
          console.log(`[IndexNow] Notice: HTTP ${res.statusCode}: ${body || 'No message'}`);
          resolve({ status: res.statusCode, body });
        }
      });
    });

    req.on('error', (err) => {
      console.error('[IndexNow] Network Error:', err.message);
      reject(err);
    });

    req.write(payload);
    req.end();
  });
}

pingIndexNow().catch((err) => {
  console.error('[IndexNow] Failed:', err);
  process.exit(1);
});
