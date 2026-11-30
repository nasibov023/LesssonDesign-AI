"use strict";
// Registers MHF4U without modifying existing curriculum shards.
const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const manifestPath=path.join(root,'data/curriculum-manifest.json');
const rel='data/curriculum-shards/ca-on-en-core-mathematics-mhf4u.json';
const shardId='ca-on-en-core-mathematics-mhf4u';
function read(p){return JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));}
function check(c,m){if(!c)throw Error(m);}
try {
  const manifest=read(manifestPath),shard=read(path.join(root,rel));
  check(Array.isArray(manifest.shards),'Missing manifest.shards array');
  check(shard.metadata.id===shardId,'Unexpected shard ID');
  check(shard.defaults.courseCode==='MHF4U' && shard.defaults.gradeLevel==='12','Invalid course metadata');
  const codes=['A1','A2','A3','B1','B2','B3','C1','C2','C3','C4','D1','D2','D3'];
  check(JSON.stringify(shard.standards.map(s=>s.standardCode))===JSON.stringify(codes),'Expected 13 MHF4U codes');
  for(const s of shard.standards){
    check(s.officialOutcomeText?.trim(),'Empty text: '+s.standardCode);
    check(shard.documents[s.sourceDocumentId]?.sourceUrl?.startsWith('https://'),'Missing source: '+s.standardCode);
  }
  const old=manifest.shards.find(s=>s.id===shardId);
  if(old){check(old.path===rel && old.standardCount===13,'Existing MHF4U registration differs');console.log('Already installed: MHF4U (13 overall expectations).');process.exit(0);}
  check(!manifest.shards.some(s=>s.path===rel),'Path already registered');
  const template=manifest.shards.find(s=>s.id==='ca-on-en-core-mathematics-mel3e')||manifest.shards.find(s=>s.id==='ca-on-en-core-mathematics-mcr3u');
  check(template && template.filters,'Ontario mathematics template not found');
  const entry=JSON.parse(JSON.stringify(template));
  entry.id=shardId;
  entry.label='Ontario Mathematics Grade 12 Advanced Functions MHF4U curriculum pieces';
  entry.path=rel;
  entry.standardCount=13;
  entry.aliasCount=0;
  entry.filters.gradeLevels=['12'];
  check(Array.isArray(entry.filters.subjectIds) && entry.filters.subjectIds.includes('mathematics'),'Math subject filter not found');
  manifest.shards.push(entry);
  fs.copyFileSync(manifestPath,manifestPath+'.mhf4u-backup');
  fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n','utf8');
  console.log('PASS: Registered MHF4U with 13 overall expectations.');
  console.log('Backup: data/curriculum-manifest.json.mhf4u-backup');
  console.log('Next: node scripts/ontario-curriculum-import.js');
}catch(e){console.error('ERROR:',e.message);process.exitCode=1;}
