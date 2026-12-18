// Derived from Tensorust’s public browser audits at mattbusel.github.io, release 9c1611a94.
export function analyze(mode,rows,files,limit) {
  if(!Number.isSafeInteger(limit)||limit<1||limit>1e9) throw Error('Enter a whole number from 1 to 1,000,000,000.')
  for (const list of [rows,files]) if(!Array.isArray(list)||list.length>20000||!list.every(x=>x && typeof x==='object'&&!Array.isArray(x))) throw Error('Use a JSON array containing up to 20,000 records.')
  if(!rows.length) throw Error('Add at least one record.')
  if(!['salary','catalog','reels'].includes(mode))throw Error('Choose salary, catalog or reels.')
  const seen=new Set(), used=new Map(), matches=new Map(), out=[]
  let ignored=0
  const ok=n=>Number.isSafeInteger(n)&&n>=0
  const id=v=>typeof v==='string'?v.trim():(ok(v)?String(v):'')
  const eligible=n=>Number.isFinite(n)&&n>0
  const ratio=n=>Number(n.toFixed(2))
  const key=mode==='catalog'?'url':'shortCode'
  for(const f of files){
    const k=id(f[key])
    if(!k||f.error||(mode==='reels'&&f.fileKind!=='video'))continue
    if(matches.has(k))matches.set(k,null)
    else matches.set(k,f)
  }
  function dimensions(f) {
    return f && ok(f.width)&&ok(f.height)&&f.width>0&&f.height>0 ? f.width+' × '+f.height : ''
  }
  function original(f,label) {
    const digest=id(f.sha256).toLowerCase()
    if(!/^[\da-f]{64}$/.test(digest))return ''
    if(!used.has(digest)){used.set(digest,label);return ''}
    return used.get(digest)
  }
  for (const row of rows) {
    const store=id(row.store), v=id(row.variantId), sc=id(row.shortCode), job=id(row.jobId)
    const k=mode==='salary'?job:mode==='catalog'?(store&&v?JSON.stringify([store,v]):''):sc
    if (!k || row.error || row.resultType==='marketReport'|| seen.has(k) ||
        (mode==='reels'&&row.isReel!==true&&!/^https:\/\/(?:www\.)?instagram\.com\/reel\//i.test(id(row.url)))) {ignored++;continue}
    seen.add(k)
    if(mode==='salary'){
      const p=row.salaryNormalized??{}, a=p.annualMinUsd,b=p.annualMaxUsd
      const valid=p.intervalGuessed===false&&eligible(a)&&eligible(b)&&a<=b
      const status=!valid?'Verify pay':a>=limit?'Meets floor':b>=limit?'Ceiling only':'Below floor'
      out.push({'Job ID':job,'Employer':id(row.companyName),'Role':id(row.title),'Minimum USD':valid?a:null,'Maximum USD':valid?b:null,'Width USD':valid?ratio(b-a):null,'Spread %':valid?ratio(100*(b-a)/a):null,'Result':status})
    } else if(mode==='catalog'){
      const sku=id(row.sku), photo=id(row.image), f=matches.get(photo)
      const size=dimensions(f), valid=f&&/^image\//i.test(id(f.contentType))&&f.typeMismatch!==true&&eligible(f.bytes)&&['ok','changed','unchanged','already_downloaded','duplicate'].includes(f.status)
      const status=!photo?'Missing photo':f===null?'Multiple matches':!f?'No file record':
        size&&Math.min(f.width,f.height)<limit?'Too small':!valid||!size?'Verify file':'Ready'
      const drop=row.observedDropPct
      out.push({'Store':store,'Variant':v,'SKU':sku,'Observed drop %':Number.isFinite(drop)&&drop>=0?drop:null,'Pixels':size,'Same file as':status==='Ready'?original(f,store+' / '+v):'','Result':status})
    } else if(mode==='reels'){
      const {likesCount:l,commentsCount:c,videoPlayCount:p}=row, f=matches.get(sc)
      const counts=ok(l)&&ok(c)&&ok(l+c)&&ok(p)&&p>0, valid=counts&&p>=limit
      const size=dimensions(f), video=!!(f&&eligible(f.bytes)&&/^video\//i.test(id(f.contentType)))
      const format=f===null?'Multiple clips':!f?'No clip':!video||!size?'Verify clip':16*f.width===9*f.height?'9:16':'Other ratio'
      out.push({'Reel':sc,'Creator':id(row.ownerUsername),'Posted':id(row.timestamp),'Plays':ok(p)?p:null,'Per 1k':valid?ratio((l+c)*1000/p):null,'Comments %':valid&&l+c?ratio(c*100/(l+c)):null,'Clip':format,'Same file as':video?original(f,sc):'','Result':valid?'Ranked':counts?'Low plays':'Missing counts'})
    } else throw Error('Unknown tool')
  }
  if(mode==='reels')out.sort((a,b)=>(b['Per 1k']??-1)-(a['Per 1k']??-1))
  if(mode==='salary')out.sort((a,b)=>(b['Minimum USD']??-1)-(a['Minimum USD']??-1))
  if(!out.length)throw Error('No matching records. Check the export type and field names.')
  const totals={}
  for(const r of out)totals[r.Result]=(totals[r.Result]||0)+1
  return {out,ignored,totals}
}
export function spreadsheet(records) {
  function safe(x){
    let s=String(x??'').replace(/\u0000/g,'')
    if(typeof x==='string'&&/^(?:[\s\u0000-\u001f]*[=+\-@＝＋－＠]|[\t\r\n])/.test(s))s="'"+s
    return '"'+s.replace(/"/g,'""')+'"'
  }
  return [Object.keys(records[0]),...records.map(r=>Object.values(r))].map(row=>row.map(safe).join(',')).join('\r\n')
}
