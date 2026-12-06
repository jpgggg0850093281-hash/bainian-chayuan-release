/* 章節選單：所有頁面共用，七章與祭典扭蛋機全部開放，可直接切換。 */
(()=>{
  if(window.top!==window.self||document.getElementById('chapter-menu'))return;
  const root=new URL('../../../',document.currentScript.src);
  const chapters=[
    ['第一章','雨後的第一壺茶','index.html'],
    ['第二章','乾日的水路','chapters/chapter-02/index.html'],
    ['第三章','留得住的手藝','chapters/chapter-03/index.html'],
    ['第四章','水車下的訪客','chapters/chapter-04/index.html'],
    ['第五章','湖岸的約定','chapters/chapter-05/index.html'],
    ['第六章','茶箱裡的兩封信','chapters/chapter-06/index.html'],
    ['第七章','同桌的茶','chapters/chapter-07/index.html'],
    ['祭典','扭蛋機','chapters/chapter-07/gacha-demo.html']
  ];
  const read=key=>{try{return localStorage.getItem(key);}catch{return null;}};
  function done(index){
    if(index>6)return false;
    if(read(`bainian-chapter-0${index+1}`)==='done')return true;
    if(index===0){try{return (JSON.parse(read('bainian-chayuan-seven-v1'))||[]).length>0;}catch{return false;}}
    return false;
  }
  const here=new URL(location.href);here.hash='';here.search='';
  const same=(a,b)=>a.href===b.href||(a.href.endsWith('/')&&new URL('index.html',a).href===b.href)||(b.href.endsWith('/')&&new URL('index.html',b).href===a.href);

  const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('chapter-menu.css?v=craft-story-1',document.currentScript.src).href;
  const button=document.createElement('button');button.type='button';button.className='chapter-menu-button';button.textContent='章節選單';button.hidden=true;button.setAttribute('aria-haspopup','dialog');
  const dialog=document.createElement('dialog');dialog.id='chapter-menu';dialog.className='chapter-menu';dialog.setAttribute('aria-labelledby','chapter-menu-title');
  dialog.innerHTML='<header><h2 id="chapter-menu-title">章節選單</h2><button type="button" class="chapter-menu-close" aria-label="關閉章節選單">×</button></header><ol></ol>';
  const list=dialog.querySelector('ol');
  function fill(){
    list.replaceChildren(...chapters.map(([no,title,path],i)=>{
      const li=document.createElement('li'),a=document.createElement('a'),url=new URL(path,root);
      a.href=url.href;
      if(same(here,url))a.setAttribute('aria-current','page');
      const state=i===7?'展示版':done(i)?'已完成':'';
      a.innerHTML=`<span class="chapter-menu-no"></span><span class="chapter-menu-title"></span><span class="chapter-menu-state${state==='已完成'?' done':''}"></span>`;
      a.children[0].textContent=no;a.children[1].textContent=title;a.children[2].textContent=a.hasAttribute('aria-current')?'目前所在':state;
      li.append(a);return li;
    }));
  }
  button.addEventListener('click',()=>{fill();dialog.showModal();list.querySelector('[aria-current]')?.focus()||list.querySelector('a')?.focus();});
  dialog.querySelector('.chapter-menu-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  sheet.addEventListener('load',()=>{button.hidden=false;queue();});
  document.head.append(sheet);document.body.append(button,dialog);

  // 放在「播放音樂」按鈕正下方；有其他視窗打開時先隱藏，避免擋住。
  let queued=false;
  function place(){
    queued=false;
    const other=[...document.querySelectorAll('dialog[open]')].some(d=>d!==dialog);
    button.style.visibility=other?'hidden':'';
    let top=12;
    const music=document.getElementById('game-background-music-toggle')||document.querySelector('.game-music-control');
    if(music&&!music.hidden&&!music.classList.contains('game-music-control--inline')){
      const r=music.getBoundingClientRect();if(r.height)top=r.bottom+8;
    }else{
      for(const el of document.querySelectorAll('.scene-heading,body > header,main > header')){
        const r=el.getBoundingClientRect();
        if(r.width&&r.height&&r.left<12+96&&r.top<top+44&&r.bottom>top)top=r.bottom+8;
      }
    }
    button.style.setProperty('--chapter-menu-top',top+'px');
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(place);}}
  new MutationObserver(records=>{if(records.some(r=>r.target!==button))queue();}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','style','class']});
  addEventListener('resize',queue);document.fonts?.ready.then(queue);queue();
})();