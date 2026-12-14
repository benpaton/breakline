const headers={'cache-control':'no-store','x-content-type-options':'nosniff'}
function json(data,status=200){return Response.json(data,{status,headers})}
const fail=(error,status=400)=>json({error},status)
const top='SELECT name, rider, score FROM rides WHERE score IS NOT NULL ORDER BY score DESC, finished ASC, id ASC LIMIT 10'
export default {
 async fetch(req,env){
  const url=new URL(req.url),path=url.pathname
  if(path==='/'||path==='/index.html'||path==='/THIRD_PARTY_LICENSES.txt'){
    const text=path.endsWith('.txt')
    return new Response(text?license:page,{headers:{...headers,'content-type':(text?'text/plain':'text/html')+'; charset=utf-8'}})
  }
  if(path==='/favicon.ico')return new Response(null,{status:204})
  if(!['/api/scores','/api/start'].includes(path))return fail('Not found',404)
  const db=env.DB
  try{
    // Atomic, once per database. The permanent marker is never a playable ID.
    if(!await db.prepare("SELECT 1 AS ok FROM rides WHERE id='season-seven'").first()){
      await db.batch([
        db.prepare("DELETE FROM rides WHERE NOT EXISTS (SELECT 1 FROM rides WHERE id='season-seven')"),
        db.prepare("INSERT OR IGNORE INTO rides(id,started) VALUES ('season-seven',0)")
      ])
    }
    if(req.method==='GET'&&path==='/api/scores')return json({rows:(await db.prepare(top).all()).results})
    if(req.method!=='POST')return fail('Use POST',405)
    if(req.headers.get('origin')!==url.origin||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Open the game to save a score.',403)
    if(Number(req.headers.get('content-length'))>75000)return fail('Too many controls.',413)
    const raw=await req.text()
    if(raw.length>75000)return fail('Too many controls.',413)
    const {id,rider,events,score,name}=JSON.parse(raw)||{}
    if(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id))return fail('Invalid round.')
    const now=Date.now()
    if(path==='/api/start'){
      const result=await db.batch([
       db.prepare("DELETE FROM rides WHERE id!='season-seven' AND score IS NULL AND started < ?").bind(now-86400000),
       db.prepare('INSERT OR IGNORE INTO rides(id,started) VALUES (?,?)').bind(id,now)])
      return result[1].meta.changes?json({ok:true}):fail('Round already exists.',409)
    }
    if(typeof name!=='string'||name!==name.trim()||name.length>16||!/^[\p{L}\p{N}][\p{L}\p{N} ._'’-]{0,15}$/u.test(name))return fail('Use a short nickname.')
    if(![0,1,2].includes(rider)||!Number.isSafeInteger(score)||score<1||!Array.isArray(events)||events.length>12000||events.length%2||
       !events.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(i%2?49:15500)))return fail('Invalid round.')
    const run=await db.prepare('SELECT started,score,name FROM rides WHERE id=?').bind(id).first()
    if(!run||now-run.started<115000||now-run.started>86400000)return fail('This round could not be confirmed. Play a new round.',409)
    if(run.score===null){
      if(verify(id,rider,events)!==score)return fail('The replay did not match your score. Play a new round.',409)
      await db.prepare('UPDATE rides SET name=?,rider=?,score=?,finished=? WHERE id=? AND score IS NULL AND (SELECT COUNT(*) FROM rides WHERE score>=?)<10')
       .bind(name,rider,score,now,id,score).run()
    }
    const saved=await db.prepare('SELECT 1 AS ok FROM rides WHERE id=? AND score=? AND name=? AND rider=?').bind(id,score,name,rider).first()
    return json({saved:!!saved,rows:(await db.prepare(top).all()).results})
  }catch(e){console.error(e.message);return fail('The leaderboard is unavailable. Please try again.',503)}
 }
}
