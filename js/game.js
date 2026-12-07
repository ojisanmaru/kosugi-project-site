/* 濃すぎタウン オーバーワールド
   ドット絵は すべて このファイルの中で コードとして描いた オリジナルです。 */
{
const T = 16, W = 30, H = 20;
const STEP_MS = 170, TYPE_MS = 32;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- いろ（パレット） ---------- */
const ROLES = ['ink','cream','white','grassA','grassB','pathA','pathD','red','blue','leafD','leafL','trunk','roof','stone','stoneD','water','waterL','skin','hut','beige'];
const MAIN = {ink:'#22303c',cream:'#f6e9c9',white:'#fdf6e3',grassA:'#bcd9ab',grassB:'#a8cb96',pathA:'#ead8a4',pathD:'#cfb67c',red:'#e0533d',blue:'#3b6ea5',leafD:'#3f7a44',leafL:'#6aa86a',trunk:'#6b4a2e',roof:'#8f3a2a',stone:'#aab0b5',stoneD:'#787e84',water:'#5b9bd0',waterL:'#b2daf2',skin:'#f2c79b',hut:'#cf9f55',beige:'#eadbb8'};
const TONE = {ink:0,cream:3,white:3,grassA:2,grassB:2,pathA:3,pathD:2,red:1,blue:1,leafD:1,leafL:2,trunk:0,roof:1,stone:2,stoneD:1,water:1,waterL:2,skin:3,hut:2,beige:3};
const four = c => Object.fromEntries(ROLES.map(r => [r, c[TONE[r]]]));
const PALETTES = [
  {id:'main',  name:'本編', c:MAIN},
  {id:'gb',    name:'緑',   c:four(['#0f380f','#306230','#8bac0f','#c4d88a'])},
  {id:'sepia', name:'セピア',   c:four(['#2b1d14','#7a5434','#c99e6b','#f6e7c8'])},
];
let palIdx = 0;
try { const s = localStorage.getItem('kosugi-pal'); const i = PALETTES.findIndex(p => p.id === s); if (i >= 0) palIdx = i; } catch (e) {}
let C = PALETTES[palIdx].c;

/* ---------- マップ ---------- */
const map = Array.from({length:H}, () => Array(W).fill('g'));
const inb = (x,y) => x >= 0 && y >= 0 && x < W && y < H;
const set = (x,y,t) => { if (inb(x,y)) map[y][x] = t; };
const rect = (x0,y0,x1,y1,t) => { for (let y=y0;y<=y1;y++) for (let x=x0;x<=x1;x++) set(x,y,t); };
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const hash = (x,y,i) => ((x*73856093) ^ (y*19349663) ^ (i*83492791)) >>> 0;

for (let y=0;y<H;y++) for (let x=0;x<W;x++) { const r = rnd(); if (r < .09) set(x,y,'t'); else if (r < .13) set(x,y,'f'); }
// ふちの木
rect(0,0,W-1,0,'#'); rect(0,H-1,W-1,H-1,'#'); rect(0,0,0,H-1,'#'); rect(W-1,0,W-1,H-1,'#');
// 謎解きの森
rect(1,1,7,6,'#'); rect(1,7,3,7,'#'); rect(5,7,7,7,'#'); rect(1,8,1,8,'#');
rect(8,1,20,1,'#');
// みち（ぜんぶ つながる）
rect(2,9,27,10,'p');            // 大通り
rect(2,16,27,16,'p');           // 南の道
rect(8,11,8,15,'p'); rect(21,11,21,15,'p'); // 縦の道
rect(9,8,20,12,'p');            // 広場
rect(14,13,15,15,'p');          // 中央の道
rect(4,7,4,8,'p');              // もりへ
rect(24,7,24,8,'p');            // むらへ
rect(17,13,19,14,'w');          // いけ
rect(10,13,12,14,'f');          // 花だん
rect(2,17,27,18,'g'); for (let x=2;x<28;x++) if (rnd()<.3) set(x,17+(rnd()<.5?0:1), rnd()<.5?'f':'t');
set(4,6,'d');                   // もりの いりぐち

/* 看板 */
const signs = [
  {x:5, y:8,  lines:['← 謎解きの森','頭を使う冒険が待っている。']},
  {x:23,y:8,  lines:['↑ 交流の村','誰でも遊びに来ていい村。']},
  {x:13,y:13, lines:['濃すぎタウン','ー ここから、どこへでも行ける町 ー']},
];
signs.forEach(s => set(s.x, s.y, 's'));

/* 行き先 */
const nextWhen = () => (document.getElementById('nextWhen')?.textContent || '').trim();
const DEST = {
  hall:   {name:'濃すぎタウン 役場', url:'koryukai.html#next', lines:() => ['濃すぎタウン 役場','次の交流会は ' + nextWhen() + '。\n第1部 9:30〜、第2部 13:00〜だよ。','開催情報を見ますか？']},
  news:   {name:'お知らせの家', url:'https://note.com/kosugiproject', ext:true, lines:() => ['お知らせの家','活動の記録やお知らせは\nnoteにまとめているよ。','noteを開きますか？']},
  rules:  {name:'決まりの家', url:'rules.html', lines:() => ['決まりの家','参加規約・会則・収支報告が\n置いてある。','読みますか？']},
  forest: {name:'謎解きの森', url:'nazotoki.html', lines:() => ['謎解きの森','うっそうとした森の奥から\n何か聞こえる…','入りますか？']},
  village:{name:'交流の村', url:'koryukai.html', lines:() => ['交流の村','にぎやかな声が聞こえる。\n濃すぎ交流会の村だ。','入りますか？']},
  dojo:   {name:'３ステップ親子ポケカティーチングの道場', url:'dojo.html', lines:() => ['３ステップ親子ポケカ\nティーチングの道場','こども文化センターと一緒に\n開いている道場だ。','入りますか？']},
  castle: {name:'大会の城', url:'taikai.html', lines:() => ['大会の城','城の奥から\n燃えるような気迫を感じる…','入りますか？']},
};

/* 建物 */
const B = [
  {id:'hall',   x:12,y:4, w:6,h:4, doors:[[14,7],[15,7]], draw:drawHall,   label:{t:'役場',x:15,y:2.2,cls:'main'}},
  {id:'news',   x:9, y:5, w:3,h:3, doors:[[10,7]], draw:b=>drawHouse(b,'roof'),  label:{t:'お知らせ',x:10.5,y:4.1,cls:'sub'}},
  {id:'rules',  x:18,y:5, w:3,h:3, doors:[[19,7]], draw:b=>drawHouse(b,'leafD'), label:{t:'決まり',x:19.5,y:4.1,cls:'sub'}},
  {id:'village',x:23,y:4, w:3,h:3, doors:[[24,6]], draw:b=>drawHut(b,48), label:{t:'交流の村',s:'村',x:24.5,y:0.9,cls:'main'}},
  {id:'hutA',   x:21,y:2, w:2,h:2, draw:b=>drawHut(b,32)},
  {id:'hutB',   x:26,y:2, w:2,h:2, draw:b=>drawHut(b,32)},
  {id:'dojo',   x:2, y:12,w:5,h:4, doors:[[4,15]], draw:drawDojo,   label:{t:'親子ティーチングの道場',s:'道場',x:5,y:17.3,cls:'main'}},
  {id:'castle', x:23,y:11,w:5,h:5, doors:[[25,15]], draw:drawCastle, label:{t:'大会の城',s:'城',x:25.5,y:17.3,cls:'main'}},
  {id:'forest', x:4, y:6, w:1,h:1, doors:[[4,6]], draw:null, label:{t:'謎解きの森',s:'森',x:4.5,y:0.9,cls:'main'}},
];
const solid = Array.from({length:H}, (_,y) => Array.from({length:W}, (_,x) => '#wsd'.includes(map[y][x])));
const owner = Array.from({length:H}, () => Array(W).fill(null));
B.forEach(b => { for (let y=b.y;y<b.y+b.h;y++) for (let x=b.x;x<b.x+b.w;x++) { solid[y][x] = true; owner[y][x] = b; } });
const doorAt = (x,y) => { const b = inb(x,y) && owner[y][x]; return b && b.doors && b.doors.some(d => d[0]===x && d[1]===y) ? b : null; };

/* ---------- キャラクター（オリジナル スプライト） ---------- */
const HALF_DOWN = ['........','.....kkk','....khhh','...khhhh','...khhhw','..kkkkkk','...kbsss','...kbsks','...kssss','....kkss','...kcccc','..kccccc','..kskccc','...kpppp','....kppk','....kkk.'];
const HALF_UP   = ['........','.....kkk','....khhh','...khhhh','...khhhh','..kkkkkk','...kbbbb','...kbbbb','...kbbbb','....kkbb','...kcccc','..kccccc','..kskccc','...kpppp','....kppk','....kkk.'];
const full = h => h.map(r => r + [...r].reverse().join(''));
const SIDE = ['................','....kkkkkk......','...khhhhhhk.....','..khhhhhhhhk....','..khhhhhhhhkk...','..kkkkkkkkkkkkk.','..kbbbsssssk....','..kbbsssksk.....','..kbbssssssk....','...kkssssk......','...kcccccck.....','..kcccskcck.....','..kccckskk......','...kppppk.......','...kpkkpk.......','...kkk.kk.......'];
const LEGS = {
  dv: {a:['...kppk..kpk....','...kkk...kk.....'], b:['....kpk..kppk...','.....kk...kkk...']},
  sd: {a:['..kpk..kpk......','..kk....kk......'], b:['...kpppk........','...kkkkk........']},
};
function spriteRows(dir, frame) {
  let rows = dir === 'down' ? full(HALF_DOWN) : dir === 'up' ? full(HALF_UP) : SIDE.slice();
  if (frame) {
    const L = LEGS[dir === 'down' || dir === 'up' ? 'dv' : 'sd'][frame];
    rows = rows.slice(1, 14).concat(L, ['................']);   // 1px はねる
  }
  return rows;
}
const LOOKS = {
  player: {h:'red',   b:'trunk', s:'skin', c:'blue',  p:'stoneD', w:'white', k:'ink'},
  guide:  {h:'blue',  b:'trunk', s:'skin', c:'cream', p:'trunk',  w:'white', k:'ink'},
  kid:    {h:'hut',   b:'hut',   s:'skin', c:'red',   p:'blue',   w:'white', k:'ink'},
  elder:  {h:'stone', b:'stone', s:'skin', c:'leafD', p:'trunk',  w:'white', k:'ink'},
  teacher:{h:'trunk', b:'trunk', s:'skin', c:'leafL', p:'blue',   w:'white', k:'ink'},
  knight: {h:'stoneD',b:'stoneD',s:'skin', c:'stone', p:'stoneD', w:'white', k:'ink'},
};
const spriteCache = new Map();
function sprite(look, dir, frame) {
  const key = palIdx + look + dir + frame;
  if (spriteCache.has(key)) return spriteCache.get(key);
  const cv = document.createElement('canvas'); cv.width = cv.height = 16;
  const g = cv.getContext('2d'); const L = LOOKS[look];
  const rows = spriteRows(dir === 'left' ? 'right' : dir, frame);
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = C[L[ch]];
    g.fillRect(dir === 'left' ? 15 - x : x, y, 1, 1);
  }));
  spriteCache.set(key, cv); return cv;
}

