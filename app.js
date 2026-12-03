/* AeroLab Learning — UI logic (tidak menyentuh fungsi telemetry/LiDAR/kamera di index.html) */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const S={get(k,d){try{return JSON.parse(localStorage.getItem('aerolab:'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('aerolab:'+k,JSON.stringify(v))}catch(e){}}};
const views=$$('.view').map(v=>v.id);
function route(){let h=(location.hash||'#dashboard').slice(1);if(h==='materi1'||h==='materi2'){tab(h==='materi1'?'m1':'m2');h='materi'}
 if(!views.includes(h))h='dashboard';
 views.forEach(id=>document.getElementById(id).classList.toggle('active',id===h));
 $$('nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+h));
 $('nav').classList.remove('open');window.scrollTo(0,0);document.title='AeroLab Learning | '+(h==='ar'?'Mode AR':h.charAt(0).toUpperCase()+h.slice(1))}
addEventListener('hashchange',route);
$('.menu-btn').onclick=()=>$('nav').classList.toggle('open');
const top=$('#top');addEventListener('scroll',()=>top.style.display=scrollY>500?'block':'none');top.onclick=()=>scrollTo(0,0);
function tab(id){$$('.tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===id));$$('.panel').forEach(p=>p.classList.toggle('active',p.id===id))}
$$('.tab').forEach(t=>t.onclick=()=>tab(t.dataset.tab));
/* progres */
const done=S.get('done',{}),checks=S.get('checks',{});
function progress(){const m=['m1','m2'].filter(k=>done[k]).length,c=Object.values(checks).filter(Boolean).length,t=$$('.chk input').length,q=S.get('best',null),qd=q!==null&&q>=70?1:0;
 const pct=Math.round((m+c+qd)/(2+t+1)*100);
 $('#bar').style.width=pct+'%';
 const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
 set('pAll',pct+'%');set('pMat',m+'/2');set('pPrak',c+'/'+t);set('pQuiz',q===null?'–':q);
 $('#pAllBar').style.width=pct+'%';
 $$('.done-btn').forEach(b=>{const d=done[b.dataset.k];b.textContent=d?'✓ Materi selesai':'Tandai selesai';b.classList.toggle('outline',!!d)})}
$$('.done-btn').forEach(b=>b.onclick=()=>{done[b.dataset.k]=!done[b.dataset.k];S.set('done',done);progress()});
$$('.chk input').forEach(i=>{i.checked=!!checks[i.dataset.k];i.onchange=()=>{checks[i.dataset.k]=i.checked;S.set('checks',checks);progress()}});
const ta=$('#notes');if(ta){ta.value=S.get('notes','');ta.oninput=()=>S.set('notes',ta.value)}
/* kuis */
const Q=[
["Apa tujuan utama latihan manual pada Gate 1–2?",["Menghafal koordinat GPS","Melatih kendali dasar, kestabilan, arah, dan ketinggian","Menguji marker ArUco","Mengganti firmware"],1,"Gate 1–2 membangun dasar kendali sebelum otomatisasi."],
["Marker ArUco pada Gate 3–5 berfungsi sebagai…",["Sumber daya baterai","Referensi visual yang dapat dideteksi kamera","Pengganti ArduPilot","Sensor jarak"],1,"ArUco adalah pola terkode yang dikenali melalui citra kamera."],
["Mengapa koordinat dan arah gate harus diverifikasi sebelum perintah otomatis?",["Agar tampilan lebih rapi","Kesalahan data membuat drone bergerak ke arah keliru","Agar baterai hemat","Tidak perlu diverifikasi"],1,"Perintah otomatis mengikuti data; data salah berarti gerak salah."],
["Protokol yang menghubungkan backend dengan ArduPilot pada proyek ini adalah…",["MAVLink","HTTP Basic","Bluetooth","FTP"],0,"Backend membaca telemetry lewat MAVLink (pymavlink)."],
["Status LiDAR 'OBSTACLE_DETECTED' muncul ketika…",["Kamera mati","Objek terdekat berjarak kurang dari 2 m","Baterai habis","Drone disarm"],1,"Ambang jarak minimum pada backend adalah 2,0 m."],
["Urutan pengujian yang tepat adalah…",["ArUco dulu, manual kemudian","Manual terlebih dahulu, lalu ArUco setelah deteksi tervalidasi","Langsung semua gate","Tanpa pengujian"],1,"Pengujian bertahap memudahkan menemukan masalah lebih awal."],
["Mode ArduCopter yang umum dipakai untuk perintah otomatis dari program adalah…",["STABILIZE","GUIDED","ACRO","FLIP"],1,"GUIDED menerima target posisi/kecepatan dari companion program."],
["Jika marker hilang dari kamera saat navigasi otomatis, tindakan aman adalah…",["Terus maju","Hover/berhenti dan jalankan prosedur abort atau pencarian ulang","Naik maksimum","Matikan motor di udara"],1,"Penanganan kegagalan harus dirancang sebelum uji otomatis."]];
let qi=0,sc=0;const qb=$('#quiz');
function ask(){if(qi>=Q.length){const p=Math.round(sc/Q.length*100),b=Math.max(p,S.get('best',0)||0);S.set('best',b);
 qb.innerHTML=`<h3>Hasil: ${sc}/${Q.length} (${p}%)</h3><p>${p>=70?'Bagus! Pemahaman Anda sudah memadai.':'Pelajari kembali materi, lalu coba lagi.'} Nilai terbaik: ${b}.</p><button class="btn" id="re">Ulangi kuis</button><a class="btn outline" href="#materi">Buka materi</a>`;
 $('#re').onclick=()=>{qi=0;sc=0;ask()};progress();return}
 const [q,o,a,e]=Q[qi];qb.innerHTML=`<div class="tag">Soal ${qi+1} dari ${Q.length}</div><div class="prog"><i style="width:${qi/Q.length*100}%"></i></div><h3 style="margin-top:16px">${q}</h3>`+o.map((t,i)=>`<button class="opt" data-i="${i}">${t}</button>`).join('')+'<div id="fb"></div>';
 $$('.opt',qb).forEach(b=>b.onclick=()=>{const i=+b.dataset.i;$$('.opt',qb).forEach(x=>x.disabled=true);
  $$('.opt',qb)[a].classList.add('ok');if(i===a)sc++;else b.classList.add('bad');
  $('#fb').innerHTML=`<div class="callout"><strong>${i===a?'Benar.':'Kurang tepat.'}</strong> ${e}</div><button class="btn" id="nx">${qi+1<Q.length?'Soal berikutnya →':'Lihat hasil'}</button>`;
  $('#nx').onclick=()=>{qi++;ask()}})}
if(qb)ask();
/* cermin data live dari elemen simulasi (hanya membaca DOM) */
$$('[data-mirror]').forEach(m=>{const s=document.getElementById(m.dataset.mirror);if(!s)return;
 const cp=()=>{m.textContent=s.textContent;if(m.classList.contains('pill'))m.classList.toggle('ok',/TERHUBUNG DENGAN|DITERIMA/.test(s.textContent))};cp();
 new MutationObserver(cp).observe(s,{childList:true,characterData:true,subtree:true})});
progress();route();
})();

/* Mode AR: kamera + overlay model 3D (proyeksi perspektif sendiri, tanpa library). */
(function(){
const cv=document.getElementById('arCanvas');if(!cv)return;
const $=id=>document.getElementById(id),ctx=cv.getContext('2d'),stage=$('arStage'),vid=$('arVideo'),hint=$('arHint'),sel=$('arModel'),sc=$('arScale');
const C={m:'#59e6b5',c:'#08d9f5',a:'#ffbf69',w:'#ffffff'};
let W=1,H=1,yaw=.6,pitch=.35,zoom=1,stream=null,drag=null;
const box=(cx,cy,cz,sx,sy,sz,col)=>{const p=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])p.push([cx+x*sx,cy+y*sy,cz+z*sz]);
 return [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].map(e=>[p[e[0]],p[e[1]],col])};
const ring=(cx,cy,cz,r,col)=>{const o=[];for(let i=0;i<14;i++){const a=i/14*6.283,b=(i+1)/14*6.283;o.push([[cx+Math.cos(a)*r,cy,cz+Math.sin(a)*r],[cx+Math.cos(b)*r,cy,cz+Math.sin(b)*r],col])}return o};
const rect=(x0,y0,x1,y1,z,col)=>[[[x0,y0,z],[x1,y0,z],col],[[x1,y0,z],[x1,y1,z],col],[[x1,y1,z],[x0,y1,z],col],[[x0,y1,z],[x0,y0,z],col]];
function marker(cx,cy,s,z,col){const o=rect(cx-s,cy-s,cx+s,cy+s,z,col);for(let i=1;i<4;i++){const k=-s+i*s/2;o.push([[cx+k,cy-s,z],[cx+k,cy+s,z],col],[[cx-s,cy+k,z],[cx+s,cy+k,z],col])}return o}
function gate(ox,oz,col,mk){const s=1,L=[...rect(ox-s,0,ox+s,2*s,oz,col),...rect(ox-s+.18,.18,ox+s-.18,2*s-.18,oz,col)];if(mk)L.push(...marker(ox+s+.6,s,.35,oz,C.a));return L}
const MODELS={
 drone:{f:2.2,d:7,cy:0,info:'<strong>Drone quadcopter.</strong> Empat motor dan propeller menghasilkan gaya angkat dan gerak. <b>Flight controller</b> menstabilkan sikap drone, <b>kamera depan</b> memberi citra untuk deteksi marker, dan <b>LiDAR</b> kiri, kanan, serta depan mengukur jarak ke hambatan. Panah kuning menunjukkan arah depan.',
  build(t){const L=[...box(0,0,0,.4,.1,.4,C.m),...box(0,-.2,-.5,.12,.1,.12,C.a),[[0,0,0],[0,0,-1.7],C.a]];
   for(const q of[[1,1],[-1,1],[1,-1],[-1,-1]]){const x=q[0]*1.1,z=q[1]*1.1;L.push([[0,0,0],[x,.05,z],C.w],...ring(x,.12,z,.5,C.c));const a=t*18*(q[0]*q[1]);for(const k of[0,Math.PI])L.push([[x+Math.cos(a+k)*.5,.12,z+Math.sin(a+k)*.5],[x,.12,z],C.a])}
   return{L,lab:[[[0,.15,0],'Flight controller'],[[1.1,.15,1.1],'Motor + propeller'],[[0,-.2,-.5],'Kamera depan'],[[-.4,0,0],'LiDAR kiri'],[[.4,0,0],'LiDAR kanan'],[[0,0,-1.7],'Arah depan']]}}},
 gate:{f:1.6,d:7,cy:1,info:'<strong>Gate dengan marker ArUco.</strong> Drone harus melewati bagian tengah gate. Marker (kotak berpola di samping gate) menjadi referensi visual yang dikenali kamera pada Gate 3–5; ID marker menentukan gate yang sedang dituju.',
  build(){return{L:gate(0,0,C.c,true),lab:[[[0,1,0],'Area lintasan'],[[1.6,1,0],'Marker ArUco'],[[0,2,0],'Bingkai gate']]}}},
 course:{f:1.05,d:16,cy:.8,info:'<strong>Lintasan Gate 1–5.</strong> Gate hijau (1–2) dilewati secara manual, gate biru (3–5) menggunakan marker ArUco untuk navigasi otomatis. Titik kuning bergerak mengikuti contoh jalur ideal antar gate.',
  build(t){const xs=[0,.8,-.6,.7,0],P=[[0,.3,3.2]],L=[],lab=[];
   xs.forEach((x,i)=>{const z=6.4-i*3.2;L.push(...gate(x,z,i<2?C.m:C.c,i>=2));P.push([x,1,z]);lab.push([[x,2.1,z],'Gate '+(i+1)])});
   for(let i=0;i<P.length-1;i++)L.push([P[i],P[i+1],C.w]);
   for(let g=-3;g<=3;g++){L.push([[g,0,9],[g,0,-7],'#2b4a70'])}for(let z=-7;z<=9;z+=2)L.push([[-3,0,z],[3,0,z],'#2b4a70']);
   const u=(t*.12%1)*(P.length-1),i=Math.min(Math.floor(u),P.length-2),f=u-i,a=P[i],b=P[i+1];
   return{L,lab,dot:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}}}
};
function size(){const r=stage.getBoundingClientRect(),d=window.devicePixelRatio||1;W=r.width||1;H=r.height||1;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
new ResizeObserver(size).observe(stage);size();
function setInfo(){$('arInfo').innerHTML=MODELS[sel.value].info}
function pr(p,M){let x=p[0],y=p[1]-M.cy,z=p[2];const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
 const x1=x*ca+z*sa,z1=-x*sa+z*ca,y2=y*cb-z1*sb,z2=y*sb+z1*cb,k=M.f*H*zoom/(M.d+z2);return[W/2+x1*k,H/2-y2*k]}
let last=performance.now(),t=0;
function frame(now){requestAnimationFrame(frame);const dt=(now-last)/1000;last=now;if(!stage.offsetParent)return;
 t+=dt;if($('arSpin').checked&&!drag)yaw+=dt*.5;
 ctx.clearRect(0,0,W,H);const M=MODELS[sel.value],o=M.build(t);ctx.lineWidth=2;ctx.lineCap='round';
 for(const l of o.L){const a=pr(l[0],M),b=pr(l[1],M);ctx.strokeStyle=l[2];ctx.shadowColor=l[2];ctx.shadowBlur=l[2]==='#2b4a70'?0:6;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
 ctx.shadowBlur=0;if(o.dot){const d=pr(o.dot,M);ctx.fillStyle=C.a;ctx.beginPath();ctx.arc(d[0],d[1],6,0,6.283);ctx.fill()}
 if($('arLabels').checked){ctx.font='600 12px system-ui,sans-serif';ctx.textBaseline='middle';for(const lb of o.lab){const q=pr(lb[0],M),w=ctx.measureText(lb[1]).width+14;
  ctx.fillStyle='rgba(5,13,29,.8)';ctx.fillRect(q[0]+6,q[1]-11,w,22);ctx.fillStyle='#fff';ctx.fillText(lb[1],q[0]+13,q[1]);ctx.fillStyle=C.m;ctx.beginPath();ctx.arc(q[0],q[1],3,0,6.283);ctx.fill()}}}
requestAnimationFrame(frame);
stage.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.01;pitch=Math.max(-1.4,Math.min(1.4,pitch+(e.clientY-drag[1])*.01));drag=[e.clientX,e.clientY]});
const end=()=>{drag=null};stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
stage.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.5,Math.min(2.5,zoom*Math.exp(-e.deltaY*.001)));sc.value=Math.round(zoom*100)},{passive:false});
sc.oninput=()=>{zoom=sc.value/100};sel.onchange=()=>{setInfo();zoom=1;sc.value=100};setInfo();
$('arReset').onclick=()=>{yaw=.6;pitch=.35;zoom=1;sc.value=100};
const say=m=>{hint.textContent=m};
async function camOn(){if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){say('Browser tidak mendukung kamera · mode tanpa kamera');return}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});vid.srcObject=stream;await vid.play();stage.classList.add('live');$('arCam').textContent='Matikan Kamera';say('Kamera aktif · seret untuk memutar')}
 catch(e){say('Kamera tidak dapat diakses ('+e.name+') · mode tanpa kamera')}}
function camOff(){if(stream)stream.getTracks().forEach(x=>x.stop());stream=null;vid.srcObject=null;stage.classList.remove('live');$('arCam').textContent='Nyalakan Kamera';say('Mode tanpa kamera · seret untuk memutar')}
$('arCam').onclick=()=>stream?camOff():camOn();
addEventListener('hashchange',()=>{if(location.hash!=='#ar'&&stream)camOff()});
$('arShot').onclick=()=>{const o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d');x.fillStyle='#07152f';x.fillRect(0,0,W,H);
 if(stream&&vid.videoWidth){const s=Math.max(W/vid.videoWidth,H/vid.videoHeight);x.drawImage(vid,(W-vid.videoWidth*s)/2,(H-vid.videoHeight*s)/2,vid.videoWidth*s,vid.videoHeight*s)}
 x.drawImage(cv,0,0,W,H);o.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='aerolab-ar.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)})};
})();
