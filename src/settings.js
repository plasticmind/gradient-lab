/* Every setting a piece has: its default, and the label, type, and limits of its control.
   The lab builds its controls from these tables, and decodeLink() checks a link against them. */

/* Shape settings. `saved` (an array of gradients) appears only when a link carries several. */
export const SHAPE_DEFAULTS = Object.freeze({kind:'bleed',fill:'down',ground:'#f2efe9',count:5,vary:'one',shift:0,rows:3,stagger:0,gap:3,round:100,margin:10,rseed:7,blend:'normal',seam:'wrap',corner:'round',aspect:'square'});
/* Texture settings: the grain filter, the dot or line screen, and the color space the gradients blend in */
export const TEXTURE_DEFAULTS = Object.freeze({scatter:40,grain:0.4,fine:0.85,tint:0.3,seed:4,space:'srgb',fade:0,screen:'none',ssize:3,sstr:0.45,scolor:'#ffffff',sblend:'normal',sangle:45});
/* Wallpaper placement for each device, in percent */
export const WALL_DEFAULTS = Object.freeze({phone:Object.freeze({scale:100,x:0,y:6,rotate:false,clock:19}),mac:Object.freeze({scale:88,x:0,y:-4,rotate:false})});

/* The texture buttons in the lab. Each one sets only the keys it lists. */
export const TEXTURE_PRESETS = Object.freeze({
  scatter:{scatter:40,grain:.4,fine:.85,tint:.3,fade:0,screen:'none'},
  stipple:{scatter:0,grain:.5,fine:1.1,tint:0,fade:55,screen:'none'},
  dots:{scatter:0,grain:.06,fine:.85,tint:0,fade:0,screen:'dots',ssize:3,sstr:.45,sangle:45,scolor:'#ffffff',sblend:'normal'},
  lines:{scatter:0,grain:.05,fine:.85,tint:0,fade:0,screen:'lines',ssize:4,sstr:.22,sangle:0},
  smooth:{scatter:0,grain:.04,fine:.85,tint:0,fade:0,screen:'none'}});

/* Fields: [key, label, type, then min, max, step, format(value, shape) for a range or the options for a select,
   then 1 when the control applies only to shapes, not to Full bleed] */
const px=v=>v+'px', frac=v=>Math.round(v*100)+'%', pct=v=>v+'%', deg=v=>v+'°';
export const BLENDS=['normal','multiply','screen','overlay','soft-light','hard-light','color-dodge','color-burn','difference'].map(b=>[b,b==='normal'?'Normal':b==='multiply'?'Multiply (overprint)':b[0].toUpperCase()+b.slice(1).replace('-',' ')]);
export const TEXTURE_FIELDS=[
 ['scatter','Scatter','range',0,160,1,px],
 ['grain','Grain','range',0,1,.01,frac],
 ['fine','Fineness','range',.2,1.4,.01,v=>(+v).toFixed(2)],
 ['tint','Color in grain','range',0,1,.01,frac],
 ['fade','Fade to ground','range',0,100,1,pct],
 ['screen','Screen','select',[['none','None'],['dots','Dots'],['lines','Fine lines']]],
 ['ssize','Screen size','range',1.5,8,.5,px],
 ['sstr','Screen strength','range',.05,1,.01,frac],
 ['sangle','Screen angle','range',0,90,1,deg],
 ['scolor','Dot color','color'],
 ['sblend','Dot blend','select',BLENDS],
 ['space','Blend colors in','select',[['srgb','sRGB (closest to the references)'],['oklab','OKLab (smoother, fewer muddy mids)'],['oklch','OKLCH (travels around the hue wheel)']]]];
export const SHAPE_FIELDS=[
 ['kind','Shape','select',[['bleed','Full bleed'],['pills','Stacked pills'],['columns','Columns'],['circles','Circle grid'],['rings','Rings']]],
 ['fill','Gradient type','select',[['down','Linear, top to bottom'],['across','Linear, left to right'],['diag','Linear, diagonal'],['radial','Radial'],['conic','Conic']]],
 ['seam','Conic seam','select',[['wrap','Soft return to the first color'],['mirror','Mirrored, there and back'],['hard','Hard edge']]],
 ['count','Count','range',1,12,1,(v,sh)=>String(sh&&sh.kind==='circles'?Math.min(v,8):v),1],
 ['rows','Rows','range',1,8,1,v=>String(v),1],
 ['stagger','Stagger','range',0,40,1,pct,1],
 ['gap','Gap or overlap','range',-30,12,.5,pct,1],
 ['round','Roundness','range',0,100,1,pct,1],
 ['corner','Corner shape','select',[['round','Round'],['squircle','Squircle']],0,0,0,1],
 ['margin','Margin','range',0,25,1,pct,1],
 ['aspect','Proportions','select',[['square','Square'],['tall45','Tall, 4 to 5'],['tall23','Tall, 2 to 3'],['wide54','Wide, 5 to 4'],['wide32','Wide, 3 to 2'],['fill','Fill the screen']],0,0,0,1]];
/* Shape settings that decide color across the whole composition. The lab shows them on its Colors tab. */
export const COLOR_FIELDS=[
 ['vary','Color source','select',[['one','This gradient on every shape'],['next','This and the ones after it in the library'],['rand','Random from the library, print-style picks'],['saved','Saved set from a link']],0,0,0,1],
 ['shift','Color shift','range',0,100,1,pct,1],
 ['blend','Blending mode','select',BLENDS,0,0,0,1]];
