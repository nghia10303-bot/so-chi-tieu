const SO_BAN=/*SO*/0;
const $=id=>document.getElementById(id),tatCa=(c,g=document)=>[...g.querySelectorAll(c)];
const May=window.May; // cầu nối sang phần Android: lưu dữ liệu, chọn file, cập nhật
// Tạo phần tử; mọi chữ đi qua textContent nên ghi chú không thể chèn mã.
const el=(the,thuoc={},...con)=>{const e=document.createElement(the);for(const [k,v] of Object.entries(thuoc)){if(k in e&&!k.startsWith('auto'))e[k]=v;else e.setAttribute(k,v)}e.append(...con);return e};
const hinh=ten=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),u=document.createElementNS('http://www.w3.org/2000/svg','use');u.setAttribute('href','#i-'+ten);s.append(u);return s};
const hinhNhom=id=>hinh($('i-'+id)&&NHOM_MAC_DINH.some(n=>n.id===id)?id:'rieng');
const homNay=()=>ngayISO(new Date());
const tenThang=th=>`Tháng ${+th.slice(5)}/${th.slice(0,4)}`;
const THU=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
function tenNgay(n){
  const h=homNay(),[y,m,d]=n.split('-').map(Number);
  if(n===h)return'Hôm nay';
  const q=new Date();q.setDate(q.getDate()-1);if(n===ngayISO(q))return'Hôm qua';
  return THU[new Date(y,m-1,d).getDay()]+`, ${d}/${m}`+(y!==+h.slice(0,4)?'/'+y:'');
}
const GIAM=matchMedia('(prefers-reduced-motion:reduce)');

/* ---- Dữ liệu: nằm trong máy, đọc một lần lúc mở rồi giữ trong bộ nhớ ---- */
let kho=new Map(),theoThang=new Map(),cai={mucChung:0,mucNhom:{},nhom:[]},lucSaoLuu='';
function xepThang(){theoThang=new Map();for(const k of kho.values()){const th=k.ngay.slice(0,7);theoThang.has(th)?theoThang.get(th).push(k):theoThang.set(th,[k])}}
function docKho(){
  const d=JSON.parse(May.doc());
  kho=new Map(d.khoan.map(k=>[k.id,k]));xepThang();
  if(d.cai.caiDat)cai={...cai,...JSON.parse(d.cai.caiDat)};
  lucSaoLuu=d.cai.lucSaoLuu||'';
}
// Ghi xuống máy xong mới đổi trong bộ nhớ, nên màn hình không bao giờ hiện thứ chưa lưu.
function luu(ds){May.ghi(JSON.stringify(ds));for(const k of ds)kho.set(k.id,k);xepThang()}
function boKhoan(k){May.xoa(k.id);kho.delete(k.id);xepThang()}
const maMoi=()=>crypto.randomUUID();
const CHUA_LUU='Chưa lưu được. Bấm lại thử, nếu vẫn lỗi thì vào Cài đặt, Gửi lỗi.';

let xem=null,locNhom=null,locNgay=null,trang='nha'; // xem = null nghĩa là luôn theo tháng hiện tại
const thangDang=()=>xem||homNay().slice(0,7);
const nhomDang=()=>cai.nhom.length?cai.nhom:NHOM_MAC_DINH;
const khoanThang=th=>theoThang.get(th)||[];
const tenNhomCua=()=>{const co=new Map(nhomDang().map(n=>[n.id,n.ten]));
  const id=k=>k.loai==='thu'?'thu':co.has(k.nhom)?k.nhom:'khac';
  return{id,ten:k=>k.loai==='thu'?'Tiền vào':co.get(id(k))||'Khác'}};
const moiTruoc=(a,b)=>a.ngay!==b.ngay?(a.ngay<b.ngay?1:-1):(a.tao||'')<(b.tao||'')?1:-1;

