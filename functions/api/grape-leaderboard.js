const headers={"content-type":"application/json; charset=utf-8","cache-control":"no-store"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const uuid=value=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const prepare=(db,sql,...args)=>db.prepare(sql).bind(...args);
async function standings(db,offset=0){
  const [board,total]=await db.batch([
    prepare(db,"SELECT name,duration_ms,achieved_at FROM grape_best ORDER BY duration_ms ASC, achieved_at ASC, player_id ASC LIMIT 20 OFFSET ?",offset),
    db.prepare("SELECT COUNT(*) AS total FROM grape_best")
  ]);
  return {leaderboard:board.results.map((row,i)=>({rank:offset+i+1,name:row.name,timeMs:row.duration_ms})),total:total.results[0].total};
}
export async function onRequest(context){
 const {request,env}=context,db=env.GRAPE_DB;
 if(!db)return json({error:"Leaderboard is not connected yet."},503);
 try{
  if(request.method==="GET"){const rawOffset=new URL(request.url).searchParams.get("offset")??"0";if(!/^\d+$/.test(rawOffset))return json({error:"Invalid offset"},400);const offset=Number(rawOffset);if(!Number.isSafeInteger(offset))return json({error:"Invalid offset"},400);return json(await standings(db,offset));}
  if(request.method!=="POST")return json({error:"Method not allowed"},405);
  const origin=request.headers.get("origin");if(origin&&origin!==new URL(request.url).origin)return json({error:"Invalid origin"},403);
  const raw=await request.text();if(raw.length>4096)return json({error:"Request too large"},413);
  let data;try{data=JSON.parse(raw)}catch{return json({error:"Invalid JSON"},400)}
  if(!data||!uuid(data.attemptId))return json({error:"Invalid attempt"},400);
  if(data.action==="start"){
    const name=typeof data.name==="string"?data.name.trim().normalize("NFC"):"";
    if(!uuid(data.playerId)||!name||Array.from(name).length>24||/[\u0000-\u001f\u007f<>]/.test(name))return json({error:"Use a display name of 1–24 characters"},400);
    const now=Date.now();
    await prepare(db,"INSERT INTO grape_attempts(id,player_id,name,started_at) VALUES (?,?,?,?) ON CONFLICT(id) DO NOTHING",data.attemptId,data.playerId,name,now).run();
    return json({ok:true});
  }
  if(data.action!=="finish")return json({error:"Unknown action"},400);
  const elapsed=data.elapsedMs,clicks=data.clicks;
  if(!Number.isSafeInteger(elapsed)||elapsed<700||elapsed>900000||!Array.isArray(clicks)||clicks.length!==36||clicks[0]!==0||clicks[35]!==elapsed||clicks.some((v,i)=>!Number.isSafeInteger(v)||v<0||(i>0&&v<clicks[i-1])))return json({error:"Time could not be verified"},400);
  const attempt=await prepare(db,"SELECT id,player_id,name,started_at,duration_ms FROM grape_attempts WHERE id=?",data.attemptId).first();
  if(!attempt)return json({error:"Attempt expired or unknown"},404);
  const now=Date.now(),serverElapsed=now-attempt.started_at;
  if(attempt.duration_ms===null&&(serverElapsed>903000||Math.abs(serverElapsed-elapsed)>3500))return json({error:"Time could not be verified"},400);
  const p=attempt.player_id;const score=attempt.duration_ms??elapsed;
  const results=await db.batch([
    db.prepare("SELECT MIN(duration_ms) AS fastest FROM grape_best"),
    prepare(db,"SELECT duration_ms FROM grape_best WHERE player_id=?",p),
    prepare(db,"UPDATE grape_attempts SET duration_ms=?,finished_at=? WHERE id=? AND duration_ms IS NULL",score,now,data.attemptId),
    prepare(db,"INSERT INTO grape_best(player_id,name,duration_ms,achieved_at,attempt_id) SELECT player_id,name,duration_ms,finished_at,id FROM grape_attempts WHERE id=? AND duration_ms IS NOT NULL ON CONFLICT(player_id) DO UPDATE SET name=excluded.name,duration_ms=excluded.duration_ms,achieved_at=excluded.achieved_at,attempt_id=excluded.attempt_id WHERE excluded.duration_ms<grape_best.duration_ms",data.attemptId),
    prepare(db,"SELECT b.duration_ms,1+(SELECT COUNT(*) FROM grape_best x WHERE x.duration_ms<b.duration_ms OR (x.duration_ms=b.duration_ms AND (x.achieved_at<b.achieved_at OR (x.achieved_at=b.achieved_at AND x.player_id<b.player_id)))) AS rank FROM grape_best b WHERE b.player_id=?",p),
    prepare(db,"SELECT 1+COUNT(*) AS rank FROM grape_best WHERE player_id<>? AND duration_ms<=?",p,score),
    db.prepare("SELECT name,duration_ms,achieved_at FROM grape_best ORDER BY duration_ms ASC, achieved_at ASC, player_id ASC LIMIT 20"),
    db.prepare("SELECT COUNT(*) AS total FROM grape_best")
  ]);
  const previous=results[0].results[0].fastest,personal=results[1].results[0]?.duration_ms??null,best=results[4].results[0];
  const fresh=results[2].meta.changes===1;
  return json({ok:true,timeMs:score,rank:best.duration_ms===score?best.rank:results[5].results[0].rank,bestRank:best.rank,bestTimeMs:best.duration_ms,personalBest:fresh&&(personal===null||score<personal),newRecord:fresh&&(previous===null||score<previous),leaderboard:results[6].results.map((row,i)=>({rank:i+1,name:row.name,timeMs:row.duration_ms})),total:results[7].results[0].total});
 }catch(err){console.error("Grape leaderboard:",err);return json({error:"Leaderboard temporarily unavailable"},503)}
}