/* NPC */
const npcs = [
  {look:'guide',  x:12,y:10,dir:'down', who:'案内人', lines:['ようこそ、濃すぎタウンへ！','ここは、ポケモンカードをきっかけに\n地域の人が集まる町。','道は全部つながってるから\n好きな入り口から行ってみてね。']},
  {look:'kid',    x:17,y:11,dir:'left', who:'子ども', wander:[9,8,20,12], lines:['ぼく、初めてデッキを組んだんだ！','交流の村に行けば\n誰かと遊べるかな？']},
  {look:'elder',  x:6, y:11,dir:'down', who:'おじいさん', lines:['森の奥では\n謎解きをやっているそうじゃ。','頭を使うのも楽しいぞ。']},
  {look:'teacher',x:7, y:14,dir:'right',who:'先生', lines:['道場では、親子で一緒に\nルールを学べるのよ。','初めてでも大丈夫。']},
  {look:'knight', x:22,y:13,dir:'left', who:'門番', lines:['大会の城へようこそ。','腕試しをしたい者は\n城の門をたたくがよい！']},
];
npcs.forEach(n => { n.fx = n.x; n.fy = n.y; n.t = 1; n.next = 1500 + rnd()*2500; });
const npcAt = (x,y) => npcs.find(n => n.x === x && n.y === y);
const signAt = (x,y) => signs.find(s => s.x === x && s.y === y);
const walkable = (x,y) => inb(x,y) && !solid[y][x] && !npcAt(x,y) && !(player.x === x && player.y === y);

