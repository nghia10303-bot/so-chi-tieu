(async()=>{const kq={},ngu=m=>new Promise(r=>setTimeout(r,m)),$=x=>document.getElementById(x),doc=()=>JSON.parse(localStorage.may),ds=()=>Object.values(doc().khoan);
const go=async(o,v)=>{o.focus();o.value=v;o.dispatchEvent(new Event('input',{bubbles:true}));await ngu(5)};const gui=async f=>{$(f).requestSubmit();await ngu(60)};
const dau=ds().length;
$('them').click();await ngu(350);await go($('o-ghi'),'cà phê');kq.chuaCoTien=$('nut-ghi').disabled;
await go($('o-ghi'),'cơm 35k, trà đá 5k');kq.nut=$('nut-ghi').textContent;await gui('f-ghi');await ngu(700);kq.ghi2=ds().length-dau;kq.dongTo=!$('d-ghi').open&&!document.body.classList.contains('nghi');kq.tin=$('tin').innerText;
$('them').click();await ngu(350);await go($('o-ghi'),'hôm qua thử nhóm 10k');document.querySelectorAll('.tam .chon button')[4].click();await gui('f-ghi');const g=ds().find(k=>k.ghiChu==='thử nhóm');kq.nhom=[g.nhom,g.ngay,g.tien];await ngu(400);
window.hong=true;$('them').click();await ngu(350);await go($('o-ghi'),'lỗi 10k');await gui('f-ghi');kq.loi=[$('loi-ghi').hidden,$('d-ghi').open,$('o-ghi').value];window.hong=false;await gui('f-ghi');kq.thuLai=ds().filter(k=>k.ghiChu==='lỗi').length;await ngu(400);
document.querySelector('[data-t=khoan]').click();await ngu(400);await go($('o-tim'),'thử nhóm');kq.tim=document.querySelectorAll('#ds .khoan').length;
document.querySelector('#ds .khoan').click();await ngu(350);await go($('s-tien'),'1tr2');$('s-ngay').value='2026-11-02';await gui('f-sua');const s=ds().find(k=>k.ghiChu==='thử nhóm');kq.sua=[s.tien,s.ngay];await ngu(400);kq.hetThay=document.querySelectorAll('#ds .khoan').length;
await go($('o-tim'),'lỗi');document.querySelector('#ds .khoan').click();await ngu(350);$('s-xoa').click();await ngu(60);kq.xoa=ds().some(k=>k.ghiChu==='lỗi');$('tin').querySelector('button').click();await ngu(60);kq.layLai=ds().some(k=>k.ghiChu==='lỗi');
await go($('o-tim'),'');kq.lui=[quayLai(),$('t-nha').inert,quayLai()];
document.querySelector('[data-t=cai]').click();await ngu(300);$('mo-muc').click();await ngu(350);await go($('c-chung'),'abc');await gui('f-muc');kq.mucSai=$('loi-muc').textContent;await go($('c-chung'),'3tr');$('c-them').click();const n=$('c-nhom').lastChild.querySelectorAll('input');n[0].value='<b>Mèo';n[1].value='200k';await gui('f-muc');const c=JSON.parse(doc().cai.caiDat);kq.muc=[c.mucChung,c.nhom.at(-1).ten,Object.values(c.mucNhom).at(-1)];await ngu(400);
$('sao-luu').click();await ngu(150);const f=nhatKy.find(x=>x[1]==='sao-luu'),chu=new TextDecoder().decode(Uint8Array.from(atob(f[4]),x=>x.charCodeAt()));const truoc=ds().length;kq.file=[f[2],JSON.parse(chu).khoan.length===truoc];kq.taSao=$('ta-sao').textContent;
tuMay('tep',{chu});await ngu(60);kq.phucTrung=[ds().length===truoc,$('tin').innerText];
const giu=localStorage.may;
kq.giu=giu.length;localStorage.may=giu;tuMay('tep',{chu:'rác'});kq.rac=$('tin').innerText;
document.querySelector('[data-t=cai]').click();await ngu(50);$('tai-excel').click();kq.excel=nhatKy.filter(x=>x[1]==='excel')[0]?.[2];
document.querySelector('[data-t=nha]').click();await ngu(600);kq.mat=$('meo').dataset.mat;kq.loiMeo=$('loi-meo').textContent;kq.xong=nhatKy.filter(x=>x[0]==='xong');kq.loiJs=nhatKy.filter(x=>x[0]==='loi').map(x=>x[1].slice(0,120));return kq})()
