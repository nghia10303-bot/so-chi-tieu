// Lõi tính toán: không đụng giao diện, không đụng nơi lưu.
export const NHOM_MAC_DINH=[
  {id:'an-uong',ten:'Ăn uống'},{id:'di-lai',ten:'Đi lại'},{id:'nha-cua',ten:'Nhà cửa'},{id:'mua-sam',ten:'Mua sắm'},
  {id:'giai-tri',ten:'Giải trí'},{id:'suc-khoe',ten:'Sức khoẻ'},{id:'khac',ten:'Khác'}];
const TU_KHOA={
  'an-uong':'cà phê|cafe|cf|coffee|cơm|phở|bún|bánh|mì|cháo|xôi|lẩu|nướng|gà|bò|heo|cá|rau|trái cây|chợ|siêu thị|trà|trà sữa|trà đá|sữa|nước|bia|rượu|nhậu|ăn|ăn sáng|ăn trưa|ăn tối|ăn vặt|ăn uống|đồ ăn|kem|chè|pizza|kfc|highlands|grab food|grabfood|shopee food|shopeefood|highland|gạo|trứng|thịt|quán',
  'di-lai':'xăng|đổ xăng|grab|be|taxi|xe|xe ôm|gửi xe|giữ xe|sửa xe|rửa xe|thay nhớt|bảo hiểm xe|vé xe|vé máy bay|vé tàu|xe buýt|xe bus|cầu đường|phí đường|đậu xe|xanh sm',
  'nha-cua':'nhà|tiền nhà|thuê nhà|điện|tiền điện|tiền nước|nước sinh hoạt|wifi|internet|mạng|gas|ga|rác|chung cư|giặt|giặt ủi|sửa nhà|nội thất|bột giặt|nước rửa chén',
  'mua-sam':'mua|áo|quần|giày|dép|túi|váy|đồ|shopee|lazada|tiki|tiktok shop|mỹ phẩm|son|kem chống nắng|điện thoại|máy tính|laptop|tai nghe|sạc|quà|sách',
  'giai-tri':'phim|xem phim|netflix|spotify|youtube|game|steam|karaoke|du lịch|khách sạn|vé|nhạc|concert|chơi|bar',
  'suc-khoe':'thuốc|thuốc cảm|bác sĩ|khám|khám bệnh|nha khoa|răng|bệnh viện|gym|phòng gym|vitamin|thể dục|yoga|bảo hiểm y tế|xét nghiệm'};
const TU_THU=['lương','thưởng','thu nhập','tiền lãi','hoàn tiền','bán đồ','được cho','được tặng','được lì xì'];
const TU_KHONG_THU=['trả lương','phát lương','ứng lương','lương thực','thưởng thức'];

// Giữ nguyên độ dài chuỗi (kể cả biểu tượng cảm xúc) vì phần cắt ghi chú dựa vào vị trí.
const boDau=s=>[...s].map(c=>c.length>1?c:c==='đ'?'d':c==='Đ'?'D':c.normalize('NFD')[0]).join('');
const chuan=s=>s.normalize('NFC').toLowerCase();
const tuHoa=s=>' '+s.replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
// Gõ có dấu thì so có dấu (để "sữa" khác "sửa"); gõ không dấu thì so không dấu.
function boKhop(s){
  const a=tuHoa(chuan(s)),b=boDau(a),coDau=a!==b;
  return tu=>{tu=chuan(tu);
    if(a.includes(' '+tu+' '))return true;
    return (!coDau||tu.includes(' '))&&b.includes(' '+boDau(tu)+' ');};
}

const so2=n=>String(n).padStart(2,'0');
export const ngayISO=d=>d.getFullYear()+'-'+so2(d.getMonth()+1)+'-'+so2(d.getDate());
const taoNgay=(y,m,d)=>{const x=new Date(y,m-1,d);return x.getMonth()===m-1&&x.getDate()===d?ngayISO(x):null};
const tach=iso=>iso.split('-').map(Number);
const congNgay=(iso,n)=>{const [y,m,d]=tach(iso);return ngayISO(new Date(y,m-1,d+n))};
export const congThang=(th,n)=>{const [y,m]=tach(th);return ngayISO(new Date(y,m-1+n,1)).slice(0,7)};

