'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {appendRotatingNdjson,readRecentNdjson,listSegments}=require('../../modules/v3lab/storage/rotating-ndjson');
test('same-millisecond segment rotations retain all records in order',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'boono-rotation-test-')),f=path.join(dir,'events.ndjson');
 const RealDate=Date;
 try{
  global.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[1800000000000]));}};
  for(let i=1;i<=5;i++)appendRotatingNdjson(f,{seq:i,detail:'x'.repeat(90)},{maxBytes:160,maxSegments:16});
  assert.equal(listSegments(f).length,4);
  assert.deepEqual(readRecentNdjson(f,20).map(x=>x.seq),[1,2,3,4,5]);
 }finally{global.Date=RealDate;fs.rmSync(dir,{recursive:true,force:true});}
});
