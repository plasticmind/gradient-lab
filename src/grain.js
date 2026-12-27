/* Noise: the SVG filter that scatters and grains each shape, and the dot and line screens.
   Every function here takes the texture settings (see TEXTURE_DEFAULTS) and returns markup or styles. */
import {TEXTURE_DEFAULTS} from './settings.js';
import {r1} from './gradients.js';

function monoMatrix(t){
  const a=((1-t)/3), d=(a+t), f=x=>+x.toFixed(3);
  return [f(d),f(a),f(a),0,0, f(a),f(d),f(a),0,0, f(a),f(a),f(d),0,0, 0,0,0,0,1].join(' ');
}

/** The grain filter as a hidden <svg> element in a string. Put it in the page once, then give each
    shape `filter: url(#<id>)`. `scale` multiplies the scatter distance, for drawing at a larger size. */
export function grainFilter(tex,{scale=1,id='grain'}={}){
  const t=Object.assign({},TEXTURE_DEFAULTS,tex);
  return '<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">\n'+
'  <filter id="'+id+'" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">\n'+
'    <!-- 1. Scatter: push pixels up and down along a noise field -->\n'+
'    <feTurbulence type="fractalNoise" baseFrequency="'+t.fine+'" numOctaves="2" seed="'+t.seed+'" result="warp"/>\n'+
'    <!-- Keep the green channel for y; pin x to 0.5, which means no sideways shift -->\n'+
'    <feColorMatrix in="warp" type="matrix" values="0 0 0 0 0.5 0 1 0 0 0 0 0 0 0 0.5 0 0 0 0 1" result="vmap"/>\n'+
'    <feDisplacementMap in="SourceGraphic" in2="vmap" scale="'+r1(t.scatter*scale)+'" xChannelSelector="R" yChannelSelector="G" result="scattered"/>\n'+
'    <!-- Put the original underneath so displaced edges never go transparent -->\n'+
'    <feMerge result="base"><feMergeNode in="SourceGraphic"/><feMergeNode in="scattered"/></feMerge>\n'+
'    <!-- Make the color opaque for now; step 3 cuts the shape back out -->\n'+
'    <feColorMatrix in="base" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0 1" result="solid"/>\n'+
'    <!-- 2. Grain: add (noise - 0.5) * amount to every pixel -->\n'+
'    <feTurbulence type="fractalNoise" baseFrequency="'+t.fine+'" numOctaves="3" seed="'+(t.seed+5)+'" result="noise"/>\n'+
'    <feColorMatrix in="noise" type="matrix" values="'+monoMatrix(t.tint)+'" result="speck"/>\n'+
'    <feComposite in="solid" in2="speck" operator="arithmetic" k1="0" k2="1" k3="'+t.grain+'" k4="'+(+(-t.grain/2).toFixed(3))+'" result="grained"/>\n'+
(t.fade>0?
'    <!-- 3. Shape: compare the element\'s alpha with the noise, so a soft fade becomes a stipple -->\n'+
'    <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.2 0 0 0 -0.6" result="thresh"/>\n'+
'    <feComposite in="SourceGraphic" in2="thresh" operator="arithmetic" k1="0" k2="1.3" k3="-1" k4="0" result="cut"/>\n'+
'    <feComponentTransfer in="cut" result="shape"><feFuncA type="linear" slope="30" intercept="0"/></feComponentTransfer>\n'+
'    <feComposite in="grained" in2="shape" operator="in"/>\n'
:
'    <!-- 3. Shape: keep the texture inside the element\'s own edges -->\n'+
'    <feComposite in="grained" in2="SourceGraphic" operator="in"/>\n')+
'  </filter>\n</svg>';
}

/** Mask layers for a shape's fill: the fine-line screen and the fade to ground. Join them with ', '. */
export function screenMasks({shape={},tex={}}={}){
  const t=Object.assign({},TEXTURE_DEFAULTS,tex), f=shape.fill, m=[];
  if(t.screen==='lines'){
    const s=t.ssize, w=r1(Math.max(.75,s*(1-.8*t.sstr)));
    m.push(f==='radial'||f==='conic'||shape.kind==='rings'
      ?'repeating-radial-gradient(circle, #000 0 '+w+'px, transparent '+w+'px '+s+'px)'
      :'repeating-linear-gradient('+t.sangle+'deg, #000 0 '+w+'px, transparent '+w+'px '+s+'px)');
  }
  if(t.fade>0){
    const a=100-t.fade;
    m.push(f==='radial'?'radial-gradient(closest-side, #000 '+a+'%, transparent 100%)'
      :'linear-gradient('+(f==='across'?'to right':f==='diag'?'to bottom right':'to bottom')+', #000 '+a+'%, transparent 100%)');
  }
  return m;
}

/** Styles for the dot screen layer, which sits inside a shape's fill when tex.screen is 'dots'.
    The fill needs container-type: size, because the layer is sized in cqmax. */
export function dotScreenStyle(tex){
  const t=Object.assign({},TEXTURE_DEFAULTS,tex), s=t.ssize, r=r1(s*.3), n=parseInt(t.scolor.slice(1),16);
  const c='rgba('+(n>>16&255)+', '+(n>>8&255)+', '+(n&255)+', '+(+t.sstr.toFixed(2))+')';
  /* A square bigger than the shape's diagonal, so the grid still covers it at any angle */
  const o={position:'absolute',left:'50%',top:'50%',width:'150cqmax',height:'150cqmax',transform:'translate(-50%, -50%) rotate('+t.sangle+'deg)',
    background:'radial-gradient(circle, '+c+' 0 '+r+'px, transparent '+r1(r+.7)+'px) 0 0 / '+s+'px '+s+'px'};
  if(t.sblend!=='normal') o.mixBlendMode=t.sblend;
  return o;
}
