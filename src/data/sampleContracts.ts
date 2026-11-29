import type { SampleContract } from '../types/legal';

export const sampleContracts: SampleContract[] = [
  {
    id: 'demo-pkwt',
    label: 'Contoh Kontrak Kerja PKWT Bermasalah',
    shortLabel: 'Kontrak Kerja PKWT Bermasalah',
    category: 'kerja',
    recommendedBaseValue: 5_500_000,
    baseValueHint: 'Gaji Pokok Bulanan',
    summary: '9 Pasal (6 Pasal Normal + 3 Pasal Jebakan: Penahanan Ijazah, Probation PKWT, Penalti Resign 3x Gaji)',
    text: `PERJANJIAN KERJA WAKTU TERTENTU (PKWT)

Pasal 1 - Ruang Lingkup dan Jabatan
Pihak Kedua diterima bekerja sebagai Staf Operasional Digital pada Divisi Operasional Pihak Pertama selama jangka waktu 12 (dua belas) bulan terhitung sejak tanggal penandatanganan perjanjian ini.

Pasal 2 - Jam Kerja dan Waktu Istirahat
Jam kerja normal adalah hari Senin sampai dengan Jumat pukul 09.00 WIB hingga 17.30 WIB dengan waktu istirahat selama 1 (satu) jam setiap harinya, sesuai ketentuan 40 jam kerja per minggu.

Pasal 3 - Masa Percobaan (Probation) dan Pemotongan Upah
Selama 3 (tiga) bulan pertama berlakunya PKWT ini, Pihak Kedua wajib menjalani masa percobaan (probation) di mana upah bulanan dipotong sebesar 50% (lima puluh persen) menjadi Rp 2.750.000 per bulan, dan Pihak Pertama berhak memberhentikan Pihak Kedua sewaktu-waktu tanpa kompensasi apa pun.

Pasal 4 - Jaminan Dokumen Asli dan Penahanan Ijazah
Sebagai jaminan komitmen kerja selama kontrak berlangsung, Pihak Kedua wajib menyerahkan ijazah asli pendidikan terakhir untuk ditahan oleh bagian HRD Perusahaan. Apabila Pihak Kedua meminta kembali ijazah asli sebelum masa kontrak berakhir, Pihak Kedua wajib membayar uang tebusan penalti sebesar Rp 15.000.000,- (lima belas juta rupiah).

Pasal 5 - Jaminan Sosial dan Fasilitas Kesehatan
Pihak Pertama wajib mendaftarkan Pihak Kedua ke dalam program BPJS Ketenagakerjaan dan BPJS Kesehatan sesuai ketentuan peraturan perundang-undangan yang berlaku sejak bulan pertama kerja efektif.

Pasal 6 - Hak Cuti Tahunan
Pihak Kedua berhak atas cuti tahunan sebanyak 12 (dua belas) hari kerja setelah bekerja selama 12 (dua belas) bulan secara terus menerus dengan tetap menerima upah penuh.

Pasal 7 - Penalti Pengunduran Diri (Resign) Sebelum Masa Kontrak Berakhir
Apabila Pihak Kedua mengundurkan diri (resign) sebelum jangka waktu PKWT berakhir dengan alasan apa pun, Pihak Kedua diwajibkan membayar denda penalti tunai kepada Perusahaan sebesar 3x gaji bulanan atau senilai Rp 16.500.000 secara langsung tanpa memperhitungkan sisa masa kontrak.

Pasal 8 - Kerahasiaan Informasi Perusahaan
Pihak Kedua wajib menjaga kerahasiaan data internal perusahaan, daftar klien, serta sistem kerja dan tidak membocorkannya kepada pihak ketiga selama dan setelah masa kerja berakhir.

Pasal 9 - Penyelesaian Perselisihan Hubungan Industrial
Apabila terjadi perselisihan dalam pelaksanaan perjanjian ini, kedua belah pihak sepakat untuk menyelesaikannya secara musyawarah mufakat terlebih dahulu sebelum menempuh jalur mediasi Dinas Ketenagakerjaan setempat.`,
  },
  {
    id: 'demo-sewa',
    label: 'Contoh Kontrak Sewa Kos Sepihak',
    shortLabel: 'Kontrak Sewa Kos Sepihak',
    category: 'sewa',
    recommendedBaseValue: 1_800_000,
    baseValueHint: 'Biaya Sewa Bulanan',
    summary: '9 Pasal (6 Pasal Normal + 3 Pasal Jebakan: Deposit Hangus, Kenaikan Tarif Sepihak, Masuk Kamar Tanpa Izin)',
    text: `PERJANJIAN SEWA-MENYEWA KAMAR KOS EKSLUSIF

Pasal 1 - Objek Sewa dan Para Pihak
Pemilik menyewakan 1 (satu) unit kamar nomor 204 beserta perabotan standar kepada Penyewa untuk digunakan semata-mata sebagai tempat tinggal pribadi yang layak huni.

Pasal 2 - Jangka Waktu dan Biaya Sewa Awal
Perjanjian sewa berlaku selama 12 (dua belas) bulan dengan biaya sewa awal sebesar Rp 1.800.000 (satu juta delapan ratus ribu rupiah) per bulan yang dibayarkan setiap tanggal 1 bulan berjalan.

Pasal 3 - Uang Jaminan (Security Deposit) Hangus Mutlak
Penyewa wajib menyetorkan uang jaminan (deposit) sebesar Rp 2.000.000 di awal sewa. Uang deposit tersebut menjadi hak milik Pemilik sepenuhnya dan dinyatakan hangus tidak dapat dikembalikan dalam kondisi apa pun saat masa sewa berakhir, meskipun kamar diserahkan dalam keadaan bersih dan tanpa kerusakan.

Pasal 4 - Kebersihan dan Ketertiban Bersama
Penyewa wajib menjaga kebersihan kamar serta area bersama seperti dapur umum dan koridor, serta membuang sampah pada tempat yang telah disediakan pengelola kos.

Pasal 5 - Kenaikan Harga Sewa Sepihak di Tengah Periode
Pemilik berhak menaikkan tarif harga sewa kamar hingga 25% (dua puluh lima persen) sewaktu-waktu secara sepihak di tengah periode masa sewa berjalan apabila biaya operasional naik, tanpa memerlukan persetujuan tertulis dari Penyewa.

Pasal 6 - Fasilitas Kamar dan Penggunaan Listrik
Setiap kamar dilengkapi tempat tidur, lemari pakaian, AC, serta akses internet Wi-Fi bersama; penggunaan alat elektronik berdaya besar di luar standar wajib dilaporkan kepada pengelola.

Pasal 7 - Hak Pemilik Masuk Kamar Tanpa Izin dan Pengusiran Sepihak
Pemilik memegang kunci cadangan dan berhak masuk ke dalam kamar Penyewa sewaktu-waktu tanpa izin atau pemberitahuan terlebih dahulu. Pemilik juga berhak memutus perjanjian secara sepihak dan melakukan pengusiran serta pengosongan kamar dalam waktu 24 jam tanpa mengembalikan sisa uang sewa yang telah dibayar.

Pasal 8 - Tata Tertib Tamu Berkunjung
Tamu yang berkunjung diizinkan berada di area ruang tamu bersama maksimal hingga pukul 22.00 WIB dan dilarang menginap tanpa registrasi kepada pengelola.

Pasal 9 - Penyerahan Kunci dan Perpanjangan Kontrak
Apabila Penyewa bermaksud memperpanjang masa sewa, Penyewa wajib menginformasikan kepada Pemilik paling lambat 14 (empat belas) hari sebelum masa sewa berakhir.`,
  },
  {
    id: 'demo-pinjaman',
    label: 'Contoh Perjanjian Pinjaman Jebakan',
    shortLabel: 'Perjanjian Pinjaman Jebakan',
    category: 'pinjaman',
    recommendedBaseValue: 10_000_000,
    baseValueHint: 'Pokok Pinjaman',
    summary: '9 Pasal (6 Pasal Normal + 3 Pasal Jebakan: Bunga/Denda 2%/Hari, Akses Kontak HP, Penyitaan Aset Tanpa Pengadilan)',
    text: `PERJANJIAN FASILITAS PINJAMAN DANA TUNAI

Pasal 1 - Nilai Pokok Pinjaman
Kreditur menyetujui pemberian fasilitas pinjaman dana tunai kepada Peminjam dengan nilai pokok pinjaman sebesar Rp 10.000.000 (sepuluh juta rupiah) yang dicairkan ke rekening bank atas nama Peminjam.

Pasal 2 - Jadwal Pembayaran Angsuran
Peminjam wajib melakukan pembayaran cicilan setiap tanggal 5 setiap bulan sesuai jadwal angsuran yang tercantum pada lembar ikhtisar pinjaman.

Pasal 3 - Bunga dan Denda Keterlambatan Harian Tanpa Batas
Apabila terjadi keterlambatan pembayaran angsuran melewati tanggal jatuh tempo, Peminjam dikenakan denda keterlambatan sebesar 2% per hari yang dihitung secara berlipat dari total pokok pinjaman tanpa batas maksimal akumulasi hingga melebihi 100% pokok pinjaman.

Pasal 4 - Metode Pembayaran Resmi
Seluruh pembayaran cicilan wajib ditransfer melalui nomor rekening virtual account resmi milik Kreditur yang tercantum di dalam aplikasi atau perjanjian ini.

Pasal 5 - Izin Akses Seluruh Daftar Kontak HP dan Galeri Foto
Dengan menandatangani perjanjian ini, Peminjam memberikan persetujuan penuh kepada Kreditur untuk mengakses seluruh daftar kontak telepon, galeri foto, dan riwayat panggilan di ponsel Peminjam, serta berhak menghubungi seluruh kontak tersebut apabila terjadi tunggakan pembayaran.

Pasal 6 - Kebenaran Data Identitas
Peminjam menjamin bahwa seluruh data identitas KTP dan dokumen pendukung yang diserahkan adalah benar, sah, dan merupakan data milik pribadi Peminjam.

Pasal 7 - Penyitaan Aset Pribadi Sepihak Tanpa Putusan Pengadilan
Apabila Peminjam menunggak lebih dari 7 (tujuh) hari kalender, Kreditur atau tim penagih lapangan yang ditunjuk berhak mendatangi kediaman Peminjam untuk mengambil paksa dan melakukan penyitaan aset, kendaraan, atau barang berharga milik Peminjam secara langsung tanpa memerlukan surat penetapan atau putusan pengadilan.

Pasal 8 - Bukti Pelunasan Pinjaman
Setelah seluruh kewajiban pokok yang sah dilunasi, Kreditur wajib menerbitkan surat keterangan lunas atau bukti pelunasan digital kepada Peminjam paling lambat 3 (tiga) hari kerja.

Pasal 9 - Domisili Hukum dan Penyelesaian Sengketa
Apabila timbul perselisihan mengenai pelaksanaan perjanjian ini, kedua belah pihak berupaya menyelesaikan secara musyawarah sebelum menempuh jalur penyelesaian sengketa sesuai ketentuan hukum yang berlaku.`,
  },
];
