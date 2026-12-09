(() => {
  const works = window.PAPER_WORKS;
  const $ = s => document.querySelector(s);
  const home = $('#collection'), project = $('#project'), grid = $('#grid'), index = $('#index');
  const types = [...new Set(works.map(w => w.type))];
  const pageSize = 7;
  const captions = {sports:'Field Day',windows:'Window Study',tea:'Tea Studies',mild:'Mild Habitat',canton:'Canton Notes',redfruit:'Interface',park:'In the Park',expressions:'Expressions',tote:'Woven Tote',comics:'Bird Stories',stamps:'Stamp Set','magnet-shop':'City Magnets',beauty:'Beauty Study',visual:'Visual Studies'};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let filter = '', page = 0, active = null, queued = null, homeScroll = 0, timer;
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
    const img = el('img', cls); img.src = src; img.alt = alt; img.decoding = 'auto';
    return img;
  }
  function openWork(work) {
    if (!work || active) return;
    if (index.open) index.close();
    const targetPage = Math.floor(works.indexOf(work) / pageSize);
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
      history.pushState({paper:true},'', '#work-' + work.id);
      showDetail(work);
    }, reduced.matches ? 0 : 2050);
  }
  function showDetail(work) {
    active = work;
    const body = $('#detail'), head = el('div','detail-head');
    head.append(el('div','doc-code','PAPER UNBOXED  /  '+work.type),el('h1','',work.title));
    if (work.note) head.append(el('p','',work.note));
    body.replaceChildren(head);
    work.groups.forEach((group,groupIndex) => {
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
    const match = works.find(w => location.hash === '#work-'+w.id);
    if (match) {
      page = Math.floor(works.indexOf(match) / pageSize);
      render(); showDetail(match); return;
    }
    const previous = active;
    home.hidden = false; project.hidden = true; active = null;
    document.title = '纸间盲盒 · 高湘雁平面作品集';
    $('#stage').classList.remove('revealing');
    $('#hint').textContent = '轻点一扇纸窗，揭开里面的作品。';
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
    else { history.replaceState(null,'',location.pathname+location.search); route(); }
  }
  function door(w) {
    const slot = el('div','slot');
    const inside = el('div','inside');
    inside.setAttribute('aria-hidden','true');
    const spread = el('span','spread');
    const first = photo(w.groups[0].pieces[0],'print-main','');
    first.loading = 'lazy'; spread.append(first);
    const other = w.groups[1]?.pieces[0] || w.groups[0].pieces[1];
    if (other) {
      const inset = photo(other,'print-inset',''); inset.loading = 'lazy'; spread.append(inset);
    }
    inside.append(spread, el('strong','',w.title));
    const lid = button('lid','',() => openWork(w));
    lid.id = 'lid-'+w.id; lid.setAttribute('aria-label','打开'+w.type+'作品《'+w.title+'》');
    lid.setAttribute('aria-expanded','false');
    const front = el('span','front'), decal = el('span','decal');
    decal.append(photo(w.id === 'mild' ? 'art/mild-cut.webp' : w.cover,'',''));
    front.append(el('span','type',w.type),decal);
    lid.append(front,el('span','reverse'));
    slot.append(inside,lid); return slot;
  }
  function render() {
    const group = works.slice(page*pageSize,(page+1)*pageSize);
    grid.replaceChildren(...group.map(door));
    const samples = [1,2,4,5].map(i => {
      const w = group[i], card = button('sample','',() => openWork(w));
      card.setAttribute('aria-label','从小样打开《'+w.title+'》');
      card.append(el('em','',captions[w.id]),photo(w.cover,'',''),el('span','',w.title));
      return card;
    });
    $('#samples').replaceChildren(...samples);
    const total = Math.ceil(works.length / pageSize);
    const controls = Array.from({length:total},(_,i) => {
      const b = button('', ['第一盒','第二盒'][i] || '第 '+(i+1)+' 盒',() => {
        if (active || page === i) return;
        page = i; render(); $('#pages [aria-pressed="true"]').focus({preventScroll:true});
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
      works.filter(w=>w.type===type).forEach(w => {
        const b = button('index-item','',() => {
          index.close();
          if (!project.hidden) { if(w!==active) { queued = w; back(); } }
          else openWork(w);
        });
        const img = photo(w.cover,'',''); img.loading = 'lazy';
        b.append(img,el('span','',w.title)); section.append(b);
      });
      return section;
    });
    $('#index-items').replaceChildren(...groups);
  }
  $('#surprise').onclick = () => openWork(works[Math.floor(Math.random()*works.length)]);
  $('#index-open').onclick = () => { if (!active || !project.hidden) index.showModal(); };
  $('#index-close').onclick = () => index.close();
  index.onclick = e => { if(e.target===index && (e.clientX<index.getBoundingClientRect().left || e.clientX>index.getBoundingClientRect().right || e.clientY<index.getBoundingClientRect().top || e.clientY>index.getBoundingClientRect().bottom)) index.close(); };
  document.querySelectorAll('.back').forEach(b => b.onclick = back);
  addEventListener('keydown',e=>{if(e.key==='Escape' && !project.hidden && !index.open) back();});
  addEventListener('hashchange',route);
  renderIndex(); render(); route();
})();
