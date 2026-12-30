// Transparent 9:16 story overlay, designed to be placed over the player's photo.
// The percentages are complementary game scores, not probabilities or diagnoses.
const W=1080,H=1920;
const C={white:'#FFFFFF',intro:'#C2E6BD',extra:'#FFC1A9',shadow:'rgba(18,27,23,.58)'};
const LATIN='"Arial", "Helvetica Neue", sans-serif';
const THAI='"Noto Sans Thai", Tahoma, Arial, sans-serif';
const bandName=score=>score<50?'INTROVERT-LEANING':score>50?'EXTROVERT-LEANING':'NO CLEAR LEAN';
function font(ctx,size,weight=700,family=LATIN){ctx.font=weight+' '+size+'px '+family}
// A fine translucent edge and soft shadow keep the sticker legible on photos
// without adding an opaque panel behind the typography.
function drawText(ctx,str,x,y,{size=40,weight=700,family=LATIN,maxWidth=880,minSize=18,color=C.white,align='center',edge=2.4}={}){
 const value=String(str??'');
 ctx.save();
 ctx.textAlign=align;ctx.textBaseline='alphabetic';
 let s=size;font(ctx,s,weight,family);
 while(s>minSize&&ctx.measureText(value).width>maxWidth){s--;font(ctx,s,weight,family)}
 ctx.lineJoin='round';ctx.lineWidth=edge;ctx.strokeStyle='rgba(18,27,23,.52)';
 ctx.shadowColor=C.shadow;ctx.shadowBlur=10;ctx.shadowOffsetY=3;
 if(edge>0)ctx.strokeText(value,x,y);
 ctx.shadowColor='transparent';ctx.fillStyle=color;ctx.fillText(value,x,y);
 ctx.restore();
}
function tracking(ctx,text,x,y,size,spacing,color,align='left'){
 ctx.save();font(ctx,size,700);ctx.textBaseline='alphabetic';ctx.textAlign='left';
 const letters=[...text],width=letters.reduce((sum,l)=>sum+ctx.measureText(l).width,0)+spacing*(letters.length-1);
 let pos=align==='center'?x-width/2:align==='right'?x-width:x;
 letters.forEach(l=>{drawText(ctx,l,pos,y,{size,weight:700,color,align:'left',maxWidth:120,edge:1.8});pos+=ctx.measureText(l).width+spacing});
 ctx.restore();
}
function sparkle(ctx,x,y,r,color){
 ctx.save();ctx.shadowColor=C.shadow;ctx.shadowBlur=5;ctx.shadowOffsetY=2;
 ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.14,y-r*.14,x+r,y);
 ctx.quadraticCurveTo(x+r*.14,y+r*.14,x,y+r);ctx.quadraticCurveTo(x-r*.14,y+r*.14,x-r,y);ctx.quadraticCurveTo(x-r*.14,y-r*.14,x,y-r);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.restore();
}
function arc(ctx,x,y,r,start,end,color,width){
 if(end<=start)return;
 ctx.save();ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='butt';
 if(end-start>=Math.PI*2-1e-7){ctx.arc(x,y,r,0,Math.PI);ctx.arc(x,y,r,Math.PI,Math.PI*2);ctx.closePath()}else ctx.arc(x,y,r,start,end);
 ctx.stroke();ctx.restore();
}
function clearSeam(ctx,x,y,r,width,a){
 ctx.save();ctx.globalCompositeOperation='destination-out';ctx.beginPath();
 const cos=Math.cos(a),sin=Math.sin(a);
 ctx.moveTo(x+(r-width/2-9)*cos,y+(r-width/2-9)*sin);
 ctx.lineTo(x+(r+width/2+9)*cos,y+(r+width/2+9)*sin);
 ctx.strokeStyle='black';ctx.lineWidth=5;ctx.stroke();ctx.restore();
}
function segmentLabel(ctx,x,y,value,label,color){
 drawText(ctx,value+'%',x,y,{size:112,weight:800,maxWidth:380,color,edge:3.4});
 tracking(ctx,label,x,y+50,31,2.2,C.white,'center');
}
export function renderStoryCard(canvas,{name,result}){
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');
 const score=Math.min(100,Math.max(0,Math.round(Number(result.score)||0)));
 const intro=100-score;
 // No background fill: pixels outside the type, ring, and tiny accents stay alpha=0.
 // Leave 190+ px top, 100+ px sides, and 500+ px empty bottom for a Link Sticker.
 ctx.clearRect(0,0,W,H);
 tracking(ctx,'TIKKI LAB',108,237,27,3,C.white);
 tracking(ctx,'SOCIAL BATTERY',972,237,27,2.7,C.white,'right');
 drawText(ctx,'ผลลัพธ์ของ '+String(name||'คุณ'),540,324,{size:36,weight:600,family:THAI,maxWidth:850});
 drawText(ctx,bandName(score),540,414,{size:96,weight:800,maxWidth:870,edge:3.4});
 drawText(ctx,result.nickname,540,470,{size:37,weight:600,family:THAI,maxWidth:846});
 
 // The ring center remains fully transparent, so the photo itself is visible.
 // Add a discreet outer edge behind each arc to retain contrast on light photos.
 const cx=540,cy=770,r=212,width=80,start=-Math.PI/2;
 const middle=start+Math.PI*2*score/100,end=start+Math.PI*2;
 arc(ctx,cx,cy,r,start,end,'rgba(18,27,23,.48)',width+6);
 arc(ctx,cx,cy,r,start,middle,C.extra,width);
 arc(ctx,cx,cy,r,middle,end,C.intro,width);
 if(intro>0&&intro<100){
  clearSeam(ctx,cx,cy,r,width,start);
  clearSeam(ctx,cx,cy,r,width,middle);
 }
 sparkle(ctx,199,608,23,C.extra);sparkle(ctx,880,907,17,C.intro);
 segmentLabel(ctx,300,1142,intro,'INTROVERT',C.intro);
 segmentLabel(ctx,780,1142,score,'EXTROVERT',C.extra);
 drawText(ctx,'คะแนนแนวโน้มจากคำตอบในเกม',540,1294,{size:29,weight:600,family:THAI,maxWidth:860,edge:1.9});
 drawText(ctx,'ไม่ใช่เปอร์เซ็นต์บุคลิกภาพจริงหรือแบบประเมินมาตรฐาน',540,1338,{size:24,weight:500,family:THAI,maxWidth:880,edge:1.6});
 return canvas;
}
export function downloadStoryCard(data){
 const canvas=document.createElement('canvas');
 renderStoryCard(canvas,data);
 // Create the PNG and initiate the click in the same user gesture, rather than
 // waiting for a font/image promise (especially important on mobile Safari).
 const bytes=atob(canvas.toDataURL('image/png').split(',')[1]);
 const buffer=new Uint8Array(bytes.length);
 for(let i=0;i<bytes.length;i++)buffer[i]=bytes.charCodeAt(i);
 const url=URL.createObjectURL(new Blob([buffer],{type:'image/png'}));
 const link=document.createElement('a');
 link.download='TIKKI-Social-Battery.png';link.href=url;link.style.display='none';
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
