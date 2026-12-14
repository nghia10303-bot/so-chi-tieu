// Giả phần Android để thử giao diện trong trình duyệt. Dữ liệu nằm trong localStorage.
{const K='may',doc=()=>JSON.parse(localStorage.getItem(K)||'{"khoan":{},"cai":{}}'),ghi=f=>{if(window.hong)throw Error('thử hỏng');const d=doc();f(d);localStorage.setItem(K,JSON.stringify(d))};
window.nhatKy=[];const n=(...a)=>window.nhatKy.push(a);
window.May={doc:()=>{const d=doc();return JSON.stringify({khoan:Object.values(d.khoan),cai:d.cai})},ghi:s=>ghi(d=>{for(const k of JSON.parse(s))d.khoan[k.id]=k}),xoa:i=>ghi(d=>{delete d.khoan[i]}),ghiCai:(k,v)=>ghi(d=>{d.cai[k]=v}),
 le:()=>'{}',rung(){},hienBanPhim(){},thongTin:()=>JSON.stringify({tenApp:'1.0',diaChi:localStorage.diaChi||'https://vi-du/'}),luuFile:(...a)=>{n('luuFile',...a);setTimeout(()=>tuMay('luu',{viec:a[0],duoc:true}),50)},moFile:()=>n('moFile'),
 kiemTra:()=>setTimeout(()=>tuMay('capnhat',{tt:'moi'}),300),guiLoi:()=>n('guiLoi'),datDiaChi:d=>d.startsWith('https://')&&(localStorage.diaChi=d,true),moLai:()=>location.reload(),taiApp:()=>n('taiApp'),ghiLoi:s=>n('loi',s),xong:s=>n('xong',s)}}
