// Gộp web/ thành một trang duy nhất. build/trang.html là bản thật, build/thu.html có phần Android giả để thử trên máy tính.
import fs from 'node:fs';
const doc=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
export function gop(so){
  const CHAY='<svg class="chay" viewBox="0 0 400 54" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V14C388 14 386 38 372 38S354 12 338 12 322 22 310 22 296 10 282 10C264 10 268 50 250 50S236 12 218 12 200 26 186 26 170 9 152 9 140 34 124 34 108 14 92 14 74 22 62 22 48 46 32 46 18 12 0 12Z"/></svg><i class="giot"></i>';
  const js=doc('web/core.mjs').replace(/^export /gm,'')+'\n'+doc('web/app.js').replace('/*SO*/0',String(so));
  return doc('web/index.html').replace('/*CSS*/',()=>doc('web/style.css').replace(/(\.\d*[1-9])0+(?=\D)/g,'$1')).replace('/*JS*/',()=>'{\n'+js+'}')
    .replace('<!--MEO-->',()=>doc('web/meo.svg').trim()).replaceAll('<!--CHAY-->',CHAY).replace('<!--GIA_LAP-->\n','<!--GIA_LAP-->')
    .replace(/ GO(?=[ >])/g,' autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" writingsuggestions="false"');
}
if(process.argv[1]?.endsWith('dong-goi.mjs')){
  const t=gop(JSON.parse(doc('ban.json')).so);fs.mkdirSync(new URL('build',import.meta.url),{recursive:true});
  fs.writeFileSync(new URL('build/trang.html',import.meta.url),t.replace('<!--GIA_LAP-->',''));
  fs.writeFileSync(new URL('build/thu.html',import.meta.url),t.replace('<!--GIA_LAP-->',()=>'<script>'+doc('kiem-tra/may-gia.js')+'\nwindow.chayLuong=()=>'+doc('kiem-tra/luong.js')+'</script>'));
  console.log('trang.html',Math.round(t.length/1024)+'KB');
}
