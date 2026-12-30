/**
 * Extracts a compact, browser-friendly Australian postcode dataset from
 * `aus-postcode-suburbs` (Matthew Proctor's Australian Postcodes dataset).
 *
 * Output format: Array<[postcode, locality, state]>
 * Example: ["2000", "SYDNEY", "NSW"]
 */
const fs = require('fs');
const path = require('path');

const raw = require('aus-postcode-suburbs/lib/resources/aus_postcodes.json');

const seen = new Set();
const entries = [];

for (const item of raw) {
  if (!item.postcode || !item.locality || !item.state) continue;
  // BEE DIRECT does not deliver to P.O. boxes.
  if (item.type === 'Post Office Boxes') continue;

  const postcode = String(item.postcode).trim().padStart(4, '0');
  const locality = String(item.locality).trim().toUpperCase();
  const state = String(item.state).trim().toUpperCase();

  const key = `${postcode}|${locality}|${state}`;
  if (seen.has(key)) continue;
  seen.add(key);

  entries.push([postcode, locality, state]);
}

entries.sort(
  (a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]) || a[2].localeCompare(b[2])
);

const outputPath = path.resolve(__dirname, '../src/data/auPostcodes.json');
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(entries), 'utf-8');

const sizeKb = (fs.statSync(outputPath).size / 1024).toFixed(1);
console.log(`Generated ${entries.length} Australian postcodes -> ${outputPath} (${sizeKb} KB)`);
