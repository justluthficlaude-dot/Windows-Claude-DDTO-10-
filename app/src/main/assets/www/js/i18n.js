'use strict';
/* ===== Bahasa: Indonesia (sumber), English, Melayu, Español =====
   Kunci = teks Indonesia persis. Seluruh tampilan diterjemahkan otomatis lewat pengamat DOM,
   jadi menambah bahasa cukup menambah satu kolom di tabel ROWS. */
const LANGS={id:'Bahasa Indonesia',en:'English',ms:'Bahasa Melayu',es:'Español'};
const ROWS=[ // [id, en, ms, es]
['Ketik di sini untuk mencari','Type here to search','Taip di sini untuk mencari','Escribe aquí para buscar'],
['Mulai','Start','Mula','Inicio'],['Tidak ada hasil','No results','Tiada hasil','Sin resultados'],
['Penjelajah File','File Explorer','Penjelajah Fail','Explorador de archivos'],['Pengaturan','Settings','Tetapan','Configuración'],
['Foto','Photos','Foto','Fotos'],['Produktivitas','Productivity','Produktiviti','Productividad'],['Jelajahi','Explore','Jelajah','Explorar'],
['Dokumen','Documents','Dokumen','Documentos'],['Gambar','Pictures','Gambar','Imágenes'],['Daya','Power','Kuasa','Energía'],
['Tidur','Sleep','Tidur','Suspender'],['Matikan','Shut down','Matikan','Apagar'],['Mulai ulang','Restart','Mula semula','Reiniciar'],
['Kunci','Lock','Kunci','Bloquear'],['Keluar','Sign out','Log keluar','Cerrar sesión'],['Mematikan','Shutting down','Mematikan','Apagando'],
['Memulai ulang','Restarting','Memulakan semula','Reiniciando'],['Jaringan','Network','Rangkaian','Red'],['Baterai','Battery','Bateri','Batería'],
['Tanggal dan waktu','Date and time','Tarikh dan masa','Fecha y hora'],['Pusat tindakan','Action center','Pusat tindakan','Centro de actividades'],
['Tampilkan desktop','Show desktop','Papar desktop','Mostrar escritorio'],['Tersambung','Connected','Disambungkan','Conectado'],
['Aman','Secured','Selamat','Seguro'],['Terbuka','Open','Terbuka','Abierta'],['Pengaturan jaringan Android','Android network settings','Tetapan rangkaian Android','Ajustes de red de Android'],
['Semua pengaturan','All settings','Semua tetapan','Todas las configuraciones'],['File','Files','Fail','Archivos'],
['Taskbar gelap','Dark taskbar','Bar tugas gelap','Barra oscura'],['Taskbar terang','Light taskbar','Bar tugas cerah','Barra clara'],
/* Penjelajah */
['Akses cepat','Quick access','Capaian pantas','Acceso rápido'],['PC ini','This PC','PC ini','Este equipo'],['Penyimpanan internal','Internal storage','Storan dalaman','Almacenamiento interno'],
['Unduhan','Downloads','Muat turun','Descargas'],['Kamera','Camera','Kamera','Cámara'],['Musik','Music','Muzik','Música'],['Video','Videos','Video','Vídeos'],
['Beranda','Home','Utama','Inicio'],['Bagikan','Share','Kongsi','Compartir'],['Tampilan','View','Paparan','Vista'],['Salin','Copy','Salin','Copiar'],['Potong','Cut','Potong','Cortar'],
['Tempel','Paste','Tampal','Pegar'],['Hapus','Delete','Padam','Eliminar'],['Ganti nama','Rename','Namakan semula','Cambiar nombre'],['Folder baru','New folder','Folder baharu','Nueva carpeta'],
['Properti','Properties','Sifat','Propiedades'],['Pilih semua','Select all','Pilih semua','Seleccionar todo'],['Ikon besar','Large icons','Ikon besar','Iconos grandes'],
['Detail','Details','Butiran','Detalles'],['Kotak centang item','Item check boxes','Kotak semak item','Casillas de elemento'],['Jendela baru','New window','Tetingkap baharu','Nueva ventana'],
['Tutup','Close','Tutup','Cerrar'],['Nama','Name','Nama','Nombre'],['Tanggal diubah','Date modified','Tarikh diubah','Fecha de modificación'],['Jenis','Type','Jenis','Tipo'],
['Ukuran','Size','Saiz','Tamaño'],['Folder ini kosong.','This folder is empty.','Folder ini kosong.','Esta carpeta está vacía.'],['Cari','Search','Cari','Buscar'],
['Buka','Open','Buka','Abrir'],['Buka di jendela baru','Open in new window','Buka dalam tetingkap baharu','Abrir en ventana nueva'],
['Buka dengan aplikasi lain...','Open with another app...','Buka dengan aplikasi lain...','Abrir con otra aplicación...'],['Segarkan','Refresh','Segar semula','Actualizar'],
['Tampilan: Detail','View: Details','Paparan: Butiran','Vista: Detalles'],['Tampilan: Ikon besar','View: Large icons','Paparan: Ikon besar','Vista: Iconos grandes'],
['Baru: Folder','New: Folder','Baharu: Folder','Nuevo: Carpeta'],['Baru: Dokumen teks','New: Text document','Baharu: Dokumen teks','Nuevo: Documento de texto'],
['Perangkat dan drive','Devices and drives','Peranti dan pemacu','Dispositivos y unidades'],['Kembali','Back','Kembali','Atrás'],['Maju','Forward','Maju','Adelante'],
['Naik satu tingkat','Up one level','Naik satu tahap','Subir un nivel'],['Bagikan / buka dengan...','Share / open with...','Kongsi / buka dengan...','Compartir / abrir con...'],
['Izinkan akses semua file','Allow access to all files','Benarkan akses semua fail','Permitir acceso a todos los archivos'],
['Atur sebagai latar belakang','Set as wallpaper','Tetapkan sebagai kertas dinding','Establecer como fondo'],
/* dialog umum */
['Ya','Yes','Ya','Sí'],['Tidak','No','Tidak','No'],['Batal','Cancel','Batal','Cancelar'],['Simpan','Save','Simpan','Guardar'],['Jangan simpan',"Don't save",'Jangan simpan','No guardar'],
['Simpan sebagai...','Save as...','Simpan sebagai...','Guardar como...'],['Baru','New','Baharu','Nuevo'],['Tersimpan','Saved','Disimpan','Guardado'],['Berhasil','Success','Berjaya','Correcto'],
['Copot','Uninstall','Nyahpasang','Desinstalar'],['Pasang','Install','Pasang','Instalar'],['Perbarui','Update','Kemas kini','Actualizar'],['Pasang ulang','Reinstall','Pasang semula','Reinstalar'],
['Coba lagi','Try again','Cuba lagi','Reintentar'],['Izinkan','Allow','Benarkan','Permitir'],['Nanti','Later','Nanti','Más tarde'],['Berikutnya','Next','Seterusnya','Siguiente'],
['Selesai','Done','Selesai','Listo'],['Masuk','Sign in','Log masuk','Iniciar sesión'],['Hapus permanen','Delete permanently','Padam kekal','Eliminar permanentemente'],
['Pulihkan','Restore','Pulihkan','Restaurar'],['Kosongkan','Empty','Kosongkan','Vaciar'],
/* sesi */
['Halo, ','Hello, ','Helo, ','Hola, '],['Pilih bahasa','Choose a language','Pilih bahasa','Elige un idioma'],['Buat akun Windows kamu','Create your Windows account','Cipta akaun Windows anda','Crea tu cuenta de Windows'],
['Password (boleh dikosongkan)','Password (optional)','Kata laluan (pilihan)','Contraseña (opcional)'],['Ulangi password','Repeat password','Ulang kata laluan','Repite la contraseña'],
['Isi nama dulu.','Enter a name first.','Isi nama dahulu.','Escribe un nombre primero.'],['Password tidak sama.',"Passwords don't match.",'Kata laluan tidak sama.','Las contraseñas no coinciden.'],
['Pilih tampilan','Choose your look','Pilih paparan','Elige tu aspecto'],['Pakai foto sendiri...','Use my own photo...','Guna foto sendiri...','Usar mi propia foto...'],
['Hai','Hi','Hai','Hola'],['Kami sedang menyiapkan semuanya','We are getting everything ready','Kami sedang menyediakan semuanya','Estamos preparando todo'],
['Ini hanya sebentar','This will only take a moment','Ini hanya seketika','Solo tardará un momento'],['Ketuk atau tekan Enter untuk masuk','Tap or press Enter to sign in','Ketik atau tekan Enter untuk log masuk','Toca o pulsa Intro para entrar'],
['Password','Password','Kata laluan','Contraseña'],['Password salah.','Incorrect password.','Kata laluan salah.','Contraseña incorrecta.'],['Lupa password / setel ulang akun','Forgot password / reset account','Lupa kata laluan / tetap semula akaun','Olvidé la contraseña / restablecer cuenta'],
['Setel ulang akun','Reset account','Tetap semula akaun','Restablecer cuenta'],['Akun dan password DDTO 10 akan dihapus lalu kamu membuat akun baru. File di HP tidak ikut terhapus. Lanjutkan?','Your DDTO 10 account and password will be deleted and you will create a new one. Files on your phone are not deleted. Continue?','Akaun dan kata laluan DDTO 10 akan dipadam dan anda mencipta akaun baharu. Fail di telefon tidak dipadam. Teruskan?','Se eliminarán la cuenta y la contraseña de DDTO 10 y crearás una nueva. Los archivos del teléfono no se borran. ¿Continuar?'],
['Semua jendela akan ditutup. Lanjutkan?','All windows will be closed. Continue?','Semua tetingkap akan ditutup. Teruskan?','Se cerrarán todas las ventanas. ¿Continuar?'],['Ketuk untuk membangunkan','Tap to wake','Ketik untuk bangun','Toca para reactivar'],
['Layar mati. Ketuk untuk menyalakan.','Screen is off. Tap to turn on.','Skrin mati. Ketik untuk menghidupkan.','Pantalla apagada. Toca para encender.'],['Latar belakang diganti','Wallpaper changed','Kertas dinding ditukar','Fondo cambiado'],
['Foto terlalu besar','Photo is too large','Foto terlalu besar','La foto es demasiado grande'],['Tidak bisa membuka foto','Cannot open the photo','Tidak dapat membuka foto','No se puede abrir la foto'],
/* pengaturan */
['Sistem','System','Sistem','Sistema'],['Personalisasi','Personalization','Pemperibadian','Personalización'],['Akun','Accounts','Akaun','Cuentas'],['Waktu & Bahasa','Time & Language','Masa & Bahasa','Hora e idioma'],
['Aplikasi','Apps','Aplikasi','Aplicaciones'],['Jaringan & Internet','Network & Internet','Rangkaian & Internet','Red e Internet'],['Pembaruan & Keamanan','Update & Security','Kemas kini & Keselamatan','Actualización y seguridad'],
['Tentang','About','Perihal','Acerca de'],['Suara','Sound','Bunyi','Sonido'],['Perangkat','Devices','Peranti','Dispositivos'],['Latar belakang','Background','Latar belakang','Fondo'],
['Warna aksen','Accent color','Warna aksen','Color de énfasis'],['Taskbar','Taskbar','Bar tugas','Barra de tareas'],['Gelap','Dark','Gelap','Oscuro'],['Terang','Light','Cerah','Claro'],
['Pas','Fit','Muat','Ajustar'],['Isi','Fill','Isi','Rellenar'],['Regangkan','Stretch','Regang','Estirar'],['Tengah','Center','Tengah','Centrar'],['Ubin','Tile','Jubin','Mosaico'],
['Pilih foto dari HP','Choose a photo from phone','Pilih foto dari telefon','Elegir foto del teléfono'],['Kembalikan latar bawaan','Restore default wallpaper','Pulihkan kertas dinding asal','Restaurar fondo predeterminado'],
['Volume sistem','System volume','Kelantangan sistem','Volumen del sistema'],['Suara sistem aktif','System sounds on','Bunyi sistem hidup','Sonidos del sistema activados'],['Suara klik & jendela','Click & window sounds','Bunyi klik & tetingkap','Sonidos de clic y ventana'],
['Skema suara','Sound scheme','Skema bunyi','Combinación de sonidos'],['Uji suara','Test sound','Uji bunyi','Probar sonido'],['Nama akun','Account name','Nama akaun','Nombre de cuenta'],
['Ganti password','Change password','Tukar kata laluan','Cambiar contraseña'],['Hapus password','Remove password','Buang kata laluan','Quitar contraseña'],['Kunci otomatis','Auto-lock','Kunci automatik','Bloqueo automático'],
['Tidak pernah','Never','Tidak pernah','Nunca'],['Bahasa tampilan','Display language','Bahasa paparan','Idioma de la pantalla'],['Jam 24 jam','24-hour clock','Jam 24 jam','Reloj de 24 horas'],
['Aplikasi & fitur','Apps & features','Aplikasi & ciri','Aplicaciones y características'],['Tempat Sampah App','App Recycle Bin','Tong Kitar Semula Aplikasi','Papelera de aplicaciones'],
['Periksa pembaruan','Check for updates','Semak kemas kini','Buscar actualizaciones'],['Update otomatis','Automatic updates','Kemas kini automatik','Actualizaciones automáticas'],
['Keamanan DDTO','DDTO Security','Keselamatan DDTO','Seguridad de DDTO'],['Tentang sistem','About system','Perihal sistem','Acerca del sistema'],
/* aplikasi baru */
['Claude Studios','Claude Studios','Claude Studios','Claude Studios'],['Terminal','Terminal','Terminal','Terminal'],['Browser','Browser','Pelayar','Navegador'],['Pengelola Tugas','Task Manager','Pengurus Tugas','Administrador de tareas'],
['Buat dengan AI','Create with AI','Cipta dengan AI','Crear con IA'],['Proyek','Projects','Projek','Proyectos'],['Editor','Editor','Editor','Editor'],['Template','Templates','Templat','Plantillas'],
['Jalankan','Run','Jalankan','Ejecutar'],['Pasang ke desktop','Install to desktop','Pasang ke desktop','Instalar en el escritorio'],['Ekspor .ddto','Export .ddto','Eksport .ddto','Exportar .ddto'],
['Salin prompt','Copy prompt','Salin gesaan','Copiar prompt'],['Buat aplikasi','Create app','Cipta aplikasi','Crear aplicación'],
['Game 2D','2D game','Permainan 2D','Juego 2D'],['Game 3D','3D game','Permainan 3D','Juego 3D'],['Alat','Tool','Alat','Herramienta'],['Mode gratis','Free mode','Mod percuma','Modo gratis'],
['Mode otomatis (API key)','Automatic mode (API key)','Mod automatik (kunci API)','Modo automático (clave API)'],['Peringatan','Warning','Amaran','Advertencia'],['Kesalahan','Error','Ralat','Error'],
['Proses','Processes','Proses','Procesos'],['Akhiri tugas','End task','Tamatkan tugas','Finalizar tarea'],['Perlindungan akun','Account protection','Perlindungan akaun','Protección de cuenta'],
['Izin aplikasi','App permissions','Kebenaran aplikasi','Permisos de aplicaciones'],['Riwayat keamanan','Security history','Sejarah keselamatan','Historial de seguridad'],
['Cari di web atau ketik alamat','Search the web or type an address','Cari di web atau taip alamat','Busca en la web o escribe una dirección']
];
const MAP={id:new Map()};
for(const [k,...v] of ROWS){['en','ms','es'].forEach((l,i)=>{(MAP[l]=MAP[l]||new Map()).set(k,v[i])})}
const PATS=[
  [/^(\d+) item dipilih$/,{en:'$1 items selected',ms:'$1 item dipilih',es:'$1 elementos seleccionados'}],
  [/^(\d+) item$/,{en:'$1 items',ms:'$1 item',es:'$1 elementos'}],
  [/^(\d+) bagian · (\d+) dipilih$/,{en:'$1 parts · $2 selected',ms:'$1 bahagian · $2 dipilih',es:'$1 partes · $2 seleccionadas'}],
  [/^(\d+) aplikasi tersedia$/,{en:'$1 apps available',ms:'$1 aplikasi tersedia',es:'$1 aplicaciones disponibles'}],
  [/^Versi (.+)$/,{en:'Version $1',ms:'Versi $1',es:'Versión $1'}],
  [/^Tersambung ke (.+)$/,{en:'Connected to $1',ms:'Disambungkan ke $1',es:'Conectado a $1'}],
];
let LANG='id';
function T(s){
  if(LANG==='id'||typeof s!=='string'||!s)return s;
  const m=MAP[LANG],r=m&&m.get(s);if(r!=null)return r;
  for(const [re,o] of PATS)if(re.test(s))return s.replace(re,o[LANG]);
  return s;
}
/* ---- penerjemah DOM otomatis ---- */
let trBusy=false;
const SKIP='SCRIPT,STYLE,TEXTAREA,INPUT,IFRAME,CODE,PRE';
function trText(n){
  if(n.__o===undefined)n.__o=n.nodeValue;
  const src=n.__o,core=src.trim();if(!core)return;
  const out=LANG==='id'?src:src.replace(core,T(core));
  if(n.nodeValue!==out){trBusy=true;n.nodeValue=out;trBusy=false}
}
function trAttrs(e){
  for(const a of ['title','placeholder']){
    if(!e.hasAttribute||!e.hasAttribute(a))continue;
    const k='data-o-'+a;if(!e.hasAttribute(k))e.setAttribute(k,e.getAttribute(a));
    const v=LANG==='id'?e.getAttribute(k):T(e.getAttribute(k));if(e.getAttribute(a)!==v){trBusy=true;e.setAttribute(a,v);trBusy=false}
  }
}
function trTree(root){
  if(!root)return;
  if(root.nodeType===3){if(!(root.parentNode&&root.parentNode.closest&&root.parentNode.closest(SKIP+',.noTr')))trText(root);return}
  if(root.nodeType!==1||root.closest(SKIP+',.noTr'))return;
  trAttrs(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1&&n.matches(SKIP+',.noTr')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  let n;while((n=w.nextNode()))n.nodeType===3?trText(n):trAttrs(n);
}
let trQ=new Set(),trRaf=0;
new MutationObserver(ms=>{
  if(trBusy)return;
  for(const m of ms){
    if(m.type==='characterData'){m.target.__o=m.target.nodeValue;trQ.add(m.target)}
    else if(m.type==='attributes'){const k='data-o-'+m.attributeName;if(m.target.hasAttribute(k))m.target.removeAttribute(k);trQ.add(m.target)}
    else m.addedNodes.forEach(x=>trQ.add(x));
  }
  if(LANG!=='id'&&!trRaf)trRaf=requestAnimationFrame(()=>{trRaf=0;const q=[...trQ];trQ=new Set();q.forEach(trTree)});
  else trQ.clear();
}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title','placeholder']});
function setLang(k){
  if(!LANGS[k])k='id';LANG=k;S.d.lang=k;S.save();document.documentElement.lang=k;trTree(document.body);
}
function initLang(){LANG=LANGS[S.d.lang]?S.d.lang:'id';document.documentElement.lang=LANG;trTree(document.body)}