const DON_VI={ty:1e9,trieu:1e6,tr:1e6,tram:1e5,nghin:1e3,ngan:1e3,ng:1e3,n:1e3,k:1e3,vnd:1,d:1};
const RE_TIEN=/(?<![a-z0-9.,/])(\d+(?:[.,]\d+)*)(?:\s*(ty|trieu|tr|tram|nghin|ngan|ng|n|k|vnd|d)(\d{1,3})?(?![a-z0-9])(\s*ruoi(?![a-z]))?)?/g;
function docSo(chuoi,dv){
  const p=chuoi.split(/[.,]/),nhomBa=p.length>1&&p.slice(1).every(x=>x.length===3);
  if(nhomBa&&(p.length>2||!dv||DON_VI[dv]<=1000))return Number(p.join(''));
  return Number(p[0]+(p.length>1?'.'+p.slice(1).join(''):''));
}
// Trả về {tien, nhieuSo, doan:[[đầu,cuối]]} với s đã bỏ dấu, viết thường.
function timTien(s){
  const co=[],tran=[];
  for(const m of s.matchAll(RE_TIEN)){
    const dau=m.index,cuoi=dau+m[0].length,dv=m[2];
    if(!dv){
      if(/^[a-z/]/.test(s.slice(cuoi)))continue;
      const truoc=co.at(-1);
      // "1 triệu 2" ở cuối câu nghĩa là 1,2 triệu
      if(truoc&&truoc.u===1e6&&/^\d$/.test(m[1])&&/^\s+$/.test(s.slice(truoc.cuoi,dau))&&!s.slice(cuoi).trim()){truoc.tien+=Number(m[1])*1e5;truoc.cuoi=cuoi;continue}
      const v=docSo(m[1]);tran.push({tien:v<1000?v*1000:v,dau,cuoi});continue;
    }
    const u=DON_VI[dv];let tien=docSo(m[1],dv)*u;
    if(m[3]&&u>1)tien+=Number(m[3])*u/10**m[3].length;
    if(m[4])tien+=u/2;
    const truoc=co.at(-1);
    // "1 triệu 200 nghìn"
    if(truoc&&truoc.u>=1e6&&u<truoc.u&&u>1&&/^\s*$/.test(s.slice(truoc.cuoi,dau))){truoc.tien+=tien;truoc.cuoi=cuoi;continue}
    co.push({tien,u,dau,cuoi});
  }
  const chon=co[0]||tran.sort((a,b)=>b.tien-a.tien)[0];
  if(!chon)return{tien:0,nhieuSo:false,doan:[]};
  const tien=Math.round(chon.tien);
  return{tien:tien>0&&tien<1e12?tien:0,nhieuSo:co.length>1,doan:[[chon.dau,chon.cuoi]]};
}
export const docTien=s=>timTien(boDau(chuan(s))).tien;

function timNgay(goc,s,homNay){
  let m=/(?<![a-z])(hom|sang|trua|chieu|toi|dem) (qua|kia|nay)(?![a-z])/.exec(s);
  if(m&&(m[1]==='hom'||m[2]==='qua')&&goc.slice(m.index,m.index+m[0].length).endsWith(m[2]))
    return{ngay:congNgay(homNay,{qua:-1,kia:-2,nay:0}[m[2]]),doan:[m.index,m.index+m[0].length]};
  const [Y,M]=tach(homNay);
  m=/(?<![\d.,/])(?:ngay\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d/])/.exec(s);
  if(m){
    let n=taoNgay(m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):Y,+m[2],+m[1]);
    if(n&&!m[3]&&n>homNay)n=taoNgay(Y-1,+m[2],+m[1]);
    if(n)return{ngay:n,doan:[m.index,m.index+m[0].length]};
  }
  m=/(?<![a-z]|\d\s)ngay\s+(\d{1,2})(?![\d/.,a-z])/.exec(s);
  if(m){
    let n=taoNgay(Y,M,+m[1]);
    if(!n||n>homNay){const [y,t]=tach(congThang(homNay.slice(0,7),-1));n=taoNgay(y,t,+m[1])}
    if(n)return{ngay:n,doan:[m.index,m.index+m[0].length]};
  }
  return null;
}

