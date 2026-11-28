export interface ElevatorPitchItem {
  id: string;
  title: string;
  durationOrContext: string;
  audience: string;
  script: string;
  whenToUse: string;
}

export interface TargetSegmentItem {
  id: string;
  name: string;
  badge: string;
  characteristics: string[];
  techNeeds: string[];
  commonProblems: string[];
  relevantServices: string[];
  howToFind: string[];
  approachChannels: string[];
  marketingAngle: string;
  samplePitch: string;
}

export interface SegmentMatrixRow {
  targetSegment: string;
  exampleBusiness: string;
  primaryNeed: string;
  recommendedServices: string[];
  entryOffer: string;
  actualUrl: string;
}

export interface ProspectingPlatformGuide {
  id: string;
  platformName: string;
  category: 'Search & Maps' | 'Social Media' | 'B2B & Directories' | 'Internal 1sLabs Engine';
  purpose: string;
  howToSearch: string[];
  sampleQueries: string[];
  prospectCriteria: string[];
  howToIdentifyNeed: string[];
  dataToRecord: string[];
  researchExample: {
    businessName: string;
    finding: string;
    recommendedService: string;
    category: 'Hot Lead' | 'Warm Lead' | 'Cold Lead';
  };
}

export interface LeadQualificationTier {
  tier: 'Hot Lead' | 'Warm Lead' | 'Cold Lead' | 'Not Qualified';
  badgeColor: 'rose' | 'amber' | 'blue' | 'neutral';
  summary: string;
  indicators: string[];
  recommendedAction: string;
  slaResponse: string;
}

export interface OutreachChannelGuide {
  id: string;
  channelName: string;
  bestFor: string;
  approachStrategy: string;
  dos: string[];
  donts: string[];
  templates: {
    firstMessage: string;
    followUp: string;
    whenInterested: string;
    whenRejected: string;
    inviteConsultation: string;
  };
}

export interface SalesFunnelStage {
  stageNumber: number;
  id: string;
  title: string;
  phaseGroup: 'Discovery & Research' | 'Outreach & Engagement' | 'Consultation & Closing' | 'Delivery & Retention';
  responsibleRole: 'Digital Marketing' | 'Sales / BD' | 'Owner / Lead' | 'Technical Team';
  goal: string;
  activities: string[];
  output: string;
  successIndicator: string;
  toolsUsed: string;
}

export interface ContentCategoryGuide {
  id: string;
  categoryName: string;
  purpose: string;
  bestPlatforms: string[];
  contentFormula: string;
  sampleHook: string;
  sampleCta: string;
}

export interface KpiMetricItem {
  id: string;
  kpiName: string;
  explanation: string;
  formula: string;
  howToRead: string;
  optimizationTip: string;
}

export interface ChecklistGroup {
  id: string;
  title: string;
  subtitle: string;
  items: {
    id: string;
    label: string;
    detail: string;
  }[];
}

// ============================================================================
// SECTION B: ABOUT 1SLABS & BRAND POSITIONING
// ============================================================================

export const ABOUT_1SLABS_DATA = {
  companyBackground:
    '1sLabs (beroperasi sebagai tim rekayasa teknologi 1sLabs / PT Satu Solusi Digital) berawal dari semangat software craftsmanship dan pemecahan masalah nyata menggunakan rekayasa perangkat lunak modern. Berbasis di Bandung, Jawa Barat, 1sLabs menjembatani kesenjangan antara rekayasa perangkat lunak berstandar tinggi dengan kebutuhan transformasi digital yang terjangkau bagi bisnis di Indonesia.',
  companyOverview:
    '1sLabs adalah digital solutions partner & penyedia infrastruktur cloud yang berfokus pada dua pilar utama: (1) Pengembangan solusi perangkat lunak kustom — mencakup Website Profesional, E-Commerce, Custom Web Application, Sistem Informasi Operasional (POS/Inventori/ERP), Integrasi API/AI, Annual Website Maintenance, dan IT Consulting dengan prinsip kepemilikan penuh (Pay Once); serta (2) Pengoperasian platform Managed Cloud Web Hosting mandiri yang mendukung runtime modern (Node.js, Laravel, MySQL, File Manager, dan Free Plan Developer Program).',
  visionAndMission: {
    note: 'Disusun berdasarkan prinsip operasional terverifikasi pada halaman About.tsx dan WorkplacePolicyPage.tsx (tanpa mengarang klaim sertifikasi eksternal).',
    vision:
      'Menjadi partner rekayasa teknologi terpercaya di Indonesia yang memberdayakan UMKM, bisnis lokal, startup, hingga institusi untuk memiliki aset teknologi berkualitas tinggi secara mandiri tanpa ketergantungan biaya sewa perangkat lunak berulang.',
    missions: [
      'Membangun website dan perangkat lunak bisnis berkinerja tinggi yang dirancang untuk skala jangka panjang (built for life).',
      'Menghadirkan transparansi biaya dan kepemilikan digital penuh melalui prinsip "Pay Once. Own & Use Forever."',
      'Menyediakan infrastruktur cloud hosting modern (Node.js, Laravel, MySQL) yang mudah diakses oleh pelaku bisnis, mahasiswa, dan developer Indonesia.',
      'Mendampingi klien melalui komunikasi transparan, standar kode yang bersih (clean code), dan konsultasi arsitektur yang objektif.'
    ]
  },
  businessPositioning:
    '1sLabs adalah partner teknologi yang membantu bisnis membangun, mengembangkan, dan mengoptimalkan solusi digital sesuai kebutuhan operasional dan pertumbuhan bisnis — dengan keunikan utama pada kepemilikan penuh (Pay Once) serta ekosistem cloud hosting mandiri.',
  targetMarketSummary:
    'UMKM yang ingin naik kelas, bisnis lokal (klinik, kuliner, jasa, konstruksi, distribusi), startup tahap MVP, perusahaan menengah-besar yang membutuhkan sistem informasi kustom bebas biaya per user, institusi pendidikan/perpustakaan, serta mahasiswa/developer Indonesia.',
  uniqueSellingPropositions: [
    {
      title: 'Pay Once. Own & Use Forever.',
      description:
        'Untuk pengembangan website dan custom software, klien membayar sekali untuk pembangunan dan memperoleh 100% kepemilikan source code, database, dan aset digital — tanpa biaya sewa lisensi SaaS bulanan dan tanpa biaya per akun karyawan.'
    },
    {
      title: 'Panel Cloud Hosting Modern Buatan In-House',
      description:
        '1sLabs mengoperasikan platform Customer Portal (/portal) sendiri yang mendukung deployment Node.js & Laravel via upload ZIP dari browser, File Manager drag-and-drop, Database MySQL Console & Backup harian, FTP, serta Web Analytics.'
    },
    {
      title: 'Menerima Perawatan Website Buatan Vendor Lain',
      description:
        'Melalui layanan Annual Website Maintenance, 1sLabs bersedia mengambil alih perbaikan bug, keamanan, dan perawatan website eksisting klien setelah melalui tahap Technical Assessment.'
    },
    {
      title: 'Konsultasi Awal & Pendampingan Migrasi Gratis',
      description:
        'Menyediakan sesi konsultasi pemetaan kebutuhan IT gratis (via /schedule atau WhatsApp) serta bantuan migrasi gratis dari hosting lama.'
    }
  ],
  brandPersonality: [
    { trait: 'Engineering-Led & Solutif', desc: 'Berbicara berdasarkan fakta teknis yang bisa dibuktikan, bukan janji pemasaran kosong.' },
    { trait: 'Transparan & Jujur', desc: 'Menjelaskan rincian biaya, cara kerja sistem, dan batasan teknis secara terbuka sejak awal.' },
    { trait: 'Aplikatif & Mudah Dipahami', desc: 'Mampu menerjemahkan istilah IT yang rumit menjadi bahasa manfaat bisnis yang dimengerti pemilik usaha.' },
    { trait: 'Modern & Rapi', desc: 'Mengutamakan desain antarmuka yang bersih, minimalis, elegan, dan berkinerja cepat.' }
  ],
  coreValues: [
    {
      title: 'Quality First',
      desc: 'Membangun website dan software profesional yang tampil elegan, berjalan cepat, dan dirancang untuk berkembang tanpa kompromi kualitas.'
    },
    {
      title: 'Long-Term Trust',
      desc: 'Pertumbuhan klien adalah prioritas utama, dicapai melalui komunikasi transparan, standar kode yang bersih, dan solusi yang andal.'
    },
    {
      title: 'Affordable & Transparent',
      desc: 'Kualitas rekayasa maksimal dengan harga transparan dan kepemilikan digital penuh tanpa biaya tersembunyi.'
    }
  ],
  whyChoose1sLabs: [
    'Kepemilikan aset penuh (100% source code & database diserahkan untuk proyek custom build).',
    'Bebas biaya lisensi per karyawan atau per cabang pada sistem operasional/POS kustom.',
    'Didukung infrastruktur server sendiri dan dokumentasi teknis lengkap di 1slabs.my.id/docs.',
    'Komunikasi langsung dengan tim engineer (respon cepat melalui WhatsApp Hotline +62 851-5629-6580 dan jadwal meeting /schedule).',
    'Pembayaran lokal yang mudah dan transparan (QRIS dengan bukti pembayaran & invoice resmi).'
  ],
  competitiveAdvantages: [
    'Kombinasi langka antara Software Development Studio (Pay Once) dan Cloud Hosting Provider (Node.js/Laravel Panel) dalam satu atap.',
    'Memiliki prototipe nyata yang bisa langsung didemokan ke calon klien (Nocturne Atelier E-Commerce, BlastFlow, Menu1s, Customer Portal 1sLabs).',
    'Memiliki sistem internal Business Lead Acquisition & Website Audit di Admin Dashboard (/admin) untuk mendukung kerja tim marketing.'
  ],
  verifiedFactsVsForbiddenClaims: {
    verifiedFacts: [
      'Website resmi: https://1slabs.my.id | Lokasi koordinasi: Bandung, Jawa Barat',
      'Kontak resmi: WhatsApp Hotline +62 851-5629-6580 | Email: info@1slabs.my.id | Instagram: @1slabs.id',
      'Jam layanan operasional (JSON-LD): Senin – Sabtu, 08:00 – 21:00 WIB',
      'Harga indikatif pada landing page: Website mulai Rp1.500.000, Custom Software mulai Rp3.000.000, IT Consulting mulai Rp750.000/sesi (konsultasi awal gratis), Cloud Hosting Rp750.000–Rp1.200.000/tahun (+ PPN 11%), Subdomain Pro Rp10.000/bulan'
    ],
    forbiddenClaims: [
      'DILARANG mengklaim angka "200+ Klien Aktif, 500+ Proyek Selesai, 10+ Tahun Pengalaman, 25+ Ahli" — angka tersebut adalah teks statis lama di komponen Stats.tsx yang tidak didukung bukti portofolio (portofolio terverifikasi berjumlah 15 proyek).',
      'DILARANG menjanjikan "Aktivasi Hosting Instan Otomatis Detik Itu Juga" — pembayaran QRIS memerlukan unggah bukti transfer dan verifikasi oleh admin.',
      'DILARANG mengklaim "Gratis Domain .com pada Free Plan" — Free Plan menggunakan subdomain *.1slabs.my.id.',
      'DILARANG mengklaim "Isolasi CageFS per akun cPanel masing-masing" atau "Login phpMyAdmin SSO sekali klik" — pengelolaan database dilakukan melalui tab Database MySQL Manager & SQL Console di dalam Customer Portal.',
      'DILARANG mengarang testimoni pelanggan fiktif atau menjanjikan "Pasti Ranking 1 Google dalam 3 Hari".'
    ]
  }
};

export const ELEVATOR_PITCHES: ElevatorPitchItem[] = [
  {
    id: 'pitch-15s',
    title: 'Versi Singkat (15 Detik)',
    durationOrContext: '15 Detik • Perkenalan Cepat / Chat Pembuka',
    audience: 'Semua Calon Pelanggan',
    script:
      'Kami dari 1sLabs, partner teknologi yang membantu bisnis membangun website profesional, sistem operasional custom, dan cloud hosting dengan prinsip Pay Once — cukup sekali bayar, 100% menjadi aset milik bisnis Anda tanpa biaya sewa aplikasi bulanan.',
    whenToUse: 'Saat membuka percakapan singkat di networking event, telepon pertama, atau paragraf pembuka WhatsApp.'
  },
  {
    id: 'pitch-30s',
    title: 'Versi Standar (30 Detik)',
    durationOrContext: '30 Detik • Penjelasan Komprehensif',
    audience: 'Pemilik Bisnis & Manajer',
    script:
      '1sLabs adalah partner solusi digital dan pengembangan software berbasis di Bandung. Kami membantu bisnis mulai dari pembuatan website company profile, toko online, aplikasi kasir & inventori gudang custom, perawatan website tahunan, hingga layanan cloud hosting Node.js & Laravel. Keunggulan utama kami adalah prinsip Pay Once: untuk setiap website atau software yang kami bangun, Anda memiliki 100% source code-nya tanpa terikat biaya langganan bulanan per karyawan.',
    whenToUse: 'Saat calon pelanggan bertanya "1sLabs itu bergerak di bidang apa dan apa bedanya dengan vendor lain?"'
  },
  {
    id: 'pitch-corporate',
    title: 'Versi Profesional (Untuk Perusahaan & Institusi)',
    durationOrContext: 'Formal B2B • Email / Meeting Manajemen',
    audience: 'Direktur, Manajer IT, Kepala Pengadaan, Institusi',
    script:
      '1sLabs merupakan mitra rekayasa perangkat lunak (software engineering partner) yang berfokus pada pengembangan aplikasi web enterprise, sistem informasi manajemen operasional, integrasi RESTful API, serta pemeliharaan sistem tahunan. Kami merancang arsitektur perangkat lunak yang mengikuti 100% SOP organisasi Anda dengan penyerahan hak milik intelektual (source code & database) secara penuh, sehingga perusahaan Anda memperoleh efisiensi investasi jangka panjang tanpa beban biaya lisensi per pengguna.',
    whenToUse: 'Saat menyusun surat penawaran email B2B, berdiskusi di LinkedIn, atau presentasi di hadapan pimpinan perusahaan/institusi.'
  },
  {
    id: 'pitch-umkm',
    title: 'Versi Santai & Aplikatif (Untuk UMKM)',
    durationOrContext: 'Ramah & Praktis • WhatsApp / DM Instagram',
    audience: 'Pemilik UMKM Kuliner, Fashion, Salon, Jasa Lokal',
    script:
      'Kak, kami dari 1sLabs biasa bantu usaha dan brand lokal supaya punya website katalog resmi, sistem pemesanan langsung ke WhatsApp, atau aplikasi kasir & stok sendiri. Enaknya di 1sLabs, sistemnya sekali bayar untuk pembuatan — jadi Kakak nggak perlu pusing bayar sewa aplikasi tiap bulan dan nggak kena potongan komisi per transaksi. Semua tampilannya juga sudah kami buat rapi dan cepat dibuka dari HP pelanggan.',
    whenToUse: 'Saat menghubungi pemilik UMKM via WhatsApp atau DM Instagram agar terasa akrab dan tidak menakutkan secara teknis.'
  }
];

// ============================================================================
// SECTION D: TARGET MARKET & CUSTOMER SEGMENTATION
// ============================================================================

