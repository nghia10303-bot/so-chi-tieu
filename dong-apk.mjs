// Đóng file cài Android. Chạy: node dong-apk.mjs
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import crypto from 'node:crypto';import {gop} from './dong-goi.mjs';
const CC=path.resolve('../android-tools').replaceAll('\\','/'),BT=CC+'/build-tools',JAR=CC+'/platform/android.jar',JDK=CC+'/jdk/bin',KHOA=path.resolve('../so-chi-tieu-khoa').replaceAll('\\','/');
const JAVA=JDK+'/java.exe',b=JSON.parse(fs.readFileSync('ban.json','utf8')),ra='build/apk',A='android/app';
const chay=(c,...a)=>execFileSync(c,a,{stdio:['ignore','pipe','inherit'],encoding:'utf8',env:{...process.env,JAVA_HOME:CC+'/jdk'}});
fs.mkdirSync(KHOA,{recursive:true});
// Khoá tạo một lần rồi giữ mãi: mất khoá là không cập nhật được app đã cài.
if(!fs.existsSync(KHOA+'/mat-khau.txt')){
  if(fs.existsSync(KHOA+'/app.p12'))throw Error('Có khoá nhưng mất mật khẩu');
  fs.writeFileSync(KHOA+'/mat-khau.txt',crypto.randomBytes(24).toString('hex'));
  chay(JDK+'/keytool.exe','-genkeypair','-keystore',KHOA+'/app.p12','-storetype','PKCS12','-storepass:file',KHOA+'/mat-khau.txt','-alias','app','-keyalg','RSA','-keysize','3072','-validity','36500','-dname','CN=So chi tieu');
  fs.writeFileSync(KHOA+'/cap-nhat.pem',crypto.generateKeyPairSync('ec',{namedCurve:'P-256'}).privateKey.export({type:'pkcs8',format:'pem'}));
}
const cong=crypto.createPublicKey(fs.readFileSync(KHOA+'/cap-nhat.pem')).export({type:'spki',format:'der'}).toString('base64');
fs.rmSync(ra,{recursive:true,force:true});for(const d of ['gen/vn/sochitieu/app','lop','tai-san','dex'])fs.mkdirSync(`${ra}/${d}`,{recursive:true});
fs.writeFileSync(ra+'/gen/vn/sochitieu/app/CauHinh.java',`package vn.sochitieu.app;\n\nfinal class CauHinh {\n    static final int SO_BAN = ${b.so}, LOI = ${b.loi};\n    static final String TEN_APP = ${JSON.stringify(b.tenApp)}, DIA_CHI = ${JSON.stringify(b.diaChi)}, KHOA = "${cong}";\n}\n`);
fs.writeFileSync(ra+'/tai-san/trang.html',gop(b.so).replace('<!--GIA_LAP-->',''));
for(const f of fs.readdirSync('web/chu'))fs.copyFileSync('web/chu/'+f,ra+'/tai-san/'+f);
chay(BT+'/aapt2.exe','compile','--dir',A+'/res','-o',ra+'/res.zip');
chay(BT+'/aapt2.exe','link','-o',ra+'/a.apk','-I',JAR,'--manifest',A+'/AndroidManifest.xml','-A',ra+'/tai-san','--java',ra+'/gen','--min-sdk-version','29','--target-sdk-version','35','--version-code',String(b.loi),'--version-name',b.tenApp,ra+'/res.zip');
const java=[];for(const g of [A+'/java',ra+'/gen'])for(const f of fs.readdirSync(g,{recursive:true}))if(f.endsWith('.java'))java.push(path.join(g,f));
chay(JDK+'/javac.exe','-encoding','UTF-8','-source','11','-target','11','-Xlint:-options','-Xlint:-deprecation','-nowarn','-classpath',JAR,'-d',ra+'/lop',...java);
const lop=fs.readdirSync(ra+'/lop',{recursive:true}).filter(f=>f.endsWith('.class')).map(f=>path.join(ra,'lop',f));
chay(JAVA,'-Xmx700m','-cp',BT+'/lib/d8.jar','com.android.tools.r8.D8','--release','--min-api','29','--lib',JAR,'--output',ra+'/dex',...lop);
execFileSync(path.resolve(BT+'/aapt.exe'),['add',path.resolve(ra+'/a.apk'),'classes.dex'],{cwd:ra+'/dex'});
chay(BT+'/zipalign.exe','-f','-p','4',ra+'/a.apk',ra+'/b.apk');
const apk=`build/so-chi-tieu-${b.tenApp}.apk`;
chay(JAVA,'-jar',BT+'/lib/apksigner.jar','sign','--v2-signing-enabled','true','--ks',KHOA+'/app.p12','--ks-pass','file:'+KHOA+'/mat-khau.txt','--out',apk,ra+'/b.apk');
chay(BT+'/zipalign.exe','-c','-p','4',apk);
// aapt2 trên Windows ghi thư mục con bằng dấu \\, Android không đọc được, nên tài sản phải nằm phẳng.
const trong=chay(JDK+'/jar.exe','tf',apk).split(/\r?\n/);for(const f of ['assets/trang.html','assets/latin.woff2','assets/viet.woff2','classes.dex'])if(!trong.includes(f))throw Error('Thiếu '+f);if(trong.some(f=>f.includes('\\')))throw Error('Đường dẫn sai');
console.log(chay(JAVA,'-jar',BT+'/lib/apksigner.jar','verify','--print-certs','-v',apk).split('\n').filter(x=>/^Verif|scheme \(|SHA-256/.test(x)).join('\n'));
console.log(apk,Math.round(fs.statSync(apk).size/1024)+'KB');
