/* Shapes: lays a composition out as plain divs, each with a gradient fill and the grain filter.
   compose() draws into any positioned element. It needs the browser DOM. */
import {SHAPE_DEFAULTS,TEXTURE_DEFAULTS} from './settings.js';
import {fillStyle,r1} from './gradients.js';
import {screenMasks,dotScreenStyle} from './grain.js';

/* Width over height for each Proportions setting; Fill the screen has none */
export const ASPECT=Object.freeze({square:1,tall45:.8,tall23:2/3,wide54:1.25,wide32:1.5});
/** True when the browser can draw corner-shape: squircle. */
export const SQUIRCLE=typeof CSS!=='undefined'&&!!(CSS.supports&&CSS.supports('corner-shape','squircle'));
/** [columns, rows] of a circle grid: count sets the columns, up to 8. */
export const circleDims=sh=>[Math.min(sh.count,8),Math.max(1,Math.min(8,sh.rows||3))];
/** How many shapes a composition draws, so how many gradients it uses. */
export function shapeCount(sh){const s=Object.assign({},SHAPE_DEFAULTS,sh);if(s.kind==='bleed')return 1;if(s.kind==='circles'){const [c,r]=circleDims(s);return c*r}return s.count}

function el(styles){const d=document.createElement('div');Object.assign(d.style,styles);return d}
function shapeEl(outer,st,i,n,radius,o){
  const {shape,tex}=o;
  const box=el(Object.assign({filter:'url(#'+o.filterId+')',containerType:'size'},outer));
  const f=el(Object.assign({position:'relative',width:'100%',height:'100%',overflow:'hidden',borderRadius:radius},fillStyle(st,o,i,n)));
  const m=screenMasks(o);
  if(m.length){
    f.style.setProperty('-webkit-mask-image',m.join(', ')); f.style.setProperty('mask-image',m.join(', '));
    if(m.length>1){f.style.setProperty('-webkit-mask-composite','source-in'); f.style.setProperty('mask-composite','intersect')}
  }
  if(tex.screen==='dots'){f.style.containerType='size';f.appendChild(el(dotScreenStyle(tex)))}
  if(shape.blend!=='normal'&&shape.kind!=='bleed') box.style.mixBlendMode=shape.blend;
  if(radius!=='0'&&shape.corner==='squircle'&&SQUIRCLE) f.style.setProperty('corner-shape','squircle');
  box.appendChild(f); return box;
}

/** Draws a composition into `stage`, replacing what it held.
    - shape, tex: settings objects; missing keys take the defaults.
    - colors: the gradients, one per shape. Shapes past the end cycle back to the first.
    - mark: draw the Plasticmind mark under the art.
    - filterId: the id of the grain filter in the page, from grainFilter().
    - room: for a wallpaper, {w, h} in CSS pixels, scale, x, y in percent, rotate, and clock for the iPhone lock screen. */
export function compose(stage,{shape,tex,colors,mark=false,filterId='grain'},room){
  let sh=Object.assign({},SHAPE_DEFAULTS,shape);
  /* A device can turn the layout a quarter turn: pills become columns and the gradient turns with them */
  if(room&&room.rotate){
    const flip={pills:'columns',columns:'pills',across:'down',down:'across'};
    sh=Object.assign(sh,{kind:flip[sh.kind]||sh.kind,fill:flip[sh.fill]||sh.fill},
      sh.kind==='circles'?{count:circleDims(sh)[1],rows:circleDims(sh)[0]}:{});
  }
  const o={shape:sh,tex:Object.assign({},TEXTURE_DEFAULTS,tex),filterId};
  const stops=i=>colors[i%colors.length];
  stage.textContent=''; stage.style.background=sh.ground; stage.style.isolation='isolate';
  stage.dataset.bottom='200';  /* full bleed covers everything */
  if(sh.kind==='bleed'){stage.appendChild(shapeEl({position:'absolute',inset:'0'},stops(0),0,1,'0',o));addMark(stage,room,mark,sh.ground);return}
  /* Half of each shape's own shorter side at 100%, so every size of shape rounds by the same proportion */
  const radius=r1(sh.round/2)+'cqmin';
  /* Placement: the art's box is the stage less its margin, scaled about the center and nudged. It can be far larger than the stage; the stage crops it. */
  const base=100-2*sh.margin, k=room?room.scale/100:1, cx=50+(room?room.x:0), cy=50+(room?room.y:0);
  /* Proportions: the art keeps one shape on every screen. It is fitted inside the margins like a picture in a frame,
     so a phone or a wide display shows the same composition, only with more ground around it. */
  let w=base*k, h=base*k;
  const ar0=ASPECT[sh.aspect], SW=stage.clientWidth||(room&&room.w)||0, SH=stage.clientHeight||(room&&room.h)||0;
  if(ar0&&SW&&SH){
    const ar=room&&room.rotate?1/ar0:ar0, px=Math.min(base/100*SW,base/100*SH*ar)*k;
    w=px/SW*100; h=px/ar/SH*100;
  }
  stage.dataset.bottom=r1(cy+h/2);
  const pad=el({position:'absolute',left:r1(cx-w/2)+'%',top:r1(cy-h/2)+'%',width:r1(w)+'%',height:r1(h)+'%',containerType:'size',display:'flex',alignItems:'center',justifyContent:'center'});
  /* Nested corners share one center: inner radius = outer radius - inset.
     Written in each ring's own cqmin, so it is the outer radius less the inset, over the ring's scale. */
  const nested=(i,n)=>r1(Math.max(0,(sh.round/200-i/(2*n))/(1-i/n)*100))+'cqmin';
  const flat=sh.gap<0&&sh.blend==='normal'&&sh.round===0&&sh.stagger===0;
  const wave=(i,n)=>r1(Math.sin(i/n*Math.PI*2)*sh.stagger/2);
  let host;
  if(sh.kind==='pills'||sh.kind==='columns'){
    const col=sh.kind==='columns', n=sh.count;
    host=el({width:'100%',height:'100%',display:'flex',flexDirection:col?'row':'column',alignItems:'center'});
    /* Square shapes that overlap with Normal blending hide the overlap, except that the last one shows wider than the rest.
       In that case the overlap is dropped, so every shape shows at the same size. */
    const g=i=>i?(flat?0:sh.gap)+(col?'cqw':'cqh'):'0';
    for(let i=0;i<n;i++) host.appendChild(shapeEl(col
      ?{flex:'1',minWidth:'0',marginLeft:g(i),height:(100-sh.stagger)+'%',transform:'translateY('+wave(i,n)+'%)'}
      :{flex:'1',minHeight:'0',marginTop:g(i),width:(100-sh.stagger)+'%',transform:'translateX('+wave(i,n)+'%)'},stops(i),i,n,radius,o));
  }else if(sh.kind==='circles'){
    const [c,rws]=circleDims(sh), n=c*rws;
    host=el({width:'min(100cqw, '+r1(100*c/rws)+'cqh)',aspectRatio:c+' / '+rws,display:'grid',alignContent:'center',gridTemplateColumns:'repeat('+c+', 1fr)',gap:r1(Math.max(0,sh.gap)/2)+'cqmin'});
    for(let i=0;i<n;i++){const row=Math.floor(i/c);
      host.appendChild(shapeEl({aspectRatio:'1',minWidth:'0',transform:'translateX('+r1((row%2?1:-1)*sh.stagger/2)+'%)'+(sh.gap<0&&!flat?' scale('+r1(1-sh.gap/50)+')':'')},stops(i),i,n,radius,o))}
  }else{
    const n=sh.count;
    host=el({position:'relative',width:'min(100cqw, 100cqh)',aspectRatio:'1'});
    for(let i=0;i<n;i++){const size=100*(1-i/n), off=(100-size)/2;
      host.appendChild(shapeEl({position:'absolute',width:r1(size)+'%',height:r1(size)+'%',left:r1(off)+'%',top:r1(off+off*sh.stagger/40)+'%'},stops(i),i,n,nested(i,n),o))}
  }
  pad.appendChild(host); stage.appendChild(pad); addMark(stage,room,mark,sh.ground);
}

