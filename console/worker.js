const ttl=90*86400000;
const baseHeaders={'cache-control':'private, no-store','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow, noarchive','referrer-policy':'no-referrer','x-frame-options':'DENY','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
const response=(body,status=200,type='text/html; charset=utf-8',extra={})=>new Response(body,{status,headers:{...baseHeaders,'content-type':type,...extra}});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=n=>n?new Intl.DateTimeFormat('th-TH',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Bangkok'}).format(new Date(n)):'—';
const bands={'Introvert-leaning':'Introvert-leaning','Middle spectrum':'Middle spectrum','Extrovert-leaning':'Extrovert-leaning'};
const types={'quiet-moon':'The Quiet Moon','observer':'The Observer','quiet-spark':'The Quiet Spark','cozy-soul':'The Cozy Soul','chameleon':'The Chameleon','free-spirit':'The Free Spirit','social-butterfly':'The Social Butterfly','sunshine':'The Sunshine','firework':'The Firework'};
const facetNames=['ความชอบเข้าสังคม','การแสดงจุดยืน','ความกระตือรือร้น','ความชอบสิ่งกระตุ้น','อารมณ์เชิงบวก'];
function scores(v){try{const a=JSON.parse(v);return Array.isArray(a)&&a.length===5?a.map(x=>Number.isInteger(x)&&x>=0&&x<=100?x:null):[]}catch{return []}}
function csvSafe(v){let s=String(v??'');if(/^[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
const styles=`*{box-sizing:border-box}html{color-scheme:light}body{margin:0;background:#f6f7f3;color:#283328;font:14px/1.5 system-ui,Tahoma,sans-serif}a{color:inherit;text-decoration:none}button,input,select{font:inherit}button,a{cursor:pointer}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #9db58d;outline-offset:2px}header{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#fff;border-bottom:1px solid #e1e5dd;padding:18px clamp(18px,5vw,64px);position:sticky;top:0;z-index:2}.brand{font-size:20px;letter-spacing:-.04em;font-weight:850}.brand span{color:#78916b;font-weight:600}.account{color:#6f7a6c;font-size:12px;display:flex;gap:12px;align-items:center}.account a{text-decoration:underline}.wrap{max-width:1200px;margin:0 auto;padding:34px 22px 60px}.intro{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:22px}.eyebrow{font-size:11px;font-weight:750;letter-spacing:.12em;color:#839475}h1{font-size:clamp(32px,5vw,47px);letter-spacing:-.055em;margin:5px 0;line-height:1.08}h2{font-size:19px;letter-spacing:-.025em;margin:0 0 12px}p{margin:4px 0;color:#778176}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.card{background:white;border:1px solid #e1e5dd;border-radius:18px;padding:19px;min-width:0}.kpi span{color:#768174;font-size:12px}.kpi strong{display:block;font-size:35px;letter-spacing:-.055em;margin-top:8px}.analytics{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0 20px}.barrow{display:grid;grid-template-columns:130px 1fr 42px;gap:10px;align-items:center;margin:13px 0;font-size:12px}.bar{height:9px;background:#eef0ea;border-radius:50px;overflow:hidden}.bar i{height:100%;display:block;border-radius:50px;background:#9fb492}.barrow:nth-of-type(2) .bar i{background:#d1bd91}.barrow:nth-of-type(3) .bar i{background:#dfa98d}.toolbar{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px}.filters{display:flex;gap:8px;flex-wrap:wrap}.filters input,.filters select{border:1px solid #dce2d8;background:#fff;border-radius:9px;padding:9px 12px;color:#2d3c2a;max-width:100%}.btn,button{padding:9px 13px;border:1px solid #dce2d8;color:#42593b;background:#fff;border-radius:9px;font-weight:650;display:inline-flex;gap:6px;align-items:center;justify-content:center}.primary{background:#536e4a;color:#fff;border-color:#536e4a}button:hover,.btn:hover{filter:brightness(.96)}.danger{color:#9c4c49;font-size:12px}.tablebox{overflow:auto;border:1px solid #e3e7df;border-radius:15px}table{border-collapse:collapse;width:100%;font-size:13px;white-space:nowrap;text-align:left}th{padding:13px 14px;background:#f4f6f1;color:#73806e;font-size:11px;font-weight:650}td{padding:13px 14px;border-top:1px solid #eef0eb}td strong{font-size:14px}td small{display:block;color:#8b9586;font-size:11px}.pill{font-size:11px;border-radius:100px;background:#e5efde;color:#57714a;padding:4px 8px}.pill.pending{background:#f3ecd8;color:#9b8050}details summary{color:#536e4a;cursor:pointer}.rowdetail{padding:10px 0;display:grid;gap:4px}.rowdetail span{font-size:12px}.pagination{display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:10px;color:#778176}.pagination div{display:flex;gap:6px}footer{margin-top:17px;color:#939b90;font-size:11px}@media(max-width:750px){.grid{grid-template-columns:repeat(2,1fr)}.analytics{grid-template-columns:1fr}.wrap{padding:20px 12px}.intro{align-items:flex-start;flex-direction:column}.account{font-size:10px;max-width:210px;overflow-wrap:anywhere}.card{padding:14px}.barrow{grid-template-columns:115px 1fr 30px}}`;
function page(email,stats,distribution,rows,total,filter,q,offset,facetAverages){
 const count=stats.n||0,finished=stats.finished||0,pct=count?Math.round(finished/count*100):0;
 const fields=(url)=>new URLSearchParams({q,status:filter,offset:String(url)}).toString();
 const counts=Object.fromEntries(distribution.map(r=>[r.band,r.n]));
 const fmt=rows.map(r=>{const vals=scores(r.facets),completed=!!r.finished_at;return '<tr><td><strong>'+esc(r.display_name)+'</strong><small>'+esc(r.id.slice(0,8))+'</small></td><td><span class="pill '+(completed?'':'pending')+'">'+(completed?'เล่นจบ':'เริ่มแล้ว')+'</span></td><td>'+esc(types[r.type]||'—')+'<small>'+esc(bands[r.band]||'')+'</small></td><td>'+esc(r.score===null?'—':r.score+'/100')+'</td><td>'+esc(iso(r.started_at))+'<small>จบ: '+esc(iso(r.finished_at))+'</small></td><td>'+(completed?'<details><summary>5 มิติ</summary><div class="rowdetail">'+facetNames.map((f,i)=>'<span>'+f+' · '+esc(vals[i]??'—')+'</span>').join('')+'</div></details>':'—')+'</td><td><form method="post" action="/delete" onsubmit="return confirm(\'ลบข้อมูลรอบนี้ออกจากฐานข้อมูลใช่ไหม?\')"><input type="hidden" name="id" value="'+esc(r.id)+'"><button class="danger">ลบ</button></form></td></tr>'}).join('');
 return '<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>TIKKI Console</title><style>'+styles+'</style></head><body><header><div class="brand">TIKKI <span>Console</span></div><div class="account"><span>'+esc(email)+'</span><form action="/logout" method="post"><button type="submit">ออกจากระบบ</button></form></div></header><main class="wrap"><div class="intro"><div><span class="eyebrow">PRIVATE ANALYTICS</span><h1>Social Battery</h1><p>ภาพรวมผู้เล่นที่เลือกยินยอมบันทึกข้อมูล · 90 วันล่าสุด</p></div><a class="btn primary" href="/export?'+esc(fields(0))+'">ดาวน์โหลด CSV</a></div><section class="grid"><div class="card kpi"><span>เริ่มเล่น</span><strong>'+count+'</strong></div><div class="card kpi"><span>เล่นจบ</span><strong>'+finished+'</strong></div><div class="card kpi"><span>วันนี้ (เวลาไทย)</span><strong>'+stats.today+'</strong></div><div class="card kpi"><span>Completion rate</span><strong>'+pct+'%</strong></div></section><section class="analytics"><div class="card"><h2>แนวโน้มบุคลิกภาพ</h2>'+Object.keys(bands).map(b=>'<div class="barrow"><span>'+b+'</span><div class="bar"><i style="width:'+(finished?Math.round((counts[b]||0)/finished*100):0)+'%"></i></div><span>'+(counts[b]||0)+'</span></div>').join('')+'<p>จากผู้ที่ทำครบและยินยอมเท่านั้น</p></div><div class="card"><h2>คะแนนเฉลี่ยแต่ละมิติ</h2>'+facetNames.map((f,i)=>'<div class="barrow"><span>'+f+'</span><div class="bar"><i style="width:'+Number(facetAverages[i]||0)+'%"></i></div><span>'+(facetAverages[i]??'—')+'</span></div>').join('')+'</div></section><section class="card"><h2>ผู้เล่น</h2><div class="toolbar"><form method="get" class="filters"><input name="q" placeholder="ค้นหาชื่อเล่น" maxlength="32" value="'+esc(q)+'"><select name="status"><option value="all">ทุกสถานะ</option>'+[['finished','เล่นจบ'],['started','เริ่มแล้ว'],...Object.keys(bands).map(b=>[b,b])].map(([v,s])=>'<option value="'+esc(v)+'" '+(filter===v?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select><button>ค้นหา</button></form><a href="/" class="btn">รีเฟรช</a></div><div class="tablebox"><table><thead><tr><th>ชื่อเล่น / รอบ</th><th>สถานะ</th><th>ผลลัพธ์</th><th>คะแนน</th><th>เวลาไทย</th><th>รายละเอียด</th><th>จัดการ</th></tr></thead><tbody>'+(fmt||'<tr><td colspan="7" style="text-align:center;padding:46px;color:#778176">ยังไม่มีข้อมูลตรงกับเงื่อนไข</td></tr>')+'</tbody></table></div><div class="pagination"><span>'+(total?offset+1:0)+'–'+Math.min(offset+50,total)+' จาก '+total+' รอบ</span><div>'+(offset?'<a class="btn" href="/?'+esc(fields(Math.max(0,offset-50)))+'">ก่อนหน้า</a>':'')+(offset+50<total?'<a class="btn" href="/?'+esc(fields(offset+50))+'">ถัดไป</a>':'')+'</div></div></section><footer>เฉพาะผู้เล่นที่ยินยอม · ผลลัพธ์ของเกมไม่ใช่การวินิจฉัยหรือแบบประเมินมาตรฐาน · ไม่บันทึกคำตอบดิบ</footer></main></body></html>';
}
function where(url){const q=(url.searchParams.get('q')||'').slice(0,32);let filter=url.searchParams.get('status')||'all';if(!['all','finished','started',...Object.keys(bands)].includes(filter))filter='all';let clause='started_at>=?',args=[Date.now()-ttl];if(q){clause+=" AND instr(lower(display_name),lower(?))>0";args.push(q)}if(filter==='finished')clause+=' AND finished_at IS NOT NULL';else if(filter==='started')clause+=' AND finished_at IS NULL';else if(bands[filter]){clause+=' AND band=?';args.push(filter)}const offset=Math.min(1000000,Math.max(0,parseInt(url.searchParams.get('offset'),10)||0));return {q,filter,clause,args,offset}}
const cookieName='__Host-tikki_session';
const sessionMs=8*3600000, bucketMs=15*60000;
const encoder=new TextEncoder();
const hex=buf=>Array.from(new Uint8Array(buf),x=>x.toString(16).padStart(2,'0')).join('');
const secureEqual=async(a,b)=>{
 const [x,y]=await Promise.all([a,b].map(v=>crypto.subtle.digest('SHA-256',encoder.encode(v))));
 let diff=0;const aa=new Uint8Array(x),bb=new Uint8Array(y);for(let i=0;i<aa.length;i++)diff|=aa[i]^bb[i];return diff===0;
};
async function privateHash(password,value){
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',key,encoder.encode(value)));
}
const tokenFrom=req=>{const values=(req.headers.get('cookie')||'').split(';').map(v=>v.trim()).filter(v=>v.startsWith(cookieName+'=')).map(v=>v.slice(cookieName.length+1));return values.length===1&&/^[a-f0-9]{64}$/.test(values[0])?values[0]:null};
const sessionCookie=(value,age)=>cookieName+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;
const notFound=()=>response('Not found',404,'text/plain; charset=utf-8');
function loginPage(message='',status=200){
 return response('<!doctype html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>TIKKI Console — Sign in</title><style>'+styles+'body{min-height:100dvh;display:grid;place-items:center;padding:20px}.login{width:100%;max-width:390px;padding:32px}.login h1{font-size:32px;line-height:1.2;margin:18px 0 6px}.login label{display:block;margin:28px 0 8px;font-weight:650}.login input{width:100%;padding:12px;border:1px solid #dce2d8;border-radius:10px;font-size:16px}.login button{width:100%;margin-top:14px;padding:12px}.error{color:#9c4c49;margin-top:12px}.login footer{text-align:center;margin-top:24px}</style></head><body><main class="card login"><div class="brand">TIKKI <span>Console</span></div><h1>Welcome back.</h1><p>เข้าสู่ระบบสำหรับเจ้าของ TIKKI CARD</p><form action="/login" method="post"><label for="password">รหัสผ่าน Admin</label><input id="password" name="password" type="password" required maxlength="256" autocomplete="current-password"><button class="primary" type="submit">เข้าสู่ระบบ</button></form>'+(message?'<p class="error" role="alert">'+esc(message)+'</p>':'')+'<footer>Private access only</footer></main></body></html>',status);
}
async function checkRate(db,password,request,now){
 const window=Math.floor(now/bucketMs);
 // Cloudflare populates this header at the edge. No raw IP is stored.
 const address=request.headers.get('CF-Connecting-IP')||'unknown';
 const ipKey='ip:'+await privateHash(password,'rate:'+address)+':'+window;
 const globalKey='all:'+window;
 const limit=async(key)=>db.prepare('INSERT INTO console_login_limits (id, attempts, expires_at) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET attempts=attempts+1 RETURNING attempts').bind(key,(window+1)*bucketMs).first();
 const ip=await limit(ipKey);
 if(ip.attempts>5)return false;
 const global=await limit(globalKey);
 return global.attempts<=30;
}
export default {
 async fetch(request,env,ctx){
  if(typeof env.ADMIN_PASSWORD!=='string'||env.ADMIN_PASSWORD.length<16||env.ADMIN_PASSWORD.length>256||!env.ADMIN_EMAIL||!env.SOCIAL_DB)return notFound();
  const db=env.SOCIAL_DB,url=new URL(request.url),cut=Date.now()-ttl,now=Date.now();
  const token=tokenFrom(request);
  try{
   // All authenticated endpoints check a server-side session. Rotating the password
   // invalidates old session keys immediately without storing the password in D1.
   const tokenKey=token?await privateHash(env.ADMIN_PASSWORD,'session:'+token):null;
   const session=tokenKey?await db.prepare('SELECT expires_at FROM console_sessions WHERE token_hash=? AND expires_at>?').bind(tokenKey,now).first():null;
   if(url.pathname==='/login'&&request.method==='POST'){
    if(request.headers.get('origin')!==url.origin||!(request.headers.get('content-type')||'').startsWith('application/x-www-form-urlencoded'))return response('Forbidden',403,'text/plain');
    const declared=Number(request.headers.get('content-length')||0);
    if(declared>2048)return response('Too large',413,'text/plain');
    const body=await request.text();if(body.length>2048)return response('Too large',413,'text/plain');
    const password=new URLSearchParams(body).get('password')||'';
    if(password.length>256)return response('Too large',413,'text/plain');
    await db.batch([db.prepare('DELETE FROM console_login_limits WHERE expires_at<=?').bind(now),db.prepare('DELETE FROM console_sessions WHERE expires_at<=?').bind(now)]);
    if(!await checkRate(db,env.ADMIN_PASSWORD,request,now))return loginPage('ลองใหม่อีกครั้งในภายหลัง',429);
    if(!await secureEqual(password,env.ADMIN_PASSWORD))return loginPage('รหัสผ่านไม่ถูกต้อง',401);
    if(tokenKey)await db.prepare('DELETE FROM console_sessions WHERE token_hash=?').bind(tokenKey).run();
    const fresh=hex(crypto.getRandomValues(new Uint8Array(32)));
    await db.prepare('INSERT INTO console_sessions(token_hash,expires_at) VALUES (?,?)').bind(await privateHash(env.ADMIN_PASSWORD,'session:'+fresh),now+sessionMs).run();
    return response('',303,'text/plain',{'location':'/','set-cookie':sessionCookie(fresh,sessionMs/1000)});
   }
   if(!session){
    if(request.method==='GET'&&(url.pathname==='/'||url.pathname==='/login'))return loginPage();
    return notFound();
   }
   if(url.pathname==='/logout'&&request.method==='POST'){
    if(request.headers.get('origin')!==url.origin)return response('Forbidden',403,'text/plain');
    await db.prepare('DELETE FROM console_sessions WHERE token_hash=?').bind(tokenKey).run();
    return response('',303,'text/plain',{'location':'/','set-cookie':sessionCookie('',0)});
   }
   if(url.pathname==='/delete'&&request.method==='POST'){
    if(request.headers.get('origin')!==url.origin)return response('Forbidden',403,'text/plain');
    const form=await request.formData(),id=form.get('id');if(typeof id!=='string'||!/^[0-9a-f-]{36}$/i.test(id))return response('Invalid record',400,'text/plain');
    await db.prepare('DELETE FROM social_attempts WHERE id=?').bind(id).run();return response('',303,'text/plain',{location:'/'});
   }
   if(request.method!=='GET'||!['/','/export'].includes(url.pathname))return response('Not found',404,'text/plain');
   const {q,filter,clause,args,offset}=where(url);
   const cols='id,display_name,started_at,finished_at,score,band,type,facets';
   if(url.pathname==='/export'){
    const out=[['nickname','attempt_id','started_at_utc','finished_at_utc','score','band','type',...facetNames].map(csvSafe).join(',')];
    let at=0;while(true){
     const {results}=await db.prepare('SELECT '+cols+' FROM social_attempts WHERE '+clause+' ORDER BY started_at DESC,id DESC LIMIT 500 OFFSET ?').bind(...args,at).all();
     for(const r of results)out.push([r.display_name,r.id,new Date(r.started_at).toISOString(),r.finished_at?new Date(r.finished_at).toISOString():'',r.score,r.band,r.type,...scores(r.facets)].map(csvSafe).join(','));
     if(results.length<500)break;at+=500;if(at>=20000)break;
    }
    return response('\ufeff'+out.join('\r\n'),200,'text/csv; charset=utf-8',{'content-disposition':'attachment; filename="TIKKI-Social-Battery.csv"'});
   }
   const today=Math.floor((Date.now()+7*3600000)/86400000)*86400000-7*3600000;
   const stats=await db.prepare('SELECT COUNT(*) AS n, COUNT(finished_at) AS finished, COALESCE(SUM(CASE WHEN started_at>=? THEN 1 ELSE 0 END),0) AS today FROM social_attempts WHERE started_at>=?').bind(today,cut).first();
   const dist=await db.prepare('SELECT band,COUNT(*) AS n FROM social_attempts WHERE started_at>=? AND finished_at IS NOT NULL GROUP BY band').bind(cut).all();
   const av=await db.prepare('SELECT '+facetNames.map((_,i)=>'ROUND(AVG(CAST(json_extract(facets,\'$['+i+']\') AS REAL))) AS f'+i).join(',')+' FROM social_attempts WHERE started_at>=? AND finished_at IS NOT NULL').bind(cut).first();
   const total=await db.prepare('SELECT COUNT(*) AS n FROM social_attempts WHERE '+clause).bind(...args).first();
   const list=await db.prepare('SELECT '+cols+' FROM social_attempts WHERE '+clause+' ORDER BY started_at DESC,id DESC LIMIT 50 OFFSET ?').bind(...args,offset).all();
   return response(page(env.ADMIN_EMAIL,stats,dist.results,list.results,total.n,filter,q,offset,facetNames.map((_,i)=>av['f'+i])));
  }catch(e){console.error('Console request failed',String(e?.name||'Error'));return response('Unavailable',503,'text/plain; charset=utf-8')}
 },
 async scheduled(event,env,ctx){if(env.SOCIAL_DB){const now=Date.now(),db=env.SOCIAL_DB;ctx.waitUntil(db.batch([db.prepare('DELETE FROM social_attempts WHERE started_at<?').bind(now-ttl),db.prepare('DELETE FROM console_sessions WHERE expires_at<=?').bind(now),db.prepare('DELETE FROM console_login_limits WHERE expires_at<=?').bind(now)]))}}
}
