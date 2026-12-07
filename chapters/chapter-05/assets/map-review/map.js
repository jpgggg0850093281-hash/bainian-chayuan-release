// Code-native flat schematic map. No new town scene or character pose.
const svg=document.querySelector('#map-art');let parts=['<rect width="480" height="270" fill="#dfd0a5"/>'];
function rect(x,y,w,h,c){parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`)}
// Quiet paper grain; all geometry stays on the 480×270 grid, shown at 2×.
for(let y=12;y<260;y+=14)for(let x=10;x<475;x+=19){if((x+y)%5<2)rect(x,y,2,1,'#d7c89e')}
parts.push('<path d="M14 143H60v8h27v13h23v15h19v16h22v21h26v21h36v33h-31v-16h-28v-23h-26v-21h-22v-18H83v-15H59v-11H14z" fill="#8fae9b"/>','<path d="M14 149h43v9h28v14h23v17h21v19h22v22h26v18h22" fill="none" stroke="#b6c5a8" stroke-width="2"/>');
// Cartographic blocks of tea plots, not a rendered town landscape.
for(const [x,y,w,h] of [[86,47,83,53],[264,48,83,47],[343,159,76,53],[191,187,84,45]]){rect(x-2,y-2,w+4,h+4,'#b3b183');rect(x,y,w,h,'#9ca56e');for(let row=y+5;row<y+h-3;row+=7){rect(x+4,row,w-8,3,'#6f8656');rect(x+4,row,w-8,1,'#a0ae77')}}
// Simple map roads connect each interview location.
parts.push('<path d="M48 109H230V92H400M230 109v57h55v52M230 166H103v-40M285 166h117" stroke="#b1a078" stroke-width="12" fill="none" stroke-linejoin="miter"/>','<path d="M48 109H230V92H400M230 109v57h55v52M230 166H103v-40M285 166h117" stroke="#eaddb7" stroke-width="8" fill="none" stroke-linejoin="miter"/>');
// Abstract tree canopy symbols in a woodland patch.
parts.push('<path d="M362 39h40v9h29v24h17v42h-20v22h-55v-15h-20V74h9z" fill="#b9bc8e"/>');
for(const [x,y] of [[367,57],[385,71],[409,59],[422,85],[370,101],[398,109]]){rect(x+4,y+12,3,6,'#7d8059');parts.push(`<path d="M${x+4} ${y}h6v4h4v5h4v5H${x-3}v-5h3v-5h4z" fill="#71835b"/>`)}
// Tiny top-down building symbols, as map pictograms only.
function building(x,y,w,h){rect(x-1,y-1,w+2,h+2,'#818465');rect(x,y,w,h,'#b6ae88');rect(x+3,y+3,w-6,h-6,'#d0c29c');rect(x+w-5,y+3,2,h-6,'#a59b77')}
building(45,73,23,17);building(164,126,21,18);building(381,122,28,17);building(300,206,19,16);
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