function doanNhom(ghiChu,nhom,lichSu){
  const co=new Set(nhom.map(n=>n.id)),gc=chuan(ghiChu).trim();
  if(gc){
    const cu=lichSu.filter(k=>k.loai==='chi'&&co.has(k.nhom)&&chuan(k.ghiChu||'')===gc).sort((a,b)=>(a.tao||'')<(b.tao||'')?1:-1)[0];
    if(cu)return cu.nhom;
  }
  const khop=boKhop(ghiChu);
  const macDinh=new Map(NHOM_MAC_DINH.map(n=>[n.id,n.ten]));
  const rieng=nhom.find(n=>n.id!=='khac'&&macDinh.get(n.id)!==n.ten&&khop(n.ten));
  if(rieng)return rieng.id;
  let hay='khac',dai=0;
  for(const [id,ds] of Object.entries(TU_KHOA))for(const tu of ds.split('|'))
    if(tu.length>dai&&khop(tu)){hay=id;dai=tu.length}
  return co.has(hay)?hay:'khac';
}

function docMot(cau,homNay,nhom,lichSu){
  const goc=chuan(cau),s=boDau(goc),cauNfc=cau.normalize('NFC');
  const ng=timNgay(goc,s,homNay);
  const xoa=(t,[a,b])=>t.slice(0,a)+' '.repeat(b-a)+t.slice(b);
  const t=timTien(ng?xoa(s,ng.doan):s);
  let gc=cauNfc;if(ng)gc=xoa(gc,ng.doan);
  for(const d of t.doan)gc=xoa(gc,d);
  const dau=/^\s*([+-])/.exec(cau)?.[1];
  gc=gc.replace(/\s+/g,' ').replace(/^[\s+\-:=,.;]+|[\s+\-:=,.;]+$/g,'');
  const khop=boKhop(gc);
  const thu=dau==='+'||(dau!=='-'&&TU_THU.some(khop)&&!TU_KHONG_THU.some(khop));
  return{tien:t.tien,nhieuSo:t.nhieuSo,ngay:ng?ng.ngay:homNay,coNgay:!!ng,ghiChu:gc.slice(0,200),loai:thu?'thu':'chi',nhom:thu?'':doanNhom(gc,nhom,lichSu)};
}
// Một dòng gõ tự do thành danh sách khoản. Khoản chưa rõ số tiền có tien = 0.
export function docDong(cau,homNay,nhom,lichSu){
  if(!cau.trim())return[];
  const doc=c=>docMot(c,homNay,nhom,lichSu);
  const phan=cau.split(/[;\n]|,(?!\d)/).filter(x=>x.trim());
  if(phan.length>1){
    const ds=phan.map(doc);
    if(ds.every(k=>k.tien)){
      let ngay=null;
      for(const k of ds){if(k.coNgay)ngay=k.ngay;else if(ngay)k.ngay=ngay}
      return ds;
    }
  }
  return[doc(cau)];
}