/* ---- Vẽ. Chỉ vẽ trang đang mở, trang khác để tới lúc mở ---- */
let canVe=new Set(),vuaGhi=new Set(),soCu=0,soThangCu='';
const VE={nha:veNha,khoan:veKhoan,ke:veKe,cai:veCai};
function veHet(){canVe=new Set(Object.keys(VE));veTrang()}
function veTrang(){
  if(!canVe.delete(trang))return;
  const th=thangDang();
  for(const o of tatCa('#t-'+trang+' .thang')){
    if(!o.firstChild){
      o.append(el('button',{className:'tron','aria-label':'Tháng trước',onclick:()=>denThang(congThang(thangDang(),-1))},hinh('trai')),el('b',{'aria-live':'polite'}),
        el('button',{className:'tron','aria-label':'Tháng sau',onclick:()=>denThang(congThang(thangDang(),1))},hinh('phai')));
    }
    o.children[1].textContent=tenThang(th);o.lastChild.disabled=th>=homNay().slice(0,7);
  }
  VE[trang]();
}
const tong=()=>{const th=thangDang();return tongKet({thang:th,homNay:homNay(),khoan:khoanThang(th),truoc:khoanThang(congThang(th,-1)),nhom:nhomDang(),caiDat:cai})};
let chaySo=0;
function demSo(o,tu,den){
  cancelAnimationFrame(chaySo);
  if(GIAM.matches||tu===den){o.textContent=vietTien(den);return}
  const t0=performance.now(),buoc=t=>{const p=Math.min(1,Math.max(0,(t-t0)/520)),e=1-(1-p)**4;o.textContent=vietTien(tu+(den-tu)*e);if(p<1)chaySo=requestAnimationFrame(buoc)};
  chaySo=requestAnimationFrame(buoc);
}
function dongKhoan(k,tn,i){
  const b=el('button',{type:'button',className:'khoan'+(vuaGhi.has(k.id)?' moi-ghi':''),style:`--i:${i}`,onclick:()=>moSua(k)},
    el('span',{className:'hinh '+k.loai},k.loai==='thu'?hinh('thu'):hinhNhom(tn.id(k))),
    el('span',{},k.ghiChu||tn.ten(k),el('small',{textContent:tn.ten(k)})),
    el('b',{className:k.loai,textContent:(k.loai==='thu'?'+':'')+vietTien(k.tien)}));
  return b;
}
function veNha(){
  const th=thangDang(),h=homNay(),tk=tong(),ds=khoanThang(th),tn=tenNhomCua();
  $('tong-ten').textContent=tk.dangChay?'Tháng này đã chi':'Đã chi trong '+tenThang(th).toLowerCase();
  $('so-tong').style.setProperty('--dai',Math.max(7,vietTien(tk.chi).length));
  demSo($('so-tong'),soThangCu===th?soCu:0,tk.chi);soCu=tk.chi;soThangCu=th;
  const lech=tk.chi-tk.truocCungKy,ky=tk.dangChay?`cùng kỳ tháng trước`:'tháng trước đó';
  $('so-sanh').textContent=!tk.truocCa?'':lech===0?`Bằng ${ky}`:`${lech>0?'Nhiều':'Ít'} hơn ${ky} ${vietTien(Math.abs(lech))}`;
  const tt=tamTrang({chi:tk.chi,thu:tk.thu,soKhoan:ds.length,mucChung:cai.mucChung,theoNhom:tk.theoNhom});
  $('meo').dataset.mat=tt.mat;$('meo').style.setProperty('--ti',tt.ti===null?0:Math.min(1,tt.ti));
  $('loi-meo').textContent=tt.loi;
  $('thu-du').replaceChildren(...(tk.thu?[el('div',{},el('small',{textContent:'Tiền vào'}),el('b',{textContent:vietTien(tk.thu)})),el('div',{},el('small',{textContent:tk.du<0?'Chi quá':'Còn dư'}),el('b',{textContent:vietTien(Math.abs(tk.du))}))]:[]));
  const gan=[...ds].sort(moiTruoc).slice(0,5);$('xem-het').hidden=!ds.length;
  $('vua-ghi').className=doiThang?'hien':'';
  $('vua-ghi').replaceChildren(...(gan.length?gan.map((k,i)=>dongKhoan(k,tn,i)):[soTrong()]));
  const top=tk.theoNhom.filter(n=>n.chi).slice(0,3);$('top-khung').hidden=!top.length;
  $('top').replaceChildren(...top.map(n=>dongNhom(n,tk)));
  vuaGhi.clear();doiThang=false;
}
function soTrong(){
  if(kho.size)return el('p',{className:'trong',textContent:'Chưa có khoản nào trong tháng này.'});
  return el('div',{className:'trong'},'Bấm nút cộng bên dưới để ghi khoản đầu tiên. Có file sao lưu thì lấy lại sổ cũ ở đây:',el('br'),el('button',{className:'vien',textContent:'Khôi phục từ file',onclick:khoiPhuc}));
}
function dongNhom(n,tk){
  const md=mucDo(n.chi,n.muc),pt=n.muc?n.chi/n.muc:tk.chi?n.chi/tk.chi:0,pc=x=>x&&x<.005?'dưới 1%':Math.round(x*100)+'%';
  return el('button',{type:'button',className:'nh-dong '+md,onclick:()=>{locNhom=n.id;locNgay=null;$('o-tim').value='';canVe.add('khoan');doiTrang('khoan')}},
    el('span',{className:'hinh'},hinhNhom(n.id)),
    el('span',{},el('span',{className:'hang'},el('span',{textContent:n.ten}),el('span',{textContent:vietTien(n.chi)})),
      el('span',{className:'ong'},el('i',{style:`--p:${Math.min(1,pt)}`})),
      el('small',{textContent:!n.muc?`${pc(pt)} tổng chi`:md==='vuot'?`Vượt ${vietTien(n.chi-n.muc)} so với mức ${vietTien(n.muc)}`:`Đã dùng ${pc(pt)} của ${vietTien(n.muc)}, còn ${vietTien(n.muc-n.chi)}`})));
}
let gioiHan=80;
function veKhoan(){
  const th=thangDang(),tat=khoanThang(th),tn=tenNhomCua();
  const co=new Set(tat.map(tn.id));if(locNhom&&!co.has(locNhom)&&!nhomDang().some(n=>n.id===locNhom)&&locNhom!=='thu')locNhom=null;
  const loc=[{id:null,ten:'Tất cả'},...nhomDang().filter(n=>co.has(n.id)||n.id===locNhom),...(co.has('thu')||locNhom==='thu'?[{id:'thu',ten:'Tiền vào'}]:[])];
  const cuon=$('loc-nhom').scrollLeft;
  $('loc-nhom').replaceChildren(...loc.map(n=>{
    const b=el('button',{type:'button',onclick:()=>{locNhom=n.id;gioiHan=80;doiThang=true;veKhoan()}},el('i',{},n.id?n.id==='thu'?hinh('thu'):hinhNhom(n.id):hinh('ds')),el('span',{textContent:n.ten}));
    b.setAttribute('aria-pressed',locNhom===n.id);return b}));
  $('loc-nhom').scrollLeft=cuon;
  $('bo-ngay').hidden=!locNgay;$('bo-ngay').textContent=locNgay?`${tenNgay(locNgay)}, bấm để xem cả tháng`:'';
  const tim=$('o-tim').value.normalize('NFC').trim().toLowerCase();
  const ds=tat.filter(k=>(!locNhom||tn.id(k)===locNhom)&&(!locNgay||k.ngay===locNgay)&&(!tim||`${k.ghiChu||''} ${tn.ten(k)}`.normalize('NFC').toLowerCase().includes(tim))).sort(moiTruoc);
  const chiNgay=new Map();for(const k of ds)if(k.loai==='chi')chiNgay.set(k.ngay,(chiNgay.get(k.ngay)||0)+k.tien);
  const ra=[];let ngay='';
  for(const [i,k] of ds.slice(0,gioiHan).entries()){
    if(k.ngay!==ngay){ngay=k.ngay;ra.push(el('div',{className:'ngay',style:`--i:${i}`},el('span',{textContent:tenNgay(ngay)}),el('span',{textContent:chiNgay.has(ngay)?vietTien(chiNgay.get(ngay)):''})))}
    ra.push(dongKhoan(k,tn,i));
  }
  if(ds.length>gioiHan)ra.push(el('button',{className:'vien',textContent:`Xem thêm ${ds.length-gioiHan} khoản`,onclick:()=>{gioiHan+=200;veKhoan()}}));
  $('ds').className=doiThang?'hien':'';
  $('ds').replaceChildren(...(ra.length?ra:[tat.length?el('p',{className:'trong',textContent:'Không có khoản nào khớp.'}):soTrong()]));
  doiThang=false;vuaGhi.clear();
}
function veKe(){
  const th=thangDang(),tk=tong(),h=homNay();
  const cac=[5,4,3,2,1,0].map(i=>congThang(th,-i)).map(t=>({t,chi:khoanThang(t).reduce((a,k)=>a+(k.loai==='chi'?k.tien:0),0)}));
  const lon=Math.max(1,...cac.map(c=>c.chi));
  $('cot').replaceChildren(...cac.map((c,i)=>{
    const ten=`${tenThang(c.t)}: ${vietTien(c.chi)}`;
    const b=el('button',{type:'button','aria-label':ten,onclick:()=>denThang(c.t)},el('span',{},c.chi?vietGon(c.chi):'',el('i',{style:`--i:${i};height:${Math.round(c.chi/lon*100)}px`})),'T'+ +c.t.slice(5));
    if(c.t===th)b.setAttribute('aria-current','true');return b}));
  const l=lichThang(th,khoanThang(th)),coNgay=new Set(khoanThang(th).map(k=>k.ngay));
  $('lich').replaceChildren(...['T2','T3','T4','T5','T6','T7','CN'].map(t=>el('small',{textContent:t})),...Array.from({length:l.trong},()=>el('span')),
    ...l.ngay.map(n=>el('button',{type:'button',disabled:!coNgay.has(n.ngay),className:n.ngay===h?'nay':'',textContent:n.so,'aria-label':`Ngày ${n.so}: ${vietTien(n.chi)}`,
      style:n.chi?`--do-lon:${(.42+.58*Math.sqrt(n.chi/l.lon)).toFixed(2)}`:'',onclick:()=>{locNgay=n.ngay;locNhom=null;$('o-tim').value='';canVe.add('khoan');doiTrang('khoan')}})));
  $('nhom-ds').replaceChildren(...(tk.theoNhom.length?tk.theoNhom.map(n=>dongNhom(n,tk)):[el('p',{className:'trong',textContent:'Ghi vài khoản là biết nhóm nào tốn nhất.'})]));
}
let tinCapNhat='';
function veCai(){
  const so=Object.keys(cai.mucNhom).length;
  $('ta-muc').textContent=cai.mucChung?`Cả tháng ${vietTien(cai.mucChung)}`+(so?`, ${so} nhóm có mức riêng`:''):so?`${so} nhóm có mức riêng`:'Chưa đặt mức nào';
  $('ta-sao').textContent=lucSaoLuu?`Lần gần nhất: ${tenNgay(ngayISO(new Date(lucSaoLuu))).toLowerCase()}`:'Chưa sao lưu lần nào. Mất máy là mất sổ, nên lưu một bản ra nơi khác.';
  const t=JSON.parse(May.thongTin());
  $('ta-ban').textContent=tinCapNhat||`Đang dùng bản ${SO_BAN} (lõi ${t.tenApp})`;$('ta-dia-chi').textContent=t.diaChi;
}

