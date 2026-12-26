/* Save to link: everything needed to redraw a piece, packed into a URL hash made only of letters, digits, and hyphens.
   The colors travel with it, so a link still works after the library changes. Format v1:
   'v1-' + base64 of JSON {s: shape values, t: texture values, g: packed gradients, m: one gradient index per shape,
   p: [view, mark, iPhone scale, x, y, rotate, clock, Mac scale, x, y, rotate]}, with + as -a and / as -b. */
import {SHAPE_DEFAULTS,TEXTURE_DEFAULTS,WALL_DEFAULTS,SHAPE_FIELDS,COLOR_FIELDS,TEXTURE_FIELDS} from './settings.js';
import {sortStops} from './gradients.js';

/* The order of the values in s and t. Never reorder: old links depend on it. */
const SK=['kind','fill','ground','count','vary','shift','stagger','gap','round','margin','rseed','blend','seam','corner','rows','aspect'];
const TK=['scatter','grain','fine','tint','seed','space','fade','screen','ssize','sstr','scolor','sblend','sangle'];
const VIEWS=['lab','phone','mac'];
const HEX=/^#[0-9a-f]{6}$/i;

/** A gradient as a compact string: 6 hex digits and a 2-digit base-36 position per stop. */
export const packStops=st=>sortStops(st).map(x=>x.c.slice(1)+Math.round(x.p).toString(36).padStart(2,'0')).join('');
/** The reverse of packStops(), or null for anything that isn't 2 to 24 packed stops. */
export function unpackStops(str){
  if(typeof str!=='string'||!/^([0-9a-f]{6}[0-9a-z]{2}){2,24}$/i.test(str)) return null;
  return str.match(/.{8}/g).map(x=>({c:'#'+x.slice(0,6).toLowerCase(),p:Math.max(0,Math.min(100,parseInt(x.slice(6),36)||0))}));
}

/** Packs a piece into a link hash, without the leading #.
    colors holds the gradient for each shape, as compose() takes them. */
export function encodeLink({shape,tex,colors,view='lab',mark=true,wall={}}){
  const sh=Object.assign({},SHAPE_DEFAULTS,shape), t=Object.assign({},TEXTURE_DEFAULTS,tex);
  const P=Object.assign({},WALL_DEFAULTS.phone,wall.phone), M=Object.assign({},WALL_DEFAULTS.mac,wall.mac);
  const g=[], m=colors.map(st=>{const k=packStops(st);let i=g.indexOf(k);if(i<0){g.push(k);i=g.length-1}return i.toString(36)}).join('');
  const json=JSON.stringify({s:SK.map(k=>sh[k]),t:TK.map(k=>t[k]),g,m,p:[view,mark?1:0,P.scale,P.x,P.y,P.rotate?1:0,P.clock,M.scale,M.x,M.y,M.rotate?1:0]});
  return 'v1-'+btoa(json).replace(/=+$/,'').replace(/\+/g,'-a').replace(/\//g,'-b');
}

/* A link is outside input: a value counts only if its control would accept it */
const fieldsBy=list=>Object.fromEntries(list.map(f=>[f[0],f]));
const SHAPE_BY=fieldsBy([...SHAPE_FIELDS,...COLOR_FIELDS]), TEX_BY=fieldsBy(TEXTURE_FIELDS);
function accept(keys,vals,by){
  const out={};
  keys.forEach((k,i)=>{
    const v=vals[i], f=by[k];
    if(f&&f[2]==='select'){if(f[3].some(o=>o[0]===v)) out[k]=v}
    else if(f&&f[2]==='color'){if(typeof v==='string'&&HEX.test(v)) out[k]=v}
    else if(f){if(typeof v==='number'&&isFinite(v)) out[k]=Math.max(f[3],Math.min(f[4],v))}
    else if(k==='ground'){if(typeof v==='string'&&HEX.test(v)) out[k]=v.toLowerCase()}
    else if(typeof v==='number'&&isFinite(v)) out[k]=Math.floor(Math.abs(v))%100000;  /* the two seeds */
  });
  return out;
}

/** Reads a link hash (with or without the leading #). Returns null when it isn't a v1 link with at least one gradient.
    Otherwise returns only the values that passed their checks, so merge them over your own settings:
    - shape, tex: settings objects.
    - gradients: the distinct gradients in the link. colors: the gradient for each shape, for compose().
    - view, mark, wall: format and placement, present only when the link carries them. */
export function decodeLink(hash){
  if(typeof hash==='string'&&hash[0]==='#') hash=hash.slice(1);
  if(typeof hash!=='string'||hash.indexOf('v1-')!==0) return null;
  let d; try{d=JSON.parse(atob(hash.slice(3).replace(/-a/g,'+').replace(/-b/g,'/')))}catch(e){return null}
  if(!d||!Array.isArray(d.s)||!Array.isArray(d.t)||!Array.isArray(d.g)) return null;
  const gradients=d.g.slice(0,36).map(unpackStops).filter(Boolean); if(!gradients.length) return null;
  const colors=typeof d.m==='string'?d.m.slice(0,36).split('').map(ch=>gradients[parseInt(ch,36)]||gradients[0]):[gradients[0]];
  const out={shape:accept(SK,d.s,SHAPE_BY),tex:accept(TK,d.t,TEX_BY),gradients,colors};
  if(Array.isArray(d.p)){
    const p=d.p, num=(o,k,v,lo,hi)=>{if(typeof v==='number'&&isFinite(v)) o[k]=Math.max(lo,Math.min(hi,v))};
    const phone={rotate:p[5]===1}, mac={rotate:p[10]===1};
    num(phone,'scale',p[2],30,400); num(phone,'x',p[3],-100,100); num(phone,'y',p[4],-100,100); num(phone,'clock',p[6],10,40);
    num(mac,'scale',p[7],30,400); num(mac,'x',p[8],-100,100); num(mac,'y',p[9],-100,100);
    if(VIEWS.includes(p[0])) out.view=p[0];
    out.mark=p[1]!==0; out.wall={phone,mac};
  }
  return out;
}
