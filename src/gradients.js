/* Gradients: the default library, and the CSS that draws a gradient.
   A gradient is an array of stops, each {c: '#rrggbb', p: position from 0 to 100}. */

/** Builds stops from pairs: stops('#ff0000', 0, '#0000ff', 100). */
export const stops=(...a)=>{const o=[];for(let i=0;i<a.length;i+=2)o.push({c:a[i],p:a[i+1]});return o};
const S=stops, K='#000000';

export const gridGradients=()=>[
 S('#e9a6c4',0,'#3fae9a',22,'#1d86b8',48,'#3b2f7a',72,'#2a1a1a',100),
 S('#f6b8e0',0,'#b79cf0',15,'#1a2fe6',38,'#1a1f5c',60,'#2a1712',80,'#070418',100),
 S('#6e0f05',0,'#7a1206',12,'#f04a0a',28,'#ff9a1a',40,'#e3c9cc',55,'#9fbdf0',75,'#1f3fa8',100),
 S('#c070f5',0,'#8a8410',28,K,48,K,53,'#1f5cf0',68,'#8f8ff5',85,'#f0b0c0',100),
 S('#8ec5ee',0,'#e6a0c0',10,'#ff7a0a',30,'#ff4a0a',65,'#c8140a',100),
 S('#f5a0f0',0,'#f5a0c8',30,'#f59a80',50,'#ff8c14',65,'#f0c814',100),
 S('#2a78b0',0,K,25,K,35,'#5a3020',55,'#8aa81e',80,'#c8cff5',100),
 S('#f0d80a',0,'#ff7a0a',20,'#5a1005',36,K,44,K,52,'#2a14d8',65,'#2a50f0',80,'#8eb0f5',100),
 S('#ff4a0a',0,'#f08a28',22,'#d8a830',38,'#1f50f5',60,'#0a0a50',85,'#05030f',100),
 S(K,0,'#4a0f7a',28,'#c05a14',55,'#b08878',75,'#8eb8d8',100),
 S('#2a6ab0',0,'#c81ea0',18,'#f03a28',38,'#ff8a28',50,'#f0b8a0',68,'#dcdcf5',86,'#e4e4f8',100),
 S('#1f96d8',0,'#4a5a60',25,'#3a1a05',60,'#6a5a68',85,'#7a7890',100),
 S('#0f3a80',0,'#1f5ec8',30,'#3f8ac8',55,'#7f9ab8',75,'#f08a6a',100),
 S(K,0,'#0a1450',20,'#0f5a50',45,'#0f8a28',62,'#8a8a28',82,'#f08060',100),
 S('#0a0f14',0,'#3a4a6a',25,'#6a8ab8',45,'#f0a060',68,'#f08a40',100),
 S('#000005',0,'#0a0540',40,'#0f2a5a',75,'#2a4a6a',100),
 S(K,0,'#5a1408',22,'#d83a0a',50,'#ff8a0a',75,'#f0a0b0',90,'#c8a0f0',100),
 S('#d0d0d8',0,'#7ab0f0',15,'#2a60a8',35,'#2a0f05',50,'#b85a14',78,'#e0c8c0',100),
 S('#000008',0,'#0a0a60',18,'#1428d8',35,'#2a70e8',55,'#3ac0e8',75,'#b0e8d0',100),
 S('#e0b0d0',0,'#f07850',22,'#e8b030',50,'#c8b850',68,'#28b8e8',100)];

export const posterGradients=()=>[
 S('#d8d0e8',0,'#f050f5',25,'#f0607a',50,'#f05a0a',65,'#f8c8a0',90,'#f5d0b8',100),
 S('#ffb050',0,'#f08a40',25,'#b04a50',48,'#6a0a6a',65,'#3a0a40',82,'#1f0a28',100),
 S('#2a3070',0,'#5a70f0',25,'#b0a0f5',42,'#f0c0e8',50,'#f0b090',60,'#ff6a0a',72,'#ff9040',85,'#f0b8c8',95,'#e0b8f0',100),
 S('#b0b8f5',0,'#90c0f0',18,'#60e0a0',38,'#30f010',49,'#b0e060',62,'#d8c090',72,'#f0b0c0',85,'#e0b8f5',100),
 S('#0a1a0a',0,'#7a4a0a',25,'#a06a0a',42,'#80c070',62,'#70b8f0',80,'#c8a8f0',100),
 S('#a0a0f0',0,'#1090f5',18,'#0a20c8',40,K,55,'#5a1a05',66,'#ff6a0a',82,'#ffa050',100),
 S('#9080f5',0,'#5030e0',22,K,48,K,58,'#a010c8',80,'#f0a8e8',100),
 S('#e08a80',0,'#9060a0',28,'#1020a0',60,'#0a0a30',100)];