const player = {look:'player', x:14, y:10, fx:14, fy:10, t:1, dir:'down', steps:0, moving:false};

/* ---------- 描画：タイル ---------- */
const mapCv = document.createElement('canvas'); mapCv.width = W*T; mapCv.height = H*T;
const g = mapCv.getContext('2d');
const px = (x,y,w,h,role) => { g.fillStyle = C[role]; g.fillRect(x,y,w,h); };
const TREE = ['.....kkkkkk.....','...kkLLLLLLkk...','..kLLLLLLLLLLk..','.kLLLLLLLLLDLLk.','.kLLLLLLLLDDLLk.','kLLDLLLLLLLLDLLk','kLDDLLLLLLLDDLLk','kLLLLLDLLLLLLLDk','kDLLLDDLLLLLLDDk','.kDLLLLLLDLLDDk.','.kDDLLLLDDDDDDk.','..kDDDDDDDDDDk..','...kkDDDDDDkk...','....kkkttkkk....','......kttk......','......kkkk......'];
const TREE_MAP = {k:'ink', L:'leafL', D:'leafD', t:'trunk'};
function pattern(ox, oy, rows, m) { rows.forEach((r,y) => [...r].forEach((ch,x) => { if (ch !== '.') px(ox+x, oy+y, 1, 1, m[ch]); })); }
function grass(x,y,ox,oy) {
  px(ox,oy,16,16,'grassA');
  for (let i=0;i<3;i++) { const h = hash(x,y,i); px(ox + h%15, oy + (h>>4)%15, 1, 1, 'grassB'); px(ox + (h>>8)%15, oy + (h>>12)%15, 2, 1, 'grassB'); }
}
function drawTile(x,y) {
  const t = map[y][x], ox = x*T, oy = y*T;
  if (t === 'p') {
    px(ox,oy,16,16,'pathA');
    for (let i=0;i<4;i++) { const h = hash(x,y,i+9); px(ox + h%15, oy + (h>>5)%15, 1, 1, 'pathD'); }
    return;
  }
  if (t === 'w') {
    px(ox,oy,16,16,'water');
    for (let i=0;i<2;i++) { const h = hash(x,y,i+3); px(ox + 2 + h%9, oy + 3 + i*7, 4, 1, 'waterL'); }
    return;
  }
  grass(x,y,ox,oy);
  if (t === 't') { [[4,9],[5,10],[6,9],[10,4],[11,5],[12,4]].forEach(([a,b]) => px(ox+a,oy+b,1,1,'leafD')); }
  if (t === 'f') {
    const f = (a,b,petal) => { px(ox+a-1,oy+b,3,1,petal); px(ox+a,oy+b-1,1,3,petal); px(ox+a,oy+b,1,1,'cream'); };
    f(4,4,'red'); f(11,10,'white'); if (hash(x,y,1)%2) f(11,3,'red');
  }
  if (t === '#') pattern(ox, oy, TREE, TREE_MAP);
  if (t === 's') {
    px(ox+7,oy+9,2,6,'ink'); px(ox+3,oy+3,10,7,'ink'); px(ox+4,oy+4,8,5,'trunk');
    px(ox+5,oy+5,6,1,'cream'); px(ox+5,oy+7,4,1,'cream'); px(ox+6,oy+15,4,1,'leafD');
  }
  if (t === 'd') {
    px(ox,oy,16,16,'leafD'); px(ox+3,oy+3,10,13,'ink'); px(ox+4,oy+2,8,1,'ink');
    px(ox+5,oy+12,6,4,'pathD'); px(ox+6,oy+9,1,1,'cream'); px(ox+9,oy+7,1,1,'cream');
  }
}
function edges() {
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
    if (map[y][x] !== 'w') continue;
    const ox = x*T, oy = y*T, w = (a,b) => inb(a,b) && map[b][a] === 'w';
    if (!w(x,y-1)) px(ox,oy,16,1,'ink'); if (!w(x,y+1)) px(ox,oy+15,16,1,'ink');
    if (!w(x-1,y)) px(ox,oy,1,16,'ink'); if (!w(x+1,y)) px(ox+15,oy,1,16,'ink');
  }
}