/* ---- Chuyển trang, chuyển tháng, nút lùi ---- */
let doiThang=true;
function doiTrang(t,rung=true){
  if(t===trang)return $('t-'+t).scrollTo({top:0,behavior:GIAM.matches?'auto':'smooth'});
  if(rung)May.rung();
  $('t-'+trang).inert=true;trang=t;doiThang=true;
  if(t!=='cai')canVe.add(t);else{canVe.add('cai')}
  $('t-'+t).inert=false;$('t-'+t).scrollTop=0;veTrang();datGio();
}
function datGio(){
  for(const b of tatCa('#thanh [data-t]'))b.dataset.t===trang?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
  const b=$('thanh').querySelector('[aria-current]');$('gio').style.setProperty('--x',b.offsetLeft+b.offsetWidth/2-22+'px');
}
for(const b of tatCa('#thanh [data-t]'))b.onclick=()=>{if(b.dataset.t==='khoan'&&trang!=='khoan'){locNhom=locNgay=null;$('o-tim').value='';gioiHan=80}doiTrang(b.dataset.t)};
addEventListener('resize',datGio);
function denThang(th){const nay=homNay().slice(0,7);xem=th>=nay?null:th;locNhom=locNgay=null;gioiHan=80;$('o-tim').value='';doiThang=true;veHet()}
$('xem-het').onclick=()=>{locNhom=locNgay=null;canVe.add('khoan');doiTrang('khoan')};
$('xem-ke').onclick=()=>doiTrang('ke');
$('loi-meo').onclick=()=>{meoNhay();doiTrang('ke')};
$('meo-khung').onclick=()=>{meoNhay();May.rung()};
$('o-tim').oninput=()=>{gioiHan=80;veKhoan()};
$('bo-ngay').onclick=()=>{locNgay=null;doiThang=true;veKhoan()};
// Android gọi khi bấm nút lùi; trả true nghĩa là app tự xử lý, chưa thoát.
window.quayLai=()=>{const d=document.querySelector('dialog[open]');if(d){dongTo(d);return true}if(trang!=='nha'){doiTrang('nha',false);return true}return false};
function meoNhay(){const m=$('meo-khung');m.classList.remove('nhay');void m.offsetWidth;m.classList.add('nhay')}
$('meo-khung').addEventListener('animationend',e=>{if(e.target===$('meo-khung'))e.target.classList.remove('nhay')});

