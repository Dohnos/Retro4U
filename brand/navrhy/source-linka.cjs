const {chromium}=require('playwright');const fs=require('fs');const G=JSON.parse(fs.readFileSync('gl.json'));const L=JSON.parse(fs.readFileSync('/home/user/Retro4U/src/lib/logo.json'));
const K='#0a0a0a',W='#fff';
const g=(c,x,y,h,f)=>`<path fill="${f}" transform="translate(${x-G[c].w*h/200} ${y}) scale(${h/100})" d="${G[c].d}"/>`;
const pair=(x,y,h,f,s=.07)=>{const w=(G[4].w+G.U.w)*h/100+s*h;return g('4',x-w/2+G[4].w*h/200,y,h,f)+g('U',x+w/2-G.U.w*h/200,y,h,f)};


const st=(d,c,w,cap='round')=>`<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round" d="${d}"/>`;
// 1: glued layers of bent wood
const LA='M34.700 58H15C9.500 58 7.500 53.500 11 49.500L31.500 24.500C36 19 43 21.500 43 28.500V58C43 72 51.500 80.500 64 80.500S85 72 85 58V19';
const layers=(ink,cut,small)=>`<g transform="translate(50 50) scale(.8) translate(-47.500 -50.500)">${small?st(LA,ink,17,'butt')+st(LA,cut,4.500,'butt'):st(LA,ink,17,'butt')+st(LA,cut,10.600,'butt')+st(LA,ink,4.200,'butt')}</g>`;
// 2: fat line cut right through the disc
const LB='M42 58.500H19C15 58.500 13.300 54.800 16 51.500L35 26.500C37.700 22.800 42.500 24.500 42.500 29.500V58.500C42.500 69.500 49.500 77 59.500 77S76.500 69.500 76.500 58.500V-6';
const through=(ink,cut,small)=>`<clipPath id="cc"><circle cx="50" cy="50" r="51"/></clipPath><g clip-path="url(#cc)">${st(LB,ink,small?13:12.500)}</g>`;
// 3: the line goes on and closes the circle by itself
const LC='M42 54.500H22.500C19.800 54.500 18.800 52.300 20.500 50.200L36 31.200C38.300 28.400 42 29.800 42 33.500V57.500C42 66 47.500 71 54.500 71S67 66 67 57.500V35C67 21 82 17.500 88.500 29.200A43.700 43.700 0 1 1 61 7.700';
const loop=(ink,cut,small)=>st(LC,cut,small?9:7.500);
const disc=(f,ink,cut)=>`<circle cx="50" cy="50" r="50" fill="${ink}"/>${f(cut,ink)}`;
const svg=(inner,w,vb='0 0 100 100',x='')=>`<svg width="${w}" viewBox="${vb}" style="display:block;${x}">${inner}</svg>`;
// lockups: letters have cap height 100 from y=36 to 136
const old=(ink,cut)=>`<path fill="${ink}" d="${L.letters}"/><circle cx="${L.cx}" cy="${L.cy}" r="${L.r}" fill="${ink}"/><path fill="${cut}" d="${L.four}"/>`;
const mark=(f,ink,cut,small)=>f===loop?loop(cut,ink,small):disc((i,c)=>f(i,c,small),ink,cut);
const word=(ink,cut,k,f)=>{const end=L.cx-L.r-10;return[`<path fill="${ink}" d="${L.letters}"/><g transform="translate(${end+12} -8) scale(1.880)">${mark(f,ink,cut)}</g>`,end+12+188]};
const C=[['A','Vrstvené dřevo','Linka je slepená z vrstev, jako ohýbaná překližka.',layers],['B','Skrz kruh','Silnější linka, která pokračuje ven z kruhu.',through],['C','Smyčka','Z U se linka ohne dál a sama uzavře kruh.',loop]];
const font=n=>`url(data:font/woff2;base64,${fs.readFileSync('/home/user/Retro4U/node_modules/@fontsource-variable/'+n).toString('base64')})`;
const css=`@font-face{font-family:U;src:${font('unbounded/files/unbounded-latin-ext-wght-normal.woff2')};unicode-range:U+0100-024F}@font-face{font-family:U;src:${font('unbounded/files/unbounded-latin-wght-normal.woff2')};unicode-range:U+0-FF,U+2000-206F}@font-face{font-family:I;src:${font('instrument-sans/files/instrument-sans-latin-ext-wght-normal.woff2')};unicode-range:U+0100-024F}@font-face{font-family:I;src:${font('instrument-sans/files/instrument-sans-latin-wght-normal.woff2')};unicode-range:U+0-FF}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;background:#fff;color:${K};font:30px/1.4 I;padding:64px;display:flex;flex-direction:column;justify-content:space-between}h1{font:400 58px/1.1 U;letter-spacing:-.035em}.s{color:#66666a}.r{display:flex;align-items:center;gap:36px}.tab{background:#e6e6e9;border-radius:22px;padding:18px 24px;display:flex;gap:16px;align-items:center;font-size:26px}`;
const icon=(k,f,n)=>svg(mark(f,K,W,n<49),n);
(async()=>{const b=await chromium.launch();let i=0;for(const [k,name,by,f] of C){i++;const p=await b.newPage({viewport:{width:1080,height:1350}});const [inn,w]=word(K,W,k,f),[inn2]=word(W,K,k,f);const vb=`0 -14 ${w} 200`;
await p.setContent(`<style>${css}</style><div><h1>${i}. ${name}</h1><p class="s">${by}</p></div><div class="r" style="justify-content:center">${svg(mark(f,K,W),520)}</div><div>${svg(inn,760,vb,'margin:auto')}</div><div class="r" style="justify-content:space-between"><div style="background:${K};border-radius:28px;padding:30px 40px">${svg(inn2,330,vb)}</div><div class="r" style="gap:26px">${[96,48,32,16].map(n=>icon(k,f,n)).join('')}</div><div class="tab">${icon(k,f,32)}Retro4U</div></div>`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`linka-${i}.png`})}await b.close()})()