/* Warm primaries with pink and green, a near-black maroon for depth, cream for glow */
export const PRINT_COLORS=Object.freeze({blue:'#1f5fe0',red:'#f53b36',tang:'#ff7a2e',mari:'#ffb83d',hot:'#ff4fb0',soft:'#f9a9d2',forest:'#1f6b36',green:'#2db83a',peri:'#8fa6ff',cream:'#fff0c8',maroon:'#2a0a14',black:'#1e1e1c'});
export const printGradients=()=>{const P=PRINT_COLORS;return [
 S(P.blue,0,P.peri,25,P.hot,60,P.red,100),
 S(P.red,0,P.tang,35,P.mari,65,P.cream,100),
 S(P.maroon,0,P.red,45,P.hot,75,P.soft,100),
 S(P.forest,0,P.green,40,P.mari,80,P.cream,100),
 S(P.green,0,P.forest,45,P.black,100),
 S(P.soft,0,P.hot,30,P.blue,70,P.maroon,100),
 S(P.maroon,0,P.maroon,30,P.cream,42,P.mari,60,P.tang,100),
 S(P.peri,0,P.blue,40,P.maroon,62,P.red,80,P.tang,100),
 S(P.cream,0,P.soft,30,P.hot,60,P.red,100),
 S(P.mari,0,P.tang,30,P.red,55,P.maroon,100),
 S(P.blue,0,P.maroon,35,P.hot,55,P.soft,75,P.cream,100),
 S(P.forest,0,P.maroon,30,P.red,60,P.mari,100),
 S(P.hot,0,P.soft,20,P.peri,50,P.blue,100),
 S(P.cream,0,P.mari,25,P.green,60,P.forest,100),
 S(P.red,0,P.hot,35,P.peri,70,P.cream,100),
 S(P.black,0,P.blue,40,P.peri,70,P.soft,100),
 S(P.tang,0,P.mari,20,P.cream,40,P.soft,60,P.hot,80,P.maroon,100),
 S(P.maroon,0,P.forest,35,P.green,60,P.cream,85,P.soft,100),
 S(P.soft,0,P.cream,20,P.mari,45,P.red,75,P.maroon,100),
 S(P.blue,0,P.hot,50,P.mari,100)]};

/** The 49 default gradients, as a fresh copy you can edit. */
export const defaultGradients=()=>[...gridGradients(),...posterGradients(),...printGradients(),S('#ffffff',0,'#e8f3f8',44,'#cac7bf',100)];
/* One name per default gradient, in the same order */
export const GRADIENT_NAMES=Object.freeze(["Coney Island Dusk", "Montauk Midnight", "Hudson Sunrise", "Bodega Neon", "Rockaway Sunset", "Finger Lakes Peach", "Gowanus", "Taxi at Midnight", "Saranac Campfire", "Brownstone at Dawn", "Manhattanhenge", "Lake Effect", "Staten Island Ferry", "Central Park After Dark", "Brooklyn Bridge Dawn", "East River Midnight", "Radio City", "Buffalo Steel", "Niagara", "Jones Beach", "State Fair Cotton Candy", "Harlem Nocturne", "High Line Twilight", "Sheep Meadow", "Catskill Morning", "Lincoln Tunnel", "Village Vanguard", "Thousand Islands Dusk", "Times Square", "Fire Island", "Botanic Garden Cherry", "Hudson Valley Orchard", "Adirondack Pine", "Pink Moon over Astoria", "Chocolate Egg Cream", "Shea Stadium", "Strawberry Fields", "Cider Donut", "Apollo Marquee", "Feast of San Gennaro", "Luna Park", "North Fork Sweet Corn", "Roosevelt Island Tram", "Blue Note", "Sunset Park", "Magnolia at Green-Wood", "Chautauqua Sunset", "MetroCard", "Nor'easter"]);

/* ---------- CSS ---------- */
export const sortStops=st=>st.slice().sort((a,b)=>a.p-b.p);
export const r1=x=>+(+x).toFixed(1);
const inSpace=space=>!space||space==='srgb'?'':' in '+space;
const stopList=st=>sortStops(st).map(s=>s.c+' '+s.p+'%').join(', ');
const loopStops=s=>s.map(x=>x.c+' '+r1(x.p/2)+'%').concat(s.slice().reverse().map(x=>x.c+' '+r1(100-x.p/2)+'%')).join(', ');

/** A plain linear-gradient() for a gradient. `space` is the tex.space setting: 'srgb', 'oklab', or 'oklch'. */
export function gradientCss(st,{direction='to bottom',space='srgb'}={}){
  return 'linear-gradient('+direction+inSpace(space)+', '+stopList(st)+')';
}

/** Background styles for shape i of n, from the shape's fill, shift, and seam and the texture's color space.
    Color shift slides each shape's gradient a step further along. */
export function fillStyle(st,{shape={},tex={}}={},i=0,n=1){
  const f=shape.fill||'down', sp=tex.space, sh=n>1?(shape.shift||0)/100*i/(n-1):0;
  if(f==='radial') return {background:'radial-gradient(circle farthest-corner at '+r1(50+35*sh)+'% '+r1(50-35*sh)+'%'+inSpace(sp)+', '+stopList(st)+')'};
  if(f==='conic'){
    /* A conic sweep ends where it began, so the last color has to meet the first one somehow */
    const s=sortStops(st), seam=shape.seam;
    const list=seam==='hard'?stopList(st)
      :seam==='mirror'?loopStops(s)
      :s.map(x=>x.c+' '+r1(x.p*.8)+'%').join(', ')+', '+s[0].c+' 100%';
    return {background:'conic-gradient(from '+r1(sh*360)+'deg'+inSpace(sp)+', '+list+')'};
  }
  const dir=f==='across'?'to right':f==='diag'?'to bottom right':'to bottom';
  if(!sh) return {background:gradientCss(st,{direction:dir,space:sp})};
  /* There and back again, at double size, so sliding it never shows a seam */
  return {background:'linear-gradient('+dir+inSpace(sp)+', '+loopStops(sortStops(st))+')',
    backgroundSize:f==='across'?'200% 100%':f==='diag'?'200% 200%':'100% 200%',
    backgroundPosition:f==='across'?r1(sh*100)+'% 0':f==='diag'?r1(sh*100)+'% '+r1(sh*100)+'%':'0 '+r1(sh*100)+'%'};
}
