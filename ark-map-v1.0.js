/* ============================================================
 *  方舟基地 · 末日高塔地图 (ark-base-map-v1.0.js)
 *  适配 SillyTavern / QS助手底部脚本按钮
 * ============================================================ */
(function () {
  'use strict';

  let hostWin = window;
  let doc = document;
  try {
    if (window.top && window.top.document && window.top.document.body) {
      hostWin = window.top;
      doc = window.top.document;
    }
  } catch (e) {}

  if (hostWin.__ARK_MAP_READY__) return;
  hostWin.__ARK_MAP_READY__ = true;

  const FACTIONS = {
    command:     { name: '高塔指挥部',       color: '#e6b450', short: '高塔' },
    research:    { name: '普罗米修斯科研',   color: '#38bdf8', short: '科研' },
    military:    { name: '战备军区 / 学院',  color: '#60a5fa', short: '军方' },
    ghost:       { name: '幽灵特遣队',       color: '#f87171', short: '幽灵' },
    elite:       { name: '精英 / 哨向居住区', color: '#c084fc', short: '精英' },
    civilian:    { name: '蜂巢居民',         color: '#94a3b8', short: '蜂巢' },
    blackmarket: { name: '黑市 / 灰色地带',  color: '#e879f9', short: '灰市' },
    rustbelt:    { name: '重工 / 收容监狱',  color: '#fb923c', short: '锈带' },
    wall:        { name: '叹息之壁 / 墙外',  color: '#a8a29e', short: '墙外' },
  };

  /* 坐标基于 1400×1400 同心圆画布，中心 (700,700) */
  const LOCATIONS = [
    /* ---------- 中心区 ---------- */
    {
      id: 'high-tower',
      name: '高塔群',
      en: 'The Spires',
      zone: '中心区',
      cat: '战略指挥中枢',
      owner: 'Price / Shepherd 指挥层',
      access: '最高权限',
      faction: 'command',
      x: 646, y: 655,
      desc: '方舟基地最高指挥中枢，含 Price 与 Shepherd 专用指挥室、战略数据库、核心医疗。穹顶之上由“鬼”芯核驱动的苍穹能量护盾覆盖，所有区划调度皆出于此。',
    },
    {
      id: 'wheel-of-fate',
      name: '命运之轮',
      en: 'Wheel of Fate',
      zone: '中心区',
      cat: '基因匹配中心',
      owner: '高塔匹配系统',
      access: '强制公开 / 申诉受限',
      faction: 'command',
      x: 757, y: 748,
      desc: '基因匹配中心，强制下发哨向最佳匹配令。光幕昼夜滚动匹配编号与强制结契通告，异议申诉窗口永远排着长队。',
    },

    /* ---------- α区 ---------- */
    {
      id: 'prometheus',
      name: '普罗米修斯研究院',
      en: 'Prometheus Institute',
      zone: 'α区',
      cat: '科研 / 逆向工程 / 生物科技',
      owner: '研究院',
      access: '分级保密',
      faction: 'research',
      x: 810, y: 509,
      desc: '基地科技引擎。下辖逆向工程部（芯核武器）、生物科技部（抑制剂、标记清洗、AO 边界研究）、病毒研究所（守卫森严，存有 S 级活体）。',
    },
    {
      id: 'war-factory',
      name: '战争工厂',
      en: 'War Factory',
      zone: 'α区',
      cat: '军工制造',
      owner: '战备军区',
      access: '军管',
      faction: 'military',
      x: 913, y: 643,
      desc: '武器与载具制造维护中心。机械臂昼夜不停，重武合金板与巡逻车从流水线上下来就直接送往前线。',
    },
    {
      id: 'tower-academy',
      name: '高塔学院',
      en: 'Tower Academy',
      zone: 'α区',
      cat: '哨向训练场',
      owner: '高塔指挥部',
      access: '学员 / 教官',
      faction: 'military',
      x: 899, y: 793,
      desc: '哨向训练场，学分制考核，毕业即派遣。模拟战室、精神图景校准舱与体能训练场一应俱全。',
    },
    {
      id: 'logistics-bureau',
      name: '后勤与任务管理局',
      en: 'Logistics & Mission Bureau',
      zone: 'α区',
      cat: '任务 / 贡献点 / 人口资源',
      owner: '高塔指挥部',
      access: '全员事务窗口',
      faction: 'command',
      x: 793, y: 899,
      desc: '任务发放（巡逻、墙外清理、搜集）、贡献点结算、人口资源管理局（监控哨向生育指标）。大厅的电子屏永远排着任务编号与贡献点榜。',
    },
    {
      id: 'garrison-zone',
      name: '战备军区',
      en: 'Garrison Zone',
      zone: 'α区',
      cat: '军事防务',
      owner: '战备军区',
      access: '军管',
      faction: 'military',
      x: 607, y: 899,
      desc: '下辖城防、巡卫、警部、支援、猎荒、清道夫、特种部队。军靴与合金碰撞声从早响到晚。',
    },
    {
      id: 'ghost-training',
      name: '幽灵特遣队训练场',
      en: 'Ghost Task Force Training Ground',
      zone: 'α区 · 特区',
      cat: '特遣队专用',
      owner: '幽灵特遣队',
      access: '仅限特遣队及授权',
      faction: 'ghost',
      x: 493, y: 775,
      desc: '特区内，含战术分析室、训练场、休息室、浴室。Ghost、König、Keegan、Krueger、Zimo 等队员日常拉练与战术复盘之处。',
    },
    {
      id: 'medical-center',
      name: '医疗中心 · 静默所',
      en: 'Medical Center / Silent Ward',
      zone: 'α区',
      cat: '核心医疗',
      owner: '高塔 / 研究院',
      access: '医疗权限',
      faction: 'research',
      x: 574, y: 520,
      desc: '核心医疗中心，设“静默所”——濒死或暴走哨兵的绝对隔音隔离舱。白得发冷的走廊里只有仪器滴答声。',
    },

    /* ---------- β区 ---------- */
    {
      id: 'dawn-apartment',
      name: '曙光公寓',
      en: 'Dawn Apartments',
      zone: 'β区',
      cat: '精英居住区',
      owner: '领导 / 技术人员及家属',
      access: '权限门禁',
      faction: 'elite',
      x: 669, y: 346,
      desc: '领导、技术人员及家属区。比蜂巢安静得多，窗外能看到高塔投下的冷光，贡献点充足的住户才能长期留在这里。',
    },
    {
      id: 'morning-apartment',
      name: '晨曦公寓',
      en: 'Morning Apartments',
      zone: 'β区',
      cat: '哨向住宅区',
      owner: '哨向群体',
      access: '分级门禁',
      faction: 'elite',
      x: 731, y: 1054,
      desc: '哨向住宅。按 S / A / B / C / D 分座。实行贡献点系统，可兑换天然食物、真日光浴与大空间。S 座为最高等级。',
    },
    {
      id: 's21-ghost',
      name: '晨曦 S座21层 · 幽灵宿舍',
      en: 'S-21 Ghost Dorm',
      zone: 'β区 · S座21层',
      cat: '幽灵特遣队专属',
      owner: '幽灵特遣队',
      access: '电梯虹膜识别',
      faction: 'ghost',
      x: 453, y: 947,
      desc: '幽灵特遣队专属楼层，电梯需虹膜识别。出梯为公区（公共客厅、公共餐厅、公共厨房）。走廊两侧设 6 间隔音防爆房。',
      detail:
        '【左侧单人房】1号-Ghost，2号-König，3号-Keegan。\n' +
        '【右侧单人房】4号-Krueger，5号-Zimo。\n' +
        '1~5 号仅限本人及队长虹膜开启，内含单人床、书桌、卫浴。\n' +
        '【右侧 6 号房】全队虹膜通行，容纳 7-8 人。门洞 / 磨砂移门，含小厨房、书房、小客厅、大浴室（大浴缸）、双卫生间、卧室（特大床，柜藏标配及订制情趣服饰道具）、单面镜阳台。',
    },

    /* ---------- γ区 ---------- */
    {
      id: 'hive-residential',
      name: '蜂巢居民区 / 商业区',
      en: 'Hive Residential & Commercial',
      zone: 'γ区',
      cat: '普通人聚居区',
      owner: '普通居民',
      access: '公共',
      faction: 'civilian',
      x: 260, y: 495,
      desc: '普通人聚居区，赛博霓虹拥挤。含三大居民区、南北商业区、轻工农牧区。管线缠绕、全息广告与潮湿巷道是这里的日常。',
    },
    {
      id: 'grey-market',
      name: '灰色市场',
      en: 'Grey Market',
      zone: 'γ区',
      cat: '黑市',
      owner: '灰色势力',
      access: '半公开 / 隐蔽',
      faction: 'blackmarket',
      x: 472, y: 272,
      desc: '交易废土古董、黑枪、低效黑市抑制剂。摊位藏在废弃管线与霓虹灯牌下，只做熟客和暗号生意。',
    },
    {
      id: 'underground-clinic',
      name: '地下诊所',
      en: 'Underground Clinic',
      zone: 'γ区',
      cat: '非法医疗',
      owner: '黑市医师',
      access: '预约 / 现金',
      faction: 'blackmarket',
      x: 1111, y: 443,
      desc: '非法标记清洗、瞒报发情期治疗。没有正式档案，只有一张旧手术床和一盏晃眼的手术灯。',
    },
    {
      id: 'opinion-square',
      name: '舆论广场',
      en: 'Opinion Square',
      zone: 'γ区',
      cat: '宣传 / 宣泄',
      owner: '高塔宣传系统',
      access: '公共',
      faction: 'civilian',
      x: 1060, y: 1024,
      desc: '大屏宣传与民意宣泄处。巨幅光幕滚动高塔通告，广场上有人沉默围观，也有人压低声音交换消息。',
    },
    {
      id: 'nest-bar',
      name: '“巢穴”酒吧',
      en: 'The Nest',
      zone: 'γ区',
      cat: '灰色社交',
      owner: '流动经营者',
      access: '老带新 / 临时通知制',
      faction: 'blackmarket',
      x: 318, y: 999,
      desc: '半地下流动酒吧，非官方社交灰色地带，老带新 / 临时通知制。位置隔三差五就换，酒劣但消息杂。',
    },

    /* ---------- δ区 ---------- */
    {
      id: 'heavy-industry',
      name: '重工与芯核加工区',
      en: 'Heavy Industry & Core Processing',
      zone: 'δ区 · 无光锈带',
      cat: '重工 / 垃圾场',
      owner: '基地工业系统',
      access: '高危作业区',
      faction: 'rustbelt',
      x: 802, y: 119,
      desc: '重工、芯核加工、垃圾场。空气里飘着金属粉尘与冷却液味，是全基地光照最少、噪音最大的地方。',
    },
    {
      id: 'double-prison',
      name: '双重监狱 & 异常收容所',
      en: 'Double Prison & Anomaly Containment',
      zone: 'δ区 · 无光锈带',
      cat: '监狱 / 收容',
      owner: '特种部队 / 收容部门',
      access: '最高戒备',
      faction: 'rustbelt',
      x: 110, y: 721,
      desc: '上层关押犯人（布满精神干扰器防哨向暴走）；下层为异常收容所（关押“鬼”、兽化失控 AO、图景污染者，特种部队镇压）。',
    },

    /* ---------- 隔离墙 & 墙外 ---------- */
    {
      id: 'sigh-wall',
      name: '叹息之壁（隔离墙）',
      en: 'Wall of Sighs',
      zone: '基地边界',
      cat: '装甲隔离墙',
      owner: '城防 / 哨兵',
      access: '军管重地',
      faction: 'wall',
      x: 1160, y: 240,
      desc: '数十米高的重武合金装甲墙，设有重武平台、气密闸门与哨兵严防。墙内是秩序，墙外是废土。',
    },
    {
      id: 'outer-wastes',
      name: '墙外废土',
      en: 'Outer Wastes',
      zone: '苍穹护盾之外',
      cat: '末日废土',
      owner: '无主 / 污染区',
      access: '高危任务区',
      faction: 'wall',
      x: 1250, y: 1210,
      desc: '末日废土，保留旧地名。巡逻、墙外清理、搜集任务都在这里进行，离开叹息之壁后，苍穹护盾的光就照不到了。',
    },
  ];

  const CSS = `
#ark-map-panel{
  position:fixed!important; left:50%!important; top:50%!important;
  transform:translate(-50%,-50%)!important;
  width:min(94vw,980px); height:min(82vh,740px);
  background:#0b1117; border:1px solid #2b4a5e; border-radius:10px;
  box-shadow:0 20px 60px rgba(0,0,0,.85), 0 0 22px rgba(56,189,248,.12);
  display:none; flex-direction:column; overflow:hidden; z-index:2147483643!important;
  font-family:"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif; color:#d7e7f2;
}
#ark-map-panel.open{ display:flex; }
#ark-map-head{
  display:flex; align-items:center; gap:10px; padding:9px 12px;
  background:linear-gradient(180deg,#12202c,#0b131a);
  border-bottom:1px solid #264154; flex:0 0 auto;
}
#ark-map-title{ font-size:14px; letter-spacing:2px; color:#7dd3fc; white-space:nowrap; font-weight:700; }
#ark-map-sub{ font-size:10px; color:#5b7a8e; letter-spacing:1px; }
#ark-map-legend{ display:flex; gap:7px; flex-wrap:wrap; margin-left:auto; }
.ark-map-lgd{ display:flex; align-items:center; gap:4px; font-size:10px; color:#8ba6b8; white-space:nowrap; }
.ark-map-lgd i{ width:8px; height:8px; border-radius:2px; display:inline-block; }
#ark-map-ctl{ display:flex; gap:5px; margin-left:6px; }
.ark-map-btn{
  padding:4px 9px; border:1px solid #31556d; border-radius:4px;
  background:#132534; color:#9fd3ee; font-size:12px; cursor:pointer; font-family:inherit;
}
.ark-map-btn:hover{ background:#1c384d; color:#e0f5ff; }
#ark-map-viewport{
  position:relative; flex:1 1 auto; overflow:hidden; background:#070c11;
  cursor:grab; touch-action:none;
}
#ark-map-world{ position:absolute; left:0; top:0; transform-origin:0 0; }
.ark-mk{ position:absolute; width:0; height:0; cursor:pointer; }
.ark-mk-hit{ position:absolute; left:-16px; top:-16px; width:32px; height:32px; border-radius:50%; }
.ark-mk-dot{
  position:absolute; left:-6px; top:-6px; width:12px; height:12px; border-radius:50%;
  background:var(--c); border:2px solid #eaf7ff;
  box-shadow:0 0 10px var(--c), 0 0 0 1px rgba(0,0,0,.6);
  transition:transform .15s ease;
}
.ark-mk:hover .ark-mk-dot{ transform:scale(1.35); }
.ark-mk.sel .ark-mk-dot{ transform:scale(1.45); box-shadow:0 0 0 3px rgba(255,255,255,.9), 0 0 16px var(--c); }
.ark-mk-label{
  position:absolute; left:0; top:11px; transform:translateX(-50%);
  white-space:nowrap; font-size:10.5px; line-height:1.15;
  padding:2px 6px; border-radius:3px;
  background:rgba(7,14,20,.88); color:#cfe8f7;
  border:1px solid rgba(70,120,150,.55);
  pointer-events:none;
}
.ark-mk.sel .ark-mk-label{ background:rgba(16,44,64,.96); color:#fff; border-color:#7dd3fc; }
.ark-ring-label{
  position:absolute; transform:translate(-50%,-50%);
  font-size:11px; letter-spacing:2px; color:rgba(110,165,195,.42);
  pointer-events:none; white-space:nowrap; font-weight:700;
}
#ark-map-info{
  position:absolute; left:12px; right:12px; bottom:12px;
  background:rgba(8,16,23,.96); border:1px solid #2c5269; border-radius:8px;
  padding:12px 14px; display:none; max-height:54%; overflow-y:auto;
  color:#cfe2ee; font-size:13px; line-height:1.7;
  box-shadow:0 -6px 24px rgba(0,0,0,.55);
}
#ark-map-info.show{ display:block; }
.ark-info-head{ display:flex; align-items:baseline; gap:8px; margin-bottom:5px; flex-wrap:wrap; }
.ark-info-name{ font-size:16px; color:#8ee0ff; font-weight:700; letter-spacing:1px; }
.ark-info-en{ font-size:11px; color:#638296; font-style:italic; }
.ark-info-tag{
  font-size:10px; padding:1px 7px; border-radius:10px; border:1px solid; margin-left:auto;
}
.ark-info-meta{ font-size:12px; color:#8ba6b8; margin-bottom:8px; }
.ark-info-desc{ white-space:pre-wrap; margin-bottom:10px; }
@media (max-width:760px){
  #ark-map-panel{ width:96vw; height:84vh; }
  #ark-map-legend{ display:none; }
}
`;

  function el(tag, cls, html) {
    const d = doc.createElement(tag);
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    return d;
  }

  function buildSVG() {
    const cx = 700, cy = 700;
    let spokes = '';
    for (let a = 0; a < 360; a += 30) {
      const rad = a * Math.PI / 180;
      const x2 = cx + 680 * Math.cos(rad);
      const y2 = cy + 680 * Math.sin(rad);
      spokes += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#1f3647" stroke-width="1" opacity="0.55"/>`;
    }

    let ticks = '';
    for (let a = 0; a < 360; a += 10) {
      const rad = a * Math.PI / 180;
      const r1 = 652, r2 = (a % 30 === 0) ? 668 : 660;
      const x1 = cx + r1 * Math.cos(rad), y1 = cy + r1 * Math.sin(rad);
      const x2 = cx + r2 * Math.cos(rad), y2 = cy + r2 * Math.sin(rad);
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#46728c" stroke-width="1.2" opacity="0.6"/>`;
    }

    return `
<svg viewBox="0 0 1400 1400" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"
     xmlns="http://www.w3.org/2000/svg" style="display:block">
  <defs>
    <radialGradient id="arkBgGrad" cx="50%" cy="50%" r="72%">
      <stop offset="0%" stop-color="#12222f"/>
      <stop offset="52%" stop-color="#0b141c"/>
      <stop offset="100%" stop-color="#060a0e"/>
    </radialGradient>
    <radialGradient id="arkCoreGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#e6b450" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#e6b450" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="1400" height="1400" fill="url(#arkBgGrad)"/>
  <g opacity="0.18">
    ${Array.from({length: 14}, (_, i) => `<line x1="0" y1="${i*100}" x2="1400" y2="${i*100}" stroke="#2b4a5e" stroke-width="1"/>`).join('')}
    ${Array.from({length: 14}, (_, i) => `<line x1="${i*100}" y1="0" x2="${i*100}" y2="1400" stroke="#2b4a5e" stroke-width="1"/>`).join('')}
  </g>

  ${spokes}

  <!-- 苍穹能量护盾外圈 -->
  <circle cx="700" cy="700" r="672" fill="none" stroke="#2f607d" stroke-width="2" stroke-dasharray="8 6" opacity="0.55"/>
  ${ticks}

  <!-- 叹息之壁 重武合金墙 -->
  <circle cx="700" cy="700" r="650" fill="none" stroke="#5c6f7c" stroke-width="14" opacity="0.82"/>
  <circle cx="700" cy="700" r="650" fill="none" stroke="#a5c4d6" stroke-width="2" opacity="0.65"/>

  <!-- 区划同心环 -->
  <circle cx="700" cy="700" r="590" fill="#7c2d12" fill-opacity="0.10" stroke="#fb923c" stroke-width="1.5" stroke-opacity="0.35" stroke-dasharray="4 4"/>
  <circle cx="700" cy="700" r="550" fill="none" stroke="#fb923c" stroke-width="1.2" opacity="0.35"/>
  <circle cx="700" cy="700" r="420" fill="#e879f9" fill-opacity="0.04" stroke="#e879f9" stroke-width="1.2" opacity="0.3"/>
  <circle cx="700" cy="700" r="290" fill="#38bdf8" fill-opacity="0.045" stroke="#38bdf8" stroke-width="1.2" opacity="0.35"/>
  <circle cx="700" cy="700" r="150" fill="url(#arkCoreGlow)" stroke="#e6b450" stroke-width="1.5" opacity="0.8"/>

  <!-- 中心高塔符号 -->
  <circle cx="700" cy="700" r="24" fill="#e6b450" fill-opacity="0.16" stroke="#e6b450" stroke-width="1.5"/>
  <line x1="700" y1="640" x2="700" y2="760" stroke="#e6b450" stroke-width="1" opacity="0.5"/>
  <line x1="640" y1="700" x2="760" y2="700" stroke="#e6b450" stroke-width="1" opacity="0.5"/>

  <!-- 环名 -->
  <text x="700" y="448" text-anchor="middle" fill="#e6b450" font-size="12" opacity="0.58" letter-spacing="2">中心区 · CORE</text>
  <text x="700" y="322" text-anchor="middle" fill="#38bdf8" font-size="12" opacity="0.58" letter-spacing="2">α区 · ENGINE</text>
  <text x="700" y="195" text-anchor="middle" fill="#c084fc" font-size="12" opacity="0.58" letter-spacing="2">β区 · ELITE</text>
  <text x="700" y="86" text-anchor="middle" fill="#94a3b8" font-size="12" opacity="0.52" letter-spacing="2">γ区 · HIVE</text>
  <text x="420" y="1250" text-anchor="middle" fill="#fb923c" font-size="12" opacity="0.58" letter-spacing="2">δ区 · 无光锈带</text>
  <text x="1080" y="120" text-anchor="middle" fill="#a8a29e" font-size="12" opacity="0.62" letter-spacing="2">叹息之壁 / 墙外废土</text>
</svg>`;
  }

  let panel, viewport, world, infoCard;
  let zoom = 1, panX = 0, panY = 0, dragging = false, moved = false;
  let startX = 0, startY = 0, startPanX = 0, startPanY = 0;
  let isOpen = false;

  function clampPan() {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    const W = vw * zoom, H = vh * zoom;
    panX = W <= vw + 1 ? (vw - W) / 2 : Math.min(0, Math.max(vw - W, panX));
    panY = H <= vh + 1 ? (vh - H) / 2 : Math.min(0, Math.max(vh - H, panY));
  }
  function applyPan() {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    world.style.width = (vw * zoom) + 'px';
    world.style.height = (vh * zoom) + 'px';
    world.style.transform = `translate(${panX}px, ${panY}px)`;
  }
  function setZoom(nz, cx, cy) {
    nz = Math.min(3.2, Math.max(0.65, nz));
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    if (cx == null) cx = vw / 2;
    if (cy == null) cy = vh / 2;
    const px = (cx - panX) / (vw * zoom);
    const py = (cy - panY) / (vh * zoom);
    zoom = nz;
    panX = cx - px * (vw * zoom);
    panY = cy - py * (vh * zoom);
    clampPan(); applyPan();
  }
  function resetView() { zoom = 1; panX = 0; panY = 0; clampPan(); applyPan(); }

  function renderMarkers() {
    world.querySelectorAll('.ark-mk').forEach(n => n.remove());
    LOCATIONS.forEach(loc => {
      const f = FACTIONS[loc.faction] || FACTIONS.command;
      const node = el('div', 'ark-mk');
      node.style.left = (loc.x / 1400 * 100) + '%';
      node.style.top  = (loc.y / 1400 * 100) + '%';
      node.style.setProperty('--c', f.color);
      node.dataset.id = loc.id;
      node.innerHTML =
        '<div class="ark-mk-hit"></div>' +
        '<div class="ark-mk-dot"></div>' +
        '<div class="ark-mk-label">' + loc.name + '</div>';
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        if (moved) return;
        selectLocation(loc);
      });
      world.appendChild(node);
    });
  }

  function insertScene(loc) {
    const f = FACTIONS[loc.faction] || FACTIONS.command;
    const text =
      `【方舟基地 · ${loc.name}】\n` +
      `（${loc.zone} ｜ ${loc.cat} ｜ ${f.name} ｜ ${loc.access}）\n` +
      loc.desc +
      (loc.detail ? '\n' + loc.detail : '');

    const ta = doc.querySelector('#send_textarea') || doc.querySelector('textarea[name="text"]');
    if (ta) {
      ta.value = ta.value ? ta.value.replace(/\s*$/, '') + '\n' + text : text;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.focus();
      try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (_) {}
    } else if (hostWin.navigator && hostWin.navigator.clipboard) {
      hostWin.navigator.clipboard.writeText(text).catch(() => {});
    }
  }

  function selectLocation(loc) {
    world.querySelectorAll('.ark-mk').forEach(n => n.classList.toggle('sel', n.dataset.id === loc.id));
    const f = FACTIONS[loc.faction] || FACTIONS.command;
    infoCard.innerHTML =
      `<div class="ark-info-head">
        <span class="ark-info-name">${loc.name}</span>
        ${loc.en ? `<span class="ark-info-en">${loc.en}</span>` : ''}
        <span class="ark-info-tag" style="background:${f.color}22;border-color:${f.color};color:${f.color}">${f.short}</span>
      </div>
      <div class="ark-info-meta">${loc.zone} ｜ ${loc.cat} ｜ 归属：${loc.owner} ｜ 权限：${loc.access}</div>
      <div class="ark-info-desc">${loc.desc}${loc.detail ? '\n\n' + loc.detail : ''}</div>
      <div class="ark-info-actions" style="display:flex;gap:8px">
        <button class="ark-map-btn" data-act="insert">插入场景</button>
        <button class="ark-map-btn" data-act="closeinfo">关闭</button>
      </div>`;
    infoCard.classList.add('show');
    infoCard.querySelector('[data-act="insert"]').onclick = () => insertScene(loc);
    infoCard.querySelector('[data-act="closeinfo"]').onclick = () => {
      infoCard.classList.remove('show');
      world.querySelectorAll('.ark-mk.sel').forEach(n => n.classList.remove('sel'));
    };
  }

  function togglePanel(force) {
    isOpen = (typeof force === 'boolean') ? force : !isOpen;
    panel.classList.toggle('open', isOpen);
    if (isOpen) requestAnimationFrame(() => { if (viewport.clientWidth) resetView(); });
  }

  function ensureTriggerButton() {
    if (doc.getElementById('ark-map-trigger-btn')) return;

    const btn = doc.createElement('button');
    btn.id = 'ark-map-trigger-btn';
    btn.type = 'button';
    btn.className = 'menu_button qr--button ark-map-pill';
    btn.innerHTML = '<span style="margin-right:3px">🏗️</span><span>方舟基地</span>';
    btn.style.cssText = `
      display:inline-flex;align-items:center;justify-content:center;gap:2px;
      padding:5px 12px;margin:3px;border-radius:16px;
      background:rgba(18,32,45,.92);color:#9fd3ee;
      border:1px solid rgba(80,150,190,.55);
      font-size:13px;font-family:"Microsoft YaHei","PingFang SC",sans-serif;
      box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer;
      -webkit-tap-highlight-color:transparent;
    `;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      togglePanel();
    }, true);

    const selectors = [
      '#qr--bar .qr--buttons',
      '#qr--bar',
      '.qr--buttons',
      '#qr_bar',
      '#tavern_helper_script_buttons',
      '#script-buttons',
      '.script-buttons-container',
      '.quick-reply-buttons'
    ];
    let container = null;
    for (const sel of selectors) {
      const found = doc.querySelector(sel);
      if (found) { container = found; break; }
    }

    if (container) {
      container.appendChild(btn);
    } else {
      btn.style.position = 'fixed';
      btn.style.left = '50%';
      btn.style.bottom = '118px';
      btn.style.transform = 'translateX(-50%)';
      btn.style.zIndex = '2147483640';
      doc.body.appendChild(btn);
    }
  }

  function init() {
    if (!doc.getElementById('ark-map-panel')) {
      const style = doc.createElement('style');
      style.id = 'ark-map-style';
      style.textContent = CSS;
      doc.head.appendChild(style);

      panel = el('div', '');
      panel.id = 'ark-map-panel';
      const legendHTML = Object.keys(FACTIONS).map(k =>
        `<span class="ark-map-lgd"><i style="background:${FACTIONS[k].color}"></i>${FACTIONS[k].short}</span>`
      ).join('');

      panel.innerHTML =
        `<div id="ark-map-head">
          <div><div id="ark-map-title">方舟基地 · 战术地图</div><div id="ark-map-sub">ARK BASE · CONCENTRIC FORTRESS</div></div>
          <div id="ark-map-legend">${legendHTML}</div>
          <div id="ark-map-ctl">
            <button class="ark-map-btn" data-act="zoom-out">−</button>
            <button class="ark-map-btn" data-act="zoom-in">＋</button>
            <button class="ark-map-btn" data-act="reset">复位</button>
            <button class="ark-map-btn" data-act="close">✕</button>
          </div>
        </div>
        <div id="ark-map-viewport"><div id="ark-map-world"></div><div id="ark-map-info"></div></div>`;

      doc.body.appendChild(panel);
      viewport = panel.querySelector('#ark-map-viewport');
      world    = panel.querySelector('#ark-map-world');
      infoCard = panel.querySelector('#ark-map-info');

      world.innerHTML = buildSVG();
      renderMarkers();

      panel.querySelector('#ark-map-ctl').addEventListener('click', (e) => {
        const act = e.target.dataset.act;
        if (act === 'zoom-in')  setZoom(zoom * 1.25);
        if (act === 'zoom-out') setZoom(zoom / 1.25);
        if (act === 'reset')    resetView();
        if (act === 'close')    togglePanel(false);
      });

      viewport.addEventListener('pointerdown', (e) => {
        if (e.target.closest('#ark-map-info')) return;
        dragging = true; moved = false;
        startX = e.clientX; startY = e.clientY;
        startPanX = panX; startPanY = panY;
        try { viewport.setPointerCapture(e.pointerId); } catch (_) {}
      });
      viewport.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX, dy = e.clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
        panX = startPanX + dx; panY = startPanY + dy;
        clampPan(); applyPan();
      });
      const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        try { viewport.releasePointerCapture(e.pointerId); } catch (_) {}
        setTimeout(() => { moved = false; }, 220);
      };
      viewport.addEventListener('pointerup', endDrag);
      viewport.addEventListener('pointercancel', endDrag);
      viewport.addEventListener('wheel', (e) => {
        e.preventDefault();
        const r = viewport.getBoundingClientRect();
        setZoom(zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX - r.left, e.clientY - r.top);
      }, { passive: false });
    }

    ensureTriggerButton();
    setInterval(ensureTriggerButton, 1500);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