/* ---------- 描画：建物 ---------- */
function framed(x,y,w,h,role) { px(x,y,w,h,'ink'); px(x+1,y+1,w-2,h-2,role); }
function windowAt(x,y) { framed(x,y,10,10,'waterL'); px(x+5,y+1,1,8,'ink'); px(x+1,y+5,8,1,'ink'); }
function drawHall(b) {
  const ox = b.x*T, oy = b.y*T;
  px(ox+47,oy-14,2,20,'ink'); framed(ox+48,oy-14,12,8,'red'); px(ox+51,oy-11,3,2,'white');
  framed(ox+8,oy+1,80,6,'blue');
  framed(ox+2,oy+6,92,26,'blue');
  for (let yy = oy+11; yy < oy+31; yy += 5) px(ox+3,yy,90,1,'ink');
  framed(ox+6,oy+31,84,33,'cream');
  px(ox+7,oy+60,82,3,'beige');
  [11,25,61,75].forEach(wx => windowAt(ox+wx, oy+37));
  framed(ox+34,oy+34,28,8,'red'); for (let i=0;i<5;i++) px(ox+38+i*4,oy+37,2,2,'white');
  px(ox+36,oy+44,24,20,'ink'); px(ox+37,oy+45,10,19,'trunk'); px(ox+49,oy+45,10,19,'trunk');
  px(ox+45,oy+54,1,2,'cream'); px(ox+50,oy+54,1,2,'cream');
}
function drawHouse(b, roof) {
  const ox = b.x*T, oy = b.y*T;
  framed(ox+5,oy+1,38,5,roof);
  framed(ox+1,oy+5,46,19,roof);
  for (let yy = oy+10; yy < oy+23; yy += 5) px(ox+2,yy,44,1,'ink');
  framed(ox+4,oy+23,40,25,'white');
  windowAt(ox+7,oy+28); windowAt(ox+31,oy+28);
  px(ox+18,oy+33,12,15,'ink'); px(ox+19,oy+34,10,14,'trunk'); px(ox+27,oy+40,1,2,'cream');
  if (b.id === 'news') { framed(ox+33,oy+40,7,6,'red'); px(ox+36,oy+46,1,2,'ink'); }
  else { framed(ox+33,oy+39,8,6,'cream'); px(ox+34,oy+41,6,1,'ink'); px(ox+36,oy+45,2,3,'ink'); }
}
function drawHut(b, size) {
  const ox = b.x*T, oy = b.y*T, s = size/48;
  const roofH = Math.round(26*s), step = 3*s, rows = 7;
  for (let i=0;i<rows;i++) {
    const inset = Math.round((18 - i*3) * s), y = oy + Math.round((2 + i*3.6) * s);
    px(ox+inset-1, y, size-2*inset+2, Math.ceil(5*s), 'ink');
    px(ox+inset, y+1, size-2*inset, Math.ceil(4*s), 'hut');
  }
  px(ox, oy+roofH, size, 2, 'ink');
  for (let x = ox+3; x < ox+size-2; x += 4) px(x, oy+roofH-3, 1, 3, 'trunk');
  framed(ox+Math.round(5*s), oy+roofH+2, size-Math.round(10*s), size-roofH-2, 'beige');
  const dw = Math.round(10*s), dx = ox + (size-dw)/2;
  px(dx, oy+size-Math.round(14*s), dw, Math.round(14*s), 'ink'); px(dx+1, oy+size-Math.round(14*s)+1, dw-2, Math.round(14*s)-1, 'trunk');
  if (size > 40) { framed(ox+8,oy+33,7,6,'waterL'); framed(ox+33,oy+33,7,6,'waterL'); }
}
function drawDojo(b) {
  const ox = b.x*T, oy = b.y*T;
  px(ox+9,oy,5,3,'ink'); px(ox+66,oy,5,3,'ink');
  framed(ox+12,oy+1,56,5,'roof');
  framed(ox+6,oy+5,68,15,'roof');
  for (let x = ox+10; x < ox+72; x += 6) px(x, oy+6, 1, 13, 'ink');
  px(ox,oy+19,80,3,'ink');
  framed(ox+2,oy+21,76,9,'roof');
  framed(ox+6,oy+29,68,35,'beige');
  px(ox+12,oy+30,3,34,'trunk'); px(ox+65,oy+30,3,34,'trunk');
  framed(ox+28,oy+32,24,8,'white'); px(ox+32,oy+35,4,2,'ink'); px(ox+38,oy+34,2,4,'ink'); px(ox+42,oy+35,6,2,'ink');
  framed(ox+19,oy+34,5,8,'red'); framed(ox+56,oy+34,5,8,'red');
  px(ox+30,oy+42,20,22,'ink'); px(ox+31,oy+43,8,21,'trunk'); px(ox+41,oy+43,8,21,'trunk');
  px(ox+31,oy+50,18,1,'ink');
}
function drawCastle(b) {
  const ox = b.x*T, oy = b.y*T;
  px(ox+39,oy-10,2,24,'ink'); framed(ox+40,oy-10,13,8,'red'); px(ox+44,oy-7,3,2,'white');
  const bricks = (x0,y0,w,h) => { for (let y=y0+6, r=0; y<y0+h; y+=6, r++) { px(x0,y,w,1,'stoneD'); for (let x=x0+(r%2?3:6); x<x0+w; x+=8) px(x,y-5,1,5,'stoneD'); } };
  for (let i=0;i<5;i++) framed(ox+20+i*9,oy+12,6,8,'stone');
  framed(ox+18,oy+18,44,62,'stone'); bricks(ox+19,oy+19,42,60);
  [[0],[60]].forEach(([tx]) => {
    for (let i=0;i<3;i++) framed(ox+tx+1+i*7,oy+3,5,7,'stone');
    framed(ox+tx,oy+8,20,72,'stone'); bricks(ox+tx+1,oy+9,18,70);
    framed(ox+tx+7,oy+24,6,10,'ink');
  });
  framed(ox+35,oy+27,10,12,'blue'); px(ox+40,oy+28,1,10,'ink');
  px(ox+33,oy+54,14,2,'ink'); px(ox+30,oy+56,20,24,'ink'); px(ox+31,oy+58,18,22,'trunk');
  for (let x = ox+34; x < ox+48; x += 4) px(x, oy+58, 1, 22, 'ink');
}
function renderMap() {
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) drawTile(x,y);
  edges();
  B.forEach(b => b.draw && b.draw(b));
}

