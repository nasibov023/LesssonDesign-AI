"use strict";
// Run from repository root: node scripts/install-ontario-mpm2d.js
const fs = require('node:fs');
const path = require('node:path');
const id = 'ca-on-en-core-mathematics-mpm2d';
const manifestPath = path.resolve('data/curriculum-manifest.json');
const shardPath = `data/curriculum-shards/${id}.json`;
const read = p => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/,''));
function assert(ok,message){ if(!ok) throw Error(message); }
try {
  const manifest = read(manifestPath);
  const shard = read(path.resolve(shardPath));
  assert(Array.isArray(manifest.shards),'manifest.shards missing');
  assert(shard.metadata.id===id,'Shard ID mismatch');
  assert(shard.standards.length===10,'Expected exactly 10 MPM2D overall expectations');
  assert(shard.standards.every(s=>s.defaults===undefined && s.officialOutcomeText && /^[A-Z]\d+$/.test(s.standardCode)),'Invalid expectations');
  if(manifest.shards.some(s=>s.id===id)){
    console.log('Already registered: MPM2D. No changes made.'); process.exit(0);
  }
  const template=manifest.shards.find(s=>s.id==='ca-on-en-core-mathematics-mth1w');
  assert(template,'Missing MTH1W manifest template');
  const entry=JSON.parse(JSON.stringify(template));
  entry.id=id;
  entry.label='Ontario Grade 10 Principles of Mathematics (MPM2D)';
  entry.path=shardPath;
  entry.filters.gradeLevels=['10'];
  entry.standardCount=10;
  entry.aliasCount=0;
  const backup=manifestPath+'.mpm2d-backup';
  fs.copyFileSync(manifestPath,backup);
  manifest.shards.push(entry);
  fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n','utf8');
  console.log('PASS: Registered MPM2D with 10 overall expectations.');
  console.log('NOTE: A1-C3 are internal index codes: the 2005 PDF has unnumbered overall expectation bullets.');
  console.log('Backup: '+backup);
  console.log('Next: node scripts/ontario-curriculum-import.js');
} catch(e){console.error('ERROR:',e.message); process.exitCode=1;}