export const TARGET_SEGMENTS_DATA: TargetSegmentItem[] = [
  {
    id: 'seg-umkm',
    name: '1. UMKM (Usaha Mikro, Kecil & Menengah)',
    badge: 'Volume Prospek Terbesar',
    characteristics: [
      'Keputusan pembelian diambil langsung oleh pemilik usaha (owner-operated) sehingga proses keputusan relatif cepat.',
      'Aktif berjualan melalui WhatsApp, Instagram, TikTok, atau marketplace.',
      'Sangat peduli pada penghematan biaya rutin bulanan dan kemudahan penggunaan di HP.'
    ],
    techNeeds: [
      'Website Katalog Produk / Menu Digital yang terhubung ke format order WhatsApp',
      'Halaman profil usaha yang terhubung ke Google Maps',
      'Sistem pencatatan kasir (POS) dan stok sederhana'
    ],
    commonProblems: [
      'Daftar produk/harga hanya ada di highlight Instagram atau kirim gambar manual di WA.',
      'Margin tergerus potongan komisi platform 10%–25%.',
      'Stok barang atau pesanan sering salah catat saat sedang ramai.'
    ],
    relevantServices: ['Website UMKM, Katalog Digital & Reservasi Layanan', 'E-Commerce & Exclusive Online Store', 'Managed Cloud Web Hosting'],
    howToFind: [
      'Pencarian Google Maps (kuliner, katering, kue, hampers, laundry di kota target) yang belum ada link website.',
      'Pencarian hashtag dan akun bisnis aktif di Instagram & TikTok.',
      'Tab Indonesia Small Business / Lead Discovery di Marketing Dashboard 1sLabs.'
    ],
    approachChannels: ['WhatsApp Bisnis', 'Instagram DM'],
    marketingAngle: 'Tonjolkan "Katalog Digital & Mesin Order WhatsApp Milik Sendiri — Sekali Bayar Tanpa Biaya Bulanan & 0% Komisi".',
    samplePitch: `Halo Kak [Nama Owner/UMKM]! Kami lihat produk [Nama UMKM] di Instagram menarik sekali. Izin tanya Kak, apakah saat ini sudah punya halaman katalog web di bio IG yang bisa langsung mengarahkan pesanan pelanggan secara rapi ke WhatsApp? Di 1sLabs (1slabs.my.id) kami bantu buatkan website katalog UMKM seperti contoh menu1s.my.id/menu-fullpack/ dengan sistem sekali bayar tanpa biaya sewa bulanan. Boleh saya kirimkan info singkatnya Kak?`
  },
  {
    id: 'seg-local-biz',
    name: '2. Bisnis Lokal & Layanan Area (Local Services)',
    badge: 'Konversi Tinggi dari Google Maps',
    characteristics: [
      'Melayani pelanggan di kota atau wilayah geografis tertentu (misal Bandung, Jabodetabek, Surabaya).',
      'Sangat bergantung pada pencarian lokal di Google ("klinik dekat sini", "rental mobil Bandung", "salon kecantikan").',
      'Membutuhkan sistem penjadwalan (booking/reservasi) dan halaman profil yang meyakinkan.'
    ],
    techNeeds: [
      'Website Profil & Reservasi Jadwal Online dengan Local SEO',
      'Landing Page khusus promo layanan bulanan',
      'Sistem pelacakan status layanan pelanggan (seperti status cucian/servis)'
    ],
    commonProblems: [
      'Punya banyak ulasan bagus di Google Maps tetapi kolom Website masih kosong sehingga kalah dari kompetitor di Google Search.',
      'Penjadwalan booking pelanggan masih dicatat di buku tulis sehingga sering bentrok jadwal.'
    ],
    relevantServices: ['Website Company Profile Profesional', 'Website UMKM, Katalog Digital & Reservasi Layanan', 'High-Converting Landing Page Promosi & Event'],
    howToFind: [
      'Cari di Google Maps: Klinik gigi/kecantikan, salon, barbershop, bengkel mobil, lapangan olahraga/futsal, rental mobil, biro travel.',
      'Filter bisnis yang memiliki >30 ulasan Google Maps tetapi tidak memiliki tombol "Website".'
    ],
    approachChannels: ['WhatsApp', 'Instagram DM', 'Telepon / Kunjungan Lokal'],
    marketingAngle: 'Tonjolkan "Tangkap Pelanggan yang Mencari Layanan Anda di Google & Rapikan Jadwal Reservasi Online".',
    samplePitch: `Selamat siang Kak / Manajemen [Nama Bisnis Lokal]. Saya [Nama Anda] dari 1sLabs (1slabs.my.id). Kami melihat profil [Nama Bisnis Lokal] di Google Maps sudah memiliki banyak ulasan positif, namun belum dilengkapi tautan Website Resmi untuk informasi paket layanan dan reservasi jadwal online. Kami bisa membantu membangunkan website profil & booking responsif dengan sistem sekali bayar (Pay Once). Apakah boleh saya kirimkan contoh dan estimasinya?`
  },
  {
    id: 'seg-startup',
    name: '3. Startup & Inisiatif Produk Digital Baru',
    badge: 'High Ticket • Custom Build',
    characteristics: [
      'Dipimpin oleh founder yang ingin memvalidasi model bisnis melalui Minimum Viable Product (MVP).',
      'Membutuhkan kecepatan rilis, arsitektur modern (React/Node.js/PostgreSQL), dan kepemilikan source code penuh untuk syarat investor.',
      'Sering kali belum memiliki CTO atau tim engineer lengkap.'
    ],
    techNeeds: [
      'Pengembangan MVP Custom Web Application (Frontend, Backend API, Database)',
      'Cloud Hosting dengan dukungan Node.js / Laravel & manajemen environment (.env)',
      'Konsultasi pemilihan Tech Stack & perancangan arsitektur database'
    ],
    commonProblems: [
      'Anggaran terbatas jika harus menggaji tim engineer penuh waktu sejak bulan pertama.',
      'Bingung menentukan fitur inti MVP agar tidak over-engineering.'
    ],
    relevantServices: ['Custom Web Application & Platform Digital Startup', 'IT Consulting, Audit Sistem & Software Architecture Advisory', 'Managed Cloud Web Hosting (Node.js, Laravel & MySQL Panel)'],
    howToFind: [
      'LinkedIn (pencarian Co-Founder, Early Stage Startup, Inkubator Bisnis Kampus).',
      'Komunitas startup lokal, hackathon, dan program akselerator.'
    ],
    approachChannels: ['LinkedIn Message', 'Email Profesional', 'WhatsApp'],
    marketingAngle: 'Tonjolkan "Bangun MVP Siap Rilis Bersama Engineering Partner dengan 100% Kepemilikan IP & Source Code".',
    samplePitch: `Halo [Nama Founder], salam kenal dari [Nama Anda] di 1sLabs (1slabs.my.id). Saya melihat Anda sedang mengembangkan inisiatif di bidang [Bidang Startup]. Jika tim Anda membutuhkan technical partner untuk merancang arsitektur dan membangun MVP Web Application (React, TypeScript, Node.js, PostgreSQL) dengan penyerahan 100% source code & IP penuh, tim engineer 1sLabs menyediakan sesi diskusi pemetaan arsitektur gratis. Apakah terbuka untuk diskusi singkat minggu ini via 1slabs.my.id/schedule?`
  },
  {
    id: 'seg-medium-enterprise',
    name: '4. Perusahaan Menengah (Distributor, Kontraktor, Pabrik Regional)',
    badge: 'Target Utama POS / Inventori / Compro',
    characteristics: [
      'Memiliki struktur organisasi (Direktur, Manajer Operasional, Admin, Staf Gudang/Lapangan).',
      'Memiliki puluhan karyawan dan transaksi harian yang kompleks.',
      'Membutuhkan kredibilitas B2B dan kontrol operasional internal yang rapi.'
    ],
    techNeeds: [
      'Website Company Profile Resmi berstandar korporat',
      'Sistem Informasi Manajemen Inventori Gudang, Kasir (POS), & Pelacakan Lapangan',
      'Executive Business Dashboard & Annual Website Maintenance'
    ],
    commonProblems: [
      'Pencatatan gudang masih di Excel sehingga stok sering selisih dan laporan lambat.',
      'Biaya langganan software ERP/POS per user terlalu mahal karena jumlah staf banyak.',
      'Website company profile lama sudah tidak terurus atau ditinggal developer sebelumnya.'
    ],
    relevantServices: ['Sistem Informasi Operasional, Kasir (POS) & Manajemen Inventori', 'Website Company Profile Profesional', 'Dashboard Bisnis, Analitik Eksekutif & Pelaporan Real-Time', 'Annual Website Maintenance & Perbaikan Sistem Eksisting'],
    howToFind: [
      'Google Maps & Google Search (kata kunci: PT, CV, Distributor, Supplier, Kontraktor, Manufaktur).',
      '1sLabs Business Lead Acquisition Engine (/admin?tab=marketing-companies) dengan verifikasi DNS MX email.'
    ],
    approachChannels: ['Email Resmi Perusahaan', 'WhatsApp', 'LinkedIn'],
    marketingAngle: 'Tonjolkan "Sistem Operasional & Company Profile Custom Sesuai SOP — Sekali Bayar, Bebas Biaya Lisensi Per Karyawan".',
    samplePitch: `Yth. Bapak/Ibu Manajemen [Nama PT/CV], perkenalkan saya [Nama Anda] dari 1sLabs (1slabs.my.id). Kami membantu perusahaan distribusi dan manufaktur membangun Website Company Profile resmi serta Sistem Informasi Inventori Gudang & Operasional yang disesuaikan 100% dengan SOP perusahaan. Dengan prinsip Pay Once, sistem dapat digunakan oleh seluruh staf dan cabang tanpa biaya langganan per user. Bolehkah kami menjadwalkan diskusi singkat 20 menit untuk memetakan kebutuhan di tempat Bapak/Ibu?`
  },
  {
    id: 'seg-large-enterprise',
    name: '5. Perusahaan Besar & Korporasi',
    badge: 'Proyek Khusus / Sub-Unit / Maintenance',
    characteristics: [
      'Memiliki prosedur pengadaan formal, membutuhkan proposal terstruktur, invoice resmi (+ PPN), dan jaminan kerahasiaan (NDA).',
      'Sering membutuhkan pembuatan microsite program khusus, dashboard pemantauan proyek, integrasi API, atau audit/maintenance sistem.'
    ],
    techNeeds: [
      'Portal Internal / Sistem Pemantauan Proyek & Inventaris',
      'Integrasi API & Jembatan Data Antar-Sistem',
      'Annual Website Maintenance & Technical Advisory'
    ],
    commonProblems: [
      'Tim IT internal sedang penuh (overload) dan membutuhkan partner eksternal yang tangkas untuk membangun modul/portal spesifik.',
      'Membutuhkan perbaikan atau integrasi pada sistem warisan (legacy system).'
    ],
    relevantServices: ['Custom Web Application & Platform Digital Startup', 'Integrasi API, Sinkronisasi Sistem & Otomasi Alur Kerja / AI', 'IT Consulting, Audit Sistem & Software Architecture Advisory', 'Annual Website Maintenance & Perbaikan Sistem Eksisting'],
    howToFind: [
      'LinkedIn (IT Manager, Operations Manager, Procurement, Digital Transformation Lead).',
      'Database Perusahaan di 1sLabs Lead Acquisition Dashboard.'
    ],
    approachChannels: ['Email Bisnis Resmi', 'LinkedIn', 'Online Meeting (/schedule)'],
    marketingAngle: 'Tonjolkan "Rekam Jejak Solusi Enterprise (seperti DPD RI Jabar & Inpartner), Jaminan NDA, dan Arsitektur Scalable".',
    samplePitch: `Yth. Bapak/Ibu [Nama & Jabatan] di [Nama Perusahaan], perkenalkan saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Tim software engineering kami berpengalaman mendukung organisasi dalam pengembangan portal web internal, dashboard pemantauan operasional, serta integrasi RESTful API dengan jaminan NDA dan penyerahan source code penuh. Apabila tim Anda memiliki agenda pengembangan portal atau pemeliharaan sistem tahun ini, kami sangat terbuka untuk sesi perkenalan teknis melalui https://1slabs.my.id/schedule.`
  },
  {
    id: 'seg-institutions',
    name: '6. Organisasi, Kampus, Perpustakaan & Institusi Publik',
    badge: 'Bukti Portofolio Kuat di 1sLabs',
    characteristics: [
      'Meliputi perguruan tinggi, perpustakaan kampus, sekolah, lembaga amil zakat/filantropi, himpunan profesi, dan instansi pemerintah daerah.',
      'Membutuhkan portal informasi publik yang rapi, sistem layanan akademik/perpustakaan, atau pengelolaan inventaris.'
    ],
    techNeeds: [
      'Integrasi & Otomasi Sistem Perpustakaan (SLiMS / OpenBiblio API Bridge)',
      'Portal Informasi Kampus / Lembaga & Sistem Inventaris',
      'Managed Cloud Hosting & Annual Website Maintenance'
    ],
    commonProblems: [
      'Data katalog atau sistem lama belum tersinkronisasi dengan sistem baru.',
      'Website organisasi/lembaga lambat atau tidak ada staf khusus yang merawat.'
    ],
    relevantServices: ['Integrasi API, Sinkronisasi Sistem & Otomasi Alur Kerja / AI', 'Custom Web Application & Platform Digital Startup', 'Annual Website Maintenance & Perbaikan Sistem Eksisting', 'Managed Cloud Web Hosting (Node.js, Laravel & MySQL Panel)'],
    howToFind: [
      'Direktori kampus, perpustakaan perguruan tinggi, yayasan pendidikan, dan lembaga sosial di Indonesia.',
      'Jaringan alumni dan akademisi.'
    ],
    approachChannels: ['Email Resmi Institusi', 'WhatsApp Pengelola / Humas', 'Surat Penawaran Resmi'],
    marketingAngle: 'Tonjolkan pengalaman nyata 1sLabs pada proyek DPD RI Jawa Barat, Perpustakaan Pusat UIN SGD Bandung, LAZISMU, dan HIMATIF.',
    samplePitch: `Selamat siang Bapak/Ibu Pengelola IT / Humas [Nama Institusi]. Perkenalkan saya [Nama Anda] dari 1sLabs (1slabs.my.id). Tim kami memiliki pengalaman praktis dalam membangun sistem inventaris & pemantauan untuk instansi (seperti DPD RI Jawa Barat), automasi API perpustakaan (OpenBiblio ke SLiMS di UIN Bandung), serta pengelolaan hosting portal lembaga. Jika saat ini [Nama Institusi] membutuhkan pengembangan sistem informasi atau pemeliharaan website tahunan, bolehkah kami mengirimkan profil layanan resmi 1sLabs?`
  },
  {
    id: 'seg-professionals-devs',
    name: '7. Profesional, Personal Brand, Mahasiswa & Developer',
    badge: 'Self-Service Hosting & Portofolio',
    characteristics: [
      'Konsultan, dokter, arsitek, pembicara, kreator, serta mahasiswa IT dan freelance developer.',
      'Membutuhkan website portofolio personal, halaman undangan/event digital, atau tempat hosting aplikasi Node.js/Laravel yang mudah.'
    ],
    techNeeds: [
      'Managed Cloud Web Hosting (Starter / Business)',
      'Subdomain *.1slabs.my.id & Free Plan Developer Program',
      'Website Portofolio Personal / Landing Page'
    ],
    commonProblems: [
      'Ingin punya website portofolio profesional atau mendeploy aplikasi Node.js/Laravel tanpa biaya VPS bulanan yang mahal.'
    ],
    relevantServices: ['Managed Cloud Web Hosting (Node.js, Laravel & MySQL Panel)', 'Subdomain .1slabs.my.id, Free Plan Developer & Setup Custom Domain', 'Website Company Profile Profesional'],
    howToFind: [
      'LinkedIn, grup mahasiswa IT/Informatika, komunitas web developer Indonesia, dan Instagram profesional.'
    ],
    approachChannels: ['Instagram DM', 'LinkedIn', 'Komunitas Discord/Telegram/WA'],
    marketingAngle: 'Tonjolkan "Deploy Aplikasi & Portofolio Langsung dari Browser (Bayar Pakai QRIS) atau Mulai dari Free Plan".',
    samplePitch: `Halo Kak [Nama]! Salam kenal dari 1sLabs (1slabs.my.id). Kalau Kakak butuh website portofolio profesional (sekali bayar tanpa sewa bulanan) atau butuh Cloud Hosting untuk deploy aplikasi Node.js, Laravel, dan MySQL langsung lewat upload ZIP dari browser, Kakak bisa langsung cek paketnya di 1slabs.my.id/hosting atau klaim Free Plan Trial di 1slabs.my.id/portal?tab=freeplan ya!`
  }
];

export const SEGMENT_SERVICE_MATRIX: SegmentMatrixRow[] = [
  {
    targetSegment: 'UMKM Kuliner & F&B',
    exampleBusiness: 'Kafe, Restoran, Katering, Toko Kue',
    primaryNeed: 'Katalog menu digital interaktif & pemesanan langsung ke WhatsApp',
    recommendedServices: ['Website UMKM & Katalog Digital', 'Starter Cloud Hosting'],
    entryOffer: 'Demo live Menu1s (menu1s.my.id/menu-fullpack/) & Pembuatan mulai Rp1,5 Jt (Pay Once)',
    actualUrl: '/jasa-pembuatan-website'
  },
  {
    targetSegment: 'Brand Fashion & Retail',
    exampleBusiness: 'Brand Streetwear, Hijab, Sepatu, Skincare',
    primaryNeed: 'Toko online eksklusif dengan stok ukuran (SKU), ongkir, & QRIS/VA',
    recommendedServices: ['Custom E-Commerce Storefront', 'Business Cloud Hosting'],
    entryOffer: 'Demo live Nocturne Atelier (nocturne.1slabs.my.id) & Proposal E-Commerce Interaktif',
    actualUrl: '/jasa-pembuatan-website'
  },
  {
    targetSegment: 'Bisnis Jasa Lokal & Klinik',
    exampleBusiness: 'Salon, Barbershop, Klinik Gigi/Estetika, Venue Olahraga',
    primaryNeed: 'Profil resmi di Google Search & sistem reservasi jadwal online',
    recommendedServices: ['Website Company Profile & Booking', 'High-Converting Landing Page'],
    entryOffer: 'Konsultasi struktur halaman & Local SEO gratis',
    actualUrl: '/jasa-pembuatan-website'
  },
  {
    targetSegment: 'Distributor, Grosir & Ritel Multi-Cabang',
    exampleBusiness: 'Distributor Sembako, Supplier Bangunan, Jaringan Laundry',
    primaryNeed: 'Kontrol stok gudang, kasir POS, & laporan laba tanpa biaya per user',
    recommendedServices: ['Sistem Informasi POS & Inventori', 'Executive Business Dashboard'],
    entryOffer: 'Sesi pemetaan SOP operasional gratis (Mulai Rp3 Jt Pay Once bebas jumlah staf)',
    actualUrl: '/software-development'
  },
  {
    targetSegment: 'Kontraktor, Pabrik & B2B',
    exampleBusiness: 'PT Konstruksi, Manufaktur, Logistik, Konsultan',
    primaryNeed: 'Kredibilitas profil resmi perusahaan untuk tender & klien korporat',
    recommendedServices: ['Website Company Profile Profesional', 'Annual Website Maintenance'],
    entryOffer: 'Audit kehadiran Google / website lama gratis & pengerjaan 5–10 hari kerja',
    actualUrl: '/jasa-pembuatan-website'
  },
  {
    targetSegment: 'Startup & Produk Digital',
    exampleBusiness: 'Early-Stage Startup, Platform Komunitas, EdTech',
    primaryNeed: 'Pembangunan MVP aplikasi web & arsitektur scalable dengan kepemilikan IP 100%',
    recommendedServices: ['Custom Web Application', 'IT Consulting & Architecture Advisory'],
    entryOffer: 'Discovery Meeting 30 menit gratis bersama Technical Lead di /schedule',
    actualUrl: '/software-development'
  },
  {
    targetSegment: 'Kampus, Perpustakaan & Institusi',
    exampleBusiness: 'Universitas, Perpustakaan Kampus, Instansi Daerah, Lembaga Zakat',
    primaryNeed: 'Sinkronisasi katalog SLiMS, sistem inventaris/lapangan, & perawatan portal',
    recommendedServices: ['Integrasi API & Otomasi', 'Custom Web Application', 'Annual Maintenance'],
    entryOffer: 'Studi kasus nyata DPD RI Jabar & Automasi API Perpustakaan UIN Bandung',
    actualUrl: '/it-consulting'
  },
  {
    targetSegment: 'Mahasiswa IT & Web Developer',
    exampleBusiness: 'Mahasiswa Informatika, Peserta Bootcamp, Freelance Dev',
    primaryNeed: 'Tempat deploy aplikasi Node.js, Laravel, React/Vite, & MySQL dari browser',
    recommendedServices: ['Free Plan Developer Program', 'Subdomain .1slabs.my.id', 'Managed Cloud Hosting'],
    entryOffer: 'Klaim Free Subdomain / Free Plan di /portal?tab=freeplan atau Subdomain Pro Rp10rb/bln',
    actualUrl: '/hosting'
  }
];

