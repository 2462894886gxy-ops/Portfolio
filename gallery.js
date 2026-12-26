(() => {
  const base = new URL('.',document.currentScript.src);
  const vi = window.LYNSUN;
  const boxes = [window.PAPER_WORKS.slice(0,7), window.PAPER_WORKS.slice(7), vi.windows];
  const works = boxes.flat();
  const entryBox = document.body.dataset.collection === 'lingxun' ? 2 : 0;
  const homeHint = () => page===2 ? '灵荀 · 山海经系列香氛' : '轻点一扇纸窗，揭开里面的作品。';
  const address = i => location.pathname + location.search + (i===entryBox ? '' : ['#box-1','#box-2','#box-lingxun'][i]);
  const boxOf = work => boxes.findIndex(items=>items.includes(work));
  const $ = s => document.querySelector(s);
  const home = $('#collection'), project = $('#project'), grid = $('#grid'), index = $('#index');
  const types = [vi.book.type,...new Set(window.PAPER_WORKS.map(w=>w.type))];

  const captions = {sports:'Field Day',windows:'Window Study',tea:'Tea Studies',mild:'Mild Habitat',canton:'Canton Notes',redfruit:'Interface',park:'In the Park',expressions:'Expressions',tote:'Woven Tote',comics:'Bird Stories',stamps:'Stamp Set','magnet-shop':'City Magnets',beauty:'Beauty Study',visual:'Visual Studies'};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let filter = '', page = entryBox, active = null, queued = null, homeScroll = 0, timer;
  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function button(cls, label, run) {
    const b = el('button', cls, label);
    b.type = 'button'; b.onclick = run;
    return b;
  }
  function photo(src, cls, alt) {
    const img = el('img', cls); img.src = new URL(src,base).href; img.alt = alt; img.decoding = 'auto';
    return img;
  }
  const reader = el('dialog','reader');
  reader.setAttribute('aria-label','灵荀手册大图');
  const bar = el('div','reader-bar');
  const count = el('span','page-count');
  count.setAttribute('aria-live','polite');
  const scene = el('div','reader-art');
  const plate = el('img');
  const closeReader = button('reader-close','关闭',()=>reader.close());
  const prev = button('','上一页',()=>turn(-1));
  const next = button('','下一页',()=>turn(1));
  const zoom = button('','放大',()=>magnify(.5,.5));
  const toolbar = el('div','reader-tools');
  let current = 0, touch = null;
  function fit() {
    scene.classList.remove('enlarged');
    zoom.textContent='放大'; zoom.setAttribute('aria-pressed','false');
    scene.scrollTo(0,0);
  }
  function magnify(x,y) {
    if(scene.classList.contains('enlarged')) {fit(); return;}
    scene.classList.add('enlarged');
    zoom.textContent='还原'; zoom.setAttribute('aria-pressed','true');
    scene.scrollTo(x * plate.clientWidth - scene.clientWidth/2,
      y * plate.clientHeight - scene.clientHeight/2);
  }
  function showPage(i) {
    const item = vi.book.pages[i];
    if(!item) return;
    current=i; fit();
    plate.alt=item.name; plate.src=new URL(item.src,base).href;
    count.textContent=String(item.number).padStart(2,'0')+' / '+vi.book.pages.length+'　'+item.name;
    prev.disabled=i===0; next.disabled=i===vi.book.pages.length-1;
    if(!reader.open) reader.showModal();
  }
  function turn(step) { showPage(current+step); }
  plate.onclick = e=>{
    const rect=plate.getBoundingClientRect();
    magnify((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
  };
  scene.ontouchstart = e => {
    touch = !scene.classList.contains('enlarged') && e.touches.length===1 ? e.touches[0] : null;
  };
  scene.ontouchend = e => {
    if(!touch) return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>48 && Math.abs(dx)>1.5*Math.abs(dy)) turn(dx<0 ? 1 : -1);
    touch=null;
  };
  reader.onkeydown=e=>{
    if(!scene.classList.contains('enlarged') && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault(); turn(e.key==='ArrowRight' ? 1 : -1);
    }
  };
  reader.onclose=()=>{plate.removeAttribute('src');fit();};
  bar.append(count,closeReader); scene.append(plate); toolbar.append(prev,zoom,next);
  reader.append(bar,scene,toolbar); document.body.append(reader);

  function manual(body,head,work) {
    const complete=work===vi.book;
    const sections=complete?vi.parts:[work];
    head.querySelector('.doc-code').textContent = complete ?
      'LYNSUN   /   VISUAL IDENTITY   ·   34 PAGES' :
      '灵荀  /  山海经系列香氛   ·   P.' + String(work.pages[0].number).padStart(2,'0') + '–' + String(work.pages.at(-1).number).padStart(2,'0');
    const nav=el('nav','chapters');
    nav.setAttribute('aria-label','手册目录');
    if(!complete) {
      nav.append(button('all-pages','查看完整手册 · 34 页',()=>{
        history.replaceState(history.state,'','#work-lingxun');
        showDetail(vi.book);
      }));
    }
    const expand=button('expand','大图翻阅',()=>showPage(work.pages[0].number-1));
    head.append(nav);
    sections.forEach((section,k)=>{
      const group=el('section','plates');
      if(complete) {
        const name = el('h2','',section.label);
        const row=el('div','chapter-name');
        row.append(name,button('to-menu','返回目录 ↑',()=>nav.scrollIntoView({block:'start'})));
        group.append(row);
        nav.append(button('chapter',section.label,()=>group.scrollIntoView({block:'start'})));
      }
      section.pages.forEach((item,i)=>{
        const thumb = button('sheet-page','',()=>showPage(item.number-1));
        thumb.setAttribute('aria-label','放大第 '+item.number+' 页 · '+item.name);
        const img = el('img');
        img.width=item.number===34?1965:1920; img.height=item.number===34?1106:1080;
        img.alt = item.name;
        img.loading=(k||i)?'lazy':'eager'; img.decoding='async';
        img.src=new URL(item.src,base).href;
        thumb.append(img,el('span','page-no',String(item.number).padStart(2,'0')+' / 34'));
        group.append(thumb);
      });
      body.append(group);
    });
    nav.append(expand);
  }

  function openWork(work) {
    if (!work || active) return;
    if (index.open) index.close();
    const targetPage = boxOf(work);
    if (page !== targetPage) { page = targetPage; render(); }
    homeScroll = window.scrollY;
    const lid = document.getElementById('lid-' + work.id);
    active = work;
    lid.scrollIntoView({block:'nearest',behavior:'instant'});
    lid.parentElement.classList.add('open');
    lid.setAttribute('aria-expanded','true');
    $('#stage').classList.add('revealing');
    $('#hint').textContent = '正在打开《'+work.title+'》';
    $('#live').textContent = $('#hint').textContent;
    timer = setTimeout(() => {
      history.pushState({paper:true},'', location.pathname + location.search + '#work-' + work.id);
      showDetail(work);
    }, reduced.matches ? 0 : work.pages ? 1050 : 2050);
  }
  function showDetail(work) {
    active = work;
    const body = $('#detail'), head = el('div','detail-head');
    head.append(el('div','doc-code','PAPER UNBOXED  /  '+work.type),el('h1','',work.title));
    if (work.note) head.append(el('p','',work.note));
    body.replaceChildren(head);
    project.classList.toggle('is-manual',!!work.pages);
    if(work.pages) manual(body,head,work);
    else work.groups.forEach((group,groupIndex) => {
      const section = el('section','sheet-group');
      if (work.groups.length > 1) section.append(el('h2','sheet-label',group.title));
      const fig = el('figure','detail-sheet');
      group.pieces.forEach((src,i) => {
        const img = photo(src,'',group.title+' · 第 '+(i+1)+' 部分');
        if (groupIndex || i) img.loading = 'lazy';
        fig.append(img);
      });
      section.append(fig); body.append(section);
    });
    $('.detail-cat').textContent = work.type;
    home.hidden = true; project.hidden = false;
    document.title = work.title + ' · 纸间盲盒';
    scrollTo(0,0); $('.back').focus({preventScroll:true});
  }
  function route() {
    clearTimeout(timer);
    if(reader.open) reader.close();
    if(index.open) index.close();
    const match = works.find(w => location.hash === '#work-'+w.id);
    if (match) {
      page = boxOf(match);
      render(); showDetail(match); return;
    }
    const previous = active;
    home.hidden = false; project.hidden = true; active = null;
    const requested = ['#box-1','#box-2','#box-lingxun'].indexOf(location.hash);
    page = requested === -1 ? entryBox : requested;
    render();
    $('#detail').replaceChildren();
    $('#stage').classList.remove('revealing');
    $('#hint').textContent = homeHint();
    grid.querySelectorAll('.open').forEach(slot => {
      slot.classList.remove('open');
      slot.querySelector('.lid').setAttribute('aria-expanded','false');
    });
    if (previous) {
      document.getElementById('lid-'+previous.id)?.focus({preventScroll:true});
      scrollTo(0,homeScroll); $('#live').textContent = '已合上纸窗';
    }
    if (queued) { const next = queued; queued = null; openWork(next); }
  }
  function back() {
    if (history.state?.paper) history.back();
    else { history.replaceState(null,'',address(page)); route(); }
  }
  function door(w) {
    const slot = el('div','slot');
    const inside = el('div','inside');
    inside.setAttribute('aria-hidden','true');
    const spread = el('span','spread');
    const first = photo(w.inset || w.groups[0].pieces[0],'print-main','');
    first.loading = 'lazy'; spread.append(first);
    const other = w.pages ? w.cover : w.groups[1]?.pieces[0] || w.groups[0].pieces[1];
    if (other) {
      const inset = photo(other,'print-inset',''); inset.loading = 'lazy'; spread.append(inset);
    }
    inside.append(spread, el('strong','',w===vi.book ? '灵荀 · 34 页' : w.title));
    const lid = button('lid','',() => openWork(w));
    lid.id = 'lid-'+w.id; lid.setAttribute('aria-label','打开'+w.type+'作品《'+w.title+'》');
    lid.setAttribute('aria-expanded','false');
    const front = el('span','front'), decal = el('span','decal');
    decal.append(photo(w.id === 'mild' ? 'art/mild-cut.webp' : w.cover,'',''));
    front.append(el('span','type',w.label || w.type),decal);
    lid.append(front,el('span','reverse'));
    slot.append(inside,lid); return slot;
  }
  function render() {
    const group = boxes[page], featured = page===2;
    home.classList.toggle('special',featured);
    $('#hint').textContent = homeHint();
    document.title = featured ? '灵荀 · 山海经系列香氛 VI | 纸间盲盒' : '纸间盲盒 · 高湘雁平面作品集';
    $('#subtitle').textContent = featured ? 'Lynsun' : 'The Paper House';
    grid.replaceChildren(...group.map(door));
    const samples = (featured ? vi.samples : [1,2,4,5].map(i=>group[i])).map(w => {
      const card = button('sample','',() => openWork(w));
      card.setAttribute('aria-label','从小样打开《'+w.title+'》');
      card.append(el('em','',w.caption || captions[w.id]),photo(w.id==='lingxun-objects'?'lingxun/scent.webp':w.id==='lingxun-still'?'lingxun/full.webp':w.cover,'',''),el('span','',w.label || w.title));
      return card;
    });
    $('#samples').replaceChildren(...samples);
    const total = boxes.length;
    const controls = Array.from({length:total},(_,i) => {
      const b = button('', ['第一盒','第二盒','灵荀 VI'][i],() => {
        if (active || page === i) return;
        page = i; history.replaceState(null,'',address(i)); render(); $('#pages [aria-pressed="true"]').focus({preventScroll:true});
      });
      b.setAttribute('aria-pressed',String(page===i)); return b;
    });
    $('#pages').replaceChildren(...controls);
  }
  function renderIndex() {
    $('#filters').replaceChildren(...['',...types].map(type => {
      const b = button('',type || '全部作品',() => {
        filter = type; renderIndex(); $('#filters [aria-pressed="true"]').focus();
      });
      b.setAttribute('aria-pressed',String(filter===type)); return b;
    }));
    const groups = types.filter(t => !filter || filter===t).map(type => {
      const section = el('section','index-group'); section.append(el('h3','',type));
      (type===vi.book.type ? [vi.book,...vi.parts] : works.filter(w=>w.type===type)).forEach(w => {
        const b = button('index-item','',() => {
          index.close();
          if (!project.hidden) { if(w!==active) { queued = w; back(); } }
          else openWork(w);
        });
        const img = photo(w.cover,'',''); img.loading = 'lazy';
        b.append(img,el('span','',w===vi.book ? w.title+' · 完整手册' : w.title)); section.append(b);
      });
      return section;
    });
    $('#index-items').replaceChildren(...groups);
  }
  $('#surprise').onclick = () => {
    const pool = page===2 ? vi.windows : works;
    openWork(pool[Math.floor(Math.random()*pool.length)]);
  };
  $('#index-open').onclick = () => { if (!active || !project.hidden) index.showModal(); };
  $('#index-close').onclick = () => index.close();
  index.onclick = e => { if(e.target===index && (e.clientX<index.getBoundingClientRect().left || e.clientX>index.getBoundingClientRect().right || e.clientY<index.getBoundingClientRect().top || e.clientY>index.getBoundingClientRect().bottom)) index.close(); };
  document.querySelectorAll('.back').forEach(b => b.onclick = back);
  addEventListener('keydown',e=>{if(e.key==='Escape' && !project.hidden && !index.open && !reader.open) back();});
  addEventListener('hashchange',route);
  renderIndex(); route();
})();
