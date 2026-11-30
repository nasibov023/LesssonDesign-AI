"use strict";
// Register MEL4E without changing any existing curriculum shard.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'data/curriculum-manifest.json');
const rel = 'data/curriculum-shards/ca-on-en-core-mathematics-mel4e.json';
const shardId = 'ca-on-en-core-mathematics-mel4e';
function read(p) { return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); }
function check(cond, msg) { if (!cond) throw new Error(msg); }
try {
  const manifest = read(manifestPath);
  const shard = read(path.join(root, rel));
  check(Array.isArray(manifest.shards), 'Missing manifest.shards array');
  check(shard.metadata.id === shardId, 'Unexpected shard ID');
  check(shard.defaults.courseCode === 'MEL4E' && shard.defaults.gradeLevel === '12', 'Invalid course metadata');
  const codes = ['A1','A2','B1','B2','B3','C1','C2','C3'];
  check(JSON.stringify(shard.standards.map(s => s.standardCode)) === JSON.stringify(codes), 'Expected 8 MEL4E codes');
  for (const s of shard.standards) {
    check(s.officialOutcomeText && s.officialOutcomeText.trim(), 'Empty outcome: ' + s.standardCode);
    check(shard.documents[s.sourceDocumentId] && shard.documents[s.sourceDocumentId].sourceUrl.startsWith('https://'), 'Missing official source: ' + s.standardCode);
  }
  const old = manifest.shards.find(s => s.id === shardId);
  if (old) {
    check(old.path === rel && old.standardCount === 8, 'Existing MEL4E registration differs');
    console.log('Already installed: MEL4E (8 overall expectations).');
    process.exit(0);
  }
  check(!manifest.shards.some(s => s.path === rel), 'Path already registered');
  const template = manifest.shards.find(s => s.id === 'ca-on-en-core-mathematics-map4c') || manifest.shards.find(s => s.id === 'ca-on-en-core-mathematics-mct4c');
  check(template && template.filters, 'Ontario mathematics template not found');
  const entry = JSON.parse(JSON.stringify(template));
  entry.id = shardId;
  entry.label = 'Ontario Mathematics Grade 12 Mathematics for Work and Everyday Life MEL4E curriculum pieces';
  entry.path = rel;
  entry.standardCount = 8;
  entry.aliasCount = 0;
  entry.filters.gradeLevels = ['12'];
  check(Array.isArray(entry.filters.subjectIds) && entry.filters.subjectIds.includes('mathematics'), 'Math subject filter not found');
  manifest.shards.push(entry);
  fs.copyFileSync(manifestPath, manifestPath + '.mel4e-backup');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log('PASS: Registered MEL4E with 8 overall expectations.');
  console.log('Backup: data/curriculum-manifest.json.mel4e-backup');
  console.log('Next: node scripts/ontario-curriculum-import.js');
} catch(e) {
  console.error('ERROR:', e.message);
  process.exitCode = 1;
}