// ============================================================================
// SECTION E: LEAD GENERATION & PROSPECTING GUIDE
// ============================================================================

export const PROSPECTING_PLATFORMS_DATA: ProspectingPlatformGuide[] = [
  {
    id: 'src-gmaps',
    platformName: '1. Google Maps',
    category: 'Search & Maps',
    purpose: 'Menemukan bisnis lokal, UMKM, klinik, distributor, dan kontraktor yang aktif beroperasi (memiliki ulasan nyata) tetapi belum memiliki website resmi atau websitenya rusak.',
    howToSearch: [
      'Buka Google Maps (maps.google.com) melalui browser laptop.',
      'Ketik kombinasi [Kategori Bisnis] + [Nama Kota/Area], misalnya "Distributor makanan Bandung" atau "Klinik kecantikan Bandung".',
      'Klik satu per satu bisnis yang memiliki rating >= 4.2 dan ulasan >= 15 (tanda bisnis hidup dan punya pelanggan).',
      'Periksa bagian detail kontak: apakah tombol "Website" tersedia? Jika TIDAK ADA, itu adalah prospek Website Baru. Jika ADA, klik website tersebut untuk memeriksa apakah SSL-nya mati atau tampilannya kuno (prospek Maintenance / Redesign).'
    ],
    sampleQueries: [
      'UMKM kuliner & katering Bandung',
      'Distributor makanan Bandung',
      'Supplier bahan bangunan Indonesia',
      'Klinik kecantikan Bandung',
      'Kontraktor konstruksi Bandung',
      'Perusahaan manufaktur Jawa Barat'
    ],
    prospectCriteria: [
      'Memiliki nomor telepon seluler / WhatsApp yang tercantum di Google Maps.',
      'Foto lokasi dan ulasan terbaru menunjukkan bisnis masih aktif dalam 3 bulan terakhir.',
      'Belum memiliki website resmi ATAU website hanya mengarah ke link yang mati/error.'
    ],
    howToIdentifyNeed: [
      'Tidak ada website + bisnis B2B/kontraktor -> Tawarkan Website Company Profile.',
      'Tidak ada website + kuliner/salon/klinik -> Tawarkan Website Katalog UMKM & Booking.',
      'Punya banyak cabang di Google Maps -> Tawarkan Sistem POS & Inventori Terpusat.'
    ],
    dataToRecord: ['Nama Bisnis', 'Kategori / Industri', 'Kota / Alamat', 'Nomor Telepon / WhatsApp', 'Kondisi Website Saat Ini (Belum Ada / Rusak / Lambat)', 'Link Google Maps'],
    researchExample: {
      businessName: 'CV Sinar Konstruksi Mandiri (Bandung)',
      finding: 'Memiliki 38 ulasan positif di Google Maps dan foto proyek gudang baja, namun kolom website kosong dan hanya mencantumkan nomor WA.',
      recommendedService: 'Website Company Profile Profesional (/jasa-pembuatan-website)',
      category: 'Hot Lead'
    }
  },
  {
    id: 'src-gsearch',
    platformName: '2. Google Search',
    category: 'Search & Maps',
    purpose: 'Menemukan perusahaan yang websitenya terlempar di halaman 2–5 Google, belum mobile-friendly, belum menggunakan HTTPS (Not Secure), atau masih menggunakan sistem lama.',
    howToSearch: [
      'Gunakan query pencarian spesifik industri atau operator pencarian di Google.',
      'Buka hasil pencarian di halaman ke-2, ke-3, dan ke-4 (di sinilah banyak perusahaan yang websitenya kurang teroptimasi SEO atau sudah lama tidak dirawat).',
      'Periksa tampilan website di mode layar HP (Inspect Element / buka dari smartphone) dan cek indikator gembok SSL di bar alamat browser.'
    ],
    sampleQueries: [
      'PT distributor alat kesehatan Jakarta',
      'Supplier kemasan plastik Bandung',
      'Biro perjalanan wisata & rental mobil Jawa Barat',
      'Jasa ekspedisi kargo logistik Surabaya',
      'inurl:perpustakaan "slims" universitas',
      '"powered by" company profile kontraktor indonesia'
    ],
    prospectCriteria: [
      'Website muncul peringatan "Not Secure" (HTTP tanpa SSL).',
      'Tampilan website terpotong/kecil sekali saat dibuka di layar HP (tidak punya meta viewport responsif).',
      'Tahun copyright di bagian bawah (footer) website masih tertulis 2018–2022.'
    ],
    howToIdentifyNeed: [
      'Website tidak responsif & desain kuno -> Tawarkan Redesign Website Company Profile.',
      'Website error / SSL mati / lambat -> Tawarkan Annual Website Maintenance & Migrasi Cloud Hosting 1sLabs.'
    ],
    dataToRecord: ['Nama Perusahaan', 'URL Website Lama', 'Temuan Masalah Teknis Spesifik (SSL/Mobile/Speed)', 'Email Resmi & Nomor WA di Halaman Kontak'],
    researchExample: {
      businessName: 'PT Mitra Logistik Utama',
      finding: 'Ditemukan di halaman 3 Google. Saat dibuka muncul peringatan "Not Secure" (SSL mati) dan halaman Layanan error 404.',
      recommendedService: 'Annual Website Maintenance & Managed Cloud Hosting',
      category: 'Hot Lead'
    }
  },
  {
    id: 'src-instagram',
    platformName: '3. Instagram Bisnis',
    category: 'Social Media',
    purpose: 'Menemukan brand fashion, kuliner, katering, klinik, event, dan bisnis lokal yang sangat aktif di media sosial tetapi belum punya Official Website / Katalog Web.',
    howToSearch: [
      'Ketik kata kunci bisnis di kolom pencarian Instagram (tab Accounts atau Places).',
      'Lihat akun bisnis dengan 1.000 – 100.000 followers yang rutin memposting produk dalam 7 hari terakhir.',
      'Periksa bagian Bio Instagram mereka: apakah hanya tertulis nomor WA / Linktree / link Shopee?'
    ],
    sampleQueries: [
      'kateringbandung / hampersbandung',
      'streetwearindonesia / localbrandindonesia',
      'klinikkecantikanbandung / dentalclinicjakarta',
      'weddingorganizerbandung / coffeeshopbandung'
    ],
    prospectCriteria: [
      'Visual feed rapi dan interaksi pelanggan aktif (banyak komentar tanya harga/ukuran).',
      'Belum memiliki domain website resmi (.com / .id) di bio Instagram.'
    ],
    howToIdentifyNeed: [
      'Brand fashion/apparel -> Tawarkan Custom E-Commerce Storefront (demo Nocturne Atelier).',
      'Kuliner/katering/salon -> Tawarkan Website Katalog Digital & Order WhatsApp (demo Menu1s).',
      'Sedang menjalankan iklan IG Ads -> Tawarkan High-Converting Landing Page.'
    ],
    dataToRecord: ['Nama Brand & @username IG', 'Jumlah Followers', 'Isi Link Bio Saat Ini', 'Nomor WhatsApp dari Bio / Tombol Kontak', 'Produk Unggulan'],
    researchExample: {
      businessName: 'Kopi & Roastery Senja (@kopisenja.contoh)',
      finding: 'Followers 8.400, menjual biji kopi & paket hampers, namun di bio hanya ada link wa.me sehingga pelanggan selalu bertanya daftar menu di komentar.',
      recommendedService: 'Website UMKM & Katalog Digital (/jasa-pembuatan-website)',
      category: 'Hot Lead'
    }
  },
  {
    id: 'src-facebook',
    platformName: '4. Facebook & Grup Komunitas Bisnis',
    category: 'Social Media',
    purpose: 'Menjangkau pemilik usaha grosir, suplier daerah, komunitas pengusaha UMKM, dan memantau iklan di Meta Ad Library.',
    howToSearch: [
      'Gunakan Facebook Search untuk mencari Halaman Bisnis (Pages) di sektor konveksi, katering, properti, atau distributor daerah.',
      'Buka Meta Ad Library (facebook.com/ads/library), pilih lokasi Indonesia, dan ketik kata kunci seperti "kursus", "perumahan", "klinik", atau "grosir" untuk melihat bisnis mana yang sedang mengeluarkan uang untuk beriklan.'
    ],
    sampleQueries: [
      'Konveksi seragam & kaos Bandung',
      'Grosir sembako & distributor daerah',
      'Komunitas UMKM Jawa Barat',
      'Meta Ad Library: "Daftar Sekarang" / "Konsultasi Gratis"'
    ],
    prospectCriteria: [
      'Halaman Facebook aktif memposting foto barang/kegiatan atau sedang menjalankan iklan aktif.',
      'Belum memiliki landing page atau website resmi.'
    ],
    howToIdentifyNeed: [
      'Sedang beriklan di FB/IG tapi diarahkan langsung ke WA -> Tawarkan High-Converting Landing Page.',
      'Pabrik konveksi/grosir -> Tawarkan Website Company Profile & Sistem Inventori.'
    ],
    dataToRecord: ['Nama Halaman Facebook', 'Nomor WhatsApp / Email di Tab About', 'Status Iklan Aktif', 'Kebutuhan Utama'],
    researchExample: {
      businessName: 'Berkah Konveksi Bandung',
      finding: 'Aktif mengunggah produksi ribuan kaos setiap minggu di Facebook Page, belum memiliki website katalog dan portofolio untuk klien instansi.',
      recommendedService: 'Website Company Profile & Katalog B2B',
      category: 'Warm Lead'
    }
  },
  {
    id: 'src-linkedin',
    platformName: '5. LinkedIn',
    category: 'B2B & Directories',
    purpose: 'Menemukan pengambil keputusan B2B (Founder, CEO, Direktur Operasional, IT Manager, Procurement) untuk layanan Custom Software, Website Korporat, dan IT Consulting.',
    howToSearch: [
      'Gunakan filter pencarian People atau Companies di LinkedIn dengan lokasi "Indonesia" atau "Bandung / Greater Jakarta".',
      'Cari jabatan seperti "Founder", "Managing Director", "Operations Manager", atau "Head of IT" pada perusahaan skala 11–50 atau 51–200 karyawan.',
      'Kunjungi halaman profil perusahaan mereka di LinkedIn dan cek tautan website resminya.'
    ],
    sampleQueries: [
      '"Founder" AND "Bandung" AND ("Retail" OR "F&B" OR "Logistics")',
      '"Operations Manager" AND "Distributor" Indonesia',
      '"Managing Director" AND "Construction" Jawa Barat',
      '"Kepala Perpustakaan" OR "IT Support" Universitas'
    ],
    prospectCriteria: [
      'Profil pengambil keputusan aktif di LinkedIn.',
      'Perusahaan sedang bertumbuh (membuka lowongan staf operasional/admin atau merilis cabang baru).'
    ],
    howToIdentifyNeed: [
      'Sedang merekrut banyak admin input data -> Tawarkan Sistem Informasi Operasional / Otomasi.',
      'Startup tahap awal -> Tawarkan Custom Web Application & IT Consulting.'
    ],
    dataToRecord: ['Nama Pengambil Keputusan & Jabatan', 'URL LinkedIn', 'Nama Perusahaan', 'Email / Kontak Perusahaan', 'Catatan Riset Perusahaan'],
    researchExample: {
      businessName: 'PT Nusantara Distribusi Pangan',
      finding: 'Direktur Operasional baru memposting pembukaan gudang ke-3 di Jawa Barat, namun website perusahaan belum diperbarui sejak 2021.',
      recommendedService: 'Sistem Informasi Inventori Multi-Gudang & Pembaruan Website',
      category: 'Warm Lead'
    }
  },
  {
    id: 'src-tiktok',
    platformName: '6. TikTok Bisnis & Kreator',
    category: 'Social Media',
    purpose: 'Menemukan bisnis yang sedang viral atau rajin membuat konten video produk tetapi belum memiliki infrastruktur website/katalog di link bio.',
    howToSearch: [
      'Cari video bisnis lokal dengan kata kunci produk/jasa di kolom pencarian TikTok.',
      'Buka profil akun yang konsisten mengunggah video produk/toko fisik.',
      'Periksa link di bio TikTok mereka.'
    ],
    sampleQueries: [
      'kulinerbandung / jajananbandung',
      'konveksibandung / pabriksepatu',
      'salonbandung / barbershopjakarta',
      'belajarweb / tugasakhirinformatika (untuk target Hosting & Free Plan)'
    ],
    prospectCriteria: [
      'Rutin membuat konten video dan memiliki banyak komentar "Cara pesannya gimana Kak?" atau "Lokasi dan daftar harganya di mana?".'
    ],
    howToIdentifyNeed: [
      'Banyak penonton bertanya daftar harga/cara pesan di komentar -> Tawarkan Website Katalog UMKM / Landing Page untuk dipasang di bio TikTok.'
    ],
    dataToRecord: ['Nama Akun TikTok', 'Nomor WA di Bio', 'Topik Video yang Ramai', 'Kebutuhan Halaman Web'],
    researchExample: {
      businessName: 'Dapur Katering Sehat (@dapursehat.contoh)',
      finding: 'Video paket katering mingguan ditonton 40rb kali dan ratusan komentar menanyakan daftar menu bulanan, namun di bio belum ada website.',
      recommendedService: 'Website Katalog & Berlangganan Katering ke WhatsApp',
      category: 'Hot Lead'
    }
  },
  {
    id: 'src-directories',
    platformName: '7. Direktori Bisnis & Portal Data Publik',
    category: 'B2B & Directories',
    purpose: 'Mendapatkan daftar perusahaan terstruktur berdasarkan sektor industri dan provinsi di Indonesia.',
    howToSearch: [
      'Telusuri direktori asosiasi industri, katalog pameran B2B, portal Satu Data Indonesia / Open Data Provinsi, atau katalog pengadaan UMKM.',
      'Salin nama perusahaan lalu verifikasi keberadaan website dan kontak mereka di Google.'
    ],
    sampleQueries: [
      'Daftar perusahaan manufaktur / distributor Jawa Barat',
      'Direktori anggota asosiasi kontraktor / logistik Indonesia',
      'Katalog vendor pengadaan UMKM B2B'
    ],
    prospectCriteria: [
      'Perusahaan terdaftar secara resmi dan masih aktif beroperasi.'
    ],
    howToIdentifyNeed: [
      'Perusahaan terdaftar di direktori tapi tidak punya website saat dicari di Google -> Tawarkan Website Company Profile.'
    ],
    dataToRecord: ['Nama Perusahaan Resmi', 'Sektor Industri', 'Kota/Provinsi', 'Nomor Telepon / Email', 'Status Keberadaan Website'],
    researchExample: {
      businessName: 'PT Karya Teknik Presisi',
      finding: 'Terdaftar di direktori industri manufaktur Bandung, namun belum memiliki website company profile sama sekali.',
      recommendedService: 'Website Company Profile Profesional',
      category: 'Warm Lead'
    }
  },
  {
    id: 'src-umkm-communities',
    platformName: '8. Komunitas UMKM, Bazar & Katalog Lokal',
    category: 'B2B & Directories',
    purpose: 'Menjangkau kumpulan pemilik UMKM yang tergabung dalam program binaan dinas, bazar kuliner/fashion, atau komunitas wirausaha.',
    howToSearch: [
      'Cari daftar tenant (peserta) event bazar lokal, pameran kuliner, pop-up market fashion, atau komunitas UMKM di Instagram.',
      'Daftar tenant bazar adalah daftar prospek matang karena mereka adalah bisnis yang berani mengeluarkan biaya promosi.'
    ],
    sampleQueries: [
      'Daftar tenant bazar kuliner / fashion Bandung',
      'Komunitas pengusaha UMKM Indonesia',
      'Katalog UMKM binaan Jawa Barat'
    ],
    prospectCriteria: [
      'Pernah mengikuti bazar/pameran dalam 6 bulan terakhir.'
    ],
    howToIdentifyNeed: [
      'Tenant fashion -> Tawarkan E-Commerce Webstore.',
      'Tenant kuliner -> Tawarkan Website Katalog Menu Digital.'
    ],
    dataToRecord: ['Nama Brand Tenant', 'Akun Instagram', 'Kontak WA', 'Event Bazar yang Diikuti'],
    researchExample: {
      businessName: '15 Brand Tenant Pop-Up Market Bandung',
      finding: 'Dari 15 tenant fashion yang dicek akun IG-nya, 11 brand belum memiliki website toko online sendiri.',
      recommendedService: 'E-Commerce Storefront / Website Katalog',
      category: 'Warm Lead'
    }
  },
  {
    id: 'src-website-audit',
    platformName: '9. Audit Website Perusahaan Eksisting',
    category: 'B2B & Directories',
    purpose: 'Menemukan prospek untuk layanan Annual Website Maintenance, Redesign Website, dan Migrasi Cloud Hosting dari website perusahaan yang sudah ada.',
    howToSearch: [
      'Buka website calon perusahaan yang Anda temukan dari Google Maps, LinkedIn, atau direktori.',
      'Periksa 5 titik kritis: (1) Apakah gembok SSL HTTPS aktif? (2) Apakah cepat dimuat (<3 detik)? (3) Apakah rapi saat dibuka di HP? (4) Apakah ada link/gambar yang rusak? (5) Apakah desainnya terlihat kuno?'
    ],
    sampleQueries: [
      'Cek langsung URL website prospek di browser HP & Desktop',
      'Gunakan fitur Website Audit di /admin?tab=marketing-review'
    ],
    prospectCriteria: [
      'Website memiliki minimal 1 masalah teknis yang terlihat jelas oleh mata awam.'
    ],
    howToIdentifyNeed: [
      'SSL mati / error minor -> Tawarkan Annual Website Maintenance & Managed Cloud Hosting.',
      'Desain sangat kuno & tidak responsif di HP -> Tawarkan Redesign Website Company Profile.'
    ],
    dataToRecord: ['URL Website', 'Daftar Temuan Masalah (SSL, Speed, Mobile, Broken Link)', 'Kontak Resmi di Halaman Contact Us'],
    researchExample: {
      businessName: 'Klinik Utama Sehat Sentosa',
      finding: 'Website lama lambat (8 detik), jadwal dokter tidak bisa dibuka di layar HP, dan form kontak error.',
      recommendedService: 'Redesign Website / Annual Website Maintenance',
      category: 'Hot Lead'
    }
  },
  {
    id: 'src-events-networking',
    platformName: '10. Event, Pameran, Kampus & Networking',
    category: 'B2B & Directories',
    purpose: 'Membangun hubungan langsung (trust) dengan pemilik bisnis, pengurus kampus/himpunan, atau peserta seminar bisnis & teknologi.',
    howToSearch: [
      'Hadiri atau pantau kegiatan seminar bisnis, pameran dagang, acara inkubator kampus, atau pertemuan komunitas.',
      'Tukarkan kontak WhatsApp dan tunjukkan halaman website 1slabs.my.id langsung dari smartphone Anda.'
    ],
    sampleQueries: [
      'Event bisnis & wirausaha Bandung / Jakarta',
      'Seminar transformasi digital & UMKM',
      'Workshop himpunan mahasiswa informatika'
    ],
    prospectCriteria: [
      'Kontak yang ditemui langsung dan memiliki kebutuhan pengembangan digital atau kolaborasi komunitas.'
    ],
    howToIdentifyNeed: [
      'Gali langsung saat mengobrol santai: "Saat ini di bisnis Bapak/Ibu, kendala digital atau pencatatan apa yang paling menyita waktu?"'
    ],
    dataToRecord: ['Nama & Jabatan', 'Nama Perusahaan/Organisasi', 'Nomor WhatsApp & Kartu Nama', 'Topik Obrolan Saat Event'],
    researchExample: {
      businessName: 'Himpunan Mahasiswa & Laboratorium Kampus',
      finding: 'Mahasiswa membutuhkan platform hosting untuk praktikum deployment Node.js dan Laravel.',
      recommendedService: 'Free Plan Developer Program & Subdomain Pro (.1slabs.my.id)',
      category: 'Warm Lead'
    }
  },
  {
    id: 'src-internal-engine',
    platformName: '11. Internal 1sLabs Business Lead Acquisition Engine',
    category: 'Internal 1sLabs Engine',
    purpose: 'Menggunakan sistem internal 1sLabs di Admin Dashboard (/admin?tab=marketing-overview) untuk mengumpulkan data bisnis publik, memeriksa DNS MX email, mengaudit website, dan mengelola outreach.',
    howToSearch: [
      'Login menggunakan akun ber-role Marketing atau Admin di https://1slabs.my.id/login lalu buka https://1slabs.my.id/admin.',
      'Pilih menu "Lead Acquisition" di sidebar kiri.',
      'Gunakan tab "Lead Discovery" untuk mengumpulkan data dari sumber legal (OpenStreetMap Nominatim, Satu Data Jabar, Website Crawler).',
      'Gunakan tab "Email Discovery (DNS MX)" untuk memverifikasi apakah domain perusahaan prospek memiliki mail server aktif.',
      'Gunakan tab "Lead Review" untuk melihat skor kualitas prospek dan hasil audit website sebelum mengirim kampanye.'
    ],
    sampleQueries: [
      'Menu Internal: /admin?tab=marketing-overview',
      'Menu Discovery: /admin?tab=marketing-discovery',
      'Menu Database: /admin?tab=marketing-companies',
      'Menu Review: /admin?tab=marketing-review'
    ],
    prospectCriteria: [
      'Prospek di database internal yang memiliki status email valid (DNS MX verified) atau memiliki nomor telepon/website yang siap ditindaklanjuti.'
    ],
    howToIdentifyNeed: [
      'Lihat kolom hasil Website Audit di dashboard: sistem secara otomatis memberi indikator apakah prospek belum punya website, SSL tidak aktif, atau belum mobile-friendly.'
    ],
    dataToRecord: ['Seluruh data otomatis tercatat di tabel Company Database & Lead Review 1sLabs'],
    researchExample: {
      businessName: 'Database Prospek B2B Jawa Barat di Dashboard 1sLabs',
      finding: 'Teridentifikasi bisnis dengan domain aktif dan DNS MX valid namun halaman websitenya lambat dan belum mobile-friendly.',
      recommendedService: 'Website Redesign / Annual Maintenance / Custom Software',
      category: 'Hot Lead'
    }
  }
];