/* ---- Tờ kéo lên ---- */
function moTo(d){d.showModal();document.body.classList.add('nghi');May.rung()}
function dongTo(d){document.activeElement?.blur();d.close()}
for(const d of tatCa('dialog')){
  d.addEventListener('close',()=>document.body.classList.remove('nghi'));
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.dong'))dongTo(d)});
}

/* ---- Bàn phím Android nhả lại chữ vừa xoá (gặp ở bàn phím Samsung tiếng Việt) ---- */
let dangChot=false; // đang rời ô rồi vào lại để bàn phím quên chữ cũ, không phải người dùng rời ô
function chongLapChu(i){
  if(!/Android/i.test(navigator.userAgent))return;
  const xet=taoChongLap();let ghep=false,dai=0,hen;
  const vaoLai=(giaTri,tro)=>{dangChot=true;i.blur();if(giaTri!==null)i.value=giaTri;i.focus({preventScroll:true});i.setSelectionRange(tro,tro);dangChot=false};
  i.addEventListener('compositionstart',()=>{ghep=true});
  i.addEventListener('compositionend',()=>{ghep=false});
  // Chạy ở pha capture để sửa chữ xong rồi app mới đọc ô.
  i.addEventListener('input',e=>{
    clearTimeout(hen);
    const g=ghep||e.isComposing,ngan=i.value.length<dai,sua=xet(i.value,g);
    if(sua!==null)vaoLai(sua,sua.length-(i.value.length-i.selectionStart));
    // Chờ một nhịp để không cắt ngang lúc giữ phím xoá.
    else if(g&&ngan)hen=setTimeout(()=>{if(document.activeElement===i)vaoLai(null,i.selectionStart)},150);
    dai=i.value.length;
  },true);
}
for(const id of ['o-ghi','o-tim','s-tien','s-ghichu','c-chung'])chongLapChu($(id));