const cong=(ds,loai)=>ds.reduce((t,k)=>t+(k.loai===loai?k.tien:0),0);
export function tongKet({thang,homNay,khoan,truoc,nhom,caiDat}){
  const dangChay=thang===homNay.slice(0,7),cuoiThang=congNgay(homNay,1).slice(0,7)!==thang;
  const cungKy=dangChay&&!cuoiThang?truoc.filter(k=>k.ngay.slice(8)<=homNay.slice(8)):truoc;
  const co=new Set(nhom.map(n=>n.id)),muc=caiDat.mucNhom||{},gom=new Map();
  for(const k of khoan)if(k.loai==='chi'){const id=co.has(k.nhom)?k.nhom:'khac';gom.set(id,(gom.get(id)||0)+k.tien)}
  const chi=cong(khoan,'chi'),thu=cong(khoan,'thu');
  return{chi,thu,du:thu-chi,dangChay,truocCungKy:cong(cungKy,'chi'),truocCa:cong(truoc,'chi'),
    theoNhom:nhom.map(n=>({...n,chi:gom.get(n.id)||0,muc:muc[n.id]||0})).filter(n=>n.chi||n.muc).sort((a,b)=>b.chi-a.chi)};
}
export const mucDo=(chi,muc)=>!muc?'':chi>muc?'vuot':chi>=muc*.8?'gan':'on';

export const vietTien=n=>(n<0?'-':'')+String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g,'.')+'đ';
export function vietGon(n){
  const g=(v,d)=>String(Number(v.toFixed(d))).replace('.',',');
  return n>=1e9?g(n/1e9,2)+' tỷ':n>=1e6?g(n/1e6,n>=1e7?1:2)+'tr':n>=1e3?g(n/1e3,0)+'k':String(n);
}
// Gói nhiều phần thành một file zip không nén (file .xlsx là một file zip).
function goiZip(phan){
  const ma=new TextEncoder(),khuc=[],muc=[];let cho=0;
  const crc=u=>{let c=-1;for(const x of u){c^=x;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xedb88320:0)}return~c>>>0};
  const ghi=(co,...v)=>{const u=new Uint8Array(v.reduce((t,[n])=>t+n,0)),d=new DataView(u.buffer);let i=0;for(const [n,x] of v){n===2?d.setUint16(i,x,true):d.setUint32(i,x,true);i+=n}co.push(u);return u.length};
  for(const [ten,chu] of Object.entries(phan)){
    const t=ma.encode(ten),u=ma.encode(chu),chung=[[2,20],[2,0x800],[2,0],[2,0],[2,0x21],[4,crc(u)],[4,u.length],[4,u.length],[2,t.length],[2,0]];
    ghi(muc,[4,0x02014b50],[2,20],...chung,[2,0],[2,0],[2,0],[4,0],[4,cho]);muc.push(t);
    cho+=ghi(khuc,[4,0x04034b50],...chung)+t.length+u.length;khuc.push(t,u);
  }
  const dai=muc.reduce((n,u)=>n+u.length,0),so=Object.keys(phan).length;
  ghi(muc,[4,0x06054b50],[2,0],[2,0],[2,so],[2,so],[4,dai],[4,cho],[2,0]);
  const het=[...khuc,...muc],ra=new Uint8Array(cho+dai+22);let i=0;for(const u of het){ra.set(u,i);i+=u.length}
  return ra;
}
export function raXlsx(khoan,nhom){
  const ten=new Map(nhom.map(n=>[n.id,n.ten])),dau='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const NS='http://schemas.openxmlformats.org/',SS=NS+'spreadsheetml/2006/main',QH=NS+'officeDocument/2006/relationships',GOI=NS+'package/2006/';
  const sach=v=>String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const chu=(o,v,kieu=0)=>`<c r="${o}" s="${kieu}" t="inlineStr"><is><t xml:space="preserve">${sach(v)}</t></is></c>`;
  const so=(o,v,kieu)=>`<c r="${o}" s="${kieu}"><v>${v}</v></c>`;
  const ngay=d=>Date.parse(d+'T00:00:00Z')/864e5+25569; // Excel đếm ngày từ 30/12/1899
  const dong=[...khoan].sort((a,b)=>a.ngay<b.ngay?-1:a.ngay>b.ngay?1:0).map((k,i)=>{const r=i+2,thu=k.loai==='thu';
    return `<row r="${r}">${so('A'+r,ngay(k.ngay),2)}${chu('B'+r,thu?'Thu':'Chi')}${chu('C'+r,thu?'':ten.get(k.nhom)||'Khác')}${so('D'+r,k.tien,3)}${chu('E'+r,k.ghiChu||'')}</row>`});
  const tieuDe=['Ngày','Loại','Nhóm','Số tiền','Ghi chú'].map((t,i)=>chu('ABCDE'[i]+1,t,1)).join('');
  const rong=[12,8,18,16,40].map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('');
  const loai='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  return goiZip({
    '[Content_Types].xml':`${dau}<Types xmlns="${GOI}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${loai}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${loai}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${loai}styles+xml"/></Types>`,
    '_rels/.rels':`${dau}<Relationships xmlns="${GOI}relationships"><Relationship Id="rId1" Type="${QH}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml':`${dau}<workbook xmlns="${SS}" xmlns:r="${QH}"><bookViews><workbookView/></bookViews><sheets><sheet name="Sổ chi tiêu" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels':`${dau}<Relationships xmlns="${GOI}relationships"><Relationship Id="rId1" Type="${QH}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${QH}/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml':`${dau}<styleSheet xmlns="${SS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    'xl/worksheets/sheet1.xml':`${dau}<worksheet xmlns="${SS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${rong}</cols><sheetData><row r="1">${tieuDe}</row>${dong.join('')}</sheetData><autoFilter ref="A1:E${dong.length+1}"/></worksheet>`,
  });
}

