(() => {
  const names = [
    '山海经系列香氛视觉识别手册', '目录 · 品牌理念、基础识别与纹样', '目录 · 应用与展示',
    '品牌理念', '品牌背景与使命', '基础视觉识别系统', '品牌标准标志', '标志墨稿与反白',
    '标志标准化制图', '标志方格坐标制图', '标志使用错误示例', '品牌标准色与辅助色',
    '标志预留空间', '标志在不同背景中的应用', '标志最小使用尺寸',
    '品牌纹样系统', '九尾狐、麋鹿与文鳐', '凤凰、鹤与海浪纹样',
    '品牌形象展示', '香氛长条盒', '香氛礼盒', '挂片香薰', '香薰瓶与外盒', '香薰摆件', '礼品手提袋',
    '品牌应用系统', '三款线香包装', '礼盒与内装组合', '九尾狐系列包装', '三款香薰挂片',
    '四色香薰瓶', '香薰摆件系列', '九尾狐手提袋', '麋鹿手提袋'
  ];
  const asset = id => 'lingxun/' + id + '.webp';
  const pages = names.map((name,i) => ({
    name, number:i+1, src:asset('p-'+String(i+1).padStart(2,'0'))
  }));
  function part(id, label, title, caption, from, to, note, inset) {
    return {
      id:'lingxun-'+id, type:'灵荀 VI', label, title, caption, cover:asset(id), inset:asset(inset),
      pages:pages.slice(from-1,to), note
    };
  }
  const parts = [
    part('origin','品牌理念','品牌理念','Brand Story',1,5,
      '《山海经》里的山川、草木与灵兽，是灵荀香氛的起点。', 'book'),
    part('identity','标志规范','标志与标准色','Identity',6,15,
      '从中英文字标的比例到墨稿、反白和标准色，看看灵荀的标志如何适应不同尺寸与底色。', 'origin'),
    part('pattern','香型纹样','六款香型纹样','Motifs',16,18,
      '九尾狐的长尾、麋鹿的双角与水波，化作六款香氛各自的纹样。', 'objects'),
    part('gift','礼盒包装','长条盒与礼盒','Gift Box',19,21,
      '从一张展开的刀版到折好的礼盒，九尾狐的尾巴沿着盒面舒展开来。', 'full'),
    part('objects','香氛周边','香氛产品与周边','Objects',22,25,
      '山海纹样落在香薰挂片、玻璃瓶、摆件和手提袋上。', 'scent'),
    part('still','应用展示','香氛系列展示','Still Life',26,34,
      '光落在包装的烫金线条和玻璃瓶上，六款香型有了各自的颜色。', 'full')
  ];
  const book = {
    id:'lingxun', type:'灵荀 VI', label:'完整手册', title:'灵荀 · 山海经系列香氛',
    caption:'Lynsun', cover:asset('book'), inset:asset('full'), pages, parts,
    note:'以《山海经》为灵感，把神话里的灵兽与草木绘成六款香型纹样，延伸到线香、香薰瓶与礼盒。'
  };
  window.LYNSUN = {
    book, parts,
    windows:[...parts.slice(0,3),book,...parts.slice(3)],
    samples:[parts[0],parts[4],parts[3],parts[5]]
  };
})();