export const LEAD_QUALIFICATION_CHECKLIST_INDICATORS = [
  'Bisnis belum memiliki website resmi sama sekali padahal sudah beroperasi aktif.',
  'Website lama sudah tidak berfungsi (error 404/500, domain expired, atau halaman kosong).',
  'Website lama tidak responsif (tampilan berantakan atau teks terlalu kecil saat dibuka di layar HP).',
  'Website terlihat tidak profesional, desain kuno, atau muncul peringatan keamanan "Not Secure" (SSL mati).',
  'Bisnis memiliki banyak produk/layanan tetapi tidak memiliki halaman katalog atau sistem pemesanan/booking terstruktur.',
  'Pengelolaan operasional (kasir, stok gudang, laporan cabang, antrean pesanan) masih dicatat manual di kertas atau Excel yang terpisah-pisah.',
  'Bisnis sedang berkembang (membuka cabang baru, rutin beriklan, atau sedang merekrut staf) dan memiliki kebutuhan digital yang jelas.',
  'Kontak pengambil keputusan atau admin resmi (WhatsApp / Email Bisnis) tersedia dan dapat dihubungi.'
];

export const LEAD_QUALIFICATION_TIERS: LeadQualificationTier[] = [
  {
    tier: 'Hot Lead',
    badgeColor: 'rose',
    summary: 'Prospek prioritas tertinggi yang memiliki masalah digital mendesak, bisnis aktif/berkembang, dan menunjukkan ketertarikan atau kebutuhan yang sangat jelas.',
    indicators: [
      'Bisnis sangat aktif (banyak pelanggan/ulasan, rutin promosi/beriklan) tetapi belum punya website ATAU website resminya sedang rusak/SSL mati.',
      'Atau prospek yang sudah membalas outreach dengan pertanyaan seputar harga, fitur, portofolio, atau meminta jadwal diskusi.',
      'Memiliki kemampuan anggaran yang sesuai dengan layanan 1sLabs.'
    ],
    recommendedAction: 'Tindak lanjuti segera dengan pesan personal, berikan contoh portofolio/live demo yang paling relevan, dan arahkan untuk jadwal konsultasi gratis di 1slabs.my.id/schedule atau koordinasi langsung dengan Owner/Technical Team.',
    slaResponse: 'Prioritas Utama (Respon < 15–30 Menit)'
  },
  {
    tier: 'Warm Lead',
    badgeColor: 'amber',
    summary: 'Prospek yang memenuhi kriteria target pasar (ICP) dan memiliki kebutuhan teknologi yang teridentifikasi, namun belum merasakan urgensi mendesak hari ini.',
    indicators: [
      'Bisnis aktif dan cocok dengan layanan 1sLabs (misal: hanya pakai Instagram/Linktree, atau website lamanya masih berfungsi tapi tampilannya kuno).',
      'Atau prospek yang membalas "Terima kasih infonya, kami simpan dulu / diskusi internal dulu".'
    ],
    recommendedAction: 'Lakukan pendekatan edukatif (kirimkan referensi katalog/studi kasus tanpa memaksa) dan jadwalkan follow-up terstruktur (H+3 dan H+7).',
    slaResponse: 'Tindak Lanjut Terjadwal (24 Jam / Sesuai Jadwal Follow-up)'
  },
  {
    tier: 'Cold Lead',
    badgeColor: 'blue',
    summary: 'Bisnis yang masuk dalam database riset awal namun informasi kebutuhannya masih minim atau belum pernah berinteraksi dengan 1sLabs.',
    indicators: [
      'Data baru dikumpulkan dari direktori atau pencarian awal.',
      'Belum merespons pesan outreach pertama.'
    ],
    recommendedAction: 'Lakukan validasi singkat terhadap website/sosmed mereka, lalu kirimkan Initial Outreach yang dipersonalisasi. Jika tidak ada respons setelah 2–3 kali follow-up sopan, pindahkan ke daftar nurturing bulanan.',
    slaResponse: 'Batch Outreach Harian Terukur'
  },
  {
    tier: 'Not Qualified',
    badgeColor: 'neutral',
    summary: 'Bisnis yang tidak layak diprospek lebih lanjut agar waktu tim marketing tidak terbuang sia-sia.',
    indicators: [
      'Bisnis sudah tutup permanen atau tidak ada aktivitas sama sekali selama >1 tahun.',
      'Sudah memiliki website dan sistem aplikasi modern yang baru saja diperbarui serta memiliki departemen software engineering in-house yang besar.',
      'Secara tegas meminta untuk tidak dihubungi lagi (Opt-out / Do Not Contact).'
    ],
    recommendedAction: 'Tandai sebagai Not Qualified atau masukkan ke daftar Do Not Contact (Suppression List) di database. Jangan pernah mengirim pesan ulang kepada pihak yang sudah menolak tegas.',
    slaResponse: 'Hentikan Outreach (Arsipkan)'
  }
];

// ============================================================================
// SECTION F: OUTREACH & COMMUNICATION PLAYBOOK
// ============================================================================

