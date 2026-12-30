import { result } from '../../games/social-battery/model.js';
import { result as pairedResult, version } from '../../games/social-battery/paired-model.js';
const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const expire=90*86400000;
export async function onRequest({request,env}){
 const db=env.SOCIAL_DB, enabled=!!db&&env.SOCIAL_COLLECT==='1';
 if(request.method==='GET')return json({enabled});
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 if(!db)return json({error:'Storage is not connected'},503);
 const origin=new URL(request.url).origin;
 if(request.headers.get('origin')!==origin||!(request.headers.get('content-type')||'').startsWith('application/json'))return json({error:'Invalid origin or content type'},403);
 let data;try{const raw=await request.text();if(raw.length>2048)return json({error:'Too large'},413);data=JSON.parse(raw)}catch{return json({error:'Invalid request'},400)}
 if(!data||typeof data!=='object')return json({error:'Invalid request'},400);
 try{
  if(data.action==='start'){
   if(!enabled)return json({error:'Collection disabled'},503);
   const name=typeof data.name==='string'?data.name.trim().normalize('NFC'):'';
   if(data.consent!==true||!name||Array.from(name).length>32||/[\u0000-\u001f\u007f<>]/.test(name))return json({error:'Consent and valid nickname required'},400);
   const id=crypto.randomUUID(),token=crypto.randomUUID()+crypto.randomUUID(),now=Date.now();
   await db.batch([db.prepare('DELETE FROM social_attempts WHERE started_at<?').bind(now-expire),db.prepare('INSERT INTO social_attempts(id,token_hash,display_name,started_at,consent_version) VALUES (?,?,?,?,?)').bind(id,await hash(token),name,now,data.version===version?'social-v2-paired':'social-v1')]);
   return json({id,token},201);
  }
  if(typeof data.id!=='string'||!uuid.test(data.id)||typeof data.token!=='string'||data.token.length!==72||!uuid.test(data.token.slice(0,36))||!uuid.test(data.token.slice(36)))return json({error:'Invalid session'},400);
  const secret=await hash(data.token);
  if(data.action==='revoke'){await db.prepare('DELETE FROM social_attempts WHERE id=? AND token_hash=?').bind(data.id,secret).run();return json({ok:true})}
  if(data.action!=='finish')return json({error:'Unknown action'},400);
  if(!enabled)return json({error:'Collection disabled'},503);
  const session=await db.prepare('SELECT id,finished_at,consent_version FROM social_attempts WHERE id=? AND token_hash=? AND started_at>=?').bind(data.id,secret,Date.now()-expire).first();
  if(!session)return json({error:'Unknown or expired session'},404);
  let r;try{r=session.consent_version==='social-v2-paired'?pairedResult(data.answers):result(data.answers);if(r.insufficient)throw Error('Insufficient answers')}catch{return json({error:'Invalid answers'},400)}
  const updated=await db.prepare('UPDATE social_attempts SET finished_at=?,score=?,band=?,type=?,facets=? WHERE id=? AND token_hash=? AND finished_at IS NULL AND started_at>=?').bind(Date.now(),r.score,r.band,r.type,JSON.stringify(r.scores),data.id,secret,Date.now()-expire).run();
  if(updated.meta.changes===0){const old=await db.prepare('SELECT id,finished_at FROM social_attempts WHERE id=? AND token_hash=? AND started_at>=?').bind(data.id,secret,Date.now()-expire).first();if(!old?.finished_at)return json({error:'Unknown or expired session'},404)}
  return json({ok:true});
 }catch(error){console.error('Social Battery storage request failed',String(error?.name||'Error'));return json({error:'Storage temporarily unavailable'},503)}
}