/* ---------- 画面 ---------- */
const cv = document.getElementById('screen');
if (!cv) throw new Error('no screen');
const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
const gameEl = document.getElementById('game');
const zoomBtn = document.getElementById('zoomBtn');
// スマホ幅では 主人公の まわりを 大きく映し、カメラが ついていく
let VW = W, VH = H, zoomed = false, zoomPref = null;
const cam = {x:0, y:0};
let labelEls = [], camKey = '';
function setMode() {
  const narrow = gameEl.parentElement.clientWidth < 640;
  const z = zoomPref === null ? narrow : zoomPref;
  if (z === zoomed && cv.width === VW*T) return;
  zoomed = z; VW = zoomed ? 12 : W; VH = zoomed ? 11 : H;
  cv.width = VW*T; cv.height = VH*T; ctx.imageSmoothingEnabled = false;
  gameEl.style.aspectRatio = VW + ' / ' + VH;
  gameEl.classList.toggle('zoomed', zoomed);
  if (zoomBtn) zoomBtn.textContent = zoomed ? '全体を見る' : '近くで見る';
  camKey = '';
}
const posOf = o => { const p = Math.min(1, o.t); return [(o.fx + (o.x - o.fx) * p) * T, (o.fy + (o.y - o.fy) * p) * T]; };
function updateCamera() {
  const [x, y] = posOf(player);
  cam.x = Math.max(0, Math.min(W*T - VW*T, Math.round(x + 8 - VW*T/2)));
  cam.y = Math.max(0, Math.min(H*T - VH*T, Math.round(y + 8 - VH*T/2)));
  const k = cam.x + ',' + cam.y + ',' + VW;
  if (k === camKey) return; camKey = k;
  labelEls.forEach(({el, b}) => {
    const lx = (b.label.x*T - cam.x) / (VW*T) * 100, ly = (b.label.y*T - cam.y) / (VH*T) * 100;
    el.style.left = lx + '%'; el.style.top = ly + '%';
    el.hidden = lx < 4 || lx > 96 || ly < -2 || ly > 94;
  });
}