export const OUTREACH_CHANNELS_DATA: OutreachChannelGuide[] = [
  {
    id: 'ch-whatsapp',
    channelName: '1. WhatsApp Business Outreach',
    bestFor: 'UMKM, Bisnis Lokal, Pemilik Brand, Pengelola Website, dan Follow-up Cepat.',
    approachStrategy:
      'Gunakan pendekatan conversational (seperti manusia berbicara kepada manusia, bukan brosur panjang). Pesan pertama cukup 3–4 paragraf pendek: (1) Salam & perkenalan singkat dari 1sLabs, (2) Kalimat personalisasi hasil riset terhadap bisnis mereka, dan (3) Satu pertanyaan ringan yang memancing balasan.',
    dos: [
      'Sebutkan nama bisnis mereka dan detail spesifik hasil pengamatan Anda (misal: produk mereka di IG atau profil mereka di Google Maps).',
      'Akhiri pesan pertama dengan pertanyaan terbuka yang mudah dijawab (misal: "Apakah boleh saya kirimkan contoh katalog dan estimasinya?").',
      'Kirim pada jam kerja yang sopan (09:00 – 17:00 WIB di hari kerja).'
    ],
    donts: [
      'Jangan langsung mengirim pesan 10 paragraf penuh daftar harga dan link di pesan pertama (terlihat seperti bot spam).',
      'Jangan menggunakan satu template generik tanpa mengganti nama bisnis.',
      'Jangan melakukan ping ("?") berkali-kali jika prospek belum membalas di hari yang sama.'
    ],
    templates: {
      firstMessage: `Selamat siang, Kak / Bapak/Ibu. Perkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id). Kami bergerak di bidang pengembangan solusi digital untuk membantu bisnis mengembangkan kehadiran online dan sistem operasionalnya.\n\nKami sempat melihat bisnis [Nama Bisnis] di [Google Maps / Instagram] dan tertarik dengan layanan [Sebutkan Produk/Layanan] yang ditawarkan.\n\nIzin bertanya, apakah saat ini [Nama Bisnis] sudah memiliki website resmi atau masih berfokus pada media sosial?`,
      followUp: `Selamat pagi/siang Kak / Bapak/Ibu [Nama Bisnis], semoga sehat dan lancar selalu aktivitasnya.\n\nMenyambung pesan saya beberapa hari lalu, saya ingin berbagi contoh referensi [Website Company Profile / Katalog Digital / Sistem POS] yang baru kami kembangkan di 1sLabs yang kurang lebih relevan dengan bidang usaha [Nama Bisnis].\n\nDi 1sLabs sistemnya Pay Once (sekali bayar untuk pembuatan, tanpa biaya sewa aplikasi bulanan). Jika berkenan, bolehkah saya kirimkan link contohnya di sini untuk dilihat-lihat dulu? Terima kasih.`,
      whenInterested: `Terima kasih atas responsnya, Kak / Bapak/Ibu! Senang sekali bisa berdiskusi.\n\nSebagai gambaran awal, di 1sLabs seluruh website dan aplikasi dibangun dengan desain modern yang rapi di HP, siap SEO Google, dan menggunakan prinsip Pay Once (100% hak milik penuh tanpa biaya langganan aplikasi bulanan).\n\nUntuk membantu kami menyusun gambaran halaman dan estimasi biaya yang paling pas untuk [Nama Bisnis], izin bertanya singkat:\n1. Fokus utamanya saat ini lebih ke profil perusahaan, katalog produk/pemesanan, atau sistem operasional internal?\n2. Apakah sudah memiliki domain (.com / .id) atau materi profil sebelumnya?\n\nAnda juga bisa melihat referensi layanan kami di https://1slabs.my.id/jasa-pembuatan-website`,
      whenRejected: `Baik Kak / Bapak/Ibu, terima kasih banyak sudah meluangkan waktu untuk menginformasikan.\n\nKami sangat menghargai prioritas [Nama Bisnis] saat ini. Izin menyimpan kontak ini, dan apabila di kemudian hari [Nama Bisnis] membutuhkan bantuan pembuatan website, perawatan sistem, atau konsultasi IT gratis, silakan menghubungi kami kapan saja di nomor ini atau melalui https://1slabs.my.id.\n\nSukses dan lancar terus untuk [Nama Bisnis]!`,
      inviteConsultation: `Untuk memastikan solusi dan estimasi biayanya benar-benar efisien sesuai kebutuhan [Nama Bisnis], bagaimana jika kita jadwalkan sesi diskusi singkat 15–20 menit (gratis & tanpa komitmen awal) bersama Technical Lead 1sLabs via Google Meet?\n\nBapak/Ibu dapat memilih hari dan jam yang paling luang melalui halaman penjadwalan resmi kami di: https://1slabs.my.id/schedule — atau cukup beri tahu saya hari dan jam yang nyaman agar saya bantu daftarkan jadwalnya.`
    }
  },
  {
    id: 'ch-email',
    channelName: '2. Email Bisnis (B2B Cold & Warm Email)',
    bestFor: 'Perusahaan Menengah, Korporasi, Kontraktor, Distributor, Pabrik, Kampus, dan Institusi.',
    approachStrategy:
      'Gunakan subjek email yang relevan dengan nama perusahaan mereka. Isi email harus ringkas, profesional, langsung menyentuh 1 masalah bisnis utama dan bagaimana 1sLabs menyelesaikannya, serta diakhiri dengan CTA yang jelas menuju halaman layanan atau halaman jadwal meeting (/schedule).',
    dos: [
      'Pastikan alamat email tujuan valid (gunakan fitur DNS MX Check di Marketing Dashboard 1sLabs).',
      'Patuhi batas pengiriman aman (Safe Daily Quota maks 100 email/hari di sistem internal) untuk menjaga reputasi domain.',
      'Cantumkan identitas lengkap (Nama, Jabatan di 1sLabs, Nomor WhatsApp Hotline, dan URL 1slabs.my.id).'
    ],
    donts: [
      'Jangan menggunakan huruf kapital semua atau tanda seru berlebihan pada subjek email (misal: "PROMO MURah WEBSITE!!!").',
      'Jangan melampirkan file ZIP atau lampiran besar di email pertama karena akan ditolak filter keamanan.'
    ],
    templates: {
      firstMessage: `Subjek: Penguatan Profil Digital & Efisiensi Sistem Operasional — [Nama Perusahaan]\n\nYth. Pimpinan / Manajemen [Nama Perusahaan],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id), partner rekayasa perangkat lunak, pembuatan website profesional, dan cloud hosting bisnis.\n\nMelalui peninjauan singkat kami terhadap profil [Nama Perusahaan] di bidang [Bidang Industri], kami melihat peluang untuk mendukung penguatan kehadiran digital resmi perusahaan Anda di Google maupun efisiensi pencatatan operasional internal.\n\nDi 1sLabs, kami menerapkan prinsip "Pay Once. Own & Use Forever." — di mana setiap website company profile maupun sistem informasi operasional (POS/Inventori/Dashboard) yang kami bangun diserahkan 100% kepemilikan source code-nya kepada klien tanpa biaya sewa lisensi bulanan.\n\nKami menyediakan sesi konsultasi awal dan pemetaan estimasi proyek tanpa biaya. Apakah Bapak/Ibu terbuka untuk diskusi singkat selama 15 menit minggu ini melalui Google Meet?\n\nAnda dapat memilih waktu diskusi yang nyaman di: https://1slabs.my.id/schedule atau membalas email ini secara langsung.\n\nHormat kami,\n[Nama Anda]\nDigital Marketing & Business Development — 1sLabs\nWhatsApp Hotline: +62 851-5629-6580 | Website: https://1slabs.my.id`,
      followUp: `Subjek: Re: Penguatan Profil Digital & Efisiensi Sistem Operasional — [Nama Perusahaan]\n\nYth. Bapak/Ibu Manajemen [Nama Perusahaan],\n\nSemoga pekan Anda berjalan lancar. Saya ingin menindaklanjuti email saya sebelumnya mengenai dukungan pengembangan website profesional dan sistem informasi operasional dari 1sLabs.\n\nSebagai referensi singkat, Anda dapat meninjau cakupan teknis, alur kerja 5 tahap, serta transparansi estimasi biaya kami melalui halaman resmi berikut:\n- Pembuatan Website & Katalog: https://1slabs.my.id/jasa-pembuatan-website\n- Custom Software & Sistem Operasional: https://1slabs.my.id/software-development\n- Managed Cloud Hosting: https://1slabs.my.id/hosting\n\nApabila saat ini terdapat agenda pembaruan website atau sistem internal yang sedang direncanakan, tim engineer kami siap memberikan konsultasi awal gratis. Silakan balas email ini atau hubungi WhatsApp kami di +62 851-5629-6580.\n\nHormat kami,\n[Nama Anda] — 1sLabs`,
      whenInterested: `Subjek: Tindak Lanjut Diskusi Kebutuhan Digital [Nama Perusahaan] — 1sLabs\n\nYth. Bapak/Ibu [Nama Kontak],\n\nTerima kasih atas tanggapan positif Anda. Kami sangat antusias untuk mempelajari lebih dalam kebutuhan di [Nama Perusahaan].\n\nAgar tim Technical Lead kami dapat menyiapkan rancangan arsitektur dan estimasi biaya yang akurat, kami mengundang Bapak/Ibu untuk menentukan jadwal pertemuan daring (via Google Meet / Zoom) melalui tautan berikut:\nhttps://1slabs.my.id/schedule\n\nAtau Bapak/Ibu dapat menginformasikan hari dan jam yang diinginkan pada balasan email ini, beserta gambaran singkat fitur utama yang diharapkan.\n\nHormat kami,\n[Nama Anda] — 1sLabs`,
      whenRejected: `Subjek: Terima Kasih atas Konfirmasinya — 1sLabs\n\nYth. Bapak/Ibu [Nama Kontak],\n\nTerima kasih banyak telah meluangkan waktu untuk menginformasikan kondisi kebutuhan di [Nama Perusahaan] saat ini.\n\nKami menghormati penuh keputusan tersebut dan tidak akan mengirimkan email tindak lanjut lagi terkait penawaran ini. Apabila di masa mendatang perusahaan Anda membutuhkan mitra untuk pembuatan website, perawatan sistem tahunan, atau konsultasi arsitektur IT, Anda selalu dapat menghubungi kami di info@1slabs.my.id atau https://1slabs.my.id.\n\nSemoga [Nama Perusahaan] terus bertumbuh dan sukses selalu.\n\nHormat kami,\n[Nama Anda] — 1sLabs`,
      inviteConsultation: `Subjek: Undangan Penjadwalan Sesi Discovery & Estimasi Proyek — [Nama Perusahaan] x 1sLabs\n\nYth. Bapak/Ibu [Nama Kontak],\n\nMenindaklanjuti komunikasi kita sebelumnya, tim engineer 1sLabs siap mendiskusikan pemetaan teknis untuk [Nama Perusahaan].\n\nSilakan pilih tanggal dan slot waktu (tersedia pukul 09:30 hingga 19:30 WIB) melalui kalender penjadwalan resmi kami:\nhttps://1slabs.my.id/schedule\n\nSetelah jadwal dipilih, sistem kami akan mengirimkan konfirmasi beserta tautan Google Calendar secara otomatis ke email Anda.\n\nHormat kami,\n[Nama Anda] — 1sLabs`
    }
  },
  {
    id: 'ch-ig-dm',
    channelName: '3. Instagram Direct Message (DM)',
    bestFor: 'Brand Fashion, Kuliner, Kafe, Katering, Salon, Studio Foto, Event, dan UMKM Aktif.',
    approachStrategy:
      'DM Instagram harus singkat (maksimal 2 paragraf pendek), tulus memuji konten/produk mereka, dan bertujuan memindahkan percakapan ke WhatsApp agar lebih mudah mengirim link demo dan proposal.',
    dos: [
      'Berikan interaksi tulus terlebih dahulu (lihat profil mereka, pahami produk apa yang mereka jual).',
      'Ajak pindah ke WhatsApp jika mereka merespons positif.'
    ],
    donts: [
      'Jangan mengirim pesan panjang lebar di DM pertama karena akan terpotong di preview Message Request.'
    ],
    templates: {
      firstMessage: `Halo Kak / Tim [Nama Brand]! Salam kenal dari 1sLabs (1slabs.my.id). Kami lihat katalog [Sebutkan Produk] di feed-nya rapi dan menarik banget.\n\nIzin tanya Kak, apakah [Nama Brand] sudah punya website katalog / official webstore sendiri di luar sosmed & marketplace? Kalau belum, kami punya contoh live katalog & webstore dengan sistem sekali bayar (tanpa sewa bulanan). Boleh kami spill link contohnya Kak?`,
      followUp: `Halo Kak [Nama Brand]! Menyambung DM kami sebelumnya, ini contoh live katalog interaktif yang pernah kami buat: https://menu1s.my.id/menu-fullpack/ (untuk kuliner/katalog) dan https://nocturne.1slabs.my.id (untuk fashion webstore). Kalau Kakak tertarik diskusi santai untuk brand Kakak, boleh kami kirimkan info estimasinya ke WhatsApp Kak?`,
      whenInterested: `Siap Kak, terima kasih responnya! Untuk detail fitur dan estimasi biayanya (di 1sLabs mulai Rp1,5 jutaan dengan sistem sekali bayar tanpa biaya langganan bulanan), boleh minta nomor WhatsApp yang bisa kami hubungi Kak? Atau Kakak bisa langsung klik WA Hotline kami di wa.me/6285156296580 ya!`,
      whenRejected: `Siap Kak, terima kasih banyak sudah membalas DM kami! Sukses dan laris terus untuk produk-produk [Nama Brand]-nya ya Kak. Kalau suatu saat butuh bantuan website atau katalog digital, silakan mampir ke 1slabs.my.id kapan saja!`,
      inviteConsultation: `Kak, supaya lebih enak lihat contoh tampilan dan hitung estimasi yang pas buat [Nama Brand], yuk kita ngobrol singkat via WhatsApp di +62 851-5629-6580 atau jadwalkan obrolan online gratis bareng tim teknis kami di 1slabs.my.id/schedule!`
    }
  },
  {
    id: 'ch-linkedin',
    channelName: '4. LinkedIn Networking & Messaging',
    bestFor: 'Founder Startup, Direktur Perusahaan, Manajer Operasional, Kepala IT/Perpustakaan.',
    approachStrategy:
      'Kirimkan Connection Request dengan catatan singkat yang relevan dan tidak langsung hard-selling. Setelah terkoneksi, bangun percakapan profesional seputar efisiensi teknologi dan arahkan ke diskusi arsitektur.',
    dos: [
      'Pastikan profil LinkedIn Anda mencantumkan peran resmi di 1sLabs dan tautan ke https://1slabs.my.id.',
      'Gunakan bahasa profesional yang menghargai waktu seorang eksekutif.'
    ],
    donts: [
      'Jangan langsung mengirim brosur panjang di Connection Note 300 karakter.'
    ],
    templates: {
      firstMessage: `Halo Pak/Bu [Nama], salam kenal. Saya [Nama Anda] dari tim Business Development di 1sLabs (1slabs.my.id). Saya melihat kiprah Anda dalam memimpin operasional di [Nama Perusahaan] dan ingin terhubung di jaringan profesional LinkedIn. Salam sukses selalu!`,
      followUp: `Terima kasih sudah terhubung, Pak/Bu [Nama]. Di 1sLabs (1slabs.my.id), tim engineer kami membantu perusahaan dan institusi membangun Custom Web Application, Sistem Informasi Operasional (POS/Inventori), serta Website Korporat dengan prinsip Pay Once (100% kepemilikan source code tanpa biaya lisensi per user). Apabila di [Nama Perusahaan] terdapat agenda digitalisasi atau pemeliharaan sistem tahun ini, saya sangat senang bila dapat berbagi portofolio singkat kami.`,
      whenInterested: `Terima kasih atas ketertarikannya, Pak/Bu [Nama]. Berikut adalah halaman ringkasan layanan dan rekam jejak proyek kami: https://1slabs.my.id/software-development. Untuk mendiskusikan kebutuhan spesifik di tempat Anda, apakah Bapak/Ibu berkenan menjadwalkan diskusi singkat bersama Technical Lead kami atau berkoordinasi melalui WhatsApp/Email?`,
      whenRejected: `Terima kasih atas informasinya, Pak/Bu [Nama]. Senang tetap dapat terhubung dengan Anda di LinkedIn. Apabila di masa mendatang membutuhkan second-opinion arsitektur IT atau pengembangan sistem, kami di 1sLabs selalu siap berdiskusi. Sukses selalu untuk Anda dan tim!`,
      inviteConsultation: `Pak/Bu [Nama], Anda dapat memilih jadwal diskusi daring (Google Meet / Zoom) yang paling sesuai dengan agenda Anda melalui halaman penjadwalan kami di: https://1slabs.my.id/schedule. Kami nantikan diskusinya!`
    }
  },
  {
    id: 'ch-facebook',
    channelName: '5. Facebook Page Messenger & Komunitas',
    bestFor: 'Konveksi, Suplier Grosir, Agen Properti, Biro Travel, dan Komunitas Pengusaha Daerah.',
    approachStrategy:
      'Hubungi melalui tombol Message di Facebook Page atau tombol WhatsApp yang terhubung di halaman mereka dengan bahasa yang sopan dan langsung ke manfaat praktis.',
    dos: [
      'Sebutkan bahwa Anda menemukan halaman resmi mereka di Facebook.',
      'Tawarkan kemudahan bagi pelanggan mereka untuk melihat katalog/profil resmi di Google.'
    ],
    donts: [
      'Jangan memposting komentar spam promosi di kolom komentar postingan publik bisnis orang lain.'
    ],
    templates: {
      firstMessage: `Selamat siang Bapak/Ibu Admin [Nama Halaman FB]. Perkenalkan saya [Nama Anda] dari 1sLabs (1slabs.my.id). Kami melihat halaman Facebook [Nama Bisnis] sangat aktif menampilkan produk/layanan [Sebutkan Layanan]. Izin bertanya Pak/Bu, apakah saat ini sudah memiliki website resmi di Google untuk memudahkan pelanggan luar kota melihat katalog lengkap dan profil usaha?`,
      followUp: `Selamat siang Pak/Bu [Nama Bisnis], menyambung pesan saya sebelumnya, di 1sLabs kami melayani pembuatan website profil usaha & katalog produk dengan sistem sekali bayar (mulai Rp1,5 jutaan tanpa biaya sewa bulanan). Apakah boleh kami kirimkan contohnya ke nomor WhatsApp Bapak/Ibu?`,
      whenInterested: `Terima kasih responnya Pak/Bu! Untuk informasi lengkapnya dapat dilihat di https://1slabs.my.id/jasa-pembuatan-website atau boleh diinformasikan nomor WhatsApp aktif Bapak/Ibu agar tim kami mengirimkan rincian paketnya secara langsung.`,
      whenRejected: `Baik Pak/Bu, terima kasih banyak atas konfirmasinya. Semoga usaha [Nama Bisnis] semakin maju dan lancar selalu!`,
      inviteConsultation: `Silakan hubungi WhatsApp Hotline kami di +62 851-5629-6580 atau jadwalkan konsultasi gratis bersama tim teknis kami di https://1slabs.my.id/schedule ya Pak/Bu.`
    }
  },
  {
    id: 'ch-telemarketing',
    channelName: '6. Telemarketing & Panggilan Konsultasi Awal',
    bestFor: 'Menghubungi nomor kantor/hotline perusahaan B2B atau melakukan kualifikasi cepat sebelum menjadwalkan meeting.',
    approachStrategy:
      'Tujuan telepon pertama BUKAN untuk menjelaskan seluruh detail teknis selama 30 menit, melainkan untuk: (1) Memastikan siapa pengambil keputusan terkait website/IT, (2) Menggali 1 kebutuhan singkat, dan (3) Meminta izin mengirimkan ringkasan penawaran ke WhatsApp/Email yang tepat.',
    dos: [
      'Awali dengan menanyakan apakah lawan bicara memiliki waktu luang sekitar 1–2 menit.',
      'Berbicaralah dengan nada tenang, jelas, sopan, dan tidak terburu-buru.'
    ],
    donts: [
      'Jangan memaksa bicara panjang jika lawan bicara sedang sibuk rapat atau di jalan.'
    ],
    templates: {
      firstMessage: `"Selamat pagi/siang, dengan kantor [Nama Perusahaan]? Perkenalkan Pak/Bu, saya [Nama Anda] dari 1sLabs, tim pengembang website dan sistem informasi bisnis di Bandung. Izin bertanya sebentar sekitar 1 menit, untuk urusan pengembangan website profil perusahaan atau sistem IT di [Nama Perusahaan], biasanya kami dapat berkoordinasi atau mengirimkan surat penawaran resmi kepada Bapak/Ibu siapa ya?"`,
      followUp: `"Selamat siang Bapak/Ibu [Nama PIC], saya [Nama Anda] dari 1sLabs. Beberapa hari lalu kami telah mengirimkan ringkasan penawaran pembuatan website / sistem operasional ke WhatsApp/Email Bapak/Ibu. Apakah dokumennya sudah diterima dengan baik, Pak/Bu?"`,
      whenInterested: `"Baik Pak/Bu, agar penjelasan teknis dan estimasi biayanya akurat sesuai kebutuhan di [Nama Perusahaan], bolehkah kami jadwalkan sesi diskusi online 15 menit bersama Technical Lead kami di hari [Sebutkan Hari] pagi atau siang?"`,
      whenRejected: `"Baik Pak/Bu, tidak masalah sama sekali, terima kasih banyak sudah meluangkan waktu menerima telepon kami. Izin apabila di kemudian hari ada kebutuhan pembaruan website atau sistem, kontak kami sudah tersimpan di WhatsApp Bapak/Ibu. Selamat melanjutkan aktivitas!"`,
      inviteConsultation: `"Baik Pak/Bu, saya kirimkan undangan jadwal Google Meet untuk hari [Hari, Tanggal] jam [Jam WIB] ke alamat email Bapak/Ibu melalui sistem 1slabs.my.id/schedule ya. Terima kasih banyak!"`
    }
  }
];

export const SERVICE_WHATSAPP_VARIATIONS = [
  {
    serviceName: 'Website Company Profile',
    targetScenario: 'Perusahaan / Kontraktor / Distributor belum punya website di Google Maps',
    script: `Selamat siang Bapak/Ibu Tim [Nama Perusahaan]. Perkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id).\n\nKami sempat melihat profil [Nama Perusahaan] di Google Maps dan melihat layanan [Bidang Usaha]-nya sangat potensial. Izin bertanya Pak/Bu, apakah saat ini [Nama Perusahaan] sudah memiliki website company profile resmi di Google, atau informasi profil masih dibagikan melalui PDF/media sosial?\n\nDi 1sLabs kami membantu pembuatan Website Company Profile profesional dengan sistem Pay Once (sekali bayar, hak milik penuh tanpa sewa bulanan). Boleh saya kirimkan contoh portofolio dan estimasinya Pak/Bu?`
  },
  {
    serviceName: 'Website Katalog UMKM',
    targetScenario: 'Kuliner / Katering / Salon yang bio IG-nya hanya berisi link WA',
    script: `Halo Kak, selamat siang! Saya [Nama Anda] dari 1sLabs (1slabs.my.id).\n\nTadi kami mampir ke Instagram [Nama UMKM] dan suka banget lihat produk [Sebutkan Produk]-nya. Izin tanya Kak, saat ini kalau pelanggan mau lihat daftar menu/harga lengkap dan pesan, apakah masih tanya manual satu-satu di chat WA?\n\nKami di 1sLabs bisa bantu buatkan Website Katalog & Pemesanan Digital (contohnya seperti https://menu1s.my.id/menu-fullpack/) supaya pelanggan tinggal pilih menu di HP dan format ordernya langsung masuk rapi ke WhatsApp admin — cukup sekali bayar tanpa biaya bulanan. Boleh saya spill infonya Kak?`
  },
  {
    serviceName: 'E-Commerce Fashion & Retail',
    targetScenario: 'Brand pakaian/sepatu yang hanya jualan di IG & Marketplace',
    script: `Halo Tim [Nama Brand], selamat siang! Saya [Nama Anda] dari 1sLabs Digital Product Studio (1slabs.my.id).\n\nKami melihat koleksi dan visual [Nama Brand] di Instagram sangat berkelas. Apakah saat ini [Nama Brand] sudah ada rencana meluncurkan Official Webstore sendiri agar bebas dari potongan biaya admin marketplace dan punya manajemen stok per ukuran (SKU) otomatis?\n\nKami baru saja merilis live prototype E-Commerce streetwear lengkap dengan Size Guide, hitung ongkir, pembayaran QRIS/VA, dan Admin CMS di: https://nocturne.1slabs.my.id (sistem sekali bayar tanpa sewa bulanan). Boleh saya kirimkan dokumen proposal interaktifnya Kak?`
  },
  {
    serviceName: 'Sistem Informasi POS & Inventori',
    targetScenario: 'Grosir / Distributor / Bisnis Multi-Cabang',
    script: `Selamat siang Bapak/Ibu Pimpinan [Nama Bisnis]. Perkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id).\n\nKami melihat aktivitas operasional [Nama Bisnis] cukup padat. Izin bertanya Pak/Bu, untuk pencatatan stok gudang, transaksi kasir, dan rekap laporan saat ini apakah sudah memakai aplikasi terpusat atau masih direkap lewat Excel?\n\nDi 1sLabs kami membangun Sistem Informasi POS & Inventori Gudang yang disesuaikan 100% dengan SOP bisnis Bapak/Ibu dengan sistem Pay Once (sekali bayar, bebas digunakan untuk seluruh karyawan & cabang tanpa biaya langganan per user). Boleh saya kirimkan ringkasan fiturnya Pak/Bu?`
  },
  {
    serviceName: 'Annual Website Maintenance',
    targetScenario: 'Perusahaan yang websitenya sudah ada tapi SSL mati / lambat / rusak',
    script: `Selamat siang Bapak/Ibu Tim [Nama Perusahaan]. Perkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id).\n\nKami baru saja mengunjungi website resmi [Nama Perusahaan] di [URL Website] dan memperhatikan bahwa [Sebutkan Temuan: sertifikat keamanan HTTPS/SSL sedang tidak aktif / tampilan di layar HP terpotong / loading cukup lambat].\n\nApabila developer lama sudah tidak aktif mendampingi, tim engineer 1sLabs menyediakan layanan Annual Website Maintenance & Perbaikan Sistem untuk mengambil alih perawatan website eksisting Anda. Apakah boleh kami bantu lakukan pengecekan awal (Technical Assessment) untuk website tersebut, Pak/Bu?`
  },
  {
    serviceName: 'Managed Cloud Hosting (Node.js & Laravel)',
    targetScenario: 'Developer / Pemilik Website yang butuh server cepat & panel mudah',
    script: `Halo Kak [Nama], salam kenal dari [Nama Anda] di 1sLabs (1slabs.my.id).\n\nKalau Kakak sedang mencari Cloud Hosting NVMe yang bisa deploy aplikasi Node.js, Laravel, dan MySQL langsung lewat upload ZIP dari browser (lengkap dengan File Manager, Artisan Console, backup otomatis, dan pembayaran QRIS), Kakak bisa cek platform hosting kami di https://1slabs.my.id/hosting atau coba Free Plan dulu di https://1slabs.my.id/portal?tab=freeplan.\n\nKami juga sediakan bantuan migrasi gratis dari hosting lama lho Kak. Saat ini sedang ada project web yang mau di-onlinekan Kak?`
  }
];

