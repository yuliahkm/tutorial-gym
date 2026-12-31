{
const $=i=>document.getElementById(i),isi=n=>document.querySelector(`meta[name="${n}"]`).content,F=['nama','wa','jk','tl','wali','ta','ba','pk','rk','rc'];
const rapi=t=>t.replace(/\s+/g,' ').trim(),angka=t=>{t=t.trim().replace(',','.');return/^\d+(\.\d+)?$/.test(t)?+t:null},p2=n=>String(n).padStart(2,'0'),kini=()=>{const d=new Date;return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const usia=t=>/^\d{4}-\d\d-\d\d$/.test(t)?+kini().slice(0,4)-+t.slice(0,4)-(kini().slice(5)<t.slice(5)?1:0):null;
/* 0812…, 812…, +62 812… menjadi 62812…; nomor luar negeri ditulis dengan + di depan. Sama dengan index.html. */
const bacaWa=t=>{t=t.trim();if(!/^\+?[\d\s().-]+$/.test(t))return null;const a=t.replace(/\D/g,''),z=t[0]==='+'?a:a[0]==='0'?'62'+a.slice(1):a[0]==='8'?'62'+a:a;return/^62/.test(z)?/^628\d{7,11}$/.test(z)?z:null:t[0]==='+'&&/^[1-9]\d{7,14}$/.test(z)?z:null};
const anak=()=>{const u=usia($('tl').value);return u!==null&&u>=0&&u<18};
function wali(){const a=anak();$('lwali').hidden=!a;$('tset').textContent=(a?'Saya orang tua atau wali pendaftar. ':'')+'Saya setuju data ini, termasuk data kesehatan, disimpan dan dipakai pengelola gym untuk keanggotaan dan latihan. Data bisa diminta dihapus lewat staf.'}
const tanda=(i,t)=>{const n=$(i),e=i==='setuju'?$('eset'):n.parentNode.querySelector('.e');if(e)e.textContent=t;t?n.setAttribute('aria-invalid','true'):n.removeAttribute('aria-invalid')};
function periksa(){const v=Object.fromEntries(F.map(i=>[i,$(i).value])),x={},nm=rapi(v.nama),ta=angka(v.ta),ba=angka(v.ba);
 if(nm.length<2)x.nama='Isi nama lengkap.';if(!v.wa.trim())x.wa='Isi no WhatsApp.';else if(!bacaWa(v.wa))x.wa='No WhatsApp tidak valid. Contoh: 081234567890.';if(!v.jk)x.jk='Pilih jenis kelamin.';
 if(!v.tl||v.tl<'1900'||v.tl>kini())x.tl='Isi tanggal lahir yang benar.';if(anak()&&rapi(v.wali).length<2)x.wali='Isi nama orang tua atau wali.';
 if(v.ta.trim()&&(ta===null||ta<100||ta>230))x.ta='Isi angka 100 sampai 230.';if(v.ba.trim()&&(ba===null||ba<25||ba>300))x.ba='Isi angka 25 sampai 300.';if(!v.pk)x.pk='Pilih paket.';if(!$('setuju').checked)x.setuju='Centang persetujuan untuk melanjutkan.';
 for(const i of[...F,'setuju'])tanda(i,x[i]||'');const s=[...F,'setuju'].find(i=>x[i]);if(s){$(s).focus();return null}
 return{nama:nm,wa:bacaWa(v.wa),jk:v.jk,tl:v.tl,wali:anak()?rapi(v.wali):'',ta,ba,pk:v.pk,rk:v.rk.trim(),rc:v.rc.trim(),setuju:true}}
/* Halaman yang lama terbuka punya token kedaluwarsa (419): ambil yang baru, lalu kirim sekali lagi. */
let token=isi('csrf-token');
async function kirim(p,ulang){const r=await fetch(isi('alamat')+'/api/pendaftaran',{method:'POST',headers:{'content-type':'application/json',accept:'application/json','x-csrf-token':token},body:JSON.stringify(p)});
 if(r.status===419&&!ulang){token=(await(await fetch(isi('alamat')+'/api/saya',{headers:{accept:'application/json'}})).json()).token;return kirim(p,1)}
 return r.status===429?'penuh':r.ok?r.json():'gagal'}
$('tl').max=kini();wali();$('tl').addEventListener('input',wali);$('f').addEventListener('input',ev=>{if(ev.target.id!=='situs')tanda(ev.target.id,'');$('err').textContent=''});
$('f').addEventListener('submit',async ev=>{ev.preventDefault();if($('ok').disabled)return;const p=periksa();if(!p)return;const b=$('ok');b.disabled=true;b.textContent='Mengirim…';let h='gagal';
 if($('situs').value)h='ok';else try{h=await kirim(p)}catch{}
 b.disabled=false;b.textContent='Kirim pendaftaran';
 if(h!=='ok'){$('err').textContent={tidak_valid:'Ada data yang belum benar. Periksa lagi isian di atas.',penuh:'Pendaftaran online sedang penuh. Coba lagi nanti atau hubungi staf di gym.'}[h]||'Pendaftaran gagal terkirim. Periksa internet, lalu coba lagi.';return}
 $('bn').textContent=p.nama;$('f').reset();wali();$('f').hidden=true;$('beres').hidden=false;scrollTo(0,0);$('bj').focus()});
$('lagi').addEventListener('click',()=>{$('beres').hidden=true;$('f').hidden=false;scrollTo(0,0);$('nama').focus()});
}