function drawChar(o, now) {
  const p = Math.min(1, o.t);
  const [x, y] = posOf(o);
  let frame = 0;
  if (p < 1 && p > .15 && p < .75) frame = o.steps % 2 ? 'a' : 'b';
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(Math.round(x)+3, Math.round(y)+14, 10, 2);
  ctx.drawImage(sprite(o.look, o.dir, frame), Math.round(x), Math.round(y) - 3);
}
let trans = null; // {t0,url,ext}
function draw(now) {
  updateCamera();
  ctx.setTransform(1, 0, 0, 1, -cam.x, -cam.y);
  ctx.drawImage(mapCv, 0, 0);
  // 水面の きらめき
  if (!reduceMotion && Math.floor(now/600) % 2) { ctx.fillStyle = C.waterL; ctx.fillRect(18*T+5, 13*T+9, 3, 1); ctx.fillRect(19*T+2, 14*T+4, 3, 1); }
  [...npcs, player].sort((a,b) => (a.fy + (a.y-a.fy)*Math.min(1,a.t)) - (b.fy + (b.y-b.fy)*Math.min(1,b.t))).forEach(o => drawChar(o, now));
  if (target) { ctx.strokeStyle = C.red; ctx.lineWidth = 1; ctx.strokeRect(target.x*T+.5, target.y*T+.5, 15, 15); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (trans) {
    const k = Math.min(1, (now - trans.t0) / 450);
    ctx.fillStyle = C.ink;
    for (let i=0;i<8;i++) { // ブラインド ワイプ
      const band = cv.height / 8; ctx.fillRect(0, i*band, cv.width, Math.ceil(band * k));
    }
    if (k >= 1 && !trans.done) { trans.done = true; go(trans.url, trans.ext); }
  }
}
function go(url, ext) {
  if (ext) {
    const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => { trans = null; }, 300);
  } else location.href = url;
}

/* ---------- 会話ウィンドウ ---------- */
const dlgEl = document.getElementById('dialog'), dlgText = document.getElementById('dlgText'), dlgWho = document.getElementById('dlgWho');
const dlgMore = document.getElementById('dlgMore'), choiceEl = document.getElementById('choice');
const choiceBtns = [...choiceEl.querySelectorAll('button')];
const dlg = {open:false, pages:[], i:0, chars:0, typing:false, opts:{}, sel:0};
function say(pages, opts = {}) {
  Object.assign(dlg, {open:true, pages, i:0, opts, sel:0});
  dlgWho.textContent = opts.who || '';
  dlgEl.hidden = false; startPage();
}
function startPage() {
  dlg.chars = reduceMotion ? 1e9 : 0; dlg.typing = true;
  dlgText.textContent = ''; dlgMore.hidden = true; choiceEl.hidden = true;
}
function finishTyping() {
  dlg.typing = false; dlgText.textContent = dlg.pages[dlg.i];
  const last = dlg.i === dlg.pages.length - 1;
  if (last && dlg.opts.onYes) { choiceEl.hidden = false; setSel(0); }
  else dlgMore.hidden = false;
}
function setSel(i) { dlg.sel = i; choiceBtns.forEach((b,j) => b.setAttribute('aria-selected', String(j === i))); }
function advance() {
  if (!dlg.open) return;
  if (dlg.typing) return finishTyping();
  if (!choiceEl.hidden) return choose(dlg.sel === 0);
  if (dlg.i < dlg.pages.length - 1) { dlg.i++; startPage(); } else closeDlg();
}
function choose(yes) { const f = dlg.opts.onYes; closeDlg(); if (yes && f) f(); }
function closeDlg() { dlg.open = false; dlgEl.hidden = true; held.length = 0; needRelease = true; }
dlgEl.addEventListener('click', e => { if (e.target.closest('.choice')) return; advance(); });
choiceBtns.forEach((b,i) => b.addEventListener('click', e => { e.stopPropagation(); choose(i === 0); }));

function enter(dest) {
  const d = DEST[dest];
  const p = d.lines();
  say(p, {onYes: () => { trans = {t0: performance.now(), url: d.url, ext: d.ext}; }});
}