// ============================================================================
// SECTION G: SALES FUNNEL & CONVERSION PROCESS (14 STAGES)
// ============================================================================

export const SALES_FUNNEL_STAGES: SalesFunnelStage[] = [
  {
    stageNumber: 1,
    id: 'stage-1',
    title: 'Market Research',
    phaseGroup: 'Discovery & Research',
    responsibleRole: 'Digital Marketing',
    goal: 'Memetakan sektor industri, kota target, dan celah kebutuhan digital yang paling potensial untuk layanan 1sLabs.',
    activities: [
      'Menentukan fokus sektor mingguan (misal: Minggu ini fokus Distributor & Klinik di Bandung/Jabar, atau Brand Fashion di Instagram).',
      'Menyiapkan daftar keyword pencarian Google Maps, Google Search, dan media sosial.',
      'Meninjau statistik wilayah dan sektor pada Lead Acquisition Dashboard (/admin?tab=marketing-overview).'
    ],
    output: 'Rencana target sektor, wilayah, dan daftar query pencarian mingguan.',
    successIndicator: 'Tersedianya target sektor yang jelas dan relevan dengan katalog layanan terverifikasi 1sLabs.',
    toolsUsed: '1sLabs Playbook, Google Trends/Maps, /admin?tab=marketing-overview'
  },
  {
    stageNumber: 2,
    id: 'stage-2',
    title: 'Lead Identification',
    phaseGroup: 'Discovery & Research',
    responsibleRole: 'Digital Marketing',
    goal: 'Menemukan bisnis nyata beserta informasi kontak dan kondisi kehadiran digital mereka saat ini.',
    activities: [
      'Melakukan pencarian di Google Maps, Google Search, Instagram, LinkedIn, atau menjalankan Lead Discovery di dashboard internal.',
      'Memeriksa apakah bisnis tersebut sudah memiliki website, bagaimana kondisi sosial medianya, dan mencari nomor WhatsApp / email resminya.'
    ],
    output: 'Daftar kandidat prospek mentah (Raw Leads) beserta kontak dan URL website/sosmed.',
    successIndicator: 'Jumlah bisnis yang berhasil diidentifikasi dan diriset (Prospects Researched).',
    toolsUsed: 'Google Maps, Instagram, LinkedIn, /admin?tab=marketing-discovery'
  },
  {
    stageNumber: 3,
    id: 'stage-3',
    title: 'Lead Qualification',
    phaseGroup: 'Discovery & Research',
    responsibleRole: 'Digital Marketing',
    goal: 'Menyaring dan mengelompokkan prospek agar tim hanya menghubungi bisnis yang benar-benar layak dan memiliki kebutuhan.',
    activities: [
      'Memeriksa 8 indikator kelayakan (belum punya web, web rusak/SSL mati, tidak responsif di HP, operasional manual, bisnis aktif).',
      'Memverifikasi validitas email melalui DNS MX Check jika akan dihubungi via email.',
      'Mengklasifikasikan prospek menjadi Hot Lead, Warm Lead, Cold Lead, atau Not Qualified.'
    ],
    output: 'Daftar prospek tervalidasi dengan label kategori (Hot / Warm / Cold) dan catatan masalah spesifiknya.',
    successIndicator: 'Persentase Qualified Leads dari total bisnis yang diriset.',
    toolsUsed: 'Checklist Kualifikasi Playbook, /admin?tab=marketing-review'
  },
  {
    stageNumber: 4,
    id: 'stage-4',
    title: 'Prospect Database',
    phaseGroup: 'Discovery & Research',
    responsibleRole: 'Digital Marketing',
    goal: 'Menyimpan seluruh data prospek secara terstruktur agar tidak ada prospek yang tercecer atau dihubungi ganda oleh anggota tim lain.',
    activities: [
      'Mencatat Nama Bisnis, Kategori, Kota, Kontak (WA/Email), Kondisi Digital, Layanan yang Direkomendasikan, dan Status ke dalam database prospek.',
      'Memastikan tidak ada duplikasi nama perusahaan, domain, atau nomor telepon.'
    ],
    output: 'Database Prospek yang bersih, rapi, dan siap dieksekusi outreach.',
    successIndicator: '100% prospek qualified tercatat lengkap dengan catatan hasil riset sebelum dihubungi.',
    toolsUsed: 'Company Database (/admin?tab=marketing-companies) / Spreadsheet CRM Tim'
  },
  {
    stageNumber: 5,
    id: 'stage-5',
    title: 'Initial Outreach',
    phaseGroup: 'Outreach & Engagement',
    responsibleRole: 'Digital Marketing',
    goal: 'Membuka percakapan pertama yang sopan, relevan, dan personal dengan calon pelanggan.',
    activities: [
      'Memilih channel yang paling tepat (WhatsApp untuk UMKM/Bisnis Lokal, Email/LinkedIn untuk Korporat, DM untuk Brand IG).',
      'Menyesuaikan template pesan dengan menyebut nama bisnis dan temuan spesifik hasil riset.',
      'Mengirimkan pesan pendekatan pertama dan mencatat tanggal pengiriman di database.'
    ],
    output: 'Pesan pendekatan pertama terkirim dan status prospek berubah menjadi "Contacted".',
    successIndicator: 'Jumlah Outreach Sent harian/mingguan dan tingkat keterkiriman pesan.',
    toolsUsed: 'WhatsApp Business, Email Campaign (/admin?tab=marketing-campaigns), Instagram, LinkedIn'
  },
  {
    stageNumber: 6,
    id: 'stage-6',
    title: 'Follow-up',
    phaseGroup: 'Outreach & Engagement',
    responsibleRole: 'Digital Marketing',
    goal: 'Mengingatkan prospek secara sopan dan memberikan nilai tambah (contoh portofolio/live demo) bagi prospek yang belum sempat membalas.',
    activities: [
      'Melakukan Follow-up 1 (H+3 setelah pesan pertama) dengan menyertakan tautan referensi portofolio atau live demo yang relevan.',
      'Melakukan Follow-up 2 (H+7) dengan menawarkan sesi konsultasi pemetaan gratis tanpa komitmen.',
      'Mencatat setiap respons yang masuk (tertarik, tanya info, tunda, atau menolak).'
    ],
    output: 'Balasan dari prospek dan pembaruan status komunikasi di database.',
    successIndicator: 'Follow-up Rate (%) dan peningkatan Response Rate (%).',
    toolsUsed: 'Follow-up Tracker, WhatsApp, /admin?tab=marketing-inbox'
  },
  {
    stageNumber: 7,
    id: 'stage-7',
    title: 'Needs Assessment',
    phaseGroup: 'Outreach & Engagement',
    responsibleRole: 'Sales / BD',
    goal: 'Menggali masalah utama, tujuan bisnis, cakupan fitur yang diharapkan, dan kesiapan prospek yang sudah merespons.',
    activities: [
      'Mengajukan pertanyaan discovery (tujuan website/sistem, jumlah halaman/modul, kondisi sistem lama, target waktu).',
      'Mendengarkan keluhan operasional prospek dan mencatat seluruh poin penting.'
    ],
    output: 'Ringkasan Kebutuhan Prospek (Discovery Notes).',
    successIndicator: 'Terkumpulnya informasi kualifikasi lengkap (tujuan, fitur, timeline, dan ekspektasi anggaran).',
    toolsUsed: 'Panduan Discovery Playbook, WhatsApp Chat / Panggilan Telepon'
  },
  {
    stageNumber: 8,
    id: 'stage-8',
    title: 'Product Recommendation',
    phaseGroup: 'Outreach & Engagement',
    responsibleRole: 'Sales / BD',
    goal: 'Mencocokkan kebutuhan prospek dengan layanan 1sLabs yang paling tepat dan mengarahkan ke halaman spesifikasi/demo yang sesuai.',
    activities: [
      'Merekomendasikan solusi yang paling efisien (misal: Company Profile Pay Once, E-Commerce Nocturne, Custom POS, Annual Maintenance, atau Managed Hosting).',
      'Mengirimkan link halaman layanan aktual (1slabs.my.id/jasa-pembuatan-website, /software-development, /hosting, atau /it-consulting) beserta contoh live demo.'
    ],
    output: 'Rekomendasi layanan awal dan ketertarikan prospek untuk lanjut ke tahap konsultasi teknis/penawaran.',
    successIndicator: 'Prospek memahami solusi yang ditawarkan dan bersedia berdiskusi lebih lanjut.',
    toolsUsed: 'Katalog Layanan 1sLabs, Live Demo Links'
  },
  {
    stageNumber: 9,
    id: 'stage-9',
    title: 'Consultation / Meeting',
    phaseGroup: 'Consultation & Closing',
    responsibleRole: 'Owner / Lead',
    goal: 'Membedah kebutuhan teknis secara mendalam bersama Technical Lead / Owner 1sLabs untuk membangun kepercayaan penuh.',
    activities: [
      'Menjadwalkan sesi meeting online (Google Meet / Zoom / WA Video Call) atau tatap muka Bandung melalui 1slabs.my.id/schedule.',
      'Technical Lead / Owner mempresentasikan solusi arsitektur, menjawab pertanyaan teknis, dan menyepakati ruang lingkup (Scope of Work).'
    ],
    output: 'Notulensi hasil konsultasi teknis dan kesepakatan ruang lingkup fitur/halaman.',
    successIndicator: 'Jumlah Meeting Booked & terlaksana dengan baik.',
    toolsUsed: '1slabs.my.id/schedule, Google Meet / Zoom'
  },
  {
    stageNumber: 10,
    id: 'stage-10',
    title: 'Proposal / Quotation',
    phaseGroup: 'Consultation & Closing',
    responsibleRole: 'Owner / Lead',
    goal: 'Menyajikan dokumen penawaran resmi yang merinci ruang lingkup pekerjaan, tahapan pengerjaan, waktu, dan biaya investasi transparan.',
    activities: [
      'Owner / Technical Lead menyusun Proposal & Quotation resmi (atau menggunakan proposal interaktif untuk E-Commerce / paket hosting).',
      'Tim Sales / BD membantu mengirimkan dokumen dan memastikan prospek telah menerimanya.'
    ],
    output: 'Dokumen Proposal Teknis & Quotation Resmi 1sLabs terkirim ke prospek.',
    successIndicator: 'Proposal ditinjau oleh pengambil keputusan prospek.',
    toolsUsed: 'Template Proposal 1sLabs, Email Resmi info@1slabs.my.id'
  },
  {
    stageNumber: 11,
    id: 'stage-11',
    title: 'Negotiation',
    phaseGroup: 'Consultation & Closing',
    responsibleRole: 'Owner / Lead',
    goal: 'Menyelesaikan penyesuaian ruang lingkup fitur, termin pembayaran, atau timeline agar mencapai kesepakatan bersama (win-win).',
    activities: [
      'Menjawab pertanyaan akhir terkait proposal (misal: pembagian fase fitur MVP agar sesuai budget klien).',
      'Menyepakati jadwal mulai pengerjaan dan skema termin pembayaran (atau checkout paket di website).'
    ],
    output: 'Kesepakatan harga final, cakupan fitur final, dan jadwal pengerjaan.',
    successIndicator: 'Persetujuan verbal/tertulis dari klien untuk memulai proyek.',
    toolsUsed: 'WhatsApp / Email / Meeting Lanjutan'
  },
  {
    stageNumber: 12,
    id: 'stage-12',
    title: 'Closing',
    phaseGroup: 'Consultation & Closing',
    responsibleRole: 'Owner / Lead',
    goal: 'Mengamankan transaksi pembayaran awal (DP proyek custom) atau pembayaran penuh (paket Cloud Hosting via QRIS) dan menerbitkan invoice.',
    activities: [
      'Menerbitkan Invoice Resmi dari sistem 1sLabs (atau mengarahkan klien checkout via QRIS di /checkout/:planSlug untuk hosting).',
      'Memverifikasi bukti pembayaran dan mengubah status prospek menjadi "Closed Won / Active Client".'
    ],
    output: 'Pembayaran terverifikasi & Invoice Resmi diterbitkan.',
    successIndicator: 'Jumlah Closed Deals dan Conversion Rate (%).',
    toolsUsed: 'Invoice Management (/admin), QRIS Payment Page (/payment/:orderNumber)'
  },
  {
    stageNumber: 13,
    id: 'stage-13',
    title: 'Handover to Technical Team',
    phaseGroup: 'Delivery & Retention',
    responsibleRole: 'Technical Team',
    goal: 'Mentransfer seluruh informasi kebutuhan klien, aset (logo/konten), dan dokumen ruang lingkup kepada tim engineer agar pengerjaan berjalan mulus.',
    activities: [
      'Menyerahkan dokumen Scope of Work, catatan discovery, dan kontak PIC klien kepada tim engineer.',
      'Membentuk grup koordinasi proyek (WhatsApp Group klien x engineer) untuk update milestone berkala, UAT, hingga deployment.'
    ],
    output: 'Proyek mulai dikerjakan oleh tim engineer hingga serah terima (deployment & handover source code).',
    successIndicator: 'Proyek berjalan sesuai spesifikasi tanpa miskomunikasi ekspektasi.',
    toolsUsed: 'Checklist Handover Playbook, WhatsApp Group Proyek, GitHub / Cloud Server'
  },
  {
    stageNumber: 14,
    id: 'stage-14',
    title: 'Customer Follow-up & Retention',
    phaseGroup: 'Delivery & Retention',
    responsibleRole: 'Sales / BD',
    goal: 'Menjaga kepuasan pelanggan pasca-rilis dan membuka peluang pembelian berulang (perpanjangan hosting, kontrak maintenance tahunan, atau tambah fitur baru).',
    activities: [
      'Menanyakan kepuasan klien 1–2 minggu setelah website/sistem resmi online.',
      'Menawarkan paket Managed Cloud Hosting tahunan, Annual Website Maintenance, atau pengembangan modul tahap berikutnya.',
      'Meminta izin pencantuman proyek ke dalam portofolio resmi jika klien berkenan.'
    ],
    output: 'Hubungan jangka panjang, repeat order, perpanjangan layanan, dan referral klien baru.',
    successIndicator: 'Tingkat retensi klien dan proyek lanjutan (upsell/cross-sell).',
    toolsUsed: 'Customer Management (/admin), WhatsApp'
  }
];

export const ROLE_RESPONSIBILITY_MATRIX = [
  {
    role: 'Digital Marketing',
    badgeColor: 'blue',
    coreFocus: 'Riset Pasar, Prospecting, Kualifikasi Lead, Pengelolaan Database Prospek, Initial Outreach, Follow-up Awal, & Distribusi Konten.',
    boundaries: 'Tidak menentukan harga proyek custom secara sepihak dan tidak menjanjikan spesifikasi teknis di luar katalog terverifikasi.'
  },
  {
    role: 'Sales / Business Development',
    badgeColor: 'indigo',
    coreFocus: 'Needs Assessment (Discovery), Rekomendasi Produk yang Tepat, Mengarahkan Prospek ke Jadwal Konsultasi (/schedule), & Menjaga Hubungan Klien (Retention).',
    boundaries: 'Menjembatani komunikasi bisnis antara prospek dengan Owner / Technical Lead hingga prospek siap menerima proposal.'
  },
  {
    role: 'Owner / Technical Lead',
    badgeColor: 'purple',
    coreFocus: 'Memimpin Sesi Konsultasi Teknis, Menyusun Proposal & Estimasi Harga Custom, Negosiasi Akhir, Verifikasi Pembayaran/Closing, & Keputusan Strategis.',
    boundaries: 'Pemegang keputusan akhir atas harga proyek custom, skema kompensasi, dan persetujuan ruang lingkup kontrak.'
  },
  {
    role: 'Technical Team / Engineer',
    badgeColor: 'emerald',
    coreFocus: 'Technical Assessment Website Eksisting, Perancangan UI/UX & Arsitektur Database, Clean Development, Testing/UAT, Deployment, Migrasi Hosting, & Maintenance.',
    boundaries: 'Fokus pada eksekusi rekayasa berkualitas tinggi sesuai Scope of Work yang telah disepakati saat closing.'
  }
];

// ============================================================================
// SECTION H: MARKETING CHANNELS & CONTENT STRATEGY
// ============================================================================

