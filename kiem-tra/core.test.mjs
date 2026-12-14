import {crc32} from 'node:zlib';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../web/core.mjs';
const D='2026-12-14';
const p=(s,ls=[])=>C.docDong(s,D,C.NHOM_MAC_DINH,ls);
const one=s=>{const r=p(s);assert.equal(r.length,1,s);return r[0]};

test('đọc số tiền theo cách người Việt hay gõ',()=>{
  for(const [s,v] of [['cà phê 35k',35000],['35k cà phê',35000],['nhà 1tr2',1200000],['giày 1tr250',1250000],['áo 1,5tr',1500000],['áo 1.5tr',1500000],
    ['thuê nhà 4 triệu',4000000],['thuê nhà 4 triệu rưỡi',4500000],['điện 350 nghìn',350000],['điện 350 ngàn',350000],['gửi xe 5000',5000],['gửi xe 5.000đ',5000],
    ['tủ lạnh 12.500.000',12500000],['tủ lạnh 12,500,000 vnd',12500000],['bún bò 45',45000],['trà 25K',25000],['ghế 1 triệu 200 nghìn',1200000],['trà 35k5',35500],
    ['xe 1 triệu 2 trăm',1200000],['xe 1 triệu 2',1200000],['vé 1.200k',1200000],['kẹo 500đ',500],['3 củ khoai 20k',20000],['2 ly cà phê 70k',70000],['xăng 95 80k',80000],['cơm 120 2 người',120000],['mua 2kg cam 90k',90000],['ăn 5 trăm',500000]])
    assert.equal(one(s).tien,v,s);
});
test('không có số tiền hoặc bằng 0 thì không nhận',()=>{
  for(const s of ['','cà phê','hôm qua cà phê','cà phê 0k','cà phê 12/12'])assert.ok(p(s).every(x=>!x.tien),s);
});
test('ghi chú bỏ số tiền và ngày, giữ phần còn lại',()=>{
  assert.equal(one('cà phê 35k').ghiChu,'cà phê');
  assert.equal(one('2 ly cà phê 70k').ghiChu,'2 ly cà phê');
  assert.equal(one('hôm qua bún bò 45k').ghiChu,'bún bò');
  assert.equal(one('35k').ghiChu,'');
  assert.equal(one('🍜 bún bò 45k ngon').ghiChu,'🍜 bún bò ngon');
});
test('đọc ngày',()=>{
  for(const [s,d] of [['cơm 30k','2026-12-14'],['hôm qua cơm 30k','2026-12-13'],['cơm 30k hom kia','2026-12-12'],['cơm 30k 12/12','2026-12-12'],['cơm 30k 25/12','2025-12-25'],
    ['cơm 30k 3/2/2026','2026-02-03'],['ngày 5 cơm 30k','2026-12-05'],['ngày 20 cơm 30k','2026-11-20'],['cơm 30k 31/2','2026-12-14']])
    assert.equal(one(s).ngay,d,s);
  assert.equal(C.docDong('hôm qua cơm 30k','2026-01-01',C.NHOM_MAC_DINH,[])[0].ngay,'2025-12-31');
});
test('đoán nhóm, có dấu và không dấu',()=>{
  for(const [s,n] of [['cà phê 35k','an-uong'],['ca phe 35k','an-uong'],['đổ xăng 80k','di-lai'],['grab 40k','di-lai'],['grab food 60k','an-uong'],['tiền điện 400k','nha-cua'],
    ['mua áo 300k','mua-sam'],['sửa xe 200k','di-lai'],['sữa 30k','an-uong'],['netflix 180k','giai-tri'],['thuốc cảm 50k','suc-khoe'],['xyz 50k','khac'],['điện thoại 5tr','mua-sam']])
    assert.equal(one(s).nhom,n,s);
});
test('nhớ nhóm người dùng đã sửa cho cùng ghi chú',()=>{
  const ls=[{ghiChu:'Cà phê',nhom:'giai-tri',loai:'chi',tao:'2'},{ghiChu:'cà phê',nhom:'an-uong',loai:'chi',tao:'1'}];
  assert.equal(p('cà phê 35k',ls)[0].nhom,'giai-tri');
});
test('nhóm tự thêm được nhận theo tên; nhóm đã bỏ thì về Khác',()=>{
  const nh=[...C.NHOM_MAC_DINH.filter(n=>n.id!=='an-uong'),{id:'x1',ten:'Mèo'}];
  assert.equal(C.docDong('hạt cho mèo 90k',D,nh,[])[0].nhom,'x1');
  assert.equal(C.docDong('cà phê 90k',D,nh,[])[0].nhom,'khac');
});
test('thu và chi',()=>{
  for(const [s,l] of [['lương 15tr','thu'],['+500k','thu'],['+ 2tr bán đồ cũ','thu'],['thưởng tết 5tr','thu'],['cà phê 35k','chi'],['trả lương cô giúp việc 2tr','chi'],['- lương 2tr','chi']])
    assert.equal(one(s).loai,l,s);
});
test('nhiều khoản cách nhau bằng dấu phẩy',()=>{
  const r=p('cơm 35k, trà đá 5k');
  assert.deepEqual(r.map(x=>[x.ghiChu,x.tien]),[['cơm',35000],['trà đá',5000]]);
  const q=p('hôm qua cơm 35k, trà 5k');assert.deepEqual(q.map(x=>x.ngay),['2026-12-13','2026-12-13']);
  assert.equal(one('cơm, canh, cá 90k').tien,90000);
  assert.equal(one('cơm 35k cà phê 20k').nhieuSo,true);
  assert.equal(one('cơm 35k').nhieuSo,false);
});
const K=(ngay,tien,nhom='an-uong',loai='chi')=>({ngay,tien,nhom,loai,ghiChu:'',tao:ngay});
test('tổng kết tháng đang chạy so với cùng số ngày tháng trước',()=>{
  const t=C.tongKet({thang:'2026-12',homNay:D,khoan:[K('2026-12-01',100),K('2026-12-14',50,'di-lai'),K('2026-12-02',1000,'','thu')],
    truoc:[K('2026-11-10',100),K('2026-11-20',900)],nhom:C.NHOM_MAC_DINH,caiDat:{}});
  assert.equal(t.chi,150);assert.equal(t.thu,1000);assert.equal(t.du,850);
  assert.equal(t.truocCungKy,100);assert.equal(t.truocCa,1000);assert.equal(t.dangChay,true);
  assert.deepEqual(t.theoNhom.map(n=>[n.id,n.chi]),[['an-uong',100],['di-lai',50]]);
});
test('tháng cũ so với cả tháng trước; ngày 31 không bỏ sót',()=>{
  const t=C.tongKet({thang:'2026-11',homNay:D,khoan:[],truoc:[K('2026-10-31',70)],nhom:C.NHOM_MAC_DINH,caiDat:{}});
  assert.equal(t.truocCungKy,70);assert.equal(t.dangChay,false);
});
test('nhóm đã bỏ gộp vào Khác; nhóm có mức vẫn hiện dù chưa chi',()=>{
  const t=C.tongKet({thang:'2026-12',homNay:D,khoan:[K('2026-12-01',10,'da-bo'),K('2026-12-01',5,'khac')],truoc:[],nhom:C.NHOM_MAC_DINH,caiDat:{mucNhom:{'di-lai':500}}});
  assert.deepEqual(t.theoNhom.map(n=>[n.id,n.chi,n.muc]),[['khac',15,0],['di-lai',0,500]]);
});
test('mức chi',()=>{
  assert.equal(C.mucDo(79,100),'on');assert.equal(C.mucDo(80,100),'gan');assert.equal(C.mucDo(100,100),'gan');assert.equal(C.mucDo(101,100),'vuot');assert.equal(C.mucDo(999,0),'');
});
test('cộng trừ tháng và viết tiền',()=>{
  assert.equal(C.congThang('2026-01',-1),'2025-12');assert.equal(C.congThang('2026-12',1),'2027-01');
  assert.equal(C.vietTien(1234567),'1.234.567đ');assert.equal(C.vietGon(1250000),'1,25tr');assert.equal(C.vietGon(35000),'35k');
  assert.equal(C.docTien('1tr2'),1200000);assert.equal(C.docTien(''),0);assert.equal(C.docTien('1.200.000đ'),1200000);
});
// Đọc lại file zip không nén để xem từng phần bên trong.
const moZip=u=>{const d=new DataView(u.buffer,u.byteOffset,u.length),ra={};let i=0;
  while(d.getUint32(i,true)===0x04034b50){const n=d.getUint32(i+18,true),t=d.getUint16(i+26,true),dau=i+30+t;
    const than=u.subarray(dau,dau+n);assert.equal(d.getUint32(i+14,true),crc32(than));
    ra[new TextDecoder().decode(u.subarray(i+30,dau))]=new TextDecoder().decode(than);i=dau+n}
  assert.equal(d.getUint32(i,true),0x02014b50);return ra};
