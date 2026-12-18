import { readFileSync, statSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { analyze, spreadsheet } from './logic.mjs'

const usage = 'node audit.mjs <salary|catalog|reels> ROWS.json [--files FILES.json] [--limit N] [--csv | --summary]'
const fail = message => { process.stderr.write(message + '\n'); process.exitCode=2 }
function read(path) {
  let raw
  try {
    const info=statSync(path)
    if (!info.isFile() || info.size>10000000) throw Error()
    raw=readFileSync(path,'utf8')
  } catch { throw Error('Expected a regular UTF-8 JSON file of at most 10 MB.') }
  try { return JSON.parse(raw.replace(/^\uFEFF/,'')) }
  catch { throw Error('Invalid JSON. Export a JSON array, not JSON Lines.') }
}
try {
  const {values,positionals}=parseArgs({
    allowPositionals:true,
    options:{files:{type:'string'},limit:{type:'string'},csv:{type:'boolean'},summary:{type:'boolean'},help:{type:'boolean'}}
  })
  if (values.help) console.log(usage)
  else {
    const [mode,path]=positionals,defaults={salary:90000,catalog:800,reels:1000}
    if (positionals.length!==2 || !Object.hasOwn(defaults,mode) || (values.csv && values.summary)
      || (mode==='salary'&&values.files!==undefined) || (values.limit!==undefined&&!/^\d+$/.test(values.limit))) throw Error(usage)
    const threshold=Number(values.limit??defaults[mode])
    const {out,totals,ignored}=analyze(mode,read(path),values.files!==undefined?read(values.files):[],threshold)
    const summary={mode,threshold,unique:out.length,ignored,totals}
    console.log(values.csv ? spreadsheet(out) : JSON.stringify(values.summary?summary:{...summary,rows:out},null,2))
  }
} catch (e) { fail(e.code||e.name!=='Error'?'Check the command and input types. '+usage:e.message) }