// Bàn phím Samsung tiếng Việt vẫn nhớ chữ vừa xoá và chèn lại nó cùng phím kế tiếp ("100" + k thành "100pkk").
// Trả về hàm nhận nội dung ô sau mỗi lần gõ; gặp chữ bị nhả lại thì trả nội dung đúng, còn lại trả null.
export function taoChongLap(){
  let cu='',daXoa='';
  return(moi,dangGhep)=>{
    const truoc=cu;cu=moi;
    if(!dangGhep){daXoa='';return null}
    let a=0;while(a<truoc.length&&a<moi.length&&truoc[a]===moi[a])a++;
    let b=0;while(b<truoc.length-a&&b<moi.length-a&&truoc.at(-1-b)===moi.at(-1-b))b++;
    const bo=truoc.slice(a,truoc.length-b),them=moi.slice(a,moi.length-b);
    if(bo&&!them){daXoa=bo+daXoa;return null}
    const lap=!bo&&daXoa&&them.length===daXoa.length+1&&them.startsWith(daXoa);
    daXoa='';
    if(!lap)return null;
    return cu=moi.slice(0,a)+them.at(-1)+moi.slice(moi.length-b);
  };
}

// Mặt mèo theo tình hình tháng. ti = phần đã tiêu so với mức chi cả tháng, chưa đặt mức thì so với tiền vào.
export function tamTrang({chi,thu,soKhoan,mucChung,theoNhom}){
  const moc=mucChung||thu,ti=moc?chi/moc:null,so=mucChung?'mức chi':'tiền vào';
  if(!soKhoan)return{mat:'ngu',ti,so,loi:'Sổ tháng này còn trống'};
  const vuot=theoNhom.filter(n=>mucDo(n.chi,n.muc)==='vuot').sort((a,b)=>(b.chi-b.muc)-(a.chi-a.muc))[0];
  const gan=theoNhom.filter(n=>mucDo(n.chi,n.muc)==='gan').sort((a,b)=>b.chi/b.muc-a.chi/a.muc)[0];
  if(moc&&chi>moc)return{mat:'hoang',ti,so,loi:`Vượt ${so} ${vietTien(chi-moc)}`};
  if(vuot)return{mat:'hoang',ti,so,loi:`${vuot.ten} vượt ${vietTien(vuot.chi-vuot.muc)}`};
  if(moc&&chi>=moc*.8)return{mat:'lo',ti,so,loi:`Chỉ còn ${vietTien(moc-chi)}`};
  if(gan)return{mat:'lo',ti,so,loi:`${gan.ten} chỉ còn ${vietTien(gan.muc-gan.chi)}`};
  return{mat:'vui',ti,so,loi:moc?`Còn ${vietTien(moc-chi)}`:'Đang ghi đều'};
}

