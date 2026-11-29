import type { ExtractedEntities, LegalRule } from '../types/legal';

const DEFAULT_BASE: Record<'kerja' | 'sewa' | 'pinjaman', number> = {
  kerja: 5_000_000,
  sewa: 1_800_000,
  pinjaman: 10_000_000,
};

function resolveBase(baseValue: number, category: 'kerja' | 'sewa' | 'pinjaman'): number {
  return baseValue > 0 ? baseValue : DEFAULT_BASE[category];
}

export const legalRules: LegalRule[] = [
  // ==========================================
  // KATEGORI 1: KONTRAK KERJA / MAGANG (6 ATURAN)
  // ==========================================
  {
    id: 'KRJ-01',
    kategori: 'kerja',
    judul_risiko: 'Penahanan Ijazah Asli & Dokumen Pribadi',
    pola_klausul_jebakan:
      'Karyawan wajib menyerahkan ijazah asli pendidikan terakhir, KTP asli, atau BPKB kepada perusahaan untuk ditahan sebagai jaminan selama masa kerja dan dikenakan denda tebusan jika mengambil sebelum kontrak berakhir.',
    kata_kunci_kritis: [
      'ijazah asli',
      'menahan ijazah',
      'penahanan ijazah',
      'diserahkan kepada perusahaan',
      'jaminan selama masa kerja',
      'dokumen asli',
      'tebusan ijazah',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'UU No. 13 Tahun 2003 & Pasal 372/374 KUHP (Jo. Putusan MA & SE Disnaker)',
    penjelasan_awam:
      'Perusahaan tidak berhak menyita atau menahan ijazah asli sebagai jaminan kerja. Jika ada klausul tebusan sebesar {{nominal}}, posisi tawar Anda terkunci saat melamar kerja lain atau pindah karier.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'kerja');
      const maxNominal = entities.nominals[0]?.value ?? 0;
      if (maxNominal > 0) {
        return {
          amount: maxNominal,
          formulaLabel: 'Biaya tebusan / penalti dokumen yang tertulis di pasal',
        };
      }
      return {
        amount: base * 3,
        formulaLabel: 'Estimasi 3 bulan kehilangan potensi penghasilan akibat ijazah tertahan',
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu HRD, terkait {{pasal_kontrak}} mengenai penyerahan ijazah asli sebagai jaminan (dengan konsekuensi {{nominal}}), mohon izin menyesuaikan menjadi penyerahan fotokopi terlegalisir dan memperlihatkan dokumen asli saat verifikasi saja. Mengacu pada {{dasar_hukum}} dan pedoman ketenagakerjaan, dokumen identitas dan ijazah asli merupakan hak pribadi pekerja yang tidak dapat dijadikan objek jaminan.',
  },
  {
    id: 'KRJ-02',
    kategori: 'kerja',
    judul_risiko: 'Masa Percobaan (Probation) di Dalam Kontrak PKWT',
    pola_klausul_jebakan:
      'Pekerja berstatus kontrak waktu tertentu PKWT wajib menjalani masa percobaan probation selama tiga bulan dengan upah dipotong setengah atau dapat diberhentikan sewaktu-waktu tanpa hak pesangon.',
    kata_kunci_kritis: [
      'masa percobaan',
      'probation',
      'pkwt',
      'waktu tertentu',
      'dipotong',
      'pemberhentian sepihak',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'Pasal 58 UU No. 13 Tahun 2003 jo. Pasal 12 PP No. 35 Tahun 2021',
    penjelasan_awam:
      'Perjanjian Kerja Waktu Tertentu (PKWT) dilarang keras mencantumkan masa percobaan (probation). Jika dicantumkan, syarat masa percobaan tersebut batal demi hukum dan pemotongan gaji {{persentase}} merugikan hak upah Anda.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'kerja');
      const pct = entities.percentages[0]?.value ?? 50;
      const months =
        entities.durations.find((d) => d.unit === 'bulan')?.value ?? 3;
      const loss = Math.round(base * (pct / 100) * months);
      return {
        amount: loss,
        formulaLabel: `Potongan ${pct}% x ${months} bulan masa percobaan ilegal`,
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu HRD, pada {{pasal_kontrak}} tercantum masa percobaan (probation) pada skema kontrak PKWT dengan penyesuaian upah {{nominal}}. Merujuk pada {{dasar_hukum}}, PKWT tidak diperbolehkan mensyaratkan masa percobaan dan ketentuan tersebut batal demi hukum. Mohon klausul probation dihapus dan upah dibayarkan penuh sejak hari pertama bekerja.',
  },
  {
    id: 'KRJ-03',
    kategori: 'kerja',
    judul_risiko: 'Denda Penalti Resign Melebihi Sisa Kontrak',
    pola_klausul_jebakan:
      'Apabila karyawan mengundurkan diri sebelum masa perjanjian berakhir, karyawan wajib membayar ganti rugi denda penalti sebesar kelipatan gaji atau nominal tetap yang melebihi sisa gaji masa kontrak.',
    kata_kunci_kritis: [
      'mengundurkan diri',
      'resign',
      'denda penalti',
      'ganti rugi',
      'kali gaji',
      'x gaji',
      'sebelum masa kontrak berakhir',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'Pasal 62 UU No. 13 Tahun 2003 & PP No. 35 Tahun 2021',
    penjelasan_awam:
      'Pasal ini menjebak pekerja dengan denda resign sebesar {{nominal}} ({{kelipatan}}). Secara hukum, ganti rugi pemutusan PKWT maksimal hanya sebesar upah sampai batas waktu berakhirnya kontrak, bukan denda berlipat sewenang-wenang, dan wajib berlaku timbal balik jika perusahaan yang memutus duluan.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'kerja');
      if (entities.multipliers.length > 0) {
        const factor = entities.multipliers[0].factor;
        return {
          amount: Math.round(base * factor),
          formulaLabel: `${factor}x Nilai Gaji Dasar (${base.toLocaleString('id-ID')})`,
        };
      }
      if (entities.nominals.length > 0) {
        return {
          amount: entities.nominals[0].value,
          formulaLabel: 'Nominal penalti resign yang tertulis pada pasal',
        };
      }
      return {
        amount: base * 3,
        formulaLabel: 'Estimasi penalti 3x gaji bulanan',
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu HRD, saya ingin mendiskusikan {{pasal_kontrak}} mengenai penalti pengunduran diri sebesar {{nominal}}. Berdasarkan {{dasar_hukum}}, kewajiban ganti rugi dalam PKWT berlaku secara seimbang untuk kedua belah pihak dengan batas maksimal sebesar sisa upah hingga berakhirnya kontrak, bukan penalti tetap berlipat. Mohon agar klausul dibuat timbal balik dan proporsional atau menggunakan mekanisme one month notice tanpa penalti tambahan.',
  },
  {
    id: 'KRJ-04',
    kategori: 'kerja',
    judul_risiko: 'Kewajiban Lembur Tanpa Upah Tambahan',
    pola_klausul_jebakan:
      'Karyawan bersedia bekerja lembur di luar jam kerja normal maupun di hari libur nasional apabila dibutuhkan operasional tanpa berhak menuntut uang lembur atau kompensasi tambahan.',
    kata_kunci_kritis: [
      'lembur',
      'di luar jam kerja',
      'tanpa upah',
      'tanpa kompensasi',
      'hari libur',
      'tidak dibayar',
    ],
    tingkat_bahaya: 'KUNING',
    dasar_hukum: 'Pasal 78 UU No. 13 Tahun 2003 jo. Pasal 26–35 PP No. 35 Tahun 2021',
    penjelasan_awam:
      'Kerja melebihi 40 jam seminggu wajib dihitung sebagai jam lembur dan dibayar sesuai tarif resmi PP 35/2021. Menghapus hak uang lembur secara sepihak melanggar standar perlindungan waktu kerja.',
    rumus_dampak: (_entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'kerja');
      const hourlyRate = Math.round(base / 173);
      // Asumsi 20 jam lembur/bulan * 1.75x rata-rata * 6 bulan
      const estimatedLoss = hourlyRate * 2 * 15 * 6;
      return {
        amount: estimatedLoss,
        formulaLabel: 'Estimasi 15 jam lembur/bln tidak dibayar selama 6 bulan (upah/173)',
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu HRD, menanggapi {{pasal_kontrak}} tentang jam kerja lembur tanpa kompensasi, mohon agar disesuaikan dengan {{dasar_hukum}} di mana kerja melebihi 40 jam/minggu berhak atas upah lembur resmi atau kompensasi cuti pengganti (time-off in lieu) yang disepakati bersama.',
  },
  {
    id: 'KRJ-05',
    kategori: 'kerja',
    judul_risiko: 'Pemotongan Gaji Sepihak untuk Kerugian Operasional',
    pola_klausul_jebakan:
      'Perusahaan berhak memotong gaji karyawan secara sepihak dan langsung hingga habis apabila terjadi selisih kas, kerusakan alat kerja, atau kerugian bisnis tanpa pembuktian kesalahan.',
    kata_kunci_kritis: [
      'memotong gaji',
      'potongan upah',
      'secara sepihak',
      'selisih kas',
      'kerusakan barang',
      'dibebankan kepada karyawan',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'Pasal 63–65 PP No. 36 Tahun 2021 tentang Pengupahan',
    penjelasan_awam:
      'Pemotongan upah untuk denda atau ganti rugi tidak boleh dilakukan sepihak dan total seluruh potongan maksimal 50% dari upah yang diterima, serta harus didahului pembuktian kelalaian yang adil.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'kerja');
      if (entities.nominals.length > 0) {
        return {
          amount: entities.nominals[0].value,
          formulaLabel: 'Batas nilai pemotongan gaji yang tercantum',
        };
      }
      const pct = entities.percentages[0]?.value ?? 50;
      return {
        amount: Math.round(base * (pct / 100)),
        formulaLabel: `Potongan ${pct}% dari gaji bulanan per kejadian`,
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu HRD, terkait {{pasal_kontrak}} mengenai pemotongan upah atas risiko operasional, mengacu pada {{dasar_hukum}}, pemotongan gaji hanya dapat dilakukan setelah pembuktian objektif atas unsur kesengajaan/kelalaian berat dan total potongan tidak boleh melebihi batas 50% dari gaji bulanan. Mohon klausul ini direvisi agar ada mekanisme berita acara klarifikasi terlebih dahulu.',
  },
  {
    id: 'KRJ-06',
    kategori: 'kerja',
    judul_risiko: 'Larangan Bekerja di Industri Serupa (Non-Compete) Tanpa Kompensasi',
    pola_klausul_jebakan:
      'Setelah berhenti bekerja karena alasan apa pun, karyawan dilarang bekerja di perusahaan kompetitor atau bidang industri sejenis di seluruh Indonesia selama bertahun-tahun dengan ancaman ganti rugi.',
    kata_kunci_kritis: [
      'kompetitor',
      'bidang sejenis',
      'industri serupa',
      'dilarang bekerja',
      'non-compete',
      'persaingan',
    ],
    tingkat_bahaya: 'KUNING',
    dasar_hukum: 'Pasal 31 UU No. 13 Tahun 2003 & Pasal 28D Ayat (2) UUD 1945',
    penjelasan_awam:
      'Setiap warga negara berhak memilih pekerjaan. Klausul non-compete yang terlalu luas tanpa kompensasi khusus membatasi hak Anda mencari nafkah dan berisiko gugatan sebesar {{nominal}}.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'kerja');
      if (entities.nominals.length > 0) {
        return {
          amount: entities.nominals[0].value,
          formulaLabel: 'Ancaman ganti rugi klausul non-compete',
        };
      }
      const months =
        entities.durations.find((d) => d.unit === 'tahun')?.value
          ? entities.durations.find((d) => d.unit === 'tahun')!.value * 12
          : entities.durations.find((d) => d.unit === 'bulan')?.value ?? 6;
      return {
        amount: base * Math.min(months, 12),
        formulaLabel: `Potensi kehilangan pendapatan hingga ${Math.min(months, 12)} bulan`,
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu HRD, pada {{pasal_kontrak}} mengenai larangan bekerja di industri sejenis, merujuk pada {{dasar_hukum}}, setiap tenaga kerja berhak memilih pekerjaan. Saya bersedia menjaga kerahasiaan data dan rahasia dagang (NDA), namun mohon pembatasan bekerja di industri serupa dihapus atau dipersempit khusus pada klien langsung dalam jangka waktu wajar dengan kompensasi taman (garden leave).',
  },

  // ==========================================
  // KATEGORI 2: SEWA KOS / PROPERTI (6 ATURAN)
  // ==========================================
  {
    id: 'SWA-01',
    kategori: 'sewa',
    judul_risiko: 'Uang Deposit Jaminan Hangus Mutlak Tanpa Kerusakan',
    pola_klausul_jebakan:
      'Uang jaminan security deposit yang telah disetorkan penyewa menjadi hak milik pemilik sepenuhnya dan hangus tidak dapat dikembalikan dalam kondisi apa pun meskipun kamar diserahkan dalam keadaan baik dan bersih.',
    kata_kunci_kritis: [
      'deposit',
      'uang jaminan',
      'hangus',
      'tidak dapat dikembalikan',
      'hak milik pemilik',
      'dalam kondisi apa pun',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'Pasal 1320, 1338 & 1562 KUHPerdata Buku III',
    penjelasan_awam:
      'Uang deposit sebesar {{nominal}} secara hukum adalah titipan jaminan kerusakan, bukan pendapatan tambahan pemilik kos. Jika kamar dikembalikan utuh sesuai kondisi awal (di luar keausan wajar), deposit wajib dikembalikan 100%.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'sewa');
      if (entities.nominals.length > 0) {
        return {
          amount: entities.nominals[0].value,
          formulaLabel: 'Nilai deposit jaminan yang berisiko hangus sepihak',
        };
      }
      return {
        amount: base,
        formulaLabel: 'Estimasi 1 bulan uang sewa sebagai deposit yang hangus',
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu Pemilik Kos, terkait {{pasal_kontrak}} tentang uang jaminan/deposit sebesar {{nominal}}, mohon kejelasannya agar disesuaikan berdasarkan {{dasar_hukum}}. Karena deposit bersifat jaminan kerusakan, mohon dicantumkan bahwa deposit akan dikembalikan penuh maksimal 7 hari kerja setelah serah terima kunci apabila tidak ada kerusakan di luar pemakaian wajar (fair wear and tear).',
  },
  {
    id: 'SWA-02',
    kategori: 'sewa',
    judul_risiko: 'Kenaikan Harga Sewa Sepihak di Tengah Masa Kontrak',
    pola_klausul_jebakan:
      'Pemilik berhak menaikkan tarif harga sewa kamar atau biaya bulanan sewaktu-waktu secara sepihak di tengah periode sewa berjalan sesuai kebijakan pemilik tanpa persetujuan penyewa.',
    kata_kunci_kritis: [
      'menaikkan harga sewa',
      'kenaikan tarif',
      'sewaktu-waktu',
      'tengah periode',
      'masa sewa berjalan',
      'sepihak',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'Pasal 1338 Ayat (1) & (2) KUHPerdata (Asas Pacta Sunt Servanda)',
    penjelasan_awam:
      'Harga sewa yang sudah disepakati mengikat kedua pihak sampai masa kontrak habis. Pemilik tidak boleh menaikkan harga sebesar {{persentase}} secara tiba-tiba di tengah periode kontrak berjalan.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'sewa');
      const pct = entities.percentages[0]?.value ?? 20;
      const monthlyIncrease = Math.round(base * (pct / 100));
      return {
        amount: monthlyIncrease * 6,
        formulaLabel: `Kenaikan ${pct}% x 6 bulan sisa masa sewa`,
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu Pemilik, mengenai {{pasal_kontrak}} yang memungkinkan penyesuaian tarif sewa di tengah masa kontrak, mengacu pada {{dasar_hukum}}, perjanjian yang telah disepakati mengikat hingga masa sewa berakhir. Mohon direvisi agar tarif sewa tetap terkunci selama periode kontrak berjalan dan penyesuaian harga hanya berlaku saat perpanjangan periode berikutnya dengan pemberitahuan 30 hari sebelumnya.',
  },
  {
    id: 'SWA-03',
    kategori: 'sewa',
    judul_risiko: 'Pemilik Berhak Masuk Kamar Tanpa Izin & Pengusiran Sepihak',
    pola_klausul_jebakan:
      'Pemilik memiliki kunci cadangan dan berhak masuk ke dalam kamar atau properti sewaktu-waktu tanpa izin penyewa serta berhak memutus sewa dan mengusir penyewa dalam waktu singkat tanpa pengembalian sisa uang sewa.',
    kata_kunci_kritis: [
      'masuk ke dalam kamar',
      'tanpa izin',
      'kunci cadangan',
      'mengusir',
      'pengosongan paksa',
      'memutus sewa sepihak',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'Pasal 1550 & 1556 KUHPerdata serta Pasal 167 KUHP (Perlindungan Privasi Penghuni)',
    penjelasan_awam:
      'Selama masa sewa sah berjalan, penyewa berhak atas ketenteraman dan privasi penuh (quiet enjoyment). Pemilik wajib meminta izin dan memberi pemberitahuan sebelum masuk kamar, serta tidak boleh mengusir mendadak dan menghanguskan sisa sewa.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'sewa');
      if (entities.nominals.length > 0) {
        return {
          amount: entities.nominals[0].value,
          formulaLabel: 'Potensi kerugian sisa uang sewa & biaya pindah mendadak',
        };
      }
      return {
        amount: base * 2 + 750_000,
        formulaLabel: 'Estimasi 2 bulan sisa sewa hangus + biaya pindahan mendadak',
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu Pemilik, pada {{pasal_kontrak}} mengenai akses masuk kamar tanpa pemberitahuan dan pemutusan sewa mendadak, merujuk pada {{dasar_hukum}}, penyewa berhak atas privasi hunian selama masa sewa berlangsung. Mohon agar ditambahkan syarat pemberitahuan minimal 24 jam sebelum inspeksi/perbaikan (kecuali darurat kebakaran/kebocoran) serta pengembalian sisa sewa secara pro-rata jika pengakhiran bukan karena pelanggaran berat.',
  },
  {
    id: 'SWA-04',
    kategori: 'sewa',
    judul_risiko: 'Beban Perbaikan Kerusakan Struktural Ditanggung Penyewa',
    pola_klausul_jebakan:
      'Segala bentuk kerusakan bangunan, atap bocor, pipa bocor di dalam dinding, instalasi listrik utama, dan pemeliharaan besar menjadi tanggung jawab dan biaya penyewa sepenuhnya.',
    kata_kunci_kritis: [
      'kerusakan bangunan',
      'atap bocor',
      'pipa bocor',
      'instalasi listrik',
      'struktural',
      'tanggung jawab penyewa',
    ],
    tingkat_bahaya: 'KUNING',
    dasar_hukum: 'Pasal 1550 Ayat (2) & Pasal 1551–1552 KUHPerdata',
    penjelasan_awam:
      'Menurut KUHPerdata, perbaikan kecil rutin memang tugas penyewa, tetapi perbaikan besar/struktural (atap bocor, tembok retak, instalasi pipa/listrik utama) wajib ditanggung pemilik properti.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'sewa');
      if (entities.nominals.length > 0) {
        return {
          amount: entities.nominals[0].value,
          formulaLabel: 'Estimasi biaya perbaikan yang dibebankan ke penyewa',
        };
      }
      return {
        amount: Math.max(1_500_000, base),
        formulaLabel: 'Estimasi biaya perbaikan struktural/instalasi utama',
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu Pemilik, terkait {{pasal_kontrak}} mengenai biaya perbaikan, mengacu pada {{dasar_hukum}}, kewajiban penyewa terbatas pada kerusakan ringan akibat pemakaian harian. Mohon diperjelas bahwa kerusakan struktural (atap, kebocoran pipa tertanam, kelistrikan utama, atau cacat tersembunyi) tetap menjadi tanggung jawab pemilik.',
  },
  {
    id: 'SWA-05',
    kategori: 'sewa',
    judul_risiko: 'Denda Keterlambatan Bayar Sewa Harian yang Berlebihan',
    pola_klausul_jebakan:
      'Keterlambatan pembayaran sewa bulanan dikenakan denda harian progresif per hari atau penyegelan gembok kamar dan pemutusan aliran listrik secara langsung.',
    kata_kunci_kritis: [
      'denda keterlambatan',
      'denda per hari',
      'gembok kamar',
      'memutus listrik',
      'terlambat membayar sewa',
    ],
    tingkat_bahaya: 'KUNING',
    dasar_hukum: 'Pasal 1249, 1339 & 1347 KUHPerdata (Asas Kepatutan & Proporsionalitas)',
    penjelasan_awam:
      'Denda keterlambatan sebesar {{nominal}} atau {{persentase}} per hari jika melebihi kewajaran dan disertai penyegelan akses hunian dapat memberatkan secara tidak proporsional.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'sewa');
      if (entities.nominals.length > 0) {
        return {
          amount: entities.nominals[0].value * 10,
          formulaLabel: 'Simulasi 10 hari denda keterlambatan sewa',
        };
      }
      const pct = entities.percentages[0]?.value ?? 5;
      return {
        amount: Math.round(base * (pct / 100) * 10),
        formulaLabel: `Simulasi denda ${pct}% x 10 hari keterlambatan`,
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu Pemilik, pada {{pasal_kontrak}} tentang denda keterlambatan ({{nominal}}), mohon dipertimbangkan masa tenggang (grace period) 3–5 hari kalender serta besaran denda yang wajar tanpa pemutusan akses listrik/air maupun penyegelan barang pribadi penyewa, sesuai prinsip kepatutan dalam {{dasar_hukum}}.',
  },
  {
    id: 'SWA-06',
    kategori: 'sewa',
    judul_risiko: 'Pembatalan Sepihak oleh Pemilik Tanpa Ganti Rugi',
    pola_klausul_jebakan:
      'Apabila pemilik menjual properti atau membutuhkan kamar kembali sebelum masa kontrak selesai, perjanjian sewa otomatis batal tanpa kewajiban ganti rugi kepada penyewa.',
    kata_kunci_kritis: [
      'menjual properti',
      'dijual',
      'otomatis batal',
      'tanpa ganti rugi',
      'membutuhkan kembali',
    ],
    tingkat_bahaya: 'KUNING',
    dasar_hukum: 'Pasal 1576 KUHPerdata ("Jual Beli Tidak Memutuskan Sewa")',
    penjelasan_awam:
      'Hukum Indonesia menganut asas jual beli tidak memutuskan sewa-menyewa (Pasal 1576 KUHPerdata). Pemilik baru tetap wajib menghormati sisa kontrak sewa Anda sampai selesai.',
    rumus_dampak: (_entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'sewa');
      return {
        amount: base * 2,
        formulaLabel: 'Estimasi kerugian sisa masa sewa & biaya relokasi mendadak',
      };
    },
    template_negosiasi:
      'Halo Bapak/Ibu Pemilik, terkait {{pasal_kontrak}} apabila properti dialihkan/dijual, mengacu pada {{dasar_hukum}} ("jual beli tidak memutuskan sewa"), hak sewa saya tetap berjalan hingga akhir periode kontrak atau jika disepakati pengakhiran lebih awal wajib disertai pengembalian sisa sewa penuh ditambah kompensasi biaya pindahan.',
  },

  // ==========================================
  // KATEGORI 3: PINJAMAN / CICILAN (6 ATURAN)
  // ==========================================
  {
    id: 'PJM-01',
    kategori: 'pinjaman',
    judul_risiko: 'Bunga & Denda Keterlambatan Mencekik Melebihi Batas OJK',
    pola_klausul_jebakan:
      'Peminjam dikenakan bunga pinjaman dan denda keterlambatan harian sebesar persentase tinggi per hari secara berlipat tanpa batas maksimal sehingga total kewajiban melebihi seratus persen pokok pinjaman.',
    kata_kunci_kritis: [
      'bunga',
      'denda keterlambatan',
      'per hari',
      'tanpa batas',
      'berlipat',
      'melebihi pokok',
      'bunga harian',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'POJK No. 22 Tahun 2023 & SEOJK No. 19/SEOJK.06/2023 (Jo. POJK 10/2022)',
    penjelasan_awam:
      'Sesuai ketentuan OJK untuk pinjaman konsumtif, total seluruh bunga, biaya, dan denda keterlambatan tidak boleh melampaui 100% dari nilai pokok pinjaman, dan batas manfaat ekonomi harian dibatasi ketat. Bunga/denda {{persentase}} per hari berisiko menjerat utang berkali lipat.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'pinjaman');
      const pct = entities.percentages[0]?.value ?? 2;
      // Simulasi akumulasi 60 hari keterlambatan
      const accumulated = Math.round(base * (pct / 100) * 60);
      return {
        amount: accumulated,
        formulaLabel: `Simulasi akumulasi bunga/denda ${pct}%/hari selama 60 hari atas pokok Rp ${base.toLocaleString('id-ID')}`,
      };
    },
    template_negosiasi:
      'Yth. Tim Layanan Kreditur, pada {{pasal_kontrak}} tercantum skema bunga/denda keterlambatan ({{persentase}}) tanpa batas akumulasi yang jelas. Merujuk pada {{dasar_hukum}}, mohon disesuaikan agar batas manfaat ekonomi harian dan total denda serta bunga tidak melebihi batas maksimal 100% dari nilai pokok pinjaman sesuai regulasi OJK.',
  },
  {
    id: 'PJM-02',
    kategori: 'pinjaman',
    judul_risiko: 'Izin Akses Seluruh Daftar Kontak HP, Galeri & Penyebaran Data',
    pola_klausul_jebakan:
      'Peminjam memberikan persetujuan penuh bagi penyelenggara untuk mengakses seluruh daftar kontak telepon, riwayat panggilan, galeri foto, dan menghubungi pihak ketiga atau kontak darurat di luar daftar darurat jika telat bayar.',
    kata_kunci_kritis: [
      'daftar kontak',
      'kontak hp',
      'galeri foto',
      'seluruh kontak',
      'menghubungi seluruh',
      'akses kamera',
      'penyebaran data',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'Pasal 26 & 42 POJK No. 10/POJK.05/2022 & UU No. 27 Tahun 2022 tentang PDP',
    penjelasan_awam:
      'Penyelenggara pinjaman resmi hanya boleh mengakses Kamera, Mikrofon, dan Lokasi (CAMILAN) serta menghubungi kontak darurat hanya untuk konfirmasi keberadaan, BUKAN menyedot seluruh daftar kontak HP dan galeri untuk mempermalukan Anda.',
    rumus_dampak: (_entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'pinjaman');
      return {
        amount: base,
        formulaLabel: 'Risiko kerugian reputasi, penyalahgunaan data pribadi & potensi pemerasan setara pokok pinjaman',
      };
    },
    template_negosiasi:
      'Yth. Tim Kepatuhan Kreditur, terkait {{pasal_kontrak}} tentang akses daftar kontak ponsel dan penyebaran informasi tagihan kepada pihak ketiga, berdasarkan {{dasar_hukum}}, akses data pribadi hanya terbatas pada izin esensial dan penagihan dilarang menghubungi pihak di luar kontak darurat resmi maupun menyebarluaskan data pribadi. Mohon klausul akses kontak dan galeri dihapus.',
  },
  {
    id: 'PJM-03',
    kategori: 'pinjaman',
    judul_risiko: 'Penyitaan Aset & Barang Pribadi Sepihak Tanpa Putusan Pengadilan',
    pola_klausul_jebakan:
      'Apabila peminjam menunggak, kreditur atau pihak ketiga penagih berhak mendatangi rumah, mendobrak, dan menyita paksa barang berharga, kendaraan, atau aset milik peminjam secara langsung tanpa prosedur hukum atau putusan pengadilan.',
    kata_kunci_kritis: [
      'menyita',
      'penyitaan aset',
      'tanpa putusan pengadilan',
      'mengambil paksa',
      'penarikan barang',
      'eksekusi langsung',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'POJK No. 22 Tahun 2023 & Putusan MK No. 18/PUU-XVII/2019 (Eksekusi Jaminan)',
    penjelasan_awam:
      'Kreditur atau debt collector tidak boleh menyita aset pribadi secara paksa tanpa akta jaminan fidusia yang sah dan proses hukum/persetujuan sukarela atau penetapan pengadilan. Penyitaan paksa merupakan perbuatan melawan hukum.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'pinjaman');
      if (entities.nominals.length > 0) {
        return {
          amount: entities.nominals[0].value,
          formulaLabel: 'Nilai aset/jaminan yang berisiko dieksekusi sepihak',
        };
      }
      return {
        amount: Math.round(base * 1.5),
        formulaLabel: 'Estimasi nilai aset pribadi 1,5x pokok pinjaman yang berisiko disita paksa',
      };
    },
    template_negosiasi:
      'Yth. Tim Legal Kreditur, pada {{pasal_kontrak}} mengenai hak penyitaan aset secara langsung tanpa penetapan pengadilan, merujuk pada {{dasar_hukum}}, eksekusi barang atau jaminan tidak dapat dilakukan secara sepihak dengan paksaan tanpa sertifikat jaminan resmi dan penetapan eksekusi pengadilan. Mohon klausul direvisi agar penyelesaian wanprestasi ditempuh melalui musyawarah restrukturisasi atau jalur hukum perdata yang sah.',
  },
  {
    id: 'PJM-04',
    kategori: 'pinjaman',
    judul_risiko: 'Potongan Biaya Admin & Provisi Ekstrem di Awal Pencairan',
    pola_klausul_jebakan:
      'Biaya administrasi, provisi, dan biaya platform sebesar persentase besar langsung dipotong di muka dari dana pokok pencairan sehingga peminjam menerima dana jauh lebih kecil tetapi wajib mencicil pokok penuh.',
    kata_kunci_kritis: [
      'biaya administrasi',
      'provisi',
      'dipotong di muka',
      'potongan pencairan',
      'biaya platform',
      'dana cair',
    ],
    tingkat_bahaya: 'KUNING',
    dasar_hukum: 'Pasal 18 & 29 POJK No. 22 Tahun 2023 tentang Transparansi Produk Keuangan',
    penjelasan_awam:
      'Biaya admin di awal sebesar {{persentase}} atau {{nominal}} membuat bunga efektif pinjaman jauh lebih mahal dari angka yang diiklankan karena Anda membayar cicilan atas uang yang tidak pernah Anda terima.',
    rumus_dampak: (entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'pinjaman');
      if (entities.nominals.length > 0) {
        return {
          amount: entities.nominals[0].value,
          formulaLabel: 'Potongan biaya admin/provisi di awal pencairan',
        };
      }
      const pct = entities.percentages[0]?.value ?? 15;
      return {
        amount: Math.round(base * (pct / 100)),
        formulaLabel: `Potongan di muka ${pct}% dari pokok Rp ${base.toLocaleString('id-ID')}`,
      };
    },
    template_negosiasi:
      'Yth. Tim Kreditur, terkait {{pasal_kontrak}} mengenai potongan biaya admin/provisi sebesar {{nominal}} di muka, mohon transparansi rincian APR (bunga efektif tahunan) sesuai {{dasar_hukum}} dan penyesuaian agar biaya administrasi berada dalam batas wajar sesuai standar OJK.',
  },
  {
    id: 'PJM-05',
    kategori: 'pinjaman',
    judul_risiko: 'Klausul Perubahan Syarat & Suku Bunga Sepihak oleh Kreditur',
    pola_klausul_jebakan:
      'Kreditur berhak mengubah tingkat suku bunga, jadwal cicilan, dan syarat perjanjian sewaktu-waktu tanpa pemberitahuan sebelumnya dan peminjam dianggap otomatis menyetujui.',
    kata_kunci_kritis: [
      'mengubah suku bunga',
      'perubahan syarat',
      'sewaktu-waktu',
      'tanpa pemberitahuan',
      'dianggap menyetujui',
    ],
    tingkat_bahaya: 'KUNING',
    dasar_hukum: 'Pasal 18 UU No. 8 Tahun 1999 (Perlindungan Konsumen) & POJK No. 22 Tahun 2023',
    penjelasan_awam:
      'Klausul baku yang mengizinkan pelaku usaha mengubah aturan dan bunga secara sepihak tanpa persetujuan konsumen termasuk klausul eksonerasi yang dilarang UU Perlindungan Konsumen.',
    rumus_dampak: (_entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'pinjaman');
      return {
        amount: Math.round(base * 0.25),
        formulaLabel: 'Estimasi lonjakan 25% kewajiban bunga akibat perubahan sepihak',
      };
    },
    template_negosiasi:
      'Yth. Tim Kreditur, pada {{pasal_kontrak}} mengenai perubahan suku bunga dan syarat sepihak tanpa persetujuan, mengacu pada {{dasar_hukum}}, setiap perubahan materiil atas suku bunga dan skema pembayaran wajib diberitahukan minimal 30 hari kerja sebelumnya dan memperoleh persetujuan tertulis nasabah.',
  },
  {
    id: 'PJM-06',
    kategori: 'pinjaman',
    judul_risiko: 'Penagihan Tanpa Batas Waktu & Ancaman Intimidasi',
    pola_klausul_jebakan:
      'Pihak penagih berhak melakukan penagihan kapan saja selama dua puluh empat jam termasuk tengah malam maupun ke tempat kerja peminjam serta memublikasikan status gagal bayar.',
    kata_kunci_kritis: [
      '24 jam',
      'tengah malam',
      'tempat kerja',
      'penagih',
      'memublikasikan',
      'intimidasi',
    ],
    tingkat_bahaya: 'MERAH',
    dasar_hukum: 'Pasal 62 POJK No. 22 Tahun 2023 tentang Tata Cara Penagihan',
    penjelasan_awam:
      'Aturan OJK secara tegas membatasi waktu penagihan hanya pukul 08.00–20.00 waktu setempat di alamat domisili peminjam, dan melarang keras intimidasi, ancaman, maupun mempermalukan di kantor atau media sosial.',
    rumus_dampak: (_entities: ExtractedEntities, baseValue: number) => {
      const base = resolveBase(baseValue, 'pinjaman');
      return {
        amount: Math.round(base * 0.5),
        formulaLabel: 'Risiko gangguan pekerjaan & tekanan psikologis akibat penagihan ilegal',
      };
    },
    template_negosiasi:
      'Yth. Tim Kepatuhan Kreditur, terkait {{pasal_kontrak}} mengenai mekanisme penagihan ke tempat kerja dan di luar jam wajar, merujuk pada {{dasar_hukum}}, penagihan wajib dilakukan tanpa intimidasi, hanya pada pukul 08.00–20.00 waktu setempat, dan tidak mengganggu lingkungan kerja. Mohon klausul disesuaikan dengan standar etika penagihan OJK.',
  },
];