/* ---- Ghi mới ---- */
let chinhTay=[],lichSu=[]; // nhóm và loại người dùng tự chỉnh cho từng khoản đang gõ
const dangGo=()=>docDong($('o-ghi').value,homNay(),nhomDang(),lichSu).map((k,i)=>{
  const c=chinhTay[i]||{},loai=c.loai||k.loai;return{...k,loai,nhom:loai==='thu'?'':c.nhom||k.nhom||'khac'}});
function oChon(dang,chon){
  return nhomDang().map(n=>{const b=el('button',{type:'button',onclick:()=>chon(n.id)},hinhNhom(n.id),n.ten);b.setAttribute('aria-pressed',n.id===dang);return b});
}
function veXemTruoc(){
  const ds=dangGo();
  $('goi-y').hidden=$('nhanh').hidden=!!$('o-ghi').value.trim();
  $('nut-ghi').disabled=!ds.length||ds.some(k=>!k.tien||k.ngay>homNay());
  $('nut-ghi').textContent=ds.length>1?`Ghi ${ds.length} khoản`:'Ghi';
  $('xem-truoc').replaceChildren(...ds.map((k,i)=>{
    if(!k.tien)return el('p',{className:'nho',textContent:'Thêm số tiền, ví dụ 35k hoặc 1tr2.'});
    const chinh=x=>{chinhTay[i]={...chinhTay[i],...x};veXemTruoc()};
    const the=el('div',{className:'tam'},el('div',{className:'hang'},el('b',{textContent:(k.loai==='thu'?'+':'')+vietTien(k.tien)}),el('span',{textContent:tenNgay(k.ngay)})));
    if(ds.length>1)the.append(el('span',{textContent:k.ghiChu||'Không ghi chú'}));
    if(k.nhieuSo)the.append(el('p',{className:'loi',textContent:'Có hơn một số tiền, app lấy số đầu. Muốn ghi riêng thì ngăn bằng dấu phẩy.'}));
    if(k.ngay>homNay())the.append(el('p',{className:'loi',textContent:'Ngày này chưa tới.'}));
    if(k.loai==='chi')the.append(el('div',{className:'chon',role:'group','aria-label':'Nhóm'},...oChon(nhomDang().some(n=>n.id===k.nhom)?k.nhom:'khac',nhom=>chinh({nhom}))));
    the.append(el('button',{type:'button',className:'doi',textContent:k.loai==='thu'?'Đây là tiền ra':'Đây là tiền vào',onclick:()=>chinh({loai:k.loai==='thu'?'chi':'thu'})}));
    return the;
  }));
  for(const o of tatCa('#xem-truoc .chon')){const b=o.querySelector('[aria-pressed=true]');if(b)o.scrollLeft=b.offsetLeft-o.offsetLeft-60}
}
$('them').onclick=()=>{
  lichSu=[...kho.values()];$('o-ghi').value='';chinhTay=[];$('loi-ghi').hidden=true;
  $('nhanh').replaceChildren(...hayGhi(lichSu,6).map(g=>el('button',{type:'button',textContent:g,onclick:()=>{$('o-ghi').value=g;chinhTay=[];veXemTruoc()}})));
  veXemTruoc();moTo($('d-ghi'));$('o-ghi').focus();May.hienBanPhim();
};
$('o-ghi').oninput=()=>{if(!$('o-ghi').value.trim())chinhTay=[];$('loi-ghi').hidden=true;veXemTruoc()};
$('f-ghi').onsubmit=async e=>{
  e.preventDefault();if($('nut-ghi').disabled)return;
  // Rời ô để bộ gõ tiếng Việt chốt xong chữ rồi mới đọc.
  $('o-ghi').blur();await new Promise(r=>setTimeout(r));
  if($('nut-ghi').disabled||!$('d-ghi').open)return;
  const goc=Date.now(),ds=dangGo().map((k,i)=>({id:maMoi(),ngay:k.ngay,tien:k.tien,loai:k.loai,nhom:k.nhom,ghiChu:k.ghiChu,tao:new Date(goc+i).toISOString()}));
  try{luu(ds)}catch(x){ghiLoi(x);$('loi-ghi').textContent=CHUA_LUU;$('loi-ghi').hidden=false;return}
  $('nut-ghi').disabled=true;dongTo($('d-ghi'));May.rung();
  vuaGhi=new Set(ds.map(k=>k.id));
  const khac=ds.find(k=>k.ngay.slice(0,7)!==thangDang())?.ngay.slice(0,7),chu=ds.length>1?`Đã ghi ${ds.length} khoản`:`Đã ghi ${vietTien(ds[0].tien)}`;
  veHet();if(trang==='nha')meoNhay();
  if(khac)baoTin(`${chu} vào ${tenThang(khac).toLowerCase()}`,'Xem',()=>denThang(khac));else baoTin(chu);
};