test('file Excel: ngày và tiền là số, chữ có dấu còn nguyên, công thức chỉ là chữ',()=>{
  const z=moZip(C.raXlsx([{...K('2026-12-02',1),ghiChu:'=1+1'},{...K('2026-12-01',35000),ghiChu:'cơm <"ngon"> & rẻ\u0001'}],C.NHOM_MAC_DINH));
  const t=z['xl/worksheets/sheet1.xml'];
  assert.ok(t.includes('<c r="A2" s="2"><v>46357</v></c>')); // 01/12/2026, xếp trước ngày 02
  assert.ok(t.includes('<c r="D2" s="3"><v>35000</v></c>'));
  assert.ok(t.includes('>Ăn uống</t>'));assert.ok(t.includes('>cơm &lt;"ngon"&gt; &amp; rẻ</t>'));
  assert.ok(t.includes('>=1+1</t>'));assert.ok(!t.includes('<f>'));
  assert.ok(z['[Content_Types].xml']&&z['_rels/.rels']&&z['xl/workbook.xml']&&z['xl/_rels/workbook.xml.rels']&&z['xl/styles.xml']);
});
// Chuỗi lấy từ video quay màn hình thật: bàn phím Samsung nhả lại chữ vừa xoá.
const chay=(ds)=>{const t=C.taoChongLap();let o='',ra=[];for(const b of ds){const sua=t(b,true);o=sua??b;ra.push(o)}return ra};
test('bàn phím nhả lại chữ vừa xoá thì chỉ giữ phím mới gõ',()=>{
  assert.deepEqual(chay(['12 100p','12 100pk','12 100p','12 100','12 100pkk']).at(-1),'12 100k');
  assert.deepEqual(chay(['12 100pkk','12 100pk','12 100p','12 100','12 100pkkk']).at(-1),'12 100k');
  const t=C.taoChongLap();for(const b of ['100pk cơm','100p cơm','100 cơm'])t(b,true);
  assert.equal(t('100pkk cơm',true),'100k cơm');
});
test('gõ và sửa bình thường thì không đụng vào',()=>{
  for(const ds of [['c','ca','cà','cà p','cà ph','cà phê'],['100p','100','100k'],['thán','thá','thán','tháng'],['kk','k','kk'],['cà phê','cà ph','cà phở'],['tiên','tiền'],['ab','a','','ab']])
    assert.deepEqual(chay(ds),ds);
});
test('từ mới sau khi đã chốt chữ thì không tính chữ xoá cũ',()=>{
  const t=C.taoChongLap();t('cà',true);t('',true);t('',false);assert.equal(t('càn',true),null);
});
test('ghi chú có số tháng kèm số tiền',()=>{const k=one('Tiền ăn tháng 12 100k');assert.equal(k.tien,100000);assert.equal(k.ghiChu,'Tiền ăn tháng 12')});
const TT=(o)=>C.tamTrang({chi:0,thu:0,soKhoan:1,mucChung:0,theoNhom:[],...o});
test('mèo: ngủ khi sổ trống, vui, lo khi gần mức, hoảng khi vượt',()=>{
  assert.equal(TT({soKhoan:0}).mat,'ngu');
  assert.equal(TT({chi:10}).mat,'vui');assert.equal(TT({chi:10}).ti,null);
  assert.equal(TT({chi:50,mucChung:100}).mat,'vui');assert.equal(TT({chi:50,mucChung:100}).ti,.5);
  assert.equal(TT({chi:80,mucChung:100}).mat,'lo');assert.equal(TT({chi:101,mucChung:100}).mat,'hoang');
  assert.equal(TT({chi:50,thu:200}).ti,.25);assert.equal(TT({chi:201,thu:200}).mat,'hoang');
  const n=TT({chi:50,mucChung:1000,theoNhom:[{ten:'Ăn uống',chi:45,muc:40},{ten:'Đi lại',chi:5,muc:6}]});
  assert.equal(n.mat,'hoang');assert.match(n.loi,/Ăn uống/);assert.match(n.loi,/5đ/);
});
test('sao lưu rồi khôi phục ra đúng dữ liệu cũ',()=>{
  const khoan=[{id:'a1',ngay:'2026-12-14',tien:35000,loai:'chi',nhom:'an-uong',ghiChu:'cà phê "sữa" 🧋',tao:'2026-12-14T01:00:00.000Z'},{id:'b2',ngay:'2026-12-01',tien:12000000,loai:'thu',nhom:'',ghiChu:'lương',tao:''}];
  const caiDat={mucChung:5e6,mucNhom:{'an-uong':2e6},nhom:C.NHOM_MAC_DINH};
  assert.deepEqual(C.docSaoLuu(C.raSaoLuu(khoan,caiDat,'2026-12-14T02:00:00Z')),{khoan,caiDat,hong:0});
});
test('file sao lưu sai thì báo, dòng hỏng thì bỏ qua và đếm',()=>{
  for(const s of ['','abc','{}','[]','{"app":"khac","khoan":[]}','null'])assert.throws(()=>C.docSaoLuu(s),/không phải/);
  const tot={id:'a',ngay:'2026-12-14',tien:1,loai:'chi',nhom:'x',ghiChu:'',tao:''};
  const xau=[{...tot,ngay:'2026-02-31'},{...tot,tien:-1},{...tot,tien:'5'},{...tot,tien:1.5},{...tot,loai:'abc'},{...tot,id:''},null,{...tot,tien:1e12}];
  const r=C.docSaoLuu(JSON.stringify({app:'so-chi-tieu',ban:1,khoan:[tot,...xau],caiDat:{mucChung:'x',mucNhom:{a:-1,b:5},nhom:[{id:'q',ten:'Q'},{id:1}]}}));
  assert.deepEqual(r.khoan,[tot]);assert.equal(r.hong,8);assert.deepEqual(r.caiDat,{mucChung:0,mucNhom:{b:5},nhom:[{id:'q',ten:'Q'},{id:'khac',ten:'Khác'}]});
});
test('lịch tháng: đúng thứ đầu tháng, số ngày và tiền từng ngày',()=>{
  const l=C.lichThang('2026-12',[{ngay:'2026-12-14',tien:5,loai:'chi'},{ngay:'2026-12-14',tien:7,loai:'chi'},{ngay:'2026-12-02',tien:9,loai:'thu'}]);
  assert.equal(l.trong,1);assert.equal(l.ngay.length,31);assert.deepEqual(l.ngay[13],{ngay:'2026-12-14',so:14,chi:12});assert.equal(l.ngay[1].chi,0);assert.equal(l.lon,12);
  assert.equal(C.lichThang('2026-02',[]).ngay.length,28);assert.equal(C.lichThang('2026-03',[]).trong,6);
});
test('gợi ý ghi nhanh: khoản hay ghi nhất, số tiền gần nhất, không trùng',()=>{
  const k=(ghiChu,tien,tao,loai='chi')=>({ghiChu,tien,tao,loai});
  assert.deepEqual(C.hayGhi([k('cà phê',18000,'1'),k('Cà phê',20000,'3'),k('xăng',50000,'2'),k('',5,'4'),k('lương',8e6,'5','thu')],2),['Cà phê 20k','xăng 50k']);
  assert.deepEqual(C.hayGhi([k('cơm',35500,'1')],4),['cơm 35.500']);
  assert.deepEqual(C.hayGhi([k('nhà',2100000,'1')],1),['nhà 2tr1']);assert.deepEqual(C.hayGhi([k('nhà',2000000,'1')],1),['nhà 2tr']);
  for(const g of C.hayGhi([k('cơm',35500,'1'),k('nhà',1250000,'1')],4))assert.ok([35500,1250000].includes(one(g).tien));
});
