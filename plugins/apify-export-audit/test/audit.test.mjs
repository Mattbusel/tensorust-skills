import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {analyze,spreadsheet} from '../skills/check-apify-export/scripts/logic.mjs'
const salary=(jobId,a,b,g=false)=>({jobId,salaryNormalized:{annualMinUsd:a,annualMaxUsd:b,intervalGuessed:g}})
test('threshold on the minimum, unknown intervals and repeated rows',()=>{
  const q=analyze('salary',[salary('a',90000,95000),salary('a',1,2),salary('b',60000,90000),salary('c',1,5),salary('d',95000,100000,true),{resultType:'marketReport'}],[],90000)
  assert.deepEqual(q.totals,{'Meets floor':1,'Ceiling only':1,'Below floor':1,'Verify pay':1})
  assert.equal(q.ignored,2)
  assert.equal(q.out[0]['Spread %'],5.56)
})
test('one photo used for several sizes, missing photo and undersized file',()=>{
  const rows=['a','b','b',null].map((image,i)=>({store:'sample',variantId:i+1,image}))
  const files=['a','b'].map((url,i)=>({url,width:i?800:200,height:800,bytes:324,contentType:'image/png',status:'ok',sha256:'a'.repeat(64)}))
  const q=analyze('catalog',rows,files,800)
  assert.deepEqual(q.totals,{'Too small':1,'Ready':2,'Missing photo':1})
  assert.equal(q.out[2]['Same file as'],'sample / 2')
  assert.equal(analyze('catalog',rows,[...files,...files],800).totals['Multiple matches'],3)
})
test('zero interactions differ from missing counts and a clip can meet 9:16',()=>{
  const rows=[null,0,7].map((likesCount,i)=>({shortCode:'r'+i,isReel:true,videoPlayCount:1000,commentsCount:0,likesCount}))
  const res=analyze('reels',rows,[{shortCode:'r2',fileKind:'video',contentType:'video/mp4',bytes:5,width:1080,height:1920}],1000)
  assert.deepEqual(res.out.map(r=>r['Per 1k']),[7,0,null])
  assert.equal(res.out[0].Clip,'9:16')
  assert.equal(res.out[1]['Comments %'],null)
})
test('CSV quoting and formula safety',()=>{
  assert.ok(spreadsheet([{field:' =1+1'}]).includes("' =1+1"))
  assert.ok(spreadsheet([{field:'a"b'}]).includes('a""b'))
})
test('CLI supports summary and CSV and keeps invalid input out of errors',()=>{
  const dir=mkdtempSync(join(tmpdir(),'audit-'))
  try {
    const path=join(dir,'rows.json')
    const call=(...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('../skills/check-apify-export/scripts/audit.mjs',import.meta.url)),'salary',path,...args],{encoding:'utf8'})
    writeFileSync(path,'\ufeff'+JSON.stringify([salary('private',90000,95000)]))
    const good=call('--summary')
    assert.equal(good.status,0)
    assert.equal(JSON.parse(good.stdout).totals['Meets floor'],1)
    assert.ok(!good.stdout.includes('private'))
    assert.ok(call('--csv').stdout.includes('Job ID'))
    assert.equal(call('--limit','0').status,2)
    writeFileSync(path,'private malformed')
    const bad=call()
    assert.equal(bad.status,2)
    assert.ok(!bad.stderr.includes('private'))
  } finally {rmSync(dir,{recursive:true,force:true})}
})