/* ---------- 移動 ---------- */
const DIRS = {up:[0,-1], down:[0,1], left:[-1,0], right:[1,0]};
const held = []; let needRelease = false;
let path = null, pending = null, target = null;
function startMove(o, dir) {
  const [dx,dy] = DIRS[dir]; o.dir = dir;
  o.fx = o.x; o.fy = o.y; o.x += dx; o.y += dy; o.t = 0; o.steps++;
}
function tryStep(dir, bump) {
  const [dx,dy] = DIRS[dir]; const nx = player.x+dx, ny = player.y+dy;
  player.dir = dir;
  if (walkable(nx,ny)) { startMove(player, dir); return true; }
  if (bump) { const b = doorAt(nx,ny); if (b) enter(b.id); }
  return false;
}
function interact() {
  const [dx,dy] = DIRS[player.dir]; const x = player.x+dx, y = player.y+dy;
  const n = npcAt(x,y);
  if (n) { n.dir = {up:'down',down:'up',left:'right',right:'left'}[player.dir]; return say(n.lines, {who:n.who}); }
  const s = signAt(x,y); if (s) return say(s.lines, {who:'看板'});
  const b = doorAt(x,y); if (b) return enter(b.id);
  if (inb(x,y) && map[y][x] === 'w') return say(['池の水がきらきら光っている。']);
}
function bfs(goals) {
  const key = (x,y) => y*W+x, prev = new Map([[key(player.x,player.y), null]]), q = [[player.x,player.y]];
  const isGoal = (x,y) => goals.some(g => g[0]===x && g[1]===y);
  while (q.length) {
    const [x,y] = q.shift();
    if (isGoal(x,y)) { const out = []; let k = key(x,y); while (k !== key(player.x,player.y)) { out.unshift([k%W, Math.floor(k/W)]); k = prev.get(k); } return out; }
    for (const [dx,dy] of Object.values(DIRS)) {
      const nx = x+dx, ny = y+dy, k = key(nx,ny);
      if (!prev.has(k) && inb(nx,ny) && !solid[ny][nx] && !npcAt(nx,ny)) { prev.set(k, key(x,y)); q.push([nx,ny]); }
    }
  }
  return null;
}
function goToward(tx, ty, then) {
  // tx,ty の となりに 立って 向く
  const goals = Object.entries(DIRS).map(([d,[dx,dy]]) => [tx-dx, ty-dy, d]).filter(([x,y]) => inb(x,y) && (!solid[y][x] && (!npcAt(x,y)) || (player.x===x && player.y===y)));
  const p = bfs(goals.map(g => [g[0],g[1]]));
  if (!p) return;
  const end = p.length ? p[p.length-1] : [player.x, player.y];
  const gd = goals.find(g => g[0]===end[0] && g[1]===end[1]);
  path = p; pending = {dir: gd ? gd[2] : player.dir, then}; target = {x:tx, y:ty};
}
function goToBuilding(b) {
  const [dx,dy] = b.doors[0];
  goToward(dx, dy, () => enter(b.id));
}
function handleTileClick(x, y) {
  if (dlg.open || trans) return;
  const n = npcAt(x,y); if (n) return goToward(x, y, () => interact());
  if (signAt(x,y)) return goToward(x, y, () => interact());
  const b = owner[y][x];
  if (b && b.doors) return goToBuilding(b);
  if (map[y][x] === '#' && x <= 7 && y <= 7) return goToBuilding(B.find(b => b.id === 'forest'));
  if (!solid[y][x]) { const p = bfs([[x,y]]); if (p) { path = p; pending = null; target = {x,y}; } }
}

function updateNpcs(dt) {
  for (const n of npcs) {
    if (n.t < 1) { n.t += dt / (STEP_MS*1.6); continue; }
    if (!n.wander || dlg.open) continue;
    n.next -= dt; if (n.next > 0) continue;
    n.next = 1200 + Math.random()*2600;
    const dirs = Object.keys(DIRS), d = dirs[Math.floor(Math.random()*4)], [dx,dy] = DIRS[d];
    const [x0,y0,x1,y1] = n.wander, nx = n.x+dx, ny = n.y+dy;
    n.dir = d;
    const onPath = path && path.some(p => p[0]===nx && p[1]===ny);
    if (nx>=x0 && nx<=x1 && ny>=y0 && ny<=y1 && walkable(nx,ny) && !onPath) startMove(n, d);
  }
}
function update(dt) {
  updateNpcs(dt);
  if (dlg.open) {
    if (dlg.typing) { dlg.chars += dt / TYPE_MS; const full = dlg.pages[dlg.i]; if (dlg.chars >= full.length) finishTyping(); else dlgText.textContent = full.slice(0, Math.floor(dlg.chars)); }
    return;
  }
  if (trans) return;
  if (player.t < 1) { player.t += dt / STEP_MS; if (player.t < 1) return; player.t = 1; }
  const hd = held[held.length-1];
  if (needRelease) { if (!hd) needRelease = false; else return; }
  if (hd) { path = null; pending = null; target = null; tryStep(hd, true); return; }
  if (path && path.length) {
    const [nx,ny] = path[0];
    const dir = Object.keys(DIRS).find(d => DIRS[d][0] === nx-player.x && DIRS[d][1] === ny-player.y);
    if (dir && walkable(nx,ny)) { path.shift(); startMove(player, dir); }
    else { const t = target, pd = pending; path = null; if (t && pd) goToward(t.x, t.y, pd.then); else { pending = null; target = null; } }
    return;
  }
  if (path && !path.length) {
    path = null; target = null;
    if (pending) { player.dir = pending.dir; const f = pending.then; pending = null; f && f(); }
  }
}

