(() => {
  const works = window.PAPER_WORKS;
  const $ = s => document.querySelector(s);
  const home = $('#collection'), project = $('#project'), grid = $('#grid'), index = $('#index');
  const types = [...new Set(works.map(w => w.type))];
  const tints = ['#f3e6a1','#b9ccdb','#e7bda7','#c7d3b4','#d5c4de','#f0ce85'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let filter = '', page = 0, active = null, origin = null, homeScroll = 0, timer;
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
    const img = el('img', cls); img.src = src; img.alt = alt; img.decoding = 'async';
    return img;
  }
  function filtered() { return filter ? works.filter(w => w.type === filter) : works; }
  function openWork(work, reveal = true) {
    if (active || !work) return;
    if (index.open) index.close();
    if (!home.hidden) homeScroll = window.scrollY;
    const group = filtered();
    if (!group.includes(work)) filter = '';
    page = Math.floor(filtered().indexOf(work) / 6);
    render();
    origin = document.getElementById('lid-' + work.id);
    active = work;
    if (reveal) {
      origin.scrollIntoView({block:'nearest', behavior:'instant'});
      origin.parentElement.classList.add('open');
      origin.setAttribute('aria-expanded','true');
    }
    $('#live').textContent = '正在打开' + work.title;
    timer = setTimeout(() => {
      history.pushState({paper:true},'', '#work-' + work.id);
      showDetail(work);
    }, reveal && !reduced.matches ? 680 : 0);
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
    if (match) { showDetail(match); return; }
    const previous = active;
    home.hidden = false; project.hidden = true; active = null;
    document.title = '纸间盲盒 · 高湘雁平面作品集';
    if (previous) {
      const lid = document.getElementById('lid-'+previous.id);
      if (lid) {
        lid.parentElement.classList.add('open');
        void lid.offsetWidth;
        lid.parentElement.classList.remove('open');
        lid.setAttribute('aria-expanded','false');
        lid.focus({preventScroll:true});
      }
      scrollTo(0,homeScroll);
      $('#live').textContent = '已合上盲盒';
    }
  }
  function back() {
    if (history.state?.paper) history.back();
    else { history.replaceState(null,'',location.pathname+location.search); route(); }
  }
  function render() {
    const group = filtered(), total = Math.ceil(group.length/6);
    $('#filters').replaceChildren(...['',...types].map(type => {
      const b = button('',type || '全部作品',() => {
        if (active) return;
        filter = type; page = 0; render();
        $('#filters').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      });
      b.setAttribute('aria-pressed',String(filter===type)); return b;
    }));
    grid.replaceChildren(...group.slice(page*6,page*6+6).map((w,i) => {
      const slot = el('div','slot'), lid = button('lid','',() => openWork(w));
      slot.style.setProperty('--tint',tints[i%tints.length]);
      if(w.position) slot.style.setProperty('--pos',w.position);
      lid.id = 'lid-'+w.id; lid.setAttribute('aria-label','打开'+w.type+'作品《'+w.title+'》');
      lid.setAttribute('aria-expanded','false');
      const caption = el('span','caption'); caption.append(el('span','work-title',w.title),el('i','peel'));
      lid.append(photo(w.cover,'cover',''),el('span','type',w.type),caption);
      slot.append(photo(w.cover,'inner-art',''),lid);
      return slot;
    }));
    $('#case-count').textContent = group.length+' 件作品  /  第 '+(page+1)+' 层';
    const nav = $('#pages'); nav.replaceChildren();
    if (total > 1) {
      const turn = delta => {
        if (active) return; page += delta; render();
        $('.case-top').scrollIntoView({block:'start',behavior:'instant'});
        (delta > 0 ? grid.querySelector('button') : $('#pages button')).focus({preventScroll:true});
      };
      const prev = button('','上一层',() => turn(-1)), next = button('','下一层',() => turn(1));
      prev.disabled = page === 0; next.disabled = page === total-1;
      nav.append(prev,el('span','',(page+1)+' / '+total),next);
    }
  }
  types.forEach(type => {
    const section = el('section','index-group'); section.append(el('h3','',type));
    works.filter(w=>w.type===type).forEach(w => {
      const b = button('index-item','',() => { if(active && !project.hidden) {index.close(); history.replaceState(history.state,'','#work-'+w.id); showDetail(w);} else openWork(w); });
      const img = photo(w.cover,'',''); img.loading = 'lazy'; b.append(img,el('span','',w.title)); section.append(b);
    });
    $('#index-items').append(section);
  });
  $('#surprise').onclick = () => { const group = filtered(); openWork(group[Math.floor(Math.random()*group.length)]); };
  $('#index-open').onclick = () => { if (!active || !project.hidden) index.showModal(); };
  $('#index-close').onclick = () => index.close();
  index.onclick = e => { if(e.target===index && (e.clientX<index.getBoundingClientRect().left || e.clientX>index.getBoundingClientRect().right || e.clientY<index.getBoundingClientRect().top || e.clientY>index.getBoundingClientRect().bottom)) index.close(); };
  document.querySelectorAll('.back').forEach(b => b.onclick = back);
  addEventListener('keydown',e=>{if(e.key==='Escape' && !project.hidden && !index.open) back();});
  addEventListener('hashchange',route);
  render(); route();
})();
