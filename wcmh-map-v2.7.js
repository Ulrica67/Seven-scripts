/* ============================================================
 *  上海滩 · 民国地图  (shanghai-map-v1.0.js)
 *  适用于 SillyTavern 等前端注入环境
 *  配套加载器：
 *    const url = `https://raw.githubusercontent.com/<USER>/<REPO>/main/shanghai-map-v1.0.js?t=${Date.now()}`
 * ============================================================ */
(function () {
  'use strict';

  if (window.__SH_MAP_READY__) return;
  window.__SH_MAP_READY__ = true;

  /* ============================================================
   *  一、数据层（可自由扩充）
   * ============================================================ */

  const FACTIONS = {
    warlord:  { name: '军阀 · 周家兄弟',  color: '#5a9ad8', short: '军阀' },
    japan:    { name: '日军 · 南野纯一',  color: '#d0574a', short: '日军' },
    gang:     { name: '黑帮 · 陈默非',    color: '#a274e0', short: '黑帮' },
    merchant: { name: '商会 · 秦晏',      color: '#43b389', short: '商会' },
    neutral:  { name: '中立 / 公共',      color: '#c0a468', short: '公共' },
  };

  /* 区域标注（纯装饰，坐标基于 1600×1200 画布） */
  const ZONES = [
    { name: '闸北 · 虹口',      x: 1060, y: 108 },
    { name: '公共租界 · 中区',  x: 845,  y: 700 },
    { name: '法 租 界',         x: 250,  y: 940 },
    { name: '南市 · 老城厢',    x: 815,  y: 965 },
    { name: '静安寺 · 西区',    x: 285,  y: 405 },
    { name: '浦 东',            x: 1280, y: 700 },
  ];

  const LOCATIONS = [
    /* ---------- A. 私有地点 ---------- */
    {
      id: 'zhou-mansion',
      name: '周公馆', en: 'Zhou Mansion',
      type: 'private', cat: '私人住所', owner: '周家兄弟', faction: 'warlord',
      x: 620, y: 250,
      desc: '周家兄弟的住所。青砖高墙，门前两棵老槐，卫兵二十四小时轮值。院内陈设简朴，却处处透着旧派军人的硬朗气。',
    },
    {
      id: 'tingyun-villa',
      name: '停云别苑', en: 'Tingyun Villa',
      type: 'private', cat: '私人住所', owner: '秦晏', faction: 'merchant',
      x: 210, y: 640,
      desc: '秦晏的住所。西式洋楼藏在梧桐深处，园中有一方荷池，夜里常亮着一盏不灭的灯。',
    },
    {
      id: 'golden-house',
      name: '金屋', en: 'The Golden House',
      type: 'private', cat: '私人住所', owner: '南野纯一', faction: 'japan',
      x: 1300, y: 160,
      desc: '南野纯一的住所。日式木构与西洋家具混搭，榻榻米上摆着留声机，墙上挂着一幅褪色的浮世绘。',
    },
    {
      id: 'liwan',
      name: '里湾', en: 'Liwan / Inner Bay',
      type: 'private', cat: '私人住所', owner: '陈默非', faction: 'gang',
      x: 650, y: 1050,
      desc: '陈默非的住所，地理位置靠近海湾。旧式石库门改建的宅子，后院直接通着码头，潮声日夜不歇。',
    },

    /* ---------- B. 公共地点 ---------- */
    {
      id: 'peace-hotel',
      name: '和平饭店', en: 'Peace Hotel',
      type: 'public', cat: '商业 / 社交', faction: 'neutral',
      x: 820, y: 570,
      desc: '高级饭店，各方势力人物汇集地，是信息交流和正式洽谈的重要场所。旋转门昼夜不停，大堂铜牌上刻着的名字，每一个都够上海滩抖三抖。',
    },
    {
      id: 'city-hall',
      name: '市政厅', en: 'City Hall',
      type: 'public', cat: '政府 / 军事', faction: 'warlord',
      x: 690, y: 545,
      desc: '周家兄弟处理军政事务的办公地点。石阶高而陡，穿制服的人来来往往，谁也不敢在门口多站。',
    },
    {
      id: 'qin-chamber',
      name: '秦氏商会', en: "Qin's Chamber of Commerce",
      type: 'public', cat: '商业 / 办公', faction: 'merchant',
      x: 330, y: 760,
      desc: '秦晏的办公决策地，用于洽谈商业合作。账房先生拨算盘的声音，是这里最常见的背景音。',
    },
    {
      id: 'jp-consulate',
      name: '日本领事馆', en: 'Japanese Consulate',
      type: 'public', cat: '政府 / 军事', faction: 'japan',
      x: 980, y: 200,
      desc: '南野纯一的办公地点，同时也是日军的驻地。岗哨森严，门口的太阳旗在风里绷得笔直。',
    },
    {
      id: 'azure-dragon',
      name: '青龙会总部', en: 'Azure Dragon Gang HQ',
      type: 'public', cat: '帮派据点', faction: 'gang',
      x: 400, y: 890,
      desc: '陈默非处理帮派核心事务的地方。香堂里供着关公，刀架上的刀从不落灰。',
    },
    {
      id: 'paramount',
      name: '百乐门', en: 'Paramount Hall',
      type: 'public', cat: '娱乐 / 社交', faction: 'neutral',
      x: 280, y: 470,
      desc: '著名的娱乐场所，供人消遣。弹簧地板、银光塔楼，霓虹一亮，上海滩的夜才算真正开始。',
      detail:
        '【外文名】Paramount Hall —— 英文意为"最高的、最卓越的建筑"，以谐音取中文名"百乐门"。' +
        '\n【地址】静安寺愚园路与万航渡路路口。' +
        '\n【投资规模】70 万两白银。' +
        '\n【设计风格】阿黛可装饰艺术（Art Deco），线条简洁流畅。楼顶矗立一座 9 米高的圆柱状玻璃银光塔楼，' +
        '层层收缩，外观宏伟豪华。' +
        '\n【内部布局】共三层。一层为宴舞大厅，辟有 400 余个座位，旁设两间宴会室，每间可容纳 75 人；' +
        '二层楼座约容纳 250 个座位；三层设八个包厢，可俯瞰全景。银光塔楼下层为圆形休憩室，内设酒吧。' +
        '\n【舞池】面积将近 800 平方米。中央地板为"弹簧地板"，以扁担木和汽车避震钢板作为支撑结构，' +
        '跳舞时会产生独特的颤动感。舞池后方为乐台，配备可自由调节的灯光系统。',
    },
    {
      id: 'jishi-tang',
      name: '济世堂中药铺', en: 'Jishi Tang',
      type: 'public', cat: '医疗 / 秘密据点', faction: 'neutral',
      x: 540, y: 790,
      desc: '[公开] 玩家角色调理身体的中药铺；[秘密] 地下党的据点之一。药柜后头那扇门，推开就是另一回事了。',
    },
    {
      id: 'yipin-teahouse',
      name: '一品茶楼', en: 'Yipin Teahouse',
      type: 'public', cat: '社交 / 商业', faction: 'merchant',
      x: 760, y: 660,
      desc: '小道消息的汇集地，也可用于洽谈生意。说书人一句"且听下回分解"，往往就把消息递了出去。',
    },
    {
      id: 'yayun-book',
      name: '雅韵书社', en: 'Yayun Book Club',
      type: 'public', cat: '文化 / 社交', faction: 'gang',
      x: 230, y: 620,
      desc: '用于文化交流的场所。线装书与新文学摆在一处，读书的人未必真读书。',
    },
    {
      id: 'port',
      name: '港口', en: 'The Port / Harbor',
      type: 'public', cat: '交通 / 贸易', faction: 'neutral',
      x: 860, y: 830,
      desc: '上海滩的贸易和交通枢纽。汽笛声、吊机声、脚夫的吆喝声，混成一片。',
    },
    {
      id: 'renai-hospital',
      name: '仁爱医院', en: "Ren'ai Hospital",
      type: 'public', cat: '医疗', faction: 'merchant',
      x: 420, y: 560,
      desc: '秦晏旗下的西式医院。白墙、消毒水味，走廊尽头的病房总有一扇窗关不严。',
    },
  ];

  /* ============================================================
   *  二、样式
   * ============================================================ */

  const CSS = `
#sh-map-fab{
  position:fixed; right:16px; bottom:120px; width:48px; height:48px;
  border-radius:50%; cursor:pointer; z-index:9990;
  background:radial-gradient(circle at 30% 25%,#4a3c2a,#1d1710);
  border:1px solid #a5884f; color:#e2ca92;
  font-family:"Songti SC","STSong","SimSun",serif; font-size:19px;
  display:flex; align-items:center; justify-content:center;
  box-shadow:0 6px 20px rgba(0,0,0,.55), inset 0 0 12px rgba(226,202,146,.15);
  user-select:none; -webkit-tap-highlight-color:transparent;
  transition:transform .18s ease;
}
#sh-map-fab:hover{ transform:scale(1.08); }

#sh-map-panel{
  position:fixed; right:20px; bottom:184px;
  width:min(84vw,940px); height:min(74vh,680px);
  background:#17130e; border:1px solid #6d5a3a; border-radius:12px;
  box-shadow:0 18px 50px rgba(0,0,0,.75);
  display:none; flex-direction:column; overflow:hidden; z-index:9995;
  font-family:"Songti SC","STSong","SimSun",serif; color:#e6d8bd;
  -webkit-tap-highlight-color:transparent;
}
#sh-map-panel.open{ display:flex; }

#sh-map-head{
  display:flex; align-items:center; gap:12px; padding:9px 14px;
  background:linear-gradient(180deg,#2a2118,#1d1610);
  border-bottom:1px solid #3d3121; flex:0 0 auto;
}
#sh-map-title{ font-size:15px; letter-spacing:2px; color:#d9bd84; white-space:nowrap; }
#sh-map-sub{ font-size:10px; color:#8a7c63; letter-spacing:1px; }
#sh-map-legend{ display:flex; gap:10px; flex-wrap:wrap; margin-left:auto; }
.sh-map-lgd{ display:flex; align-items:center; gap:4px; font-size:11px; color:#a89878; white-space:nowrap; }
.sh-map-lgd i{ width:9px; height:9px; border-radius:50%; display:inline-block; }
#sh-map-ctl{ display:flex; gap:6px; margin-left:8px; }

.sh-map-btn{
  padding:4px 10px; border:1px solid #7a6339; border-radius:5px;
  background:#2a2118; color:#d9bd84; font-size:12px; cursor:pointer;
  font-family:inherit; line-height:1.4; white-space:nowrap;
}
.sh-map-btn:hover{ background:#3a2f21; color:#f0dba6; }

#sh-map-viewport{
  position:relative; flex:1 1 auto; overflow:hidden;
  background:#e9dfc7; cursor:grab; touch-action:none;
}
#sh-map-viewport.dragging{ cursor:grabbing; }

#sh-map-world{ position:absolute; left:0; top:0; transform-origin:0 0; }

.sh-mk{ position:absolute; width:0; height:0; cursor:pointer; }
.sh-mk-hit{ position:absolute; left:-16px; top:-16px; width:32px; height:32px; border-radius:50%; }
.sh-mk-dot{
  position:absolute; left:-6px; top:-6px; width:12px; height:12px; border-radius:50%;
  background:var(--c); border:2px solid #fff;
  box-shadow:0 0 0 1px rgba(0,0,0,.35), 0 2px 6px rgba(0,0,0,.45);
  transition:transform .15s ease;
}
.sh-mk.private .sh-mk-dot{ border-radius:2px; transform:rotate(45deg); }
.sh-mk:hover .sh-mk-dot{ transform:scale(1.35); }
.sh-mk.private:hover .sh-mk-dot{ transform:rotate(45deg) scale(1.35); }
.sh-mk.sel .sh-mk-dot{ box-shadow:0 0 0 3px rgba(255,255,255,.85), 0 0 14px var(--c); }

.sh-mk-label{
  position:absolute; left:0; top:11px; transform:translateX(-50%);
  white-space:nowrap; font-size:11px; line-height:1.1;
  padding:2px 6px; border-radius:4px;
  background:rgba(23,19,14,.84); color:#ecdfc4;
  border:1px solid rgba(160,136,90,.45);
  pointer-events:none; font-family:"Songti SC","STSong","SimSun",serif;
}
.sh-mk.sel .sh-mk-label{ background:rgba(60,45,25,.95); color:#ffe8b6; border-color:#c9a86a; }

.sh-zone-label{
  position:absolute; transform:translate(-50%,-50%);
  font-size:13px; letter-spacing:3px; color:rgba(110,90,55,.55);
  pointer-events:none; white-space:nowrap; font-weight:bold;
  font-family:"Songti SC","STSong","SimSun",serif;
}

#sh-map-info{
  position:absolute; left:12px; right:12px; bottom:12px;
  background:rgba(20,16,11,.95); border:1px solid #5e4d31; border-radius:8px;
  padding:12px 14px; display:none; max-height:52%; overflow-y:auto;
  color:#dccdae; font-size:13px; line-height:1.75;
}
#sh-map-info.show{ display:block; }
.sh-info-head{ display:flex; align-items:baseline; gap:8px; margin-bottom:6px; flex-wrap:wrap; }
.sh-info-name{ font-size:16px; color:#f0dba6; letter-spacing:1px; }
.sh-info-en{ font-size:11px; color:#8a7c63; font-style:italic; }
.sh-info-tag{
  font-size:10px; padding:1px 7px; border-radius:10px; border:1px solid;
  margin-left:auto;
}
.sh-info-meta{ font-size:12px; color:#a89878; margin-bottom:8px; }
.sh-info-desc{ white-space:pre-wrap; margin-bottom:10px; }
.sh-info-actions{ display:flex; gap:8px; }

@media (max-width:760px){
  #sh-map-panel{ left:0; right:0; top:0; bottom:0; width:auto; height:auto; border-radius:0; }
  #sh-map-fab{ right:12px; bottom:90px; width:44px; height:44px; }
  #sh-map-legend{ display:none; }
  #sh-map-info{ max-height:58%; }
}
`;

  /* ============================================================
   *  三、状态
   * ============================================================ */

  let panel, viewport, world, infoCard;
  let zoom = 1, panX = 0, panY = 0;
  let dragging = false, moved = false;
  let startX = 0, startY = 0, startPanX = 0, startPanY = 0;
  let selectedId = null;
  let isOpen = false;

  /* ============================================================
   *  四、工具
   * ============================================================ */

  function el(tag, cls, html) {
    const d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    return d;
  }

  function clampPan() {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    const W = vw * zoom, H = vh * zoom;
    if (W <= vw + 1) panX = (vw - W) / 2;
    else panX = Math.min(0, Math.max(vw - W, panX));
    if (H <= vh + 1) panY = (vh - H) / 2;
    else panY = Math.min(0, Math.max(vh - H, panY));
  }

  function applyPan() {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    world.style.width = (vw * zoom) + 'px';
    world.style.height = (vh * zoom) + 'px';
    world.style.transform = `translate(${panX}px, ${panY}px)`;
  }

  function setZoom(nz, cx, cy) {
    nz = Math.min(3, Math.max(0.65, nz));
    if (cx == null) cx = viewport.clientWidth / 2;
    if (cy == null) cy = viewport.clientHeight / 2;
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    const px = (cx - panX) / (vw * zoom);
    const py = (cy - panY) / (vh * zoom);
    zoom = nz;
    panX = cx - px * (vw * zoom);
    panY = cy - py * (vh * zoom);
    clampPan();
    applyPan();
  }

  function resetView() {
    zoom = 1; panX = 0; panY = 0;
    clampPan();
    applyPan();
  }

  /* ============================================================
   *  五、底图 SVG
   * ============================================================ */

  function buildSVG() {
    let grid = '';
    for (let x = 100; x < 1600; x += 100) {
      grid += `<line x1="${x}" y1="0" x2="${x}" y2="1200" stroke="#c9bda0" stroke-width="1"/>`;
    }
    for (let y = 100; y < 1200; y += 100) {
      grid += `<line x1="0" y1="${y}" x2="1600" y2="${y}" stroke="#c9bda0" stroke-width="1"/>`;
    }

    return `
<svg viewBox="0 0 1600 1200" width="100%" height="100%" preserveAspectRatio="none"
     xmlns="http://www.w3.org/2000/svg" style="display:block">
  <rect width="1600" height="1200" fill="#e9dfc7"/>
  <g opacity="0.55">${grid}</g>

  <!-- 势力区域 -->
  <g opacity="0.14">
    <polygon points="600,80 1400,80 1380,400 640,420" fill="#d0574a"/>
    <polygon points="660,505 885,505 890,690 665,690" fill="#c0a468"/>
    <polygon points="200,700 640,700 660,950 220,930" fill="#43b389"/>
    <polygon points="665,700 950,700 970,990 675,990" fill="#c0a468"/>
    <polygon points="150,400 520,400 540,690 170,690" fill="#a274e0"/>
    <polygon points="1000,420 1520,400 1520,1000 1020,1000" fill="#8a7a5c"/>
  </g>

  <!-- 黄浦江 -->
  <path d="M 780 1250 L 800 1050 L 830 850 L 860 650 L 900 500
           Q 1000 410 1180 395 L 1600 380"
        stroke="#8fb0be" stroke-width="80" fill="none" stroke-linecap="round" opacity="0.88"/>
  <!-- 苏州河 -->
  <path d="M 80 470 Q 280 420 460 450 Q 680 485 880 470"
        stroke="#8fb0be" stroke-width="28" fill="none" stroke-linecap="round" opacity="0.82"/>

  <!-- 江名 -->
  <text x="960" y="700" fill="#5b8a9c" font-size="20" letter-spacing="4"
        transform="rotate(-72 960 700)" opacity="0.75"
        font-family="Songti SC, STSong, SimSun, serif">黄浦江</text>
  <text x="300" y="418" fill="#5b8a9c" font-size="15" letter-spacing="3"
        opacity="0.75" font-family="Songti SC, STSong, SimSun, serif">苏州河</text>
</svg>`;
  }

  /* ============================================================
   *  六、渲染
   * ============================================================ */

  function renderMarkers() {
    world.querySelectorAll('.sh-mk').forEach(n => n.remove());

    LOCATIONS.forEach(loc => {
      const f = FACTIONS[loc.faction] || FACTIONS.neutral;
      const node = el('div', 'sh-mk' + (loc.type === 'private' ? ' private' : ''));
      node.style.left = (loc.x / 1600 * 100) + '%';
      node.style.top  = (loc.y / 1200 * 100) + '%';
      node.style.setProperty('--c', f.color);
      node.dataset.id = loc.id;
      node.innerHTML =
        '<div class="sh-mk-hit"></div>' +
        '<div class="sh-mk-dot"></div>' +
        '<div class="sh-mk-label">' + loc.name + '</div>';

      node.addEventListener('click', (e) => {
        e.stopPropagation();
        if (moved) return;
        selectLocation(loc);
      });

      world.appendChild(node);
    });
  }

  function renderZones() {
    world.querySelectorAll('.sh-zone-label').forEach(n => n.remove());
    ZONES.forEach(z => {
      const node = el('div', 'sh-zone-label');
      node.style.left = (z.x / 1600 * 100) + '%';
      node.style.top  = (z.y / 1200 * 100) + '%';
      node.textContent = z.name;
      world.appendChild(node);
    });
  }

  /* ============================================================
   *  七、地点详情
   * ============================================================ */

  function selectLocation(loc) {
    selectedId = loc.id;

    world.querySelectorAll('.sh-mk').forEach(n => {
      n.classList.toggle('sel', n.dataset.id === loc.id);
    });

    const f = FACTIONS[loc.faction] || FACTIONS.neutral;
    const typeText = loc.type === 'private' ? '私有地点 · 需所有者同意方可进入' : '公共地点';

    infoCard.innerHTML =
      '<div class="sh-info-head">' +
        '<span class="sh-info-name">' + loc.name + '</span>' +
        (loc.en ? '<span class="sh-info-en">' + loc.en + '</span>' : '') +
        '<span class="sh-info-tag" style="background:' + f.color + '22;border-color:' +
          f.color + ';color:' + f.color + '">' + f.short + '</span>' +
      '</div>' +
      '<div class="sh-info-meta">' + typeText + ' ｜ ' + loc.cat +
        (loc.owner ? ' ｜ 所有者：' + loc.owner : '') +
        ' ｜ 势力：' + f.name + '</div>' +
      '<div class="sh-info-desc">' + loc.desc +
        (loc.detail ? '\n\n' + loc.detail : '') + '</div>' +
      '<div class="sh-info-actions">' +
        '<button class="sh-map-btn" data-act="insert">插入场景</button>' +
        '<button class="sh-map-btn" data-act="closeinfo">关闭</button>' +
      '</div>';

    infoCard.classList.add('show');

    infoCard.querySelector('[data-act="insert"]').onclick = () => insertScene(loc);
    infoCard.querySelector('[data-act="closeinfo"]').onclick = () => {
      infoCard.classList.remove('show');
      selectedId = null;
      world.querySelectorAll('.sh-mk.sel').forEach(n => n.classList.remove('sel'));
    };
  }

  function buildSceneText(loc) {
    const f = FACTIONS[loc.faction] || FACTIONS.neutral;
    const typeText = loc.type === 'private' ? '私有地点' : '公共地点';
    return '【上海滩 · ' + loc.name + '】\n' +
      '（' + typeText + ' ｜ ' + loc.cat + ' ｜ ' + f.name + '）\n' +
      loc.desc;
  }

  function insertScene(loc) {
    const text = buildSceneText(loc);
    const ta = document.querySelector('#send_textarea') ||
               document.querySelector('textarea[name="text"]');

    if (ta) {
      ta.value = ta.value ? (ta.value.replace(/\s*$/, '') + '\n' + text) : text;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.focus();
      try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }

    if (window.SillyTavern && window.SillyTavern.getContext) {
      try {
        const ctx = window.SillyTavern.getContext();
        if (ctx && typeof ctx.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();
      } catch (e) {}
    }
  }

  /* ============================================================
   *  八、构建界面
   * ============================================================ */

  function buildUI() {
    const style = el('style');
    style.id = 'sh-map-style';
    style.textContent = CSS;
    document.head.appendChild(style);

    /* --- 悬浮按钮 --- */
    const fab = el('div', '');
    fab.id = 'sh-map-fab';
    fab.textContent = '圖';
    fab.title = '上海滩地图';
    fab.addEventListener('click', togglePanel);
    document.body.appendChild(fab);

    /* --- 面板 --- */
    panel = el('div', '');
    panel.id = 'sh-map-panel';

    const legendHTML = Object.keys(FACTIONS).map(k =>
      '<span class="sh-map-lgd"><i style="background:' + FACTIONS[k].color + '"></i>' +
      FACTIONS[k].short + '</span>'
    ).join('');

    panel.innerHTML =
      '<div id="sh-map-head">' +
        '<div>' +
          '<div id="sh-map-title">上海灘 · 地圖</div>' +
          '<div id="sh-map-sub">SHANGHAI BUND · 1930s</div>' +
        '</div>' +
        '<div id="sh-map-legend">' + legendHTML + '</div>' +
        '<div id="sh-map-ctl">' +
          '<button class="sh-map-btn" data-act="zoom-out">−</button>' +
          '<button class="sh-map-btn" data-act="zoom-in">＋</button>' +
          '<button class="sh-map-btn" data-act="reset">复位</button>' +
          '<button class="sh-map-btn" data-act="close">✕</button>' +
        '</div>' +
      '</div>' +
      '<div id="sh-map-viewport">' +
        '<div id="sh-map-world"></div>' +
        '<div id="sh-map-info"></div>' +
      '</div>';

    document.body.appendChild(panel);

    viewport = panel.querySelector('#sh-map-viewport');
    world    = panel.querySelector('#sh-map-world');
    infoCard = panel.querySelector('#sh-map-info');

    world.innerHTML = buildSVG();
    renderZones();
    renderMarkers();

    /* --- 控制按钮 --- */
    panel.querySelector('#sh-map-ctl').addEventListener('click', (e) => {
      const act = e.target.dataset.act;
      if (!act) return;
      if (act === 'zoom-in')  setZoom(zoom * 1.25);
      if (act === 'zoom-out') setZoom(zoom / 1.25);
      if (act === 'reset')    resetView();
      if (act === 'close')    togglePanel(false);
    });

    /* --- 拖拽 --- */
    viewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('#sh-map-info')) return;
      dragging = true;
      moved = false;
      startX = e.clientX; startY = e.clientY;
      startPanX = panX; startPanY = panY;
      viewport.classList.add('dragging');
      try { viewport.setPointerCapture(e.pointerId); } catch (err) {}
    });

    viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      panX = startPanX + dx;
      panY = startPanY + dy;
      clampPan();
      applyPan();
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('dragging');
      try { viewport.releasePointerCapture(e.pointerId); } catch (err) {}
      setTimeout(() => { moved = false; }, 220);
    };

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    /* --- 滚轮缩放 --- */
    viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = viewport.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      setZoom(zoom * factor, cx, cy);
    }, { passive: false });

    /* --- 尺寸变化 --- */
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => {
        if (!viewport.clientWidth) return;
        clampPan();
        applyPan();
      });
      ro.observe(viewport);
    }

    window.addEventListener('resize', () => {
      if (!isOpen) return;
      clampPan();
      applyPan();
    });
  }

  /* ============================================================
   *  九、开关
   * ============================================================ */

  function togglePanel(force) {
    isOpen = (typeof force === 'boolean') ? force : !isOpen;
    panel.classList.toggle('open', isOpen);
    if (isOpen) {
      requestAnimationFrame(() => {
        if (!viewport.clientWidth) return;
        resetView();
      });
    }
  }

  /* ============================================================
   *  十、对外接口（扩展性）
   * ============================================================ */

  window.SH_MAP = {
    locations: LOCATIONS,
    factions: FACTIONS,
    addLocation(loc) {
      if (!loc || !loc.id || !loc.name) return;
      LOCATIONS.push(loc);
      renderMarkers();
    },
    addZone(z) {
      ZONES.push(z);
      renderZones();
    },
    open()  { togglePanel(true);  },
    close() { togglePanel(false); },
    reset() { resetView(); },
  };

  /* ============================================================
   *  十一、启动
   * ============================================================ */

  function init() {
    if (document.getElementById('sh-map-panel')) return;
    buildUI();
    console.log('[上海滩地图] 已加载 · 点击右下角「圖」打开');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