export const MARKETING_CHANNELS_GUIDE = {
  socialMedia: [
    {
      platform: 'Instagram (@1slabs.id)',
      focus: 'Visual Showcase, Carousel Edukasi Bisnis/Teknologi, Reels Demo Produk (Website, Portal Hosting, Katalog), & DM Outreach ke UMKM/Brand.',
      bestPractices: [
        'Gunakan format Carousel 5–7 slide yang membahas masalah bisnis nyata (misal: "Kenapa Katalog di Highlight IG Membuat Pembeli Batal Order?") lalu tutup dengan solusi 1sLabs.',
        'Tampilkan rekaman layar (screen recording) antarmuka produk nyata 1sLabs seperti Customer Portal Node.js Manager atau prototipe Nocturne Atelier.',
        'Selalu arahkan CTA ke link di bio atau halaman layanan spesifik (1slabs.my.id/jasa-pembuatan-website atau /hosting).'
      ]
    },
    {
      platform: 'TikTok',
      focus: 'Short-form Video (15–45 detik): Edukasi UMKM, Behind-the-Scenes Engineering, & Tutorial Deploy Cepat ("Dari ZIP ke Live").',
      bestPractices: [
        'Gunakan hook 3 detik pertama yang langsung menyentuh masalah ("Kodenya udah jalan di laptop, tapi bingung cara online-in ke internet?").',
        'Hindari tampilan slide generik; tunjukkan layar aplikasi nyata 1sLabs dengan teks caption yang jelas.',
        'Balas komentar pertanyaan penonton dengan video penjelasan singkat.'
      ]
    },
    {
      platform: 'LinkedIn',
      focus: 'Thought Leadership B2B, Studi Kasus Rekayasa Sistem (POS, Inventori, API Bridge), Kebijakan Remote-First, & Networking Pengambil Keputusan.',
      bestPractices: [
        'Bagikan cerita penyelesaian masalah teknis nyata (misal: bagaimana mengintegrasikan data katalog lama ke SLiMS melalui REST API, atau mengapa prinsip Pay Once menghemat TCO perusahaan).',
        'Gunakan gaya bahasa profesional dan terstruktur untuk menarik Direktur, Manajer Operasional, dan Founder.'
      ]
    },
    {
      platform: 'Facebook & Komunitas',
      focus: 'Edukasi di Grup Wirausaha/UMKM & Komunitas Web Developer Indonesia.',
      bestPractices: [
        'Bagikan panduan bermanfaat dari 1slabs.my.id/blog atau /docs (seperti cara deploy React/Vite atau Node.js) untuk membangun otoritas teknis.',
        'Jawab pertanyaan anggota komunitas secara solutif sebelum memperkenalkan layanan 1sLabs.'
      ]
    }
  ],
  organicSearchSeo: {
    overview:
      '1sLabs telah dilengkapi fondasi SEO On-Page, Schema.org JSON-LD, llms.txt (Generative Engine Optimization), Pusat Dokumentasi (/docs), serta sistem Blog & AI Content Automation (/blog) dengan 11 Content Pillars.',
    keyPillars: [
      'Keyword Research Berorientasi Niat Komersial (misal: "jasa pembuatan website company profile bandung", "jasa pembuatan aplikasi kasir custom", "hosting support nodejs indonesia").',
      'Local SEO & Google Business Profile: Memperkuat relevansi geografis untuk pencarian bisnis di Bandung, Jawa Barat, dan seluruh Indonesia.',
      'Konten Edukasi Terintegrasi CTA (/blog): Setiap artikel edukasi wajib menjawab niat pencarian pembaca dan mengarahkan internal link ke halaman layanan (/jasa-pembuatan-website, /software-development, /it-consulting, /hosting, /schedule).',
      'Optimasi Halaman Layanan: Memastikan ke-4 halaman layanan utama selalu memiliki informasi yang akurat, cepat dimuat, dan bebas broken link.'
    ]
  },
  directMarketing: {
    overview:
      'Kanal konversi tercepat untuk mendatangkan klien B2B dan UMKM secara proaktif tanpa menunggu trafik organik.',
    methods: [
      'Personalized WhatsApp Outreach: Pendekatan 1-on-1 berbasis temuan riset Google Maps atau Instagram.',
      'Verified B2B Email Outreach: Pengiriman email penawaran terkurasi ke alamat email perusahaan yang sudah lolos uji DNS MX (dibatasi aman maks 100 email/hari di sistem internal).',
      'Direct Consultation Invite: Mengarahkan prospek hangat langsung ke kalender penjadwalan diskusi online di 1slabs.my.id/schedule.'
    ]
  }
};

export const CONTENT_CATEGORIES_DATA: ContentCategoryGuide[] = [
  {
    id: 'cat-tech-edu',
    categoryName: '1. Edukasi Teknologi (Non-Jargon)',
    purpose: 'Menjelaskan konsep teknologi penting dengan bahasa awam agar pemilik bisnis paham mengapa mereka membutuhkannya.',
    bestPlatforms: ['Instagram Carousel', 'Blog 1sLabs (/blog)', 'TikTok'],
    contentFormula: 'Istilah Teknis -> Analogi Sederhana -> Dampaknya bagi Omset/Keamanan Bisnis -> Solusi 1sLabs',
    sampleHook: '"Apa itu Gembok Hijau (SSL HTTPS) di Website, dan kenapa ketiadaannya bisa bikin calon klien batal menghubungi perusahaan Anda?"',
    sampleCta: 'Cek keamanan website bisnis Anda bersama tim engineer 1sLabs di 1slabs.my.id/it-consulting'
  },
  {
    id: 'cat-biz-tips',
    categoryName: '2. Tips Pengembangan & Efisiensi Bisnis',
    purpose: 'Menarik perhatian pemilik UMKM dan manajer operasional lewat solusi atas masalah harian mereka.',
    bestPlatforms: ['Instagram', 'LinkedIn', 'Facebook'],
    contentFormula: 'Kebiasaan Lama yang Boros Waktu -> Risiko Kerugian -> Cara Kerja Baru yang Terotomatisasi',
    sampleHook: '"3 Tanda Pencatatan Stok Gudang di Excel Sudah Mulai Merugikan Bisnis Anda Saat Membuka Cabang Kedua."',
    sampleCta: 'Pelajari sistem inventori & POS custom bebas biaya bulanan per user di 1slabs.my.id/software-development'
  },
  {
    id: 'cat-why-website',
    categoryName: '3. Pentingnya Website Resmi untuk Bisnis',
    purpose: 'Mengedukasi bisnis yang selama ini merasa "cukup pakai Instagram saja".',
    bestPlatforms: ['Instagram Carousel', 'TikTok', 'LinkedIn'],
    contentFormula: 'Peran Media Sosial vs Peran Website Resmi -> Cara Pembeli B2B Mencari Vendor di Google -> Keunggulan Pay Once',
    sampleHook: '"Instagram itu seperti menyebar brosur di jalan, sedangkan Website Resmi adalah kantor pusat digital tempat klien besar memastikan kredibilitas Anda."',
    sampleCta: 'Bangun Website Company Profile dengan sistem Pay Once (sekali bayar) di 1slabs.my.id/jasa-pembuatan-website'
  },
  {
    id: 'cat-case-study',
    categoryName: '4. Studi Kasus Penyelesaian Masalah (Case Study)',
    purpose: 'Menunjukkan bagaimana pendekatan rekayasa 1sLabs menyelesaikan masalah nyata di lapangan.',
    bestPlatforms: ['LinkedIn', 'Blog 1sLabs (/blog)', 'Instagram Carousel'],
    contentFormula: 'Latar Belakang Masalah -> Tantangan Teknis -> Solusi Arsitektur yang Dibangun -> Manfaat Operasional',
    sampleHook: '"Bagaimana Jembatan RESTful API Membantu Sinkronisasi Katalog Perpustakaan Lama ke Sistem SLiMS Tanpa Input Ulang Manual."',
    sampleCta: 'Punya sistem lama yang ingin diintegrasikan? Jadwalkan diskusi teknis gratis di 1slabs.my.id/schedule'
  },
  {
    id: 'cat-project-showcase',
    categoryName: '5. Showcase Project & Live Prototype',
    purpose: 'Memamerkan kualitas antarmuka (UI/UX) dan fitur produk nyata yang dibangun oleh 1sLabs.',
    bestPlatforms: ['Instagram Reels', 'TikTok', 'LinkedIn Video'],
    contentFormula: 'Visual Layar Aplikasi Nyata -> Highlight 3 Fitur Unggulan -> Ajakan Mencoba Live Demo',
    sampleHook: '"Intip tampilan Official E-Commerce Storefront rancangan 1sLabs: lengkap dengan filter stok ukuran (SKU), Size Guide, dan checkout QRIS!"',
    sampleCta: 'Coba langsung live demonya atau konsultasikan webstore brand Anda di 1slabs.my.id/jasa-pembuatan-website'
  },
  {
    id: 'cat-service-explainer',
    categoryName: '6. Penjelasan Layanan & Cara Kerja (Explainer)',
    purpose: 'Menjawab pertanyaan umum calon pelanggan tentang cara memesan, alur kerja 5 tahap, dan prinsip Pay Once.',
    bestPlatforms: ['Instagram', 'Website / Blog', 'WhatsApp Status'],
    contentFormula: 'Pertanyaan Umum Klien -> Penjelasan Transparan Langkah demi Langkah -> Jaminan 1sLabs',
    sampleHook: '"Bagaimana Alur Pengerjaan Website di 1sLabs dari Konsultasi Pertama sampai Serah Terima 100% Source Code dalam 5–10 Hari Kerja?"',
    sampleCta: 'Mulai langkah 01 (Konsultasi Gratis) hari ini melalui 1slabs.my.id/schedule'
  },
  {
    id: 'cat-problem-solution',
    categoryName: '7. Problem-Solution Content (Developer & Hosting)',
    purpose: 'Menarik mahasiswa IT dan developer web untuk menggunakan Managed Cloud Hosting & Free Plan 1sLabs.',
    bestPlatforms: ['TikTok', 'Instagram Reels', 'Komunitas Developer'],
    contentFormula: 'Masalah Deploy di Localhost -> Solusi Panel 1sLabs (Upload ZIP) -> Tampilan Aplikasi Running',
    sampleHook: '"Kodenya sudah jadi di laptop. Di localhost jalan, di internet belum? Begini cara deploy aplikasi Node.js langsung dari browser di 1sLabs."',
    sampleCta: 'Mulai deploy proyek Anda atau klaim Free Plan di 1slabs.my.id/hosting'
  },
  {
    id: 'cat-promotional',
    categoryName: '8. Promotional & Direct Offer Content',
    purpose: 'Mendorong tindakan langsung (konversi konsultasi, klaim Free Subdomain, atau paket layanan).',
    bestPlatforms: ['Instagram Story/Feed', 'WhatsApp Broadcast Terkurasi', 'LinkedIn'],
    contentFormula: 'Penawaran Spesifik + Nilai Utama (Pay Once / Gratis Migrasi / Gratis Konsultasi) + Langkah Mudah Mengambil Penawaran',
    sampleHook: '"Pindah Hosting Tanpa Pusing: Berlangganan Managed Cloud Hosting NVMe di 1sLabs Gratis Bantuan Migrasi File & Database dari Hosting Lama!"',
    sampleCta: 'Pilih paket Starter, Business, atau Professional sekarang di 1slabs.my.id/hosting'
  }
];

// ============================================================================
// SECTION I: DAILY WORKFLOW & SCOPE OF WORK
// ============================================================================

export const SCOPE_OF_WORK_LIST = [
  {
    no: 1,
    title: 'Riset Pasar & Pemetaan Peluang',
    desc: 'Melakukan riset pasar untuk mengidentifikasi sektor industri, wilayah, dan segmen calon pelanggan potensial yang membutuhkan solusi digital.'
  },
  {
    no: 2,
    title: 'Identifikasi Kebutuhan Bisnis Prospek',
    desc: 'Memeriksa kehadiran digital bisnis (apakah belum punya website, website rusak/lambat, hanya pakai sosmed, atau operasional masih manual) untuk menentukan layanan 1sLabs yang relevan.'
  },
  {
    no: 3,
    title: 'Penyusunan & Pembaruan Database Prospek',
    desc: 'Menyusun, melengkapi, dan memperbarui database prospek (Nama Bisnis, Kontak, Kategori Lead, Catatan Riset, Status Komunikasi) secara rapi dan bebas duplikasi.'
  },
  {
    no: 4,
    title: 'Pengenalan Layanan & Produk 1sLabs',
    desc: 'Memperkenalkan katalog layanan dan produk 1sLabs secara akurat sesuai fakta sistem (tanpa mengarang fitur atau klaim berlebihan).'
  },
  {
    no: 5,
    title: 'Perancangan Strategi Pendekatan (Marketing Angle)',
    desc: 'Menentukan sudut pandang komunikasi yang tepat dan mempersonalisasi pesan berdasarkan hasil riset masing-masing prospek.'
  },
  {
    no: 6,
    title: 'Pelaksanaan Komunikasi & Outreach',
    desc: 'Melakukan pendekatan pertama (Initial Outreach) melalui kanal yang sesuai (WhatsApp, Email Bisnis, Instagram DM, LinkedIn, atau Telepon).'
  },
  {
    no: 7,
    title: 'Follow-up Terstruktur',
    desc: 'Melakukan tindak lanjut (follow-up) secara berkala dan sopan kepada prospek yang belum merespons maupun yang sedang mempertimbangkan penawaran.'
  },
  {
    no: 8,
    title: 'Pencatatan Perkembangan Prospek (Pipeline Tracking)',
    desc: 'Mencatat setiap riwayat balasan, keberatan (objection), kebutuhan spesifik, dan perubahan status prospek di dalam sistem/spreadsheet.'
  },
  {
    no: 9,
    title: 'Koordinasi Handover dengan Tim Sales, Teknis & Owner',
    desc: 'Mengarahkan prospek yang tertarik menuju sesi konsultasi (/schedule) dan menyerahkan ringkasan kualifikasi kebutuhan kepada Owner / Technical Team.'
  },
  {
    no: 10,
    title: 'Pelaporan Aktivitas Pemasaran',
    desc: 'Menyusun laporan berkala mengenai jumlah riset, outreach, respons, jadwal konsultasi, dan kendala yang dihadapi di lapangan.'
  },
  {
    no: 11,
    title: 'Rekomendasi Pengembangan Strategi',
    desc: 'Memberikan masukan kepada tim berdasarkan umpan balik pasar (misal: keberatan yang paling sering muncul atau sektor yang paling cepat merespons).'
  }
];

export const FLEXIBLE_DAILY_WORKFLOW = [
  {
    block: 'Blok 1 • Persiapan & Market Research',
    activity: 'Review Pipeline & Riset Sektor',
    description: 'Mengecek balasan yang masuk dari hari sebelumnya, lalu memilih sektor & kota target untuk riset prospek baru hari ini.',
    output: 'Daftar target pencarian harian & balasan pagi tertangani'
  },
  {
    block: 'Blok 2 • Prospecting & Lead Qualification',
    activity: 'Pencarian & Validasi Prospek',
    description: 'Mencari calon pelanggan melalui Google Maps, Instagram, LinkedIn, atau Lead Discovery Dashboard, lalu memeriksa kondisi website/sosmed mereka.',
    output: 'Prospek tervalidasi dengan kategori Hot / Warm / Cold'
  },
  {
    block: 'Blok 3 • Lead Database Update',
    activity: 'Pencatatan ke Database Prospek',
    description: 'Memasukkan nama bisnis, kontak WA/Email, temuan masalah spesifik, dan layanan yang cocok ke dalam database prospek.',
    output: 'Database prospek terbarui secara rapi'
  },
  {
    block: 'Blok 4 • Personalized Initial Outreach',
    activity: 'Pengiriman Pendekatan Pertama',
    description: 'Mengirimkan pesan outreach yang sudah dipersonalisasi (bukan spam massal) melalui WhatsApp, Email, DM IG, atau LinkedIn.',
    output: 'Outreach terkirim ke prospek baru'
  },
  {
    block: 'Blok 5 • Structured Follow-up & Discovery',
    activity: 'Tindak Lanjut & Penggalian Kebutuhan',
    description: 'Menghubungi kembali prospek H+3 / H+7 dengan mengirimkan link portofolio/live demo, serta menggali kebutuhan prospek yang membalas.',
    output: 'Prospek hangat diarahkan ke sesi konsultasi (/schedule)'
  },
  {
    block: 'Blok 6 • Content Distribution & Reporting',
    activity: 'Distribusi Konten & Catatan Harian',
    description: 'Membagikan materi edukasi/showcase 1sLabs di kanal sosial media dan memperbarui ringkasan capaian harian (KPI log).',
    output: 'Laporan progres aktivitas harian'
  }
];

export const EXPECTED_DELIVERABLES = [
  {
    title: '1. Database Prospek Terstruktur',
    desc: 'Daftar bisnis potensial yang lengkap dengan nama perusahaan, industri, kota, nomor WA/email, dan tautan sumber.'
  },
  {
    title: '2. Data Hasil Riset & Audit Singkat',
    desc: 'Catatan faktual mengenai kondisi digital setiap prospek (misal: "Belum punya website", "SSL mati", "Hanya pakai IG tanpa katalog").'
  },
  {
    title: '3. Dokumentasi Komunikasi Outreach',
    desc: 'Rekam jejak kanal yang digunakan, tanggal pesan pertama dikirim, dan sudut pandang (marketing angle) yang ditawarkan.'
  },
  {
    title: '4. Catatan Follow-up & Respons',
    desc: 'Status tindak lanjut (Follow-up 1, Follow-up 2), rangkuman jawaban/keberatan prospek, serta jadwal pengingat berikutnya.'
  },
  {
    title: '5. Prospek yang Qualified (Siap Konsultasi)',
    desc: 'Prospek hangat/panas yang sudah digali kebutuhan dasarnya dan siap dijadwalkan meeting di /schedule atau diteruskan ke Owner/Tim Teknis.'
  },
  {
    title: '6. Laporan Aktivitas & Capaian KPI',
    desc: 'Rekapitulasi metrik kerja (jumlah riset, qualified leads, outreach terkirim, response rate, hingga meeting booked).'
  },
  {
    title: '7. Rekomendasi Strategi Pemasaran',
    desc: 'Temuan lapangan mengenai sektor mana yang paling responsif, pesan mana yang paling efektif, dan ide perbaikan materi promosi.'
  }
];

// ============================================================================
// SECTION J: MARKETING DASHBOARD & KPI GUIDE
// ============================================================================