/* ---- Sửa, xoá ---- */
let dangSua=null,loaiSua='chi',nhomSua='khac';
const baoLoi=o=>t=>{o.textContent=t;o.hidden=!t};
const loiSua=baoLoi($('loi-sua')),loiMuc=baoLoi($('loi-muc')),loiDia=baoLoi($('loi-dia'));
function veSua(){
  for(const b of $('s-loai').children)b.setAttribute('aria-pressed',b.dataset.l===loaiSua);
  $('s-nhom').hidden=loaiSua==='thu';$('s-nhom').replaceChildren(...oChon(nhomSua,id=>{nhomSua=id;veSua()}));
}
for(const b of $('s-loai').children)b.onclick=()=>{loaiSua=b.dataset.l;veSua()};
const vietLai=o=>()=>{if(dangChot)return;const t=docTien(o.value);if(t)o.value=vietTien(t)};
$('s-tien').onblur=vietLai($('s-tien'));$('c-chung').onblur=vietLai($('c-chung'));
function moSua(k){
  dangSua=k;loaiSua=k.loai;nhomSua=nhomDang().some(n=>n.id===k.nhom)?k.nhom:'khac';veSua();loiSua('');
  $('s-tien').value=vietTien(k.tien);$('s-ghichu').value=k.ghiChu||'';$('s-ngay').value=k.ngay;$('s-ngay').max=homNay();veTenNgay();
  moTo($('d-sua'));document.activeElement?.blur();
}
// Ô ngày có máy hiện tháng trước ngày sau, nên viết lại bằng chữ cho khỏi nhầm.
function veTenNgay(){const n=$('s-ngay').value;$('s-ten-ngay').textContent=n?`${tenNgay(n)} (ngày ${+n.slice(8)} tháng ${+n.slice(5,7)})`:''}
$('s-ngay').oninput=veTenNgay;
$('f-sua').onsubmit=e=>{
  e.preventDefault();document.activeElement?.blur();
  const tien=docTien($('s-tien').value),ngay=$('s-ngay').value;
  if(!tien)return loiSua('Số tiền chưa đúng. Ví dụ: 35k hoặc 1tr2.');
  if(!ngay||ngay>homNay())return loiSua('Chọn ngày từ hôm nay trở về trước.');
  try{luu([{...dangSua,tien,ngay,loai:loaiSua,nhom:loaiSua==='thu'?'':nhomSua,ghiChu:$('s-ghichu').value.trim()}])}catch(x){ghiLoi(x);return loiSua(CHUA_LUU)}
  vuaGhi=new Set([dangSua.id]);dongTo($('d-sua'));veHet();baoTin('Đã sửa');
};
$('s-xoa').onclick=()=>{
  const k=dangSua;
  try{boKhoan(k)}catch(x){ghiLoi(x);return loiSua(CHUA_LUU)}
  dongTo($('d-sua'));veHet();May.rung();
  baoTin(`Đã xoá ${k.ghiChu||'khoản'} ${vietTien(k.tien)}`,'Lấy lại',()=>{try{luu([k]);vuaGhi=new Set([k.id]);veHet();baoTin('Đã lấy lại')}catch(x){ghiLoi(x);baoTin(CHUA_LUU)}});
};

