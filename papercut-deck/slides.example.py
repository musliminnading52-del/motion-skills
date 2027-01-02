# Contoh kandungan. Salin ke slides.py (tidak masuk git) dan ganti.
slide('Tiga langkah <b>mudah</b>','<div class="row">'+''.join(f'<div class="card {k}" data-s="{i}"><div class="big pop3" style="font-size:120px">{i}</div><p>{t}</p></div>' for i,k,t in ((1,'','Rancang'),(2,'red','Buat'),(3,'','Semak')))+'</div>'+ban('Satu langkah, satu klik',420,3),
'''Jom tengok tiga langkah mudah.
Pertama, rancang dulu. Kedua, buat kerja. Ketiga, semak hasil.''',
pose=2,cue=['Pertama,','Kedua,','Ketiga,'])
slide('Terima kasih','<p>Slide penutup contoh.</p>','Itu sahaja. Terima kasih semua.',pose=4,pal='ink',wipe='atas ink')