export const raSaoLuu=(khoan,caiDat,luc)=>JSON.stringify({app:'so-chi-tieu',ban:1,luc,khoan,caiDat});
export function docSaoLuu(chu){
  let d;try{d=JSON.parse(chu)}catch{}
  if(d?.app!=='so-chi-tieu'||!Array.isArray(d.khoan))throw Error('File này không phải bản sao lưu của Sổ chi tiêu.');
  const tienOk=t=>Number.isInteger(t)&&t>0&&t<1e12,chuOk=(s,n)=>typeof s==='string'&&s.length<=n;
  const khoan=[];let hong=0;
  for(const k of d.khoan){
    const n=/^(\d{4})-(\d\d)-(\d\d)$/.exec(k?.ngay);
    if(!n||!taoNgay(+n[1],+n[2],+n[3])||!tienOk(k.tien)||!['chi','thu'].includes(k.loai)||!k.id||!chuOk(k.id,80)){hong++;continue}
    khoan.push({id:k.id,ngay:k.ngay,tien:k.tien,loai:k.loai,nhom:chuOk(k.nhom,80)?k.nhom:'',ghiChu:chuOk(k.ghiChu,400)?k.ghiChu:'',tao:chuOk(k.tao,40)?k.tao:''});
  }
  const c=d.caiDat||{},nhom=(Array.isArray(c.nhom)?c.nhom:[]).filter(n=>n&&n.id&&chuOk(n.id,80)&&n.ten&&chuOk(n.ten,40)).map(n=>({id:n.id,ten:n.ten}));
  if(nhom.length&&!nhom.some(n=>n.id==='khac'))nhom.push({id:'khac',ten:'Khác'});
  return{khoan,hong,caiDat:{mucChung:tienOk(c.mucChung)?c.mucChung:0,mucNhom:Object.fromEntries(Object.entries(c.mucNhom||{}).filter(([,v])=>tienOk(v))),nhom}};
}

// trong = số ô trống trước ngày 1 (tuần bắt đầu từ thứ hai).
export function lichThang(thang,khoan){
  const [y,m]=tach(thang),chi=new Map();
  for(const k of khoan)if(k.loai==='chi')chi.set(k.ngay,(chi.get(k.ngay)||0)+k.tien);
  const ngay=Array.from({length:new Date(y,m,0).getDate()},(_,i)=>{const n=`${thang}-${so2(i+1)}`;return{ngay:n,so:i+1,chi:chi.get(n)||0}});
  return{trong:(new Date(y,m-1,1).getDay()+6)%7,ngay,lon:Math.max(0,...ngay.map(n=>n.chi))};
}

// Viết ngắn mà đọc lại vẫn đúng số: 35k, 2tr1, 1.250.000
const vietNgan=t=>t>=1e6&&t%1e5===0?Math.floor(t/1e6)+"tr"+(t%1e6/1e5||""):t<1e6&&t%1000===0?t/1000+"k":vietTien(t).slice(0,-1);
// Câu ghi sẵn cho những khoản hay lặp lại, dùng số tiền của lần gần nhất.
export function hayGhi(khoan,toiDa){
  const gom=new Map();
  for(const k of khoan){const g=(k.ghiChu||'').trim();if(!g||k.loai!=='chi'||/\d|[,;\n]/.test(g))continue;
    const c=gom.get(chuan(g));if(!c)gom.set(chuan(g),{lan:1,k});else{c.lan++;if((k.tao||'')>(c.k.tao||''))c.k=k}}
  return[...gom.values()].sort((a,b)=>b.lan-a.lan||((a.k.tao||'')<(b.k.tao||'')?1:-1)).slice(0,toiDa)
    .map(({k})=>`${k.ghiChu.trim()} ${vietNgan(k.tien)}`);
}
