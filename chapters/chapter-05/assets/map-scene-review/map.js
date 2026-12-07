// Code-native flat schematic map. No new town scene or character pose.
const svg=document.querySelector('#map-art');let parts=['<rect width="480" height="270" fill="#e3d4ac"/>'];
function rect(x,y,w,h,c){parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`)}
// Restrained paper texture, geographic color washes and engraved hill contours.
for(let y=10;y<265;y+=7)for(let x=8;x<475;x+=11){const n=(x*31+y*17)%13;if(n<3)rect(x,y,1,n===0?2:1,'#d8c79e')}
parts.push('<path d="M32 58h33v-7h47v-5h42v4h41v15h21v26h-10v10H54V87H32zM263 46h50v7h26v21h-9v9h-67zM238 185h37v12h27v34h-16v12h-73v-28h25zM363 159h49v10h25v51h-16v15h-64v-31h6z" fill="#c4c396"/>','<path d="M34 62h25v-8h72M38 68h26v-8h67M267 48h36l25 11M270 53h31l25 11M236 238h44v-6h17" fill="none" stroke="#b5b88b" stroke-width="1"/>');
// A small winding stream with stepped banks and light surface marks.
const river='M14 141h28v6h24v11h16v15h21v12h19v18h20v15h25v16h20v20h28v16h-25v-8h-22v-15h-25v-17h-20v-13h-21v-17H86v-14H69v-15H49v-10H14z';
parts.push(`<path d="${river}" fill="#8d9974" stroke="#aab18b" stroke-width="5"/><path d="${river}" fill="#80a59b"/>`);
for(const [x,y,w] of [[19,148,19],[51,158,10],[76,178,10],[111,201,10],[145,229,13],[180,252,13]]){rect(x,y,w,1,'#b4c6b0');rect(x+3,y+3,w-4,1,'#a2bdb0')}
// Terraced tea plots with individual hedge pixels and ochre paths.
function teaPlot(x,y,w,rows){rect(x-3,y-3,w+6,rows*7+5,'#b8b98a');for(let row=0;row<rows;row++){const shift=row%3===0?3:0;rect(x+shift,y+row*7,w-shift,5,'#5d7950');rect(x+shift,y+row*7,w-shift,1,'#85965c');rect(x+shift,y+row*7+4,w-shift,1,'#4e6847');for(let k=x+shift+3;k<x+w-2;k+=6)rect(k,y+row*7+1,2,1,'#a0aa70')}}
teaPlot(91,56,68,5);teaPlot(173,49,42,4);teaPlot(269,55,55,4);teaPlot(223,197,50,5);teaPlot(369,172,48,6);
// Connected walking roads. Dark border and narrow paving give the map hierarchy.
const roads='M48 109H230V92H400M230 109v57h55v52M230 166H103v-40M285 166h117M192 92v17M350 116V92M355 205v-39';
parts.push(`<path d="${roads}" stroke="#ad9c73" stroke-width="9" fill="none"/><path d="${roads}" stroke="#f0e1b9" stroke-width="6" fill="none"/><path d="${roads}" stroke="#cdbb90" stroke-width="1" stroke-dasharray="1 7" fill="none"/>`);
// Bridge and little cartographic paving accents.
rect(91,181,19,10,'#77694f');rect(92,182,17,8,'#c4a575');for(let x=93;x<109;x+=4)rect(x,183,1,6,'#8d795b');rect(90,180,21,2,'#907857');rect(90,191,21,2,'#907857');
// Woodland canopy clusters in several muted greens, with small grass pixels.
parts.push('<path d="M357 43h23v-5h19v6h24v14h16v22h11v26h-12v26h-37v-6h-39v-15h-12V66h7z" fill="#b3b58a"/>');
// Tree silhouettes are pixel paths assembled independently of any character art.
function pine(x,y,c){rect(x+6,y+15,2,4,'#7a7154');parts.push(`<path d="M${x+5} ${y}h4v3h3v4h3v4h3v4H${x-3}v-4h3v-4h3v-4h2z" fill="${c}"/>`);rect(x+5,y+4,4,1,'#9ba775');rect(x+2,y+9,4,1,'#8c9d6b')}
[[364,51],[383,48],[403,57],[421,73],[371,77],[391,73],[408,91],[429,101],[378,101],[395,114]].forEach(([x,y],i)=>pine(x,y,['#617b51','#71865a','#58734f'][i%3]));
// Small roof-and-wall symbols communicate destinations without a town scene.
function building(x,y,w,h,roof){rect(x+2,y+4,w,h,'#b1a47b');rect(x,y,w,h,'#efddb2');rect(x,y+h-2,w,2,'#ad9169');rect(x+w-6,y+6,3,7,'#6c7665');rect(x+3,y+6,4,5,'#718676');rect(x+10,y+h-6,5,6,'#8d7153');parts.push(`<path d="M${x-3} ${y+2}l5-7h${w-4}l5 7z" fill="${roof}"/>`);rect(x,y-3,w,1,'#b49470')}
building(39,79,30,18,'#716e60');rect(52,72,4,4,'#c1b17d');building(151,125,23,16,'#a17b5a');building(177,129,20,15,'#8c7960');building(126,138,17,12,'#9b7c5e');building(391,131,24,15,'#697d62');building(305,207,24,15,'#8a7c5b');
// Field boundaries, low fences, garden beds and signposts remain flat map symbols.
for(const [x,y,w] of [[38,101,31],[148,147,48],[303,227,29]]){rect(x,y,w,1,'#a4966e');for(let k=x;k<=x+w;k+=6)rect(k,y-2,1,5,'#8d805f')}
for(const [x,y] of [[33,120],[64,133],[251,128],[268,115],[322,191],[432,151],[201,236],[306,61],[52,209],[66,213]]){rect(x,y,1,3,'#a0aa75');rect(x-2,y+1,1,1,'#8d9b6a');rect(x+2,y+2,1,1,'#8d9b6a')}
for(const [x,y] of [[243,120],[258,184],[341,226],[79,79],[337,66]]){rect(x,y,3,1,'#b5ab80');rect(x+1,y-1,2,1,'#c6bb90')}
parts.push('<path d="M16 35h38M16 35v8M464 235v-8M464 235h-37" stroke="#b5a377" stroke-width="1" fill="none"/>');
svg.innerHTML=parts.join('');
const people=[['A','地方政府','了解垃圾處理需求，以及長期委託外縣市的考量。',15,41,'公所'],['B','茶農','聽聽茶園、土壤與產地生計的關切。',40,34,'茶園'],['C','當地居民','了解交通、用水與日常生活的疑慮。',38,62,'住家'],['D','環保團體','了解生態調查、選址比較與資訊公開。',73,43,'林地旁'],['E','設施業者','了解排放控制、監測與異常處理。',74,76,'說明站']];
const markers=document.querySelector('#markers'),popup=document.querySelector('#destination');let selected=-1;
markers.innerHTML=people.map((p,i)=>`<button class="marker" data-person="${i}" style="left:${p[3]}%;top:${p[4]}%" aria-label="${p[0]}，${p[1]}" aria-pressed="false">${p[0]}</button><span class="place" style="left:${p[3]}%;top:calc(${p[4]}% + 39px)">${p[5]}</span>`).join('');
function select(i){selected=i;const p=people[i];markers.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));document.querySelector('#person-letter').textContent=p[0];document.querySelector('#person-role').textContent=p[1];document.querySelector('#person-intro').textContent=p[2];popup.hidden=false;popup.style.left=p[3]>60?'58px':'580px';document.querySelector('#toast').hidden=true}
markers.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>select(i));
function reset(){selected=-1;popup.hidden=true;markers.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));document.querySelector('#toast').hidden=true}
document.querySelector('#close').onclick=reset;document.querySelector('#reset').onclick=reset;
function notify(t){const toast=document.querySelector('#toast');toast.textContent=t;toast.hidden=false}
document.querySelector('#travel').onclick=()=>{if(selected<0)return;notify('已選擇 '+people[selected][0]+' 的訪談地點。此版先確認地圖，訪談畫面尚未接入。')};document.querySelector('#story').onclick=()=>notify('青禾查看訪談地圖 → 點選 A～E → 前往該處 → 開始訪談。');document.querySelector('#coin').onclick=()=>notify('完成五方訪談後取得紀念幣，目前為地圖預覽。');document.querySelector('#music').onclick=e=>{e.currentTarget.textContent=e.currentTarget.textContent==='音樂：關'?'音樂：開':'音樂：關';notify('此地圖預覽只確認畫面，音樂尚未接入。')};document.querySelector('#motion').onclick=e=>{e.currentTarget.textContent=e.currentTarget.textContent==='暫停動態'?'恢復動態':'暫停動態'};
document.querySelectorAll('.weather button').forEach(b=>b.onclick=()=>document.querySelectorAll('.weather button').forEach(other=>other.setAttribute('aria-pressed',String(other===b))));