/* ---------- 入力 ---------- */
const KEYS = {ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'};
let inView = false;
new IntersectionObserver(es => { inView = es[0].intersectionRatio > .5; }, {threshold:[0,.5,1]}).observe(gameEl);
const typingTarget = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
const controlTarget = e => !!(e.target.closest && e.target.closest('a,button'));
addEventListener('keydown', e => {
  if (typingTarget(e) || e.ctrlKey || e.metaKey || e.altKey) return;
  const active = inView || gameEl.contains(document.activeElement) || dlgEl.contains(document.activeElement);
  if (!active) return;
  const dir = KEYS[e.key];
  if (dlg.open) {
    if (dir && !choiceEl.hidden && (dir === 'up' || dir === 'down')) { setSel(dlg.sel ? 0 : 1); e.preventDefault(); return; }
    if (['z','Z','Enter',' '].includes(e.key)) { if (!e.repeat) advance(); e.preventDefault(); return; }
    if (['x','X','Escape','Backspace'].includes(e.key)) { if (!choiceEl.hidden) choose(false); else if (dlg.typing) finishTyping(); else advance(); e.preventDefault(); return; }
    if (dir) e.preventDefault();
    return;
  }
  if (dir) { if (!held.includes(dir)) held.push(dir); e.preventDefault(); return; }
  if (controlTarget(e)) return;
  if (['z','Z','Enter',' '].includes(e.key)) { if (!e.repeat && player.t >= 1 && !trans) interact(); e.preventDefault(); }
});
addEventListener('keyup', e => { const dir = KEYS[e.key]; if (dir) { const i = held.indexOf(dir); if (i >= 0) held.splice(i, 1); } });
addEventListener('blur', () => { held.length = 0; });

cv.addEventListener('click', e => {
  gameEl.focus({preventScroll:true});
  const r = cv.getBoundingClientRect();
  const x = Math.floor(((e.clientX - r.left) / r.width * VW*T + cam.x) / T), y = Math.floor(((e.clientY - r.top) / r.height * VH*T + cam.y) / T);
  if (inb(x,y)) handleTileClick(x,y);
});

// ラベル（クリック・Tabキーで 行ける）
const labelsEl = document.getElementById('labels');
B.filter(b => b.label).forEach(b => {
  const el = document.createElement('button');
  el.type = 'button'; el.className = 'label ' + (b.label.cls || '');
  const lt = document.createElement('span'); lt.className = 'lt'; lt.textContent = b.label.t; el.appendChild(lt);
  if (b.label.s) { const ls = document.createElement('span'); ls.className = 'ls'; ls.textContent = b.label.s; el.appendChild(ls); }
  el.setAttribute('aria-label', DEST[b.id].name + 'へ行く');
  labelEls.push({el, b});
  el.addEventListener('click', () => { if (!dlg.open && !trans) goToBuilding(b); });
  labelsEl.appendChild(el);
});

// スマホ用パッド
document.querySelectorAll('#pad [data-dir]').forEach(btn => {
  const d = btn.dataset.dir;
  const on = e => { e.preventDefault(); if (dlg.open) { if (!choiceEl.hidden && (d==='up'||d==='down')) setSel(dlg.sel?0:1); return; } if (!held.includes(d)) held.push(d); };
  const off = () => { const i = held.indexOf(d); if (i >= 0) held.splice(i,1); };
  btn.addEventListener('pointerdown', on); ['pointerup','pointerleave','pointercancel'].forEach(t => btn.addEventListener(t, off));
});
document.querySelector('#pad [data-btn=a]')?.addEventListener('pointerdown', e => { e.preventDefault(); if (dlg.open) advance(); else if (player.t >= 1) interact(); });
document.querySelector('#pad [data-btn=b]')?.addEventListener('pointerdown', e => { e.preventDefault(); if (dlg.open) { if (!choiceEl.hidden) choose(false); else advance(); } });

// いろ きりかえ
const palBtn = document.getElementById('palBtn');
function applyPal() {
  C = PALETTES[palIdx].c; document.body.dataset.pal = PALETTES[palIdx].id;
  palBtn.textContent = '色：' + PALETTES[palIdx].name; renderMap();
}
palBtn.addEventListener('click', () => { palIdx = (palIdx + 1) % PALETTES.length; try { localStorage.setItem('kosugi-pal', PALETTES[palIdx].id); } catch (e) {} applyPal(); });

// ページに もどってきた とき（戻るボタン）ワイプを とく
addEventListener('pageshow', () => { trans = null; });

zoomBtn?.addEventListener('click', () => { zoomPref = !zoomed; setMode(); });
new ResizeObserver(() => setMode()).observe(gameEl.parentElement);

/* ---------- 開始 ---------- */
setMode();
applyPal();
let last = performance.now();
function tick(now) { const dt = Math.min(50, now - last); last = now; update(dt); draw(now); requestAnimationFrame(tick); }
requestAnimationFrame(tick);
// フォントが 読み込まれたら ひと言
let seen = false; try { seen = sessionStorage.getItem('kosugi-hello') === '1'; sessionStorage.setItem('kosugi-hello','1'); } catch (e) {}
if (!seen) setTimeout(() => { if (!dlg.open && player.steps === 0) say(['ようこそ、濃すぎタウンへ！','矢印キーで歩いたり\n建物をクリックしたりして行ってみよう。'], {who:'案内人'}); }, 700);
}