/* The Plasticmind mark: tucked just under the art when there is room, otherwise parked near the bottom, clear of the Dock or the lock screen buttons */
const MARK={'#f2efe9':'#b5ab9c','#d9d4cf':'#9c9288','#c2c8c8':'#869496','#d8c4bb':'#ae8d81','#1a1a1a':'#57524c'};
/* For a custom ground: the same color, pulled a step toward black or white */
function tone(c){const v=parseInt(c.slice(1),16), ch=[v>>16&255,v>>8&255,v&255], light=.2126*ch[0]+.7152*ch[1]+.0722*ch[2]>128;
  return '#'+ch.map(x=>Math.round(light?x*.76:x+(255-x)*.26).toString(16).padStart(2,'0')).join('')}
function addMark(stage,room,mark,ground){
  if(!mark) return;
  const limit=!room?94.6:room.clock?93.2:86.3, under=+stage.dataset.bottom+2.2, top=Math.min(under,limit);
  /* When the art runs past the mark's spot, the mark lands on top of it. A ground-colored chip looks wrong there,
     so it becomes a smoked-glass chip with white letters, which reads over any color. */
  const over=under>limit;
  stage.style.containerType='size';
  const NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg');
  /* Sized to the screen the way it sits in the lab: about 7% of the shorter side, a little more on the phone so the letters stay readable */
  const wide=!room?'7cqw':room.clock?'10cqw':'6cqh', tall=!room?'4.11cqw':room.clock?'5.87cqw':'3.52cqh';
  svg.setAttribute('viewBox','0 0 150 88'); svg.setAttribute('aria-hidden','true');
  svg.setAttribute('style','position:absolute;left:50%;top:'+r1(top)+'%;width:'+wide+';height:'+tall+';transform:translateX(-50%)');
  const rect=document.createElementNS(NS,'rect'); rect.setAttribute('width','150'); rect.setAttribute('height','88'); rect.setAttribute('fill',over?'#000':MARK[ground]||tone(ground)); if(over) rect.setAttribute('fill-opacity','.34'); svg.appendChild(rect);
  ['m32.58,84v-24.01h12.81c5.62,0,8.64,3.74,8.64,8.24s-3.02,8.21-8.64,8.21h-5.54v7.56h-7.27Zm14.07-15.77c0-1.3-.97-1.91-2.2-1.91h-4.61v3.78h4.61c1.22,0,2.2-.61,2.2-1.87Z',
   'm77.65,84v-14.43l-5.36,14.43h-3.24l-5.36-14.43v14.43h-7.27v-24.01h10.04l4.21,11.52,4.21-11.52h10.04v24.01h-7.27Z',
   'm88.81,84v-24.01h10.73c7.56,0,13.17,4.32,13.17,11.99s-5.62,12.02-13.14,12.02h-10.76Zm16.52-12.02c0-3.24-1.87-5.65-5.76-5.65h-3.49v11.34h3.46c3.64,0,5.79-2.66,5.79-5.69Z']
    .forEach(d=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('fill',over?'#fff':ground); if(over) p.setAttribute('fill-opacity','.92');
      p.setAttribute('transform','translate(-6.36 -36.63) scale(1.12)');  /* letters centered, about 60% of the width */
      svg.appendChild(p)});
  stage.appendChild(svg);
}