export const KPI_METRICS_DATA: KpiMetricItem[] = [
  {
    id: 'kpi-researched',
    kpiName: 'Prospects Researched',
    explanation: 'Jumlah total bisnis atau organisasi yang berhasil ditemukan dan diperiksa kondisi kehadiran digitalnya (website/sosmed).',
    formula: 'Total Bisnis yang Diperiksa & Dicatat dalam Periode Tertentu',
    howToRead: 'Menunjukkan volume aktivitas eksplorasi pasar di tahap paling atas funnel (Top of Funnel).',
    optimizationTip: 'Kombinasikan pencarian manual (Google Maps/IG) dengan fitur Lead Discovery di /admin?tab=marketing-discovery.'
  },
  {
    id: 'kpi-qualified',
    kpiName: 'Qualified Leads',
    explanation: 'Jumlah prospek hasil riset yang terbukti memenuhi kriteria target pasar (ICP), memiliki kebutuhan layanan 1sLabs, dan memiliki kontak valid.',
    formula: 'Jumlah Prospek Berstatus Hot Lead + Warm Lead (Memiliki Kebutuhan & Kontak Valid)',
    howToRead: 'Jika Prospects Researched tinggi tetapi Qualified Leads rendah, berarti kata kunci pencarian atau pemilihan kategori bisnis perlu dipertajam.',
    optimizationTip: 'Fokus pada sektor yang terbukti membutuhkan website/sistem (kontraktor, distributor, klinik, kuliner ramai, brand fashion).'
  },
  {
    id: 'kpi-outreach',
    kpiName: 'Outreach Sent',
    explanation: 'Jumlah pendekatan pertama (Initial Outreach) yang berhasil dikirimkan kepada Qualified Leads melalui WhatsApp, Email, DM, atau LinkedIn.',
    formula: 'Total Pesan Pertama (Initial Outreach) Terkirim ke Prospek Unik',
    howToRead: 'Mengukur konsistensi eksekusi pendekatan harian tim marketing.',
    optimizationTip: 'Pastikan setiap pesan mencantumkan minimal 1 kalimat personalisasi hasil riset agar tidak dianggap pesan massal.'
  },
  {
    id: 'kpi-response-rate',
    kpiName: 'Response Rate',
    explanation: 'Persentase prospek yang memberikan balasan (baik positif, bertanya, maupun menolak sopan) terhadap pesan outreach yang dikirim.',
    formula: '(Jumlah Prospek yang Membalas ÷ Jumlah Outreach Sent) × 100%',
    howToRead: 'Indikator kualitas pesan pembuka dan ketepatan pemilihan channel. Response rate yang rendah menandakan pesan terlalu panjang/kaku atau dikirim ke nomor yang tidak aktif.',
    optimizationTip: 'Gunakan pesan pembuka singkat yang diakhiri satu pertanyaan ringan, dan sertakan temuan spesifik tentang bisnis mereka.'
  },
  {
    id: 'kpi-followup-rate',
    kpiName: 'Follow-up Rate',
    explanation: 'Persentase prospek yang belum membalas pesan pertama dan telah ditindaklanjuti (follow-up) sesuai jadwal (H+3 / H+7).',
    formula: '(Jumlah Prospek yang Di-Follow-up ÷ Jumlah Prospek Belum Membalas) × 100%',
    howToRead: 'Banyak prospek B2B baru membalas pada pesan Follow-up ke-1 atau ke-2 karena sedang sibuk saat pesan pertama masuk.',
    optimizationTip: 'Pada saat follow-up, jangan hanya bertanya "Bagaimana Pak?", tetapi kirimkan link live demo (seperti Menu1s atau Nocturne Atelier).'
  },
  {
    id: 'kpi-meeting-booked',
    kpiName: 'Meeting Booked / Consultation',
    explanation: 'Jumlah sesi konsultasi (online meeting via /schedule maupun sesi diskusi pendalaman kebutuhan via WhatsApp/telepon bersama tim teknis) yang berhasil dijadwalkan.',
    formula: 'Total Jadwal Konsultasi Terkonfirmasi + Handover Kualifikasi ke Tim Teknis/Owner',
    howToRead: 'Merupakan indikator keberhasilan paling krusial bagi tim Digital Marketing & Sales sebelum masuk ke tahap pembuatan proposal teknis.',
    optimizationTip: 'Tekankan bahwa sesi konsultasi awal 15–20 menit di 1slabs.my.id/schedule adalah 100% gratis dan tanpa komitmen kontrak.'
  },
  {
    id: 'kpi-conversion-rate',
    kpiName: 'Conversion Rate',
    explanation: 'Persentase prospek yang akhirnya menjadi pelanggan resmi (Closed Won) dibandingkan dengan jumlah prospek yang dihubungi atau yang mengikuti konsultasi.',
    formula: 'Lead-to-Deal: (Closed Deals ÷ Outreach Sent) × 100%  |  Meeting-to-Deal: (Closed Deals ÷ Meeting Booked) × 100%',
    howToRead: 'Mengukur efektivitas keseluruhan alur penjualan dari ketepatan sasaran prospek hingga kualitas penawaran.',
    optimizationTip: 'Pastikan informasi kualifikasi (tujuan, fitur, dan ekspektasi budget) sudah tergali sebelum diserahkan ke sesi konsultasi.'
  },
  {
    id: 'kpi-closed-deals',
    kpiName: 'Closed Deals',
    explanation: 'Jumlah proyek pembuatan website, custom software, kontrak maintenance, atau langganan cloud hosting yang berhasil dibayar dan diaktifkan.',
    formula: 'Total Transaksi / Proyek Baru yang Terverifikasi Lunas / DP Masuk',
    howToRead: 'Hasil akhir kontribusi pendapatan nyata bagi pertumbuhan 1sLabs.',
    optimizationTip: 'Setelah proyek website/software selesai, tawarkan bundling Managed Cloud Hosting atau Annual Maintenance untuk meningkatkan nilai deal.'
  }
];

export const INTERNAL_MARKETING_SYSTEM_MODULES = [
  {
    tabKey: 'marketing-overview',
    title: 'Lead Dashboard (/admin?tab=marketing-overview)',
    desc: 'Menampilkan 10+ kartu KPI real-time (Total Bisnis Tersimpan, Data Baru Hari Ini, Email Valid MX, Prospek Siap Dihubungi, Outreach Terkirim, Balasan, dan Safe Daily Quota 100 email/hari).'
  },
  {
    tabKey: 'marketing-discovery',
    title: 'Lead Discovery (/admin?tab=marketing-discovery)',
    desc: 'Menjalankan pengumpulan data prospek dari sumber publik legal seperti OpenStreetMap (Nominatim), Satu Data Jabar, dan Website Crawler dengan de-duplikasi otomatis.'
  },
  {
    tabKey: 'marketing-companies',
    title: 'Company Database (/admin?tab=marketing-companies)',
    desc: 'Tabel pusat penyimpanan data perusahaan dan UMKM lengkap dengan filter wilayah, kategori industri, dan detail modal prospek.'
  },
  {
    tabKey: 'marketing-email-discovery',
    title: 'Email Discovery DNS MX (/admin?tab=marketing-email-discovery)',
    desc: 'Mengekstrak alamat email dari website resmi prospek dan menguji apakah domain tersebut memiliki DNS Mail Exchange (MX) aktif.'
  },
  {
    tabKey: 'marketing-review',
    title: 'Lead Review & Website Audit (/admin?tab=marketing-review)',
    desc: 'Memeriksa kelayakan prospek beserta hasil audit teknis website mereka (SSL, waktu muat, viewport mobile) dan manajemen daftar Do Not Contact.'
  },
  {
    tabKey: 'marketing-campaigns',
    title: 'Email Campaigns & Inbox (/admin?tab=marketing-campaigns)',
    desc: 'Mengirimkan batch email outreach B2B yang terpersonalisasi (maks 50 per klik, batas aman 100/hari) serta memantau balasan di tab Responses (/admin?tab=marketing-inbox).'
  }
];

// ============================================================================
// SECTION K: FACILITIES & WORKING GUIDELINES
// ============================================================================

export const FACILITIES_AND_GUIDELINES = {
  companyFacilities: [
    {
      title: 'Akses Internal Marketing & Lead Acquisition Dashboard',
      desc: 'Akun khusus ber-role Marketing untuk mengakses portal /admin (Lead Discovery, Company Database, DNS MX Checker, Website Audit, dan Email Campaign).'
    },
    {
      title: 'Katalog Produk, Layanan & Live Demo Interaktif',
      desc: 'Akses penuh ke seluruh halaman layanan resmi 1sLabs serta live prototype (Nocturne Atelier E-Commerce, Menu1s Catalog, BlastFlow, Customer Hosting Portal).'
    },
    {
      title: 'Materi Pemasaran & Dokumen Proposal Siap Pakai',
      desc: 'Dokumen proposal interaktif yang dapat disesuaikan untuk klien, aset visual produk asli, dan panduan spesifikasi teknis.'
    },
    {
      title: 'Template Komunikasi & Playbook Operasional',
      desc: 'Puluhan template WhatsApp, Email B2B, DM Instagram, LinkedIn, skrip penanganan keberatan (objection handling), dan query pencarian siap salin di halaman ini.'
    },
    {
      title: 'Sistem Penjadwalan Konsultasi Otomatis (/schedule)',
      desc: 'Halaman booking meeting online mandiri yang langsung mengirimkan konfirmasi email dan tautan Google Calendar kepada prospek.'
    },
    {
      title: 'Koordinasi & Pendampingan Langsung Tim Engineer',
      desc: 'Dukungan langsung dari Owner dan Technical Team 1sLabs untuk menjawab pertanyaan teknis prospek, melakukan Technical Assessment, dan mendampingi sesi meeting.'
    }
  ],
  qualifications: [
    'Memiliki ketertarikan tinggi pada bidang Digital Marketing, Sales, atau Business Development di industri teknologi.',
    'Memiliki kemampuan komunikasi tertulis dan lisan yang sopan, jelas, dan persuasif.',
    'Mampu melakukan riset dan pengamatan detail melalui Google Maps, Google Search, dan media sosial.',
    'Terbiasa menggunakan WhatsApp, Instagram, LinkedIn, dan Email untuk komunikasi profesional.',
    'Mampu mengelola pencatatan data prospek secara rapi menggunakan Spreadsheet atau Dashboard CRM internal.',
    'Bersikap proaktif, jujur (tidak mengarang klaim palsu kepada klien), dan bertanggung jawab.',
    'Memiliki perangkat kerja mandiri (laptop/komputer dan smartphone) serta koneksi internet yang stabil.',
    'Berkomitmen mencapai target aktivitas dan hasil yang disepakati bersama.',
    'Terbuka untuk Mahasiswa, Fresh Graduate, maupun Freelancer — pengalaman kerja profesional di bidang IT bukan syarat mutlak selama memiliki kemauan belajar menggunakan Playbook ini.'
  ],
  workingSystem: {
    model: 'Remote-First / Work From Anywhere (WFA)',
    policyUrl: '/workplace-policy',
    highlights: [
      'Bebas bekerja dari rumah, kampus, atau lokasi mana pun dengan koordinasi penuh secara online.',
      'Jam kerja fleksibel dengan jendela sinkronisasi komunikasi pada jam kerja bisnis agar respons terhadap prospek tetap cepat.',
      'Evaluasi kinerja berorientasi pada output nyata (kualitas riset database, ketepatan kualifikasi prospek, konsistensi outreach, dan capaian konversi/meeting) — bukan absensi jam duduk yang kaku.'
    ]
  },
  defaultCompensationNotice: {
    statusLabel: 'Perlu Konfirmasi / Dikonfigurasi Sesuai Kesepakatan Internal 1sLabs',
    explanation:
      'Skema kompensasi anggota tim Digital Marketing, Sales, dan Business Development ditetapkan secara resmi berdasarkan kesepakatan kerja internal bersama Owner / Manajemen 1sLabs (dapat berupa komponen komisi per proyek/deal yang berhasil ditutup, insentif pencapaian target KPI, dan/atau fee operasional sesuai peran dan kontrak masing-masing).',
    importantRules: [
      'Dokumentasi ini tidak mencantumkan angka nominal sepihak tanpa konfirmasi Owner.',
      'Gunakan simulator/konfigurator di bawah (khusus Owner & kesepakatan tim) untuk mencatat parameter target dan skema kompensasi yang telah disetujui.',
      'Seluruh administrasi dan pembayaran kompensasi dikelola secara internal oleh manajemen 1sLabs.'
    ]
  }
};

// ============================================================================
// SECTION 4E & 4G: INTERACTIVE CHECKLISTS & QUICK REFERENCE
// ============================================================================

export const INTERACTIVE_CHECKLISTS_DATA: ChecklistGroup[] = [
  {
    id: 'chk-prospecting',
    title: 'Checklist Prospecting & Outreach (Per Prospek)',
    subtitle: 'Gunakan daftar periksa ini setiap kali Anda meneliti dan menghubungi calon pelanggan baru.',
    items: [
      { id: 'p1', label: 'Menemukan bisnis potensial', detail: 'Mencari bisnis aktif di Google Maps, Google Search, Instagram, LinkedIn, atau Lead Discovery.' },
      { id: 'p2', label: 'Memeriksa website bisnis', detail: 'Mengecek apakah bisnis belum punya website, atau website lamanya lambat/SSL mati/tidak rapi di HP.' },
      { id: 'p3', label: 'Memeriksa media sosial', detail: 'Melihat aktivitas terakhir di Instagram/Facebook/TikTok dan memeriksa isi link di bio mereka.' },
      { id: 'p4', label: 'Mengidentifikasi kebutuhan spesifik', detail: 'Menentukan layanan 1sLabs yang paling pas (Compro, Katalog UMKM, E-Commerce, POS, Maintenance, atau Hosting).' },
      { id: 'p5', label: 'Mencatat kontak & data bisnis', detail: 'Menyimpan Nama Bisnis, Kota, Nomor WA / Email Valid, dan temuan masalah ke dalam Prospect Database.' },
      { id: 'p6', label: 'Menentukan kategori lead', detail: 'Memberi label Hot Lead, Warm Lead, Cold Lead, atau Not Qualified.' },
      { id: 'p7', label: 'Menyiapkan pesan pendekatan personal', detail: 'Menyalin template dari Playbook lalu menyesuaikan nama bisnis dan 1 kalimat hasil pengamatan nyata.' },
      { id: 'p8', label: 'Melakukan outreach pertama', detail: 'Mengirimkan pesan melalui channel yang paling tepat pada jam kerja yang sopan.' },
      { id: 'p9', label: 'Mencatat hasil komunikasi & jadwal follow-up', detail: 'Memperbarui status di database dan memasang pengingat untuk Follow-up H+3 jika belum dibalas.' }
    ]
  },
  {
    id: 'chk-onboarding',
    title: 'Checklist Onboarding Anggota Baru Digital Marketing',
    subtitle: 'Langkah wajib di hari pertama agar anggota baru siap menjalankan pemasaran 1sLabs dengan percaya diri.',
    items: [
      { id: 'o1', label: 'Mempelajari profil & prinsip Pay Once 1sLabs', detail: 'Memahami siapa 1sLabs, nilai utama Pay Once, serta perbedaan fakta terverifikasi vs klaim yang dilarang.' },
      { id: 'o2', label: 'Menjelajahi 4 halaman layanan utama & live demo', detail: 'Membuka /jasa-pembuatan-website, /software-development, /it-consulting, /hosting, serta demo Menu1s & Nocturne.' },
      { id: 'o3', label: 'Memahami matriks Target Market vs Layanan', detail: 'Mengetahui layanan apa yang harus ditawarkan ke UMKM, Klinik, Brand Fashion, Distributor, Startup, dan Mahasiswa.' },
      { id: 'o4', label: 'Mencoba fitur Copy Template & Query Pencarian', detail: 'Berlatih mempersonalisasi template WhatsApp dan Email menggunakan contoh kasus prospek.' },
      { id: 'o5', label: 'Memeriksa akses Marketing Dashboard (/admin)', detail: 'Memastikan akun login memiliki akses ke modul Lead Acquisition atau spreadsheet database tim.' },
      { id: 'o6', label: 'Menyepakati target kerja bersama Owner/Lead', detail: 'Mendiskusikan rutinitas kerja fleksibel dan target KPI mingguan yang realistis.' }
    ]
  },
  {
    id: 'chk-handover',
    title: 'Checklist Kualifikasi Sebelum Handover ke Tim Teknis / Meeting',
    subtitle: 'Pastikan data berikut sudah tercatat sebelum menjadwalkan prospek bertemu Technical Lead / Owner.',
    items: [
      { id: 'h1', label: 'Nama Kontak Person, Jabatan & Nama Bisnis tercatat', detail: 'Memastikan siapa pihak yang akan hadir dalam diskusi konsultasi.' },
      { id: 'h2', label: 'Masalah utama & layanan yang diminati sudah jelas', detail: 'Contoh: "Butuh website company profile 5 halaman" atau "Butuh sistem stok gudang 2 cabang".' },
      { id: 'h3', label: 'Kondisi sistem/aset saat ini sudah ditanyakan', detail: 'Apakah sudah punya domain, logo, materi profil, atau URL website lama yang ingin diperbaiki.' },
      { id: 'h4', label: 'Jadwal meeting sudah terdaftar di /schedule atau grup WA', detail: 'Tanggal, jam WIB, dan platform (Google Meet / Zoom / WA) sudah dikonfirmasi oleh prospek.' }
    ]
  }
];

export const QUICK_REFERENCE_CHEATSHEET = {
  howToIntroduce:
    '"1sLabs adalah partner teknologi yang membantu bisnis membangun website profesional, toko online, sistem informasi operasional (POS/Inventori), perawatan website tahunan, serta cloud hosting Node.js & Laravel. Keunggulan utama kami adalah prinsip Pay Once — cukup sekali bayar untuk pembuatan aplikasi/website, 100% source code menjadi hak milik Anda tanpa biaya sewa aplikasi bulanan."',
  coreUrls: [
    { label: 'Website Utama', url: 'https://1slabs.my.id/' },
    { label: 'Jasa Pembuatan Website', url: 'https://1slabs.my.id/jasa-pembuatan-website' },
    { label: 'Custom Software & POS', url: 'https://1slabs.my.id/software-development' },
    { label: 'IT Consulting & Audit', url: 'https://1slabs.my.id/it-consulting' },
    { label: 'Managed Cloud Hosting', url: 'https://1slabs.my.id/hosting' },
    { label: 'Free Plan Developer', url: 'https://1slabs.my.id/portal?tab=freeplan' },
    { label: 'Jadwalkan Konsultasi Gratis', url: 'https://1slabs.my.id/schedule' },
    { label: 'Pusat Dokumentasi Teknis', url: 'https://1slabs.my.id/docs' },
    { label: 'Blog & Edukasi Teknologi', url: 'https://1slabs.my.id/blog' },
    { label: 'Kebijakan Kerja Remote', url: 'https://1slabs.my.id/workplace-policy' },
    { label: 'Internal Marketing Dashboard', url: 'https://1slabs.my.id/admin?tab=marketing-overview' }
  ],
  liveDemos: [
    { label: 'Nocturne Atelier (Demo E-Commerce Fashion)', url: 'https://nocturne.1slabs.my.id' },
    { label: 'Menu1s (Demo Katalog Digital Kuliner/UMKM)', url: 'https://menu1s.my.id/menu-fullpack/' },
    { label: 'BlastFlow (Demo Prototipe SaaS Multi-Role)', url: 'https://blastflow.1slabs.my.id/' },
    { label: '1sUndangan (Demo Landing Page Interaktif)', url: 'https://dzikriii24.github.io/1sUndangan/' },
    { label: 'Yuk-Mari Platform (Portofolio Live)', url: 'https://yuk-mari.com/' }
  ],
  officialContacts: {
    whatsappNumber: '+62 851-5629-6580',
    whatsappLink: 'https://wa.me/6285156296580',
    email: 'info@1slabs.my.id',
    instagram: '@1slabs.id (https://www.instagram.com/1slabs.id/)',
    location: 'Bandung, Jawa Barat, Indonesia',
    operatingHours: 'Senin – Sabtu, 08:00 – 21:00 WIB'
  }
};

