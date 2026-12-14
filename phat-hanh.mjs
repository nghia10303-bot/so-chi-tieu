// Làm bản mới để điện thoại tự nhận. Chạy: node phat-hanh.mjs "ghi chú ngắn", rồi git commit và push thư mục cap-nhat.
// Chỉ đổi giao diện (web/) thì dùng lệnh này. Đổi phần Android thì tăng "loi" và "tenApp" trong ban.json, chạy thêm dong-apk.mjs.
import fs from 'node:fs';import crypto from 'node:crypto';import {gop} from './dong-goi.mjs';
const b=JSON.parse(fs.readFileSync('ban.json','utf8'));
if(process.argv[2]!==undefined){b.so++;b.ghiChu=process.argv[2].replace(/\s+/g,' ').trim();fs.writeFileSync('ban.json',JSON.stringify(b)+'\n')}
const n=Buffer.from(gop(b.so).replace('<!--GIA_LAP-->','')),tep=`ban-${b.so}.html`;
const than=Object.entries({so:b.so,loi:b.loi,dai:n.length,tep,ma:crypto.createHash('sha256').update(n).digest('hex'),ghiChu:b.ghiChu,apk:b.apk||''}).map(([k,v])=>`${k}=${v}`).join('\n')+'\n';
const ky=crypto.sign('sha256',Buffer.from(than),fs.readFileSync('../so-chi-tieu-khoa/cap-nhat.pem')).toString('base64');
fs.mkdirSync('cap-nhat',{recursive:true});for(const f of fs.readdirSync('cap-nhat'))if(/^ban-\d+\.html$/.test(f)&&+f.slice(4,-5)<b.so-2)fs.rmSync('cap-nhat/'+f);
fs.writeFileSync('cap-nhat/'+tep,n);fs.writeFileSync('cap-nhat/moi.txt',ky+'\n'+than);console.log('Bản',b.so,Math.round(n.length/1024)+'KB');
