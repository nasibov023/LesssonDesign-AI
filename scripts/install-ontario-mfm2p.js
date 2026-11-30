'use strict';
// Run from repository root: node scripts/install-ontario-mfm2p.js
// Only registers the MFM2P shard. Preserves existing curriculum entries.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'data', 'curriculum-manifest.json');
const shardPath = path.join(root, 'data', 'curriculum-shards', 'ca-on-en-core-mathematics-mfm2p.json');
const id = 'ca-on-en-core-mathematics-mfm2p';

function readJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); }
function assert(ok, message) { if (!ok) throw new Error(message); }

try {
  const shard = readJson(shardPath);
  const manifest = readJson(manifestPath);
  assert(shard.metadata && shard.metadata.id === id, 'MFM2P shard ID mismatch');
  assert(Array.isArray(shard.standards) && shard.standards.length === 9, 'Expected nine MFM2P overall expectations');
  assert(Array.isArray(manifest.shards), 'Missing manifest.shards');
  for (const expected of ['A1','A2','A3','B1','B2','B3','C1','C2','C3']) {
    assert(shard.standards.some(s => s.standardCode === expected && s.officialOutcomeText), 'Missing MFM2P expectation ' + expected);
  }
  const existing = manifest.shards.find(s => s.id === id);
  if (existing) {
    assert(existing.path === 'data/curriculum-shards/' + id + '.json', 'An existing MFM2P entry points to a different path');
    assert(existing.standardCount === 9, 'Existing MFM2P count differs from nine');
    console.log('Already installed: MFM2P with nine overall expectations.');
    process.exit(0);
  }

  const template = manifest.shards.find(s => s.id === 'ca-on-en-core-mathematics-mpm2d');
  assert(template, 'Missing MPM2D manifest entry: install MPM2D first');
  const entry = JSON.parse(JSON.stringify(template));
  entry.id = id;
  entry.label = 'Ontario Grade 10 Foundations of Mathematics MFM2P overall expectations';
  entry.path = 'data/curriculum-shards/' + id + '.json';
  entry.standardCount = 9;
  entry.aliasCount = 0;
  assert(entry.filters && entry.filters.subjectIds && entry.filters.subjectIds.includes('mathematics'), 'MPM2D manifest template has unexpected filters');
  entry.filters.gradeLevels = ['10'];
  // The courseCode is stored in the shard's defaults. Grade-10 course filtering
  // in the user interface still needs a separate implementation.
  fs.copyFileSync(manifestPath, manifestPath + '.mfm2p-backup');
  manifest.shards.push(entry);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log('PASS: Registered MFM2P with 9 overall expectations.');
  console.log('Backup: data/curriculum-manifest.json.mfm2p-backup');
  console.log('Next: node scripts/ontario-curriculum-import.js');
} catch (error) {
  console.error('ERROR:', error.message);
  process.exitCode = 1;
}
