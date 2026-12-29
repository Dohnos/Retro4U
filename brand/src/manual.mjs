/** Pages of the brand manual, 1600 × 900. */
export const manual = ({ base, wordmark, symbol, logo, chair, sideboard, slogan, bio, img, INK }) => {
  let n = 0;
  const page = (title, body, cls = '') => `<section class="${cls}">${title ? `<header><h2>${title}</h2></header>` : ''}${body}<footer><span>Retro4U, manuál značky</span><span>${++n}</span></footer></section>`;
  const W = logo.width / logo.height;
  const swatch = (name, hex, rgb, cmyk, use, fg = INK) => `<div class="sw" style="background:${hex};color:${fg};${hex === '#ffffff' ? 'box-shadow:inset 0 0 0 2px #dfdfe2' : ''}"><h3>${name}</h3><p>${hex.toUpperCase()}<br>RGB ${rgb}<br>CMYK ${cmyk}</p><p>${use}</p></div>`;
  const no = (art, text) => `<figure><div class="box">${art}</div><figcaption>${text}</figcaption></figure>`;
  const line = 'M42.5 58.5H19C15 58.5 13.3 54.8 16 51.5L35 26.5C37.7 22.8 42.5 24.5 42.5 29.5V58.5C42.5 69.5 49.5 77 59.5 77S76.5 69.5 76.5 58.5V24';
  return `<!doctype html><html lang="cs"><title>Retro4U: manuál značky</title><style>${base}
@page{size:1600px 900px;margin:0}
section{position:relative;width:1600px;height:900px;padding:84px 110px 100px;break-after:page;overflow:hidden;font-size:27px;line-height:1.45;background:#fff;display:flex;flex-direction:column}
section:last-child{break-after:auto}
header h2{font-size:58px}h3{font-size:29px;font-weight:600}p{text-wrap:pretty}
footer{position:absolute;left:110px;right:110px;bottom:40px;display:flex;justify-content:space-between;font-size:19px;color:#66666a}
.dark footer{color:#a5a5a9}.body{flex:1;display:grid;align-content:center;gap:44px}
.cols{display:grid;gap:44px}.c2{grid-template-columns:1fr 1fr}.c3{grid-template-columns:repeat(3,1fr)}.c4{grid-template-columns:repeat(4,1fr)}
.mute{color:#66666a}.dark .mute{color:#a5a5a9}
.box{display:grid;place-items:center;height:215px;background:#f3f3f4;border-radius:28px;overflow:hidden}
figcaption{margin-top:12px;font-size:25px}.sw{border-radius:28px;padding:30px;height:400px;display:flex;flex-direction:column;gap:14px;font-size:23px}.sw p:last-child{margin-top:auto}
.sizes{display:flex;align-items:end;gap:44px}.sizes div{display:grid;justify-items:center;gap:12px;font-size:22px}
table{border-collapse:collapse;width:100%;font-size:26px}td{border-top:2px solid #dfdfe2;padding:15px 20px 15px 0;vertical-align:top}td:first-child{font-weight:600}
</style>
${page('', `<div class="body" style="grid-template-columns:1fr 520px;align-items:center"><div>${wordmark('#fff', 'width="760"')}<h2 style="font-size:50px;margin-top:70px">Manuál značky</h2><p class="mute" style="margin-top:14px">Prosinec 2026</p></div></div><i class="disc" style="position:absolute;right:90px;top:140px;width:570px;height:570px;background:#fff"></i><img src="${chair}" style="position:absolute;right:62px;top:226px;width:626px">`, 'dark')}
${page('Co značka říká', `<div class="body"><h2 style="font-size:66px;max-width:1240px">${slogan.cs}</h2><p class="mute" style="font-size:32px;max-width:1100px">${slogan.en}</p>
<p style="max-width:1100px">Věta patří na úvodní stránku, do bio a na bannery. Používej ji celou a beze změn. Název Retro4U znamená „retro for you“, tedy retro pro vás.</p></div>`)}
${page('Logo', `<div class="body">${wordmark(INK, 'width="1000"')}<div class="cols c2"><p><b>Slovo Retro</b> je z písma Unbounded. Píše se vždy s velkým R.</p><p><b>4U v kruhu</b> je jedna ohnutá linka, jako područka křesla H-269. Čtyřka přechází do U a linka vyjede nahoře z kruhu ven.</p></div></div>`)}
${page('Symbol', `<div class="body cols" style="grid-template-columns:430px 1fr;align-items:center;gap:90px">${symbol(INK, 'width="430"')}<div class="cols"><p>Kruh se 4U zastupuje celé logo tam, kde je málo místa: profilová fotka, ikona webu, ikona v telefonu, razítko nebo samolepka.</p><p>Pro velikosti do 48 px má symbol o něco silnější linku, aby zůstal čitelný.</p>
<div class="sizes">${[128, 64, 48, 32, 16].map((s) => `<div>${symbol(INK, `width="${s}"`, s < 49 ? logo.tiny : logo.symbol)}${s} px</div>`).join('')}</div></div></div>`)}
${page('Volný prostor a nejmenší velikost', `<div class="body cols c2" style="gap:90px;align-items:center"><div><div style="position:relative;padding:${560 / W / 2}px;border:2px dashed #a5a5a9;width:max-content">${wordmark(INK, 'width="560"')}</div></div>
<div class="cols"><div><h3>Volný prostor</h3><p>Kolem loga i symbolu nech ze všech stran místo aspoň na polovinu výšky kruhu. Nesmí do něj zasahovat text ani okraj.</p></div><div><h3>Nejmenší velikost</h3><p>Logo: šířka 90 px na obrazovce, 25 mm v tisku.<br>Symbol: 16 px na obrazovce, 7 mm v tisku.</p></div></div></div>`)}
${page('Barevné varianty', `<div class="body"><div class="cols c3" style="gap:30px">${[['#fff', INK, 'Černé na bílé, základní'], ['#e6e6e9', INK, 'Černé na světle šedé'], [INK, '#fff', 'Bílé na černé']].map(([bg, ink, text]) => `<figure><div class="box" style="height:330px;background:${bg};${bg === '#fff' ? 'box-shadow:inset 0 0 0 2px #dfdfe2' : ''}">${wordmark(ink, 'width="320"')}</div><figcaption>${text}</figcaption></figure>`).join('')}</div>
<p>Jiné barvy logo nemá. Linka 4U je průhledná, vidět je v ní pozadí. Na fotku ho dávej jen tam, kde je klidné a jednobarevné pozadí. Soubory jsou ve složce <b>brand/logo</b>: SVG pro web a tisk, PNG s průhledným pozadím pro ostatní použití.</p></div>`)}
${page('Takhle ne', `<div class="body"><div class="cols c3" style="gap:26px 30px">
${no(`<svg viewBox="0 0 100 100" width="130"><circle cx="50" cy="50" r="50" fill="${INK}"/><path fill="none" stroke="#fff" stroke-width="12.5" stroke-linecap="round" d="${line}"/></svg>`, 'Linka končí uvnitř kruhu')}
${no(`<div style="transform:scaleY(1.7)">${wordmark(INK, 'width="290"')}</div>`, 'Roztažené logo')}
${no(wordmark('#d8452e', 'width="290"'), 'Jiná barva')}
${no(`<div style="transform:rotate(-14deg)">${wordmark(INK, 'width="290"')}</div>`, 'Natočené logo')}
${no(wordmark('#cfcfd3', 'width="290"'), 'Málo viditelné logo')}
${no(`<div style="position:relative"><img src="${chair}" width="330"><div style="position:absolute;left:20px;top:100px">${wordmark(INK, 'width="290"')}</div></div>`, 'Logo přes předmět')}</div></div>`)}
${page('Barvy', `<div class="body"><div class="cols c4" style="gap:24px">${swatch('Černá', '#0a0a0a', '10, 10, 10', '0, 0, 0, 100', 'Logo, nadpisy, tlačítka', '#fff')}${swatch('Bílá', '#ffffff', '255, 255, 255', '0, 0, 0, 0', 'Pozadí')}${swatch('Světle šedá', '#e6e6e9', '230, 230, 233', '0, 0, 0, 10', 'Police a kruh za předmětem')}${swatch('Tmavě šedá', '#66666a', '102, 102, 106', '0, 0, 0, 70', 'Vedlejší text', '#fff')}</div>
<p>Barvu do značky přinášejí jen fotky předmětů a vlaječky zemí. Hodnoty CMYK jsou výchozí, před tiskem je potvrď s tiskárnou.</p></div>`)}
${page('Písmo', `<div class="body cols c2" style="gap:80px;align-items:start;align-content:center"><div><p class="mute">Nadpisy</p><h2 style="font-size:78px">Unbounded</h2><p style="font-family:Unbounded;font-size:27px;margin:22px 0">Příliš žluťoučký kůň<br>0123456789</p><p>Řez Regular (400), prostrkání −3,5 %. Jen pro nadpisy a krátké věty.</p></div>
<div><p class="mute">Texty</p><p style="font-size:78px;line-height:1.16;letter-spacing:-.02em">Instrument Sans</p><p style="font-size:29px;margin:22px 0">Příliš žluťoučký kůň úpěl ďábelské ódy<br>0123456789</p><p>Regular (400) pro text, Semibold (600) pro důrazy a tlačítka.</p></div></div><p style="margin-bottom:16px">Obě písma jsou zdarma i pro komerční použití (licence OFL) na Google Fonts.</p>`)}
${page('Police a kruh', `<p style="margin-top:22px;max-width:1240px">Předmět stojí na polici a za ním je kruh z loga. Z těchto dvou tvarů skládej bannery, příspěvky i tiskoviny. V jednom obrazu je jeden předmět na jeden kruh.</p>
<div style="position:absolute;left:0;right:0;bottom:0;height:540px" class="b"><i class="shelf" style="height:150px"></i>${[[110, chair, 410, 120], [605, '', 0, 0], [1100, sideboard, 440, 124]].map(([x, src, w, b]) => (src ? `<i class="disc" style="left:${x}px;bottom:130px;width:390px;height:390px;background:#e6e6e9"></i><img src="${src}" style="left:${x + 195 - w / 2}px;bottom:${b}px;width:${w}px">` : `<div style="left:${x}px;bottom:130px">${symbol(INK, 'width="390"')}</div>`)).join('')}</div>`)}
${page('Fotky', `<div class="body cols" style="grid-template-columns:600px 1fr;gap:80px;align-items:center"><div class="b" style="height:520px;border-radius:28px;background:#f3f3f4"><i class="shelf" style="height:110px"></i><img src="${chair}" style="left:55px;bottom:52px;width:490px"></div>
<div class="cols" style="gap:24px"><p><b>Jeden předmět, celý v záběru.</b> Foť ho zepředu nebo mírně z boku, ve výšce předmětu.</p><p><b>Skutečné barvy.</b> Žádné filtry. Předmět je jediná barva v obraze.</p><p><b>Průhledné pozadí a lehký stín.</b> Obojí udělá editor v administraci.</p><p><b>Přiznané stáří.</b> Škrábance neretušuj, kupující je chtějí vidět.</p><p><b>Jen vlastní fotky</b> nebo fotky se svolením autora.</p></div></div>`)}
${page('Jak píšeme', `<div class="body"><p style="max-width:1200px">Věcně, krátce a lidem vykáme. Místo chvály uvádíme fakta: autora, výrobce, rok, rozměry a stav.</p><table>
<tr><td style="width:50%">Takhle ano</td><td><b>Takhle ne</b></td></tr>
<tr><td style="font-weight:400">Křeslo H-269, Jindřich Halabala, UP Závody Brno.</td><td class="mute">Luxusní designové křeslo, absolutní TOP!</td></tr>
<tr><td style="font-weight:400">Původní potah, na levé područce škrábanec.</td><td class="mute">Stav odpovídá stáří.</td></tr>
<tr><td style="font-weight:400">Nikdo ho teď nenabízí. Dejte vědět, že ho hledáte.</td><td class="mute">Bohužel nebyly nalezeny žádné výsledky.</td></tr></table>
<p>Název píšeme vždy <b>Retro4U</b>. Ne retro4u, RETRO4U ani Retro 4 U. Malými písmeny jen v adrese webu.</p></div>`)}
${page('Texty do bio', `<div class="body"><table style="font-size:24px"><tr><td style="width:170px"></td><td style="width:46%"><b>Česky</b></td><td><b>Anglicky</b></td></tr>${[['Facebook', 'facebook'], ['Instagram', 'instagram'], ['Pinterest', 'pinterest']].map(([name, k]) => `<tr><td>${name}</td><td>${bio.cs[k]}</td><td>${bio.en[k]}</td></tr>`).join('')}</table><p>Texty jsou připravené ke zkopírování i v souboru <b>brand/README.md</b>.</p></div>`)}
${page('Facebook a Pinterest', `<div class="body"><div class="cols c2" style="gap:40px;align-items:end"><figure><img src="${img('facebook-cover-cs')}" style="width:100%;border-radius:20px;box-shadow:0 0 0 2px #dfdfe2"><figcaption><b>Facebook</b>, 1702 × 630 px<br><span class="mute">Na mobilu se oříznou boky, text a křeslo zůstanou vidět.</span></figcaption></figure>
<figure><img src="${img('pinterest-cover-cs')}" style="width:100%;border-radius:20px"><figcaption><b>Pinterest</b>, 1600 × 900 px<br><span class="mute">Střed dolního okraje je bez textu kvůli profilové fotce.</span></figcaption></figure></div><p>Oba bannery jsou česky i anglicky ve složce <b>brand/social</b>.</p></div>`)}
${page('Instagram a profilová fotka', `<div class="body cols" style="grid-template-columns:1fr 330px;gap:90px;align-items:center"><figure><div style="display:flex;gap:4px">${[1, 2, 3].map((i) => `<div style="flex:1;aspect-ratio:3/4;overflow:hidden;box-shadow:inset 0 0 0 1px #dfdfe2"><img src="${img(`ig${i}`)}" style="width:106.7%;margin-left:-3.35%"></div>`).join('')}</div><figcaption>Instagram nemá banner, proto ho tvoří <b>tři příspěvky vedle sebe</b>, každý 1080 × 1350 px. Nahraj je v pořadí 3, 2, 1. Po dalším příspěvku se řada posune.</figcaption></figure>
<figure><img src="${img('profile')}" style="width:330px;border-radius:50%"><figcaption><b>Profilová fotka</b> pro všechny sítě, 1080 × 1080 px</figcaption></figure></div>`)}
</html>`;
};