/* ---- Mức chi và nhóm ---- */
const tatGoiY={autocomplete:'off',autocorrect:'off',autocapitalize:'off',spellcheck:false,writingsuggestions:'false'};
function dongSuaNhom(n,muc){
  const ten=el('input',{...tatGoiY,value:n.ten,maxLength:40,placeholder:'Tên nhóm','aria-label':'Tên nhóm'}),m=el('input',{...tatGoiY,value:muc?vietTien(muc):'',placeholder:'Không nhắc','aria-label':'Mức tối đa của nhóm '+n.ten});
  m.onblur=vietLai(m);chongLapChu(ten);chongLapChu(m);
  const d=el('div',{className:'nh'},ten,m);d.dataset.id=n.id;
  if(n.id==='khac')ten.readOnly=true;
  else d.append(el('button',{type:'button',className:'tron','aria-label':'Bỏ nhóm '+n.ten,onclick:()=>d.remove()},hinh('x')));
  return d;
}
$('mo-muc').onclick=()=>{
  $('c-chung').value=cai.mucChung?vietTien(cai.mucChung):'';loiMuc('');
  $('c-nhom').replaceChildren(...nhomDang().map(n=>dongSuaNhom(n,cai.mucNhom[n.id])));moTo($('d-muc'));document.activeElement?.blur();$('f-muc').scrollTop=0;
};
$('c-them').onclick=()=>{const d=dongSuaNhom({id:'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),ten:''},0);$('c-nhom').append(d);d.querySelector('input').focus()};
const luuCai=moi=>{May.ghiCai('caiDat',JSON.stringify(moi));cai=moi};
$('f-muc').onsubmit=e=>{
  e.preventDefault();document.activeElement?.blur();
  const doc=o=>{const v=o.value.trim();if(!v)return 0;const t=docTien(v);if(!t)throw 0;return t};
  let moi;
  try{
    moi={mucChung:doc($('c-chung')),mucNhom:{},nhom:[]};
    for(const d of $('c-nhom').children){const [t,m]=d.querySelectorAll('input'),ten=t.value.trim();if(!ten)continue;
      moi.nhom.push({id:d.dataset.id,ten});const v=doc(m);if(v)moi.mucNhom[d.dataset.id]=v}
  }catch{return loiMuc('Có mức tiền chưa đúng. Ví dụ: 8tr hoặc 500k, hoặc để trống.')}
  if(new Set(moi.nhom.map(n=>n.ten.toLowerCase())).size!==moi.nhom.length)return loiMuc('Có hai nhóm trùng tên.');
  try{luuCai(moi)}catch(x){ghiLoi(x);return loiMuc(CHUA_LUU)}
  dongTo($('d-muc'));veHet();baoTin('Đã lưu mức chi và nhóm');
};

/* ---- Sao lưu, khôi phục, Excel ---- */
const raGoc64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
const conTatCa=()=>[...kho.values()].sort(moiTruoc);
$('sao-luu').onclick=()=>{const luc=new Date().toISOString();May.luuFile('sao-luu',`so-chi-tieu-${homNay()}.json`,'application/json',raGoc64(new TextEncoder().encode(raSaoLuu(conTatCa(),cai,luc))))};
$('tai-excel').onclick=()=>{if(!kho.size)return baoTin('Sổ chưa có khoản nào để tải.');May.luuFile('excel',`so-chi-tieu-${homNay()}.xlsx`,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',raGoc64(raXlsx(conTatCa(),nhomDang())))};
function khoiPhuc(){May.moFile()}
$('khoi-phuc').onclick=khoiPhuc;
function nhanFile(chu){
  let d;try{d=docSaoLuu(chu)}catch(x){return baoTin(x.message)}
  const moi=d.khoan.filter(k=>!kho.has(k.id)),trung=d.khoan.length-moi.length;
  try{
    if(moi.length)luu(moi);
    // Máy chưa đặt gì thì lấy mức chi và nhóm trong file; đã đặt rồi thì giữ của máy, chỉ thêm nhóm còn thiếu.
    if(!cai.nhom.length&&!cai.mucChung&&d.caiDat.nhom.length)luuCai(d.caiDat);
    else{const thieu=d.caiDat.nhom.filter(n=>!nhomDang().some(c=>c.id===n.id)&&moi.some(k=>k.nhom===n.id));if(thieu.length)luuCai({...cai,nhom:[...nhomDang(),...thieu]})}
  }catch(x){ghiLoi(x);return baoTin(CHUA_LUU)}
  denThang(homNay().slice(0,7));meoNhay();
  baoTin(`Đã thêm ${moi.length} khoản`+(trung?`, ${trung} khoản đã có sẵn`:'')+(d.hong?`, bỏ ${d.hong} dòng hỏng`:''));
}

/* ---- Cập nhật và báo lỗi ---- */
$('cap-nhat').onclick=()=>{tinCapNhat='Đang kiểm tra';veCai();May.kiemTra()};
$('gui-loi').onclick=()=>May.guiLoi();
$('dia-chi').onclick=()=>{$('o-dia').value=JSON.parse(May.thongTin()).diaChi;loiDia('');moTo($('d-dia'));document.activeElement?.blur()};
$('f-dia').onsubmit=e=>{e.preventDefault();if(!May.datDiaChi($('o-dia').value.trim()))return loiDia('Địa chỉ phải bắt đầu bằng https://');dongTo($('d-dia'));veCai();baoTin('Đã lưu địa chỉ')};
function nhanCapNhat(c){
  const ghi=c.ghiChu?` (${c.ghiChu})`:'';
  tinCapNhat={moi:`Bản ${SO_BAN} đang là mới nhất`,tai:`Đã tải bản ${c.so}${ghi}. Mở lại app là dùng.`,loi:`Đã có bản ${c.so} nhưng phải cài lại app`,mang:'Chưa nối được nơi nhận bản mới. App vẫn dùng bình thường.',sai:'Bản trên mạng không đúng chữ ký nên app không nhận.'}[c.tt]||'';
  if(trang==='cai')veCai();
  if(c.tt==='tai')baoTin('Có bản mới'+ghi,'Dùng ngay',()=>May.moLai());
  if(c.tt==='loi')baoTin('Có bản cài mới'+ghi,'Tải về',()=>May.taiApp());
}
function ghiLoi(x){try{May.ghiLoi(String(x?.stack||x?.message||x).slice(0,1500))}catch{}}
addEventListener('error',e=>ghiLoi(e.error||e.message));addEventListener('unhandledrejection',e=>ghiLoi(e.reason));
window.tuMay=(ten,d)=>{
  if(ten==='le'){for(const k of ['tren','duoi'])document.documentElement.style.setProperty('--'+k,d[k]+'px')}
  else if(ten==='tep'){if(d.loi)baoTin(d.loi);else nhanFile(d.chu)}
  else if(ten==='luu'){if(!d.duoc)return baoTin('Chưa lưu được file. Thử chọn chỗ khác.');if(d.viec==='sao-luu'){lucSaoLuu=new Date().toISOString();May.ghiCai('lucSaoLuu',lucSaoLuu);if(trang==='cai')veCai()}baoTin('Đã lưu file')}
  else if(ten==='capnhat')nhanCapNhat(d);
};

/* ---- Còn lại ---- */
let hetTin;
function baoTin(chu,nut,viec){
  const o=$('tin');clearTimeout(hetTin);const [s,b]=o.children;s.textContent=chu;b.hidden=!nut;b.textContent=nut||'';b.onclick=()=>{o.hidden=true;viec?.()};
  o.hidden=true;void o.offsetWidth;o.hidden=false;hetTin=setTimeout(()=>{o.hidden=true},nut?9000:3500);
}
let ngayVe=homNay();
// Để app mở qua đêm thì tự sang ngày, sang tháng mới.
const sangNgay=()=>{if(homNay()!==ngayVe){ngayVe=homNay();veHet()}};
document.addEventListener('visibilitychange',sangNgay);setInterval(sangNgay,60000);

tuMay('le',{tren:0,duoi:0,...JSON.parse(May.le())});docKho();datGio();veHet();
// Báo phần Android là bản này mở được. Bản mới mà không báo thì app tự quay về bản cũ.
setTimeout(()=>May.xong(SO_BAN));
