export interface ServicePlaybookItem {
  id: string;
  name: string;
  category: 'Website & Landing Page' | 'Custom Software & Sistem' | 'Cloud Hosting & Infrastruktur' | 'Maintenance & Consulting';
  status: 'Terverifikasi & Aktif' | 'Terverifikasi (Via Konsultasi)' | 'Perlu Konfirmasi Teknis';
  statusBadgeColor: 'emerald' | 'blue' | 'amber';
  shortDesc: string;
  primaryBenefit: string;
  targetCustomerSummary: string;
  indicativePrice: string;
  priceNote: string;
  actualUrl: string;
  urlLabel: string;
  screenshotUrl: string;
  screenshotCaption: string;
  isIllustration?: boolean;
  marketingPriority: 'Sangat Tinggi (High Demand)' | 'Tinggi (High Margin)' | 'Menengah (Recurring / Upsell)' | 'Strategis (Trust Builder)';
  portfolioProof: { name: string; desc: string; url?: string }[];
  overview: {
    explanation: string;
    purpose: string;
    availableFeatures: string[];
    customerBenefits: string[];
    verificationNote: string;
  };
  icp: {
    businessTypes: string[];
    businessScale: string;
    industries: string[];
    customerCharacteristics: string[];
    triggerConditions: string[];
  };
  painPoints: {
    title: string;
    description: string;
  }[];
  marketingAngle: {
    primaryHook: string;
    narrativeStrategy: string;
    valueToHighlight: string[];
    claimsToAvoid: string[];
  };
  leadGen: {
    howToFind: string[];
    platforms: string[];
    searchKeywords: string[];
    prospectCriteria: string[];
    validationSteps: string[];
  };
  outreach: {
    firstApproachStrategy: string;
    conversationOpener: string;
    discoveryQuestions: string[];
    solutionIntroduction: string;
    followUpStrategy: string;
  };
  objections: {
    objection: string;
    response: string;
    rationale: string;
  }[];
  conversion: {
    howToDirectToConsultation: string;
    requiredQualificationInfo: string[];
    handoverProcedure: string;
    closingStages: string[];
  };
  materials: {
    whatsappTemplate: string;
    emailSubject: string;
    emailTemplate: string;
    instagramDmTemplate: string;
    socialCaptionTemplate: string;
    proposalSummaryTemplate: string;
  };
}

export interface AuditInventoryRow {
  serviceName: string;
  category: string;
  status: 'Aktif & Terverifikasi' | 'Tersedia via Konsultasi' | 'Perlu Konfirmasi / Catatan Khusus';
  description: string;
  targetCustomer: string;
  customerProblem: string;
  solutionOffered: string;
  actualUrl: string;
  visualEvidence: string;
  marketingPotential: string;
}

export const AUDIT_INVENTORY_TABLE: AuditInventoryRow[] = [
  {
    serviceName: 'Website Company Profile',
    category: 'Website & Landing Page',
    status: 'Aktif & Terverifikasi',
    description: 'Pembuatan website profil resmi perusahaan/institusi dengan desain eksklusif mobile-first, SEO on-page, dan kepemilikan penuh (Pay Once).',
    targetCustomer: 'Perusahaan menengah, kontraktor, distributor, klinik, konsultan, organisasi.',
    customerProblem: 'Belum punya website resmi, sulit dipercaya klien B2B/tender, tidak muncul di pencarian Google.',
    solutionOffered: 'Website profil modern (React/Next.js/Tailwind), struktur SEO H1-H3, SSL HTTPS, mulai Rp1.500.000 sekali bayar.',
    actualUrl: '/jasa-pembuatan-website',
    visualEvidence: '/images/playbook/service-web-dev.png',
    marketingPotential: 'Sangat Tinggi — Pintu masuk utama (entry-point) untuk hampir semua bisnis B2B & lokal.'
  },
  {
    serviceName: 'Website UMKM & Katalog Bisnis',
    category: 'Website & Landing Page',
    status: 'Aktif & Terverifikasi',
    description: 'Website katalog produk/menu digital, reservasi layanan, dan profil usaha untuk UMKM dengan integrasi tombol order WhatsApp.',
    targetCustomer: 'UMKM kuliner, kafe/restoran, salon/barbershop, laundry, jasa lokal.',
    customerProblem: 'Hanya mengandalkan Instagram/WA, katalog produk berantakan di highlight IG, calon pembeli bingung memilih menu/harga.',
    solutionOffered: 'Website katalog responsif cepat dimuat di HP, integrasi WA pemesanan langsung, tanpa potongan komisi platform.',
    actualUrl: '/jasa-pembuatan-website',
    visualEvidence: '/images/playbook/home-pay-once.png',
    marketingPotential: 'Sangat Tinggi — Volume prospek UMKM di Google Maps & Instagram sangat besar.'
  },
  {
    serviceName: 'High-Converting Landing Page',
    category: 'Website & Landing Page',
    status: 'Aktif & Terverifikasi',
    description: 'Halaman promosi satu halaman (single-page) terfokus untuk kampanye iklan (Meta Ads / Google Ads), rilis produk, atau event.',
    targetCustomer: 'Pengiklan digital, penyelenggara event/kursus, agensi properti, klinik estetika, SaaS.',
    customerProblem: 'Iklan berbayar boncos karena diarahkan langsung ke WA tanpa edukasi atau halaman lambat dimuat.',
    solutionOffered: 'Landing page cepat dengan struktur copywriting persuasif, CTA terukur, dan first-party analytics tracker.',
    actualUrl: '/jasa-pembuatan-website',
    visualEvidence: '/images/playbook/home-hero.png',
    marketingPotential: 'Tinggi — Siklus pengerjaan cepat (5–10 hari kerja) dan mudah ditawarkan ke bisnis yang aktif beriklan.'
  },
  {
    serviceName: 'E-Commerce & Online Store Custom',
    category: 'Website & Landing Page',
    status: 'Aktif & Terverifikasi',
    description: 'Toko online mandiri milik brand sendiri lengkap dengan katalog varian SKU, keranjang belanja, hitung ongkir, dan payment gateway.',
    targetCustomer: 'Brand fashion/streetwear, retail berkembang, distributor B2C yang ingin lepas dari potongan marketplace.',
    customerProblem: 'Biaya admin marketplace semakin tinggi (8–15%), perang harga, dan tidak punya database pembeli sendiri.',
    solutionOffered: 'Platform E-Commerce eksklusif (contoh nyata: prototipe Nocturne Atelier) dengan CMS admin, manajemen SKU, dan integrasi pembayaran QRIS/VA.',
    actualUrl: '/jasa-pembuatan-website',
    visualEvidence: '/images/playbook/showcase-ecommerce-nocturne.png',
    marketingPotential: 'Tinggi (High Ticket) — Sangat diminati brand fashion dan retail yang sudah mapan di Instagram/Shopee.'
  },
  {
    serviceName: 'Custom Web Application',
    category: 'Custom Software & Sistem',
    status: 'Aktif & Terverifikasi',
    description: 'Pengembangan aplikasi web kustom dari nol sesuai alur bisnis unik klien menggunakan React, Next.js, Node.js, Laravel, Python, PostgreSQL/MySQL.',
    targetCustomer: 'Startup (MVP), perusahaan menengah-besar, platform komunitas, layanan booking venue.',
    customerProblem: 'Butuh platform digital khusus yang tidak bisa diakomodasi oleh software SaaS pasaran.',
    solutionOffered: 'Rekayasa fullstack web application dengan 100% kepemilikan source code (mulai Rp3.000.000 sesuai kompleksitas modul).',
    actualUrl: '/software-development',
    visualEvidence: '/images/playbook/service-custom-software.png',
    marketingPotential: 'Tinggi (High Margin) — Nilai proyek besar dan potensi kemitraan jangka panjang.'
  },
  {
    serviceName: 'Sistem Informasi & Manajemen Operasional (POS / Inventori / ERP)',
    category: 'Custom Software & Sistem',
    status: 'Aktif & Terverifikasi',
    description: 'Sistem informasi internal untuk kasir (POS), kontrol stok gudang, pelacakan petugas lapangan, dan manajemen akses staf (RBAC).',
    targetCustomer: 'Grosir/distributor, jaringan retail/laundry, gudang logistik, instansi pemerintah, kampus/perpustakaan.',
    customerProblem: 'Pencatatan stok masih di Excel/kertas, sering selisih barang, atau biaya langganan SaaS per akun karyawan terlalu mahal.',
    solutionOffered: 'Sistem operasional kustom sekali bayar (bebas jumlah user/staf & cabang), ekspor laporan PDF/Excel, integrasi printer thermal/barcode.',
    actualUrl: '/software-development',
    visualEvidence: '/images/playbook/home-services-grid.png',
    marketingPotential: 'Sangat Tinggi — Solusi "Bebas Biaya Lisensi Per User" adalah pembeda paling kuat dibanding SaaS POS/ERP bulanan.'
  },
  {
    serviceName: 'Dashboard Bisnis & Analitik Operasional',
    category: 'Custom Software & Sistem',
    status: 'Aktif & Terverifikasi',
    description: 'Visualisasi data operasional, rekap keuangan, pemantauan KPI harian, dan pelaporan terpusat berbasis web.',
    targetCustomer: 'Pemilik bisnis multi-cabang, manajer operasional, pimpinan organisasi/lembaga.',
    customerProblem: 'Pemilik bisnis harus menunggu rekap manual akhir bulan untuk tahu omset, stok menipis, atau performa cabang.',
    solutionOffered: 'Dashboard eksekutif interaktif yang merangkum transaksi, inventori, dan aktivitas tim secara terstruktur.',
    actualUrl: '/software-development',
    visualEvidence: '/images/playbook/portal-analytics.png',
    marketingPotential: 'Tinggi — Sering menjadi alasan utama direktur/owner menyetujui pembuatan sistem informasi.'
  },
  {
    serviceName: 'Integrasi API, Sistem Warisan & Otomasi AI',
    category: 'Custom Software & Sistem',
    status: 'Tersedia via Konsultasi',
    description: 'Pengembangan RESTful API, jembatan sinkronisasi data antar-sistem (seperti OpenBiblio ke SLiMS), integrasi Payment/WA, dan otomasi AI/scraper.',
    targetCustomer: 'Perpustakaan kampus, perusahaan dengan software lama (legacy), bisnis dengan proses input data berulang.',
    customerProblem: 'Sistem lama tidak bisa terhubung dengan aplikasi baru sehingga staf harus input data dua kali (double-entry).',
    solutionOffered: 'Pengembangan API bridge, webhook, background worker, dan modul asisten AI/ML sesuai kebutuhan teknis.',
    actualUrl: '/#services',
    visualEvidence: '/images/playbook/portal-code-editor.png',
    marketingPotential: 'Menengah-Tinggi — Cocok untuk segmen institusi pendidikan, kampus, dan korporasi.'
  },
  {
    serviceName: 'Annual Website Maintenance & Perbaikan Sistem',
    category: 'Maintenance & Consulting',
    status: 'Aktif & Terverifikasi',
    description: 'Layanan kontrak pemeliharaan tahunan: perbaikan bug, patch keamanan, optimasi database, backup berkala, termasuk untuk website buatan vendor lain.',
    targetCustomer: 'Perusahaan/instansi yang websitenya ditinggal developer lama, error, lambat, atau belum punya tim IT.',
    customerProblem: 'Developer lama sulit dihubungi setelah proyek selesai, website error/kena deface, atau SSL mati.',
    solutionOffered: 'Kontrak perawatan tahunan setelah melalui Technical Assessment awal, dengan dukungan langsung engineer via WhatsApp.',
    actualUrl: '/docs/layanan-maintenance-website-tahunan',
    visualEvidence: '/images/playbook/page-docs.png',
    marketingPotential: 'Sangat Tinggi — Banyak bisnis yang sudah punya website justru mengeluhkan developer lama yang menghilang.'
  },
  {
    serviceName: 'Managed Cloud Web Hosting (Node.js, Laravel & MySQL Panel)',
    category: 'Cloud Hosting & Infrastruktur',
    status: 'Aktif & Terverifikasi',
    description: 'Platform cloud hosting NVMe dengan Customer Portal mandiri untuk deploy aplikasi Node.js, Laravel, File Manager drag-and-drop, Database MySQL, FTP, dan Analitik.',
    targetCustomer: 'Pemilik website bisnis, developer freelance, mahasiswa IT, startup yang butuh hosting Node.js/Laravel mudah.',
    customerProblem: 'Deploy aplikasi Node.js/Laravel di VPS terlalu rumit (harus SSH), sedangkan shared hosting biasa hanya mendukung PHP lama.',
    solutionOffered: 'Paket Starter, Business, dan Professional dengan panel aplikasi mandiri di browser, pembayaran QRIS, dan bantuan migrasi gratis.',
    actualUrl: '/hosting',
    visualEvidence: '/images/playbook/portal-nodejs.png',
    marketingPotential: 'Sangat Tinggi (Recurring Revenue) — Produk unggulan yang sudah memiliki sistem checkout & portal mandiri.'
  },
  {
    serviceName: 'Subdomain .1slabs.my.id, Free Plan & Konfigurasi Custom Domain',
    category: 'Cloud Hosting & Infrastruktur',
    status: 'Perlu Konfirmasi / Catatan Khusus',
    description: 'Pendaftaran instan subdomain *.1slabs.my.id (Gratis Trial / Subdomain Pro Rp10.000/bln), program Free Plan pelajar, serta bantuan setup domain .com/.id.',
    targetCustomer: 'Mahasiswa, developer pemula, peserta bootcamp, UMKM yang ingin uji coba halaman online.',
    customerProblem: 'Ingin belajar deploy proyek portofolio atau menguji MVP ke internet tanpa harus keluar biaya sewa domain & server mahal di awal.',
    solutionOffered: 'Realtime Subdomain Checker di website, Free Plan Developer Program, serta bantuan pengarahan DNS custom domain (.com/.id). Catatan: 1sLabs bukan registrar TLD otomatis; domain .com/.id didaftarkan/diarahkan bersama paket hosting.',
    actualUrl: '/#hosting',
    visualEvidence: '/images/playbook/home-domain-checker.png',
    marketingPotential: 'Strategis (Lead Magnet & Community Growth) — Sangat efektif menarik komunitas kampus dan developer muda.'
  },
  {
    serviceName: 'IT Consulting & Software Architecture Advisory',
    category: 'Maintenance & Consulting',
    status: 'Aktif & Terverifikasi',
    description: 'Konsultasi pemilihan teknologi, estimasi biaya proyek, audit kualitas source code/database, dan pendampingan pengawasan vendor IT.',
    targetCustomer: 'Founder non-teknis, direktur perusahaan yang hendak membangun sistem baru, bisnis yang sistemnya sering bermasalah.',
    customerProblem: 'Takut salah pilih teknologi, takut dibohongi harga oleh vendor software, atau bingung memulai digitalisasi dari mana.',
    solutionOffered: 'Sesi konsultasi awal gratis (via /schedule atau WA) untuk pemetaan kebutuhan, serta paket advisory/audit mendalam mulai Rp750.000/sesi.',
    actualUrl: '/it-consulting',
    visualEvidence: '/images/playbook/service-it-consulting.png',
    marketingPotential: 'Strategis (Door Opener) — Tawaran "Konsultasi & Estimasi Gratis" menurunkan hambatan prospek untuk mulai berdiskusi.'
  }
];

export const PLAYBOOK_SERVICES: ServicePlaybookItem[] = [
  {
    id: 'company-profile',
    name: 'Website Company Profile Profesional',
    category: 'Website & Landing Page',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Pembuatan website profil resmi perusahaan dan institusi dengan desain UI/UX modern, responsif di HP, optimasi SEO on-page Google, dan sistem kepemilikan penuh (Pay Once).',
    primaryBenefit: 'Meningkatkan kredibilitas perusahaan di mata klien B2B/tender dan mudah ditemukan di Google tanpa biaya sewa bulanan.',
    targetCustomerSummary: 'Perusahaan menengah, kontraktor, distributor, pabrik, konsultan, yayasan, dan B2B.',
    indicativePrice: 'Mulai dari Rp1.500.000 (Pay Once)',
    priceNote: 'Investasi sekali bayar untuk pembuatan. Tanpa biaya langganan aplikasi bulanan; biaya tahun berikutnya hanya untuk perpanjangan hosting & domain jika menggunakan server 1sLabs.',
    actualUrl: '/jasa-pembuatan-website',
    urlLabel: '1slabs.my.id/jasa-pembuatan-website',
    screenshotUrl: '/images/playbook/service-web-dev.png',
    screenshotCaption: 'Tangkapan layar aktual halaman layanan Jasa Pembuatan Website Profesional 1sLabs (/jasa-pembuatan-website).',
    marketingPriority: 'Sangat Tinggi (High Demand)',
    portfolioProof: [
      { name: 'Inpartner Consulting', desc: 'Portal profil dan layanan konsultasi manajemen korporat.', url: 'https://inpartner.id' },
      { name: 'Yuk-Mari Platform', desc: 'Portal web komunitas UMKM & penyelenggaraan event.', url: 'https://yuk-mari.com/' },
      { name: 'Sportify.id', desc: 'Portal profil perusahaan dan reservasi venue olahraga dengan optimasi SEO.' }
    ],
    overview: {
      explanation: 'Layanan perancangan dan pembangunan website profil perusahaan (Company Profile) yang dirancang khusus (bukan sekadar template gratisan pasaran) menggunakan teknologi web modern seperti React.js, Next.js, TypeScript, dan Tailwind CSS.',
      purpose: 'Menjadi kantor pusat digital resmi bagi perusahaan agar calon klien, mitra bisnis, maupun panitia tender dapat memverifikasi legalitas, portofolio, layanan, dan kontak resmi perusahaan selama 24 jam.',
      availableFeatures: [
        'Desain UI/UX eksklusif & Mobile-First (nyaman dibuka di smartphone maupun desktop)',
        'Halaman Beranda, Tentang Perusahaan, Katalog Layanan/Produk, Portofolio Proyek, dan Kontak',
        'Optimasi SEO On-Page (struktur heading H1–H3, meta tags, sitemap XML, canonical URL)',
        'Integrasi tombol WhatsApp Hotline langsung & formulir permintaan penawaran (Inquiry)',
        'Sertifikat keamanan SSL HTTPS (gembok hijau) dan konfigurasi domain resmi (.com / .id / .co.id)',
        'Penyerahan 100% hak milik source code dan dokumentasi (Prinsip Pay Once)'
      ],
      customerBenefits: [
        'Meningkatkan kepercayaan calon klien bernilai besar (B2B/korporat) saat melakukan uji tuntas (due diligence).',
        'Memudahkan perusahaan ditemukan di halaman pencarian Google ketika calon pembeli mencari nama perusahaan atau layanan terkait.',
        'Bebas dari biaya sewa bulanan platform pembuat website karena kode sumber dimiliki sepenuhnya oleh klien.'
      ],
      verificationNote: 'Layanan terverifikasi aktif di /jasa-pembuatan-website. Estimasi waktu pengerjaan standar adalah 5–10 hari kerja tergantung kesiapan materi konten dari klien.'
    },
    icp: {
      businessTypes: ['PT / CV Kontraktor & Konstruksi', 'Distributor & Supplier B2B', 'Perusahaan Manufaktur & Pabrik', 'Kantor Konsultan Hukum / Pajak / Manajemen', 'Perusahaan Logistik & Ekspedisi', 'Yayasan & Lembaga Pendidikan'],
      businessScale: 'Bisnis berkembang hingga perusahaan menengah-besar dengan nilai transaksi B2B atau kontrak kerja sama.',
      industries: ['Konstruksi & Infrastruktur', 'Perdagangan Besar & Distribusi', 'Manufaktur', 'Jasa Profesional', 'Energi & Pertambangan', 'Kesehatan & Pendidikan'],
      customerCharacteristics: [
        'Mengandalkan kepercayaan dan reputasi resmi untuk memenangkan klien atau proyek.',
        'Sering diminta mengirimkan company profile oleh calon mitra atau pengadaan (procurement).',
        'Pemilik atau direktur tidak punya waktu untuk mengurus hal teknis pembuatan website sendiri.'
      ],
      triggerConditions: [
        'Perusahaan baru didirikan (PT/CV baru) dan butuh identitas digital resmi.',
        'Hanya memiliki PDF company profile atau akun Instagram, belum punya domain & website resmi.',
        'Sudah punya website lama tetapi tampilannya kuno, tidak responsif di HP, lambat, atau tidak ada HTTPS (muncul peringatan Not Secure).'
      ]
    },
    painPoints: [
      {
        title: 'Sulit Membangun Kepercayaan Klien Korporat / Tender',
        description: 'Calon klien besar sering meragukan kredibilitas perusahaan yang hanya menggunakan email gratisan dan tidak memiliki website resmi saat dicek di Google.'
      },
      {
        title: 'Informasi Perusahaan Hanya Ada di File PDF atau Media Sosial',
        description: 'File PDF berat untuk diunduh di HP, sedangkan postingan Instagram cepat tenggelam sehingga calon pelanggan sulit membaca ringkasan layanan secara terstruktur.'
      },
      {
        title: 'Sulit Ditemukan Melalui Pencarian Google',
        description: 'Ketika calon pembeli mencari layanan di Google, yang muncul justru website kompetitor karena perusahaan belum memiliki halaman web yang terindeks SEO.'
      },
      {
        title: 'Website Lama Terlihat Tidak Profesional atau Rusak',
        description: 'Banyak perusahaan pernah membuat website beberapa tahun lalu namun kini berantakan saat dibuka di HP, gambar pecah, atau bahkan mati karena lupa diperpanjang.'
      },
      {
        title: 'Trauma dengan Biaya Langganan Bulanan yang Mengikat',
        description: 'Pemilik bisnis enggan memakai jasa web builder berlangganan karena jika berhenti membayar bulanan, seluruh website mereka langsung dihapus.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Jangan sekadar menjual "pembuatan website". Tawarkan peningkatan kredibilitas resmi perusahaan di Google dan aset digital permanen yang cukup dibayar sekali (Pay Once).',
      narrativeStrategy: 'Mulailah dengan mengapresiasi portofolio atau skala bisnis mereka, lalu tunjukkan celah kecil yang membuat potensi bisnis mereka belum maksimal: misalnya saat nama PT mereka dicari di Google, belum ada website resmi yang mewakili kualitas mereka.',
      valueToHighlight: [
        'Sistem Pay Once (Sekali Bayar, Milik Sendiri Selamanya tanpa sewa aplikasi bulanan)',
        'Pengerjaan cepat 5–10 hari kerja dengan desain modern yang rapi di layar HP',
        'Sudah termasuk struktur SEO dasar agar nama perusahaan mudah terindeks di Google',
        'Konsultasi awal dan estimasi biaya gratis bersama tim engineer 1sLabs'
      ],
      claimsToAvoid: [
        'Jangan menjanjikan "pasti langsung ranking 1 Google dalam seminggu" (SEO membutuhkan waktu indeksasi dan kompetisi kata kunci).',
        'Jangan mengklaim angka statis "200+ klien / 500+ proyek" yang belum terverifikasi.',
        'Jangan menjanjikan harga fix untuk fitur kustom kompleks sebelum dikonsultasikan ke tim teknis.'
      ]
    },
    leadGen: {
      howToFind: [
        'Cari daftar perusahaan (PT/CV) di Google Maps berdasarkan kota dan sektor industri, lalu periksa apakah kolom "Website" pada profil Google Maps mereka masih kosong.',
        'Cari akun bisnis aktif di Instagram atau LinkedIn yang memiliki proyek bagus tetapi di bio-nya hanya mencantumkan nomor WhatsApp atau Linktree.',
        'Gunakan fitur Lead Discovery di Marketing Dashboard 1sLabs (/admin?tab=marketing-discovery) untuk memfilter bisnis yang belum punya website atau skor audit websitenya rendah.'
      ],
      platforms: ['Google Maps', 'LinkedIn', 'Instagram Bisnis', 'Direktori Asosiasi / Katalog Konstruksi & Supplier', '1sLabs Lead Discovery Dashboard'],
      searchKeywords: [
        'Kontraktor konstruksi Bandung',
        'Supplier bahan bangunan Jawa Barat',
        'Distributor alat kesehatan Jakarta',
        'PT manufaktur Cikarang Bekasi',
        'Kantor konsultan pajak Surabaya',
        'Perusahaan logistik kargo Indonesia'
      ],
      prospectCriteria: [
        'Bisnis nyata dan aktif beroperasi (terlihat dari ulasan Google Maps terbaru atau aktivitas sosial media).',
        'Belum memiliki website resmi ATAU website lamanya lambat/tidak mobile-friendly/tidak ada SSL.',
        'Memiliki nomor WhatsApp bisnis atau alamat email resmi yang dapat dihubungi.'
      ],
      validationSteps: [
        'Ketik nama bisnis di Google Search: pastikan mereka benar-benar belum punya website di domain lain.',
        'Jika punya website lama, buka lewat layar smartphone untuk melihat apakah tampilannya berantakan atau muncul peringatan "Not Secure".',
        'Catat nama bisnis, bidang usaha, kota, kondisi digital saat ini, dan kontak (WA/Email) ke dalam Prospect Database.'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Gunakan pendekatan konsultatif yang sopan. Sebutkan nama bisnis mereka dan hal spesifik yang Anda amati (misal: proyek mereka di Instagram atau profil mereka di Google Maps) sebelum bertanya tentang website.',
      conversationOpener: 'Perkenalkan diri dari 1sLabs secara singkat, sampaikan apresiasi atas profil usaha mereka, lalu ajukan satu pertanyaan ringan mengenai kehadiran website resmi mereka.',
      discoveryQuestions: [
        'Apakah saat ini perusahaan sudah memiliki website resmi untuk kebutuhan penawaran ke klien B2B, atau masih menggunakan company profile PDF & media sosial?',
        'Biasanya ketika calon klien baru mencari informasi layanan Bapak/Ibu, mereka paling sering menemukan dari Google atau rekomendasi?',
        'Jika kami bantu buatkan gambaran struktur halaman yang cocok untuk profil perusahaan Bapak/Ibu, apakah ada fitur khusus seperti katalog proyek atau tombol minta penawaran yang paling dibutuhkan?'
      ],
      solutionIntroduction: 'Perkenalkan layanan pembuatan Website Company Profile 1sLabs dengan menekankan bahwa pengerjaan hanya 5–10 hari kerja, desainnya modern & mobile-friendly, serta menggunakan sistem Pay Once (sekali bayar, menjadi hak milik penuh perusahaan tanpa biaya sewa bulanan).',
      followUpStrategy: 'Jika belum dibalas dalam 2–3 hari, kirimkan follow-up singkat yang memberikan nilai tambah — misalnya memberi tahu bahwa Anda sudah menyiapkan contoh referensi tata letak (wireframe/portofolio) yang relevan dengan bidang industri mereka.'
    },
    objections: [
      {
        objection: '"Kami sudah punya Instagram dan WhatsApp, rasanya sudah cukup."',
        response: 'Betul sekali Pak/Bu, Instagram memang sangat bagus untuk update aktivitas harian. Namun untuk calon klien perusahaan (B2B) atau pengadaan yang mencari vendor lewat Google, mereka biasanya membutuhkan halaman website resmi untuk memastikan kredibilitas dan melihat portofolio secara rapi tanpa harus scroll postingan satu per satu. Website ini justru memperkuat kepercayaan pengunjung dari Instagram Bapak/Ibu.',
        rationale: 'Jangan menyalahkan penggunaan Instagram; posisikan website sebagai pelengkap kredibilitas resmi yang tidak bisa digantikan media sosial.'
      },
      {
        objection: '"Biaya pembuatan website terlalu mahal dan takut ada biaya bulanan terus."',
        response: 'Kami sangat memahami kekhawatiran tersebut, Pak/Bu. Karena itu di 1sLabs kami menerapkan prinsip Pay Once (Sekali Bayar) mulai dari Rp1,5 jutaan saja untuk pembuatan. Tidak ada biaya sewa aplikasi bulanan sama sekali, dan seluruh kode website menjadi aset hak milik perusahaan Bapak/Ibu 100%.',
        rationale: 'Patahkan asumsi biaya bulanan dengan prinsip Pay Once dan sebutkan angka awal yang terjangkau.'
      },
      {
        objection: '"Kami tidak punya orang IT untuk mengurus atau mengisi websitenya nanti."',
        response: 'Tidak perlu khawatir Pak/Bu, tim 1sLabs yang akan menangani seluruh proses mulai dari penyusunan tampilan, pengisian materi awal, hingga konfigurasi domain dan keamanan SSL sampai website siap online. Jika ke depannya ada perubahan konten, kami juga siap mendampingi.',
        rationale: 'Hilangkan ketakutan akan kerumitan teknis dengan menjamin layanan terima beres (end-to-end).'
      },
      {
        objection: '"Saat ini belum butuh website, nanti saja kalau bisnis sudah lebih besar."',
        response: 'Siap Pak/Bu, kami menghargai prioritas Bapak/Ibu saat ini. Sebagai informasi saja, banyak klien kami justru membangun website profil saat sedang bertumbuh agar ketika ada peluang kerjasama atau klien besar yang mengecek nama bisnis di Google, profil resminya sudah siap. Apakah boleh saya kirimkan katalog portofolio singkat kami di chat ini untuk disimpan dulu bila sewaktu-waktu dibutuhkan?',
        rationale: 'Hormati keputusan prospek sambil meninggalkan jejak positif (katalog/kontak) untuk kebutuhan mendatang.'
      },
      {
        objection: '"Bisa buatkan contoh desainnya dulu secara gratis baru kami putuskan?"',
        response: 'Untuk menjaga kualitas rekayasa pada setiap klien, kami tidak membuatkan koding penuh sebelum kesepakatan proyek. Namun, kami menyediakan sesi Konsultasi & Pemetaan Struktur Halaman Gratis bersama tim teknis kami, serta menunjukkan demo proyek nyata yang sudah pernah kami bangun di 1slabs.my.id agar Bapak/Ibu bisa melihat standar kualitas kami secara langsung.',
        rationale: 'Lindungi waktu tim engineer sambil tetap memberikan alternatif yang aman dan membangun kepercayaan (demo portofolio + konsultasi gratis).'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Ajak prospek untuk berdiskusi singkat 15–30 menit via Google Meet (melalui halaman 1slabs.my.id/schedule) atau chat pendalaman di WhatsApp Hotline untuk menentukan jumlah halaman dan estimasi biaya pasti.',
      requiredQualificationInfo: [
        'Nama Perusahaan & Bidang Industri',
        'Tujuan utama website (profil korporat, katalog produk, atau syarat tender)',
        'Perkiraan halaman yang dibutuhkan (Beranda, Tentang Kami, Layanan, Portofolio, Kontak)',
        'Apakah sudah memiliki logo, foto proyek, atau domain (.com / .co.id) sendiri',
        'Ekspektasi waktu peluncuran (timeline)'
      ],
      handoverProcedure: 'Setelah prospek setuju berdiskusi teknis atau meminta quotation resmi, rangkum 5 informasi kualifikasi di atas dan teruskan ke Owner / Technical Lead 1sLabs atau arahkan prospek mengisi jadwal di 1slabs.my.id/schedule.',
      closingStages: [
        'Konsultasi kebutuhan & kesepakatan ruang lingkup halaman',
        'Pengiriman Proposal / Quotation resmi dari 1sLabs',
        'Pembayaran DP / Termin awal sesuai kesepakatan & pengumpulan materi (logo/teks)',
        'Pengerjaan UI/UX & Development (5–10 hari kerja)',
        'Review bersama, pelunasan, deployment ke domain resmi, dan serah terima source code'
      ]
    },
    materials: {
      whatsappTemplate: `Selamat siang Bapak/Ibu Tim [Nama Perusahaan].\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id), partner pengembangan website dan solusi teknologi bisnis.\n\nKami sempat melihat profil [Nama Perusahaan] di [Google Maps / Instagram] yang bergerak di bidang [Bidang Usaha], dan melihat portofolio layanannya sangat potensial.\n\nIzin bertanya Bapak/Ibu, apakah saat ini [Nama Perusahaan] sudah memiliki website company profile resmi di Google, atau informasi perusahaan masih difokuskan melalui media sosial/PDF?\n\nKebetulan di 1sLabs kami membantu pembuatan website profil perusahaan modern dengan sistem Pay Once (sekali bayar, hak milik penuh tanpa biaya sewa aplikasi bulanan). Jika berkenan, bolehkah saya mengirimkan ringkasan portofolio dan estimasi singkatnya? Terima kasih.`,
      emailSubject: `Penawaran Pembuatan Website Company Profile Resmi — [Nama Perusahaan]`,
      emailTemplate: `Yth. Pimpinan / Tim Manajemen [Nama Perusahaan],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id), tim rekayasa perangkat lunak dan pengembangan website bisnis berbasis di Bandung.\n\nMelalui riset singkat kami terhadap profil [Nama Perusahaan] di bidang [Bidang Usaha], kami melihat potensi besar untuk memperkuat kredibilitas digital dan jangkauan pencarian perusahaan Anda di Google melalui Website Company Profile resmi.\n\nMengapa membangun Website Company Profile bersama 1sLabs?\n1. Prinsip Pay Once (Sekali Bayar): Tanpa biaya langganan platform bulanan; 100% source code menjadi aset milik perusahaan Anda.\n2. Desain Modern & Mobile-First: Tampilan eksklusif yang cepat dan rapi saat dibuka oleh calon klien dari smartphone maupun laptop.\n3. Optimasi SEO On-Page & Keamanan SSL: Memudahkan nama perusahaan dan layanan Anda terindeks secara profesional di mesin pencari Google.\n4. Pengerjaan Terstruktur (5–10 Hari Kerja): Mulai dari Rp1.500.000 sesuai cakupan halaman.\n\nKami menyediakan sesi konsultasi awal dan estimasi biaya tanpa komitmen biaya. Anda dapat melihat detail layanan kami di https://1slabs.my.id/jasa-pembuatan-website atau menjadwalkan diskusi singkat melalui https://1slabs.my.id/schedule.\n\nHormat kami,\n[Nama Anda]\nDigital Marketing & Business Development — 1sLabs\nWhatsApp Hotline: +62 851-5629-6580\nWebsite: https://1slabs.my.id`,
      instagramDmTemplate: `Halo Kak / Tim [Nama Bisnis]! Salam kenal dari tim 1sLabs (1slabs.my.id).\n\nKami baru saja melihat profil dan proyek-proyek [Nama Bisnis] di Instagram, tampilannya sangat menarik. Izin bertanya Kak, apakah saat ini [Nama Bisnis] sudah punya website resmi untuk katalog layanan & profil perusahaan di Google?\n\nDi 1sLabs kami melayani pembuatan website company profile modern dengan sistem sekali bayar (tanpa biaya sewa bulanan). Kalau Kakak tertarik melihat contoh referensi dan estimasinya, boleh kami kirimkan infonya via WhatsApp atau DM ya Kak?`,
      socialCaptionTemplate: `Klien besar atau mitra tender sering mengecek nama perusahaan Anda di Google sebelum menghubungi.\n\nSudahkah bisnis Anda memiliki Website Company Profile resmi yang cepat, rapi di layar HP, dan mencerminkan kredibilitas perusahaan?\n\nDi 1sLabs, kami merancang Website Company Profile profesional dengan prinsip Pay Once — cukup sekali bayar untuk pembangunan, 100% kepemilikan source code di tangan Anda, tanpa biaya sewa aplikasi bulanan yang mengikat.\n\n- Desain UI/UX Modern & Mobile-First\n- Struktur SEO On-Page Google & Sertifikat SSL HTTPS\n- Pengerjaan terukur 5–10 hari kerja\n- Konsultasi kebutuhan & estimasi biaya gratis\n\nPelajari selengkapnya di: 1slabs.my.id/jasa-pembuatan-website atau jadwalkan konsultasi gratis di 1slabs.my.id/schedule`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: WEBSITE COMPANY PROFILE PROFESIONAL (1sLABS)\n\n1. Tujuan Proyek: Membangun portal profil resmi untuk [Nama Perusahaan] guna meningkatkan kredibilitas B2B, menampilkan katalog layanan/portofolio secara profesional, dan memperluas visibilitas di mesin pencari Google.\n2. Ruang Lingkup Standar:\n   - Perancangan UI/UX Responsif (Mobile, Tablet, Desktop)\n   - Halaman Utama (Hero, Ringkasan Layanan, Keunggulan, Portofolio, Kontak)\n   - Integrasi Tombol WhatsApp & Formulir Permintaan Penawaran\n   - Optimasi SEO Teknis On-Page & Sertifikat Keamanan SSL (HTTPS)\n   - Serah Terima 100% Source Code & Dokumentasi (Prinsip Pay Once)\n3. Estimasi Durasi Pengerjaan: 5 – 10 Hari Kerja\n4. Estimasi Investasi: Mulai dari Rp1.500.000 (Sekali Bayar / Tanpa Sewa Bulanan)\n5. Langkah Selanjutnya: Diskusi pemetaan halaman gratis via Google Meet (1slabs.my.id/schedule) atau WhatsApp (+62 851-5629-6580).`
    }
  },
  {
    id: 'umkm-business-web',
    name: 'Website UMKM, Katalog Digital & Reservasi Layanan',
    category: 'Website & Landing Page',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Website katalog produk/menu interaktif, jadwal reservasi tempat/layanan, dan halaman pemesanan langsung ke WhatsApp untuk mempermudah pelanggan UMKM bertransaksi.',
    primaryBenefit: 'Pelanggan bisa melihat daftar produk/menu dan harga dengan rapi lalu memesan langsung ke WhatsApp tanpa potongan komisi platform.',
    targetCustomerSummary: 'UMKM kuliner, kedai kopi, katering, salon/barbershop, bengkel, laundry, dan usaha jasa lokal.',
    indicativePrice: 'Mulai dari Rp1.500.000 (Pay Once)',
    priceNote: 'Sekali bayar untuk pembuatan website katalog UMKM. Tersedia juga opsi hosting terjangkau mulai paket Starter.',
    actualUrl: '/jasa-pembuatan-website',
    urlLabel: '1slabs.my.id/jasa-pembuatan-website',
    screenshotUrl: '/images/playbook/home-pay-once.png',
    screenshotCaption: 'Prinsip Pay Once (Own & Use Forever) pada website 1sLabs yang sangat cocok untuk efisiensi biaya operasional UMKM.',
    marketingPriority: 'Sangat Tinggi (High Demand)',
    portfolioProof: [
      { name: 'Menu1s Digital Catalog', desc: 'Katalog menu digital interaktif untuk usaha F&B dan kuliner.', url: 'https://menu1s.my.id/menu-fullpack/' },
      { name: 'Sea Salon Booking', desc: 'Aplikasi reservasi layanan salon online responsif.', url: 'https://github.com/dzikriii24/seasalon2' },
      { name: 'Canteen Go', desc: 'Katalog pemesanan produk makanan UMKM.', url: 'https://github.com/dzikriii24/CanteenGo_code' }
    ],
    overview: {
      explanation: 'Solusi website praktis dan ringan bagi pelaku UMKM untuk menampilkan katalog produk, daftar harga/menu, galeri layanan, lokasi peta Google Maps, dan formulir pemesanan atau reservasi yang langsung terhubung ke WhatsApp kasir/admin.',
      purpose: 'Mengubah pengikut media sosial atau pencari lokal di Google menjadi pembeli aktif tanpa harus bertanya harga satu per satu di chat.',
      availableFeatures: [
        'Katalog produk/menu dengan kategori, foto, deskripsi, dan label harga yang jelas',
        'Fitur keranjang pesanan sederhana atau form reservasi jadwal yang langsung mengirim format pesan rapi ke WhatsApp',
        'Tampilan super ringan dan cepat dibuka dari link bio Instagram/TikTok',
        'Integrasi lokasi Google Maps, jam operasional, dan testimoni/info promo',
        'Kepemilikan penuh (Pay Once) tanpa potongan komisi per transaksi'
      ],
      customerBenefits: [
        'Admin WhatsApp tidak kewalahan menjawab pertanyaan berulang seperti "Minta daftar menu/harganya Kak".',
        'Bebas potongan komisi aplikasi pesan-antar (0% potongan untuk pesanan langsung lewat website sendiri).',
        'Brand UMKM terlihat jauh lebih rapi dan terpercaya dibanding hanya memakai link bio biasa.'
      ],
      verificationNote: 'Terverifikasi aktif melalui layanan Web Development (/jasa-pembuatan-website) dan memiliki bukti portofolio nyata seperti Menu1s, Sea Salon, dan Canteen Go.'
    },
    icp: {
      businessTypes: ['Kafe, Restoran & Katering Harian/Event', 'Toko Kue, Hampers & Oleh-Oleh Lokal', 'Salon Kecantikan, Barbershop & Klinik Perawatan', 'Rental Mobil/Kamera & Biro Perjalanan Wisata Lokal', 'Jasa Cuci Sepatu, Laundry & Home Service'],
      businessScale: 'UMKM aktif yang sudah memiliki pelanggan harian dan aktif di Instagram, TikTok, atau Google Maps.',
      industries: ['Kuliner (F&B)', 'Gaya Hidup & Kecantikan', 'Pariwisata & Transportasi Lokal', 'Retail & Kerajinan Lokal'],
      customerCharacteristics: [
        'Aktif memposting produk di Instagram/TikTok tetapi katalog harganya tersebar.',
        'Semua pesanan masuk ke WhatsApp admin secara manual dan sering tidak terformat rapi.',
        'Sangat sensitif terhadap biaya langganan bulanan atau potongan komisi aplikasi.'
      ],
      triggerConditions: [
        'Bio Instagram hanya berisi nomor WA atau kumpulan link sederhana.',
        'Sering mengadakan promo musiman (Ramadhan, akhir tahun, paket katering) dan butuh halaman katalog yang mudah dibagikan.',
        'Mulai membuka cabang kedua atau ingin menerima pesanan delivery mandiri.'
      ]
    },
    painPoints: [
      {
        title: 'Katalog Produk Tenggelam di Feed atau Highlight Instagram',
        description: 'Calon pembeli malas membuka puluhan story highlight hanya untuk mencari daftar harga terbaru, sehingga banyak yang batal membeli.'
      },
      {
        title: 'Admin Kewalahan Menjawab Chat Tanya Harga yang Tidak Jadi Beli',
        description: 'Waktu admin habis untuk mengirim foto katalog berulang-ulang di WhatsApp.'
      },
      {
        title: 'Potongan Komisi Aplikasi Pihak Ketiga Terlalu Besar',
        description: 'Margin keuntungan UMKM tergerus potongan 20%–30% jika hanya bergantung pada platform aplikasi pihak ketiga.'
      },
      {
        title: 'Format Pesanan Pelanggan di WhatsApp Tidak Rapi',
        description: 'Pelanggan mengirim chat sepotong-sepotong sehingga admin sering salah mencatat varian atau jadwal reservasi.'
      },
      {
        title: 'Takut Biaya Website Mahal dan Harus Bayar Bulanan',
        description: 'Banyak pemilik UMKM mengira punya website katalog sendiri butuh biaya jutaan rupiah setiap bulan.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Tawarkan "Katalog Digital & Mesin Pemesanan WhatsApp Otomatis Milik Sendiri" yang cukup dibayar sekali tanpa potongan komisi per transaksi.',
      narrativeStrategy: 'Posisikan website sebagai asisten digital 24 jam yang merapikan daftar menu/layanan mereka di bio Instagram, sehingga ketika pelanggan chat ke WhatsApp, pesanannya sudah terformat rapi dan siap dibayar.',
      valueToHighlight: [
        '0% potongan komisi transaksi & tanpa biaya sewa aplikasi bulanan (Pay Once)',
        'Bisa dipasang langsung di link bio Instagram, TikTok, dan profil Google Maps',
        'Membuat format chat pesanan yang masuk ke WhatsApp admin jauh lebih rapi',
        'Referensi nyata sudah tersedia (seperti Menu1s Digital Catalog & Sea Salon)'
      ],
      claimsToAvoid: [
        'Jangan menjanjikan "omset pasti naik 300%" karena website adalah alat konversi & efisiensi, bukan pengganti kualitas produk.',
        'Jangan menggunakan istilah teknis rumit seperti "React TSX state management" kepada pemilik UMKM; gunakan bahasa manfaat bisnis.'
      ]
    },
    leadGen: {
      howToFind: [
        'Telusuri Instagram dan TikTok dengan kata kunci kuliner, katering, salon, atau hampers di kota target (misal: Bandung, Jakarta, Surabaya).',
        'Cek link di bio Instagram mereka: jika hanya berisi link wa.me atau daftar harga di Google Drive/Highlight, mereka adalah prospek sangat potensial.',
        'Cari bisnis lokal dengan rating tinggi (>4.5 bintang dan >50 ulasan) di Google Maps yang belum memiliki tautan website.'
      ],
      platforms: ['Instagram', 'Google Maps', 'TikTok', 'Komunitas UMKM & Kuliner Lokal', '1sLabs Lead Discovery Dashboard'],
      searchKeywords: [
        'Katering harian Bandung',
        'Hampers kue kering Bandung',
        'Salon kecantikan Jakarta Selatan',
        'Rental mobil wisata Yogyakarta',
        'Coffee shop roastery Bandung',
        'Jasa cuci sepatu & laundry premium'
      ],
      prospectCriteria: [
        'Memiliki produk/layanan dengan banyak pilihan menu, paket, atau jadwal reservasi.',
        'Aktif berjualan (terlihat dari komentar/ulasan pelanggan dalam 30 hari terakhir).',
        'Belum memiliki halaman katalog web mandiri.'
      ],
      validationSteps: [
        'Klik link di bio Instagram calon prospek dan rasakan pengalaman sebagai pembeli: apakah mudah melihat seluruh produk dan harganya?',
        'Lihat apakah mereka punya contoh menu/katalog yang bisa dirapikan menjadi halaman web.',
        'Catat username IG, nomor WA di bio, dan jenis produk utama mereka.'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Gunakan gaya bahasa yang ramah, santai namun tetap sopan (gunakan sapaan "Kak" atau "Bapak/Ibu" sesuai karakter brand UMKM tersebut). Sebutkan produk spesifik mereka yang terlihat menarik.',
      conversationOpener: 'Sapa pemilik/admin, puji tampilan produk atau menu mereka di Instagram, lalu tanyakan apakah selama ini pelanggan masih melihat daftar menu lewat highlight/chat manual.',
      discoveryQuestions: [
        'Saat ini kalau pelanggan mau lihat daftar menu/paket lengkapnya, biasanya diarahkan ke highlight IG atau dikirimkan PDF via WhatsApp Kak?',
        'Apakah admin sering kerepotan merapikan format order pelanggan yang masuk lewat chat WA?',
        'Pernah terpikir untuk punya halaman katalog digital resmi sendiri di bio IG yang langsung terhubung ke format order WhatsApp tanpa biaya bulanan?'
      ],
      solutionIntroduction: 'Tunjukkan bahwa 1sLabs bisa membuatkan Website Katalog & Pemesanan UMKM (seperti contoh Menu1s.my.id) yang bisa dipasang di bio IG dan Google Maps, cukup sekali bayar tanpa biaya sewa bulanan.',
      followUpStrategy: 'Kirimkan link contoh katalog nyata yang pernah dibuat 1sLabs (misalnya https://menu1s.my.id/menu-fullpack/) agar mereka bisa langsung mengklik dan membayangkan produk mereka ditampilkan seperti itu.'
    },
    objections: [
      {
        objection: '"Kami sudah pakai Linktree / katalog PDF di Google Drive Kak."',
        response: 'Linktree dan PDF memang praktis untuk awal Kak. Namun kalau memakai halaman katalog web interaktif, pelanggan tidak perlu download file PDF yang berat di HP, bisa langsung pilih item/varian yang diinginkan, dan saat klik tombol Pesan, daftar pesanannya otomatis terformat rapi di chat WhatsApp admin.',
        rationale: 'Tunjukkan kemudahan pengalaman pembeli (user experience) dibanding membuka PDF.'
      },
      {
        objection: '"Usaha kami masih kecil Kak, takut belum balik modal kalau buat website."',
        response: 'Justru karena itu di 1sLabs kami tidak mengenakan biaya langganan bulanan Kak. Sistemnya cukup sekali bayar (mulai Rp1,5 jutaan) dan websitenya menjadi milik Kakak selamanya. Jadi tidak membebani biaya rutin bulanan usaha.',
        rationale: 'Tekankan bahwa ini adalah investasi aset sekali bayar, bukan beban biaya tetap bulanan.'
      },
      {
        objection: '"Kalau harga menu kami berubah-ubah, apakah susah menggantinya?"',
        response: 'Sangat mudah Kak. Kami bisa menyertakan panel pengaturan sederhana atau mendampingi tim Kakak sehingga mengganti harga dan foto produk semudah mengunggah postingan biasa.',
        rationale: 'Berikan rasa tenang bahwa pengelolaan katalog sehari-hari sangat mudah.'
      },
      {
        objection: '"Kami sudah jualan di GoFood / ShopeeFood / Marketplace."',
        response: 'Bagus sekali Kak! Website katalog mandiri ini bukan untuk menggantikan aplikasi tersebut, melainkan untuk melayani pelanggan tetap atau pesanan partai besar/katering langsung lewat WhatsApp agar Kakak tidak terkena potongan komisi 20% dari platform.',
        rationale: 'Jelaskan penghematan margin keuntungan dari pelanggan langsung (direct order).'
      },
      {
        objection: '"Boleh lihat contohnya dulu?"',
        response: 'Boleh sekali Kak! Kakak bisa langsung buka salah satu contoh katalog interaktif kami di https://menu1s.my.id/menu-fullpack/ atau lihat portofolio kami di https://1slabs.my.id/jasa-pembuatan-website. Nanti tampilan dan warnanya disesuaikan 100% dengan ciri khas brand Kakak.',
        rationale: 'Gunakan aset live URL terverifikasi untuk membuktikan kualitas secara instan.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Ajak pemilik UMKM untuk mengirim daftar menu/katalog yang mereka miliki saat ini (bisa berupa foto brosur atau PDF) via WhatsApp agar tim 1sLabs dapat memberikan saran tampilan dan estimasi biaya gratis.',
      requiredQualificationInfo: [
        'Nama Brand UMKM & Jenis Produk/Jasa',
        'Jumlah kira-kira item produk atau kategori menu',
        'Alur pemesanan yang diinginkan (langsung ke WhatsApp, reservasi tanggal/jam, atau hitung ongkir)',
        'Apakah sudah punya materi foto produk dan daftar harga',
        'Pilihan nama domain yang diinginkan'
      ],
      handoverProcedure: 'Kirimkan ringkasan kebutuhan UMKM beserta link Instagram dan file daftar menu mereka ke tim teknis/owner 1sLabs untuk dibuatkan rincian penawaran.',
      closingStages: [
        'Pengumpulan contoh menu/katalog dari prospek',
        'Penjelasan paket & harga sekali bayar',
        'Pembayaran DP & pengiriman foto/data produk',
        'Pengerjaan halaman katalog & uji coba tombol order WhatsApp',
        'Peluncuran di bio Instagram & Google Maps'
      ]
    },
    materials: {
      whatsappTemplate: `Halo Kak, selamat siang! Salam kenal, saya [Nama Anda] dari 1sLabs (1slabs.my.id).\n\nSaya sempat melihat Instagram [Nama Brand UMKM] dan menu/produk [Sebutkan Produk]-nya terlihat sangat menarik.\n\nIzin bertanya Kak, saat ini kalau pelanggan ingin melihat katalog lengkap dan memesan, apakah masih melihat dari highlight IG lalu ketik manual ke WhatsApp?\n\nKebetulan di 1sLabs kami membantu UMKM memiliki Website Katalog & Pemesanan Digital sendiri (contohnya seperti menu1s.my.id/menu-fullpack/) supaya pelanggan tinggal klik menu di HP dan pesanannya otomatis masuk ke WhatsApp dengan rapi — cukup sekali bayar tanpa biaya sewa bulanan.\n\nApakah boleh saya kirimkan info singkat dan contoh tampilannya untuk [Nama Brand UMKM], Kak?`,
      emailSubject: `Solusi Website Katalog & Pemesanan WhatsApp Tanpa Biaya Bulanan — [Nama UMKM]`,
      emailTemplate: `Halo Tim [Nama UMKM],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Kami melihat produk [Nama UMKM] memiliki daya tarik yang kuat bagi pelanggan di media sosial.\n\nUntuk membantu pelanggan Anda memesan dengan lebih cepat tanpa harus bertanya harga satu per satu, 1sLabs menyediakan layanan pembuatan Website Katalog & Reservasi UMKM:\n- Katalog produk/menu interaktif yang ringan dibuka dari bio Instagram & Google Maps\n- Integrasi langsung ke WhatsApp dengan format pesanan otomatis yang rapi\n- Prinsip Pay Once (Sekali Bayar, mulai Rp1.500.000) tanpa biaya sewa aplikasi bulanan dan 0% potongan komisi\n\nAnda dapat mencoba contoh live katalog kami di https://menu1s.my.id/menu-fullpack/ atau mempelajari layanan kami di https://1slabs.my.id/jasa-pembuatan-website.\n\nJika tertarik, balas email ini atau hubungi WhatsApp kami di +62 851-5629-6580 untuk konsultasi gratis.\n\nSalam hangat,\n[Nama Anda] — 1sLabs`,
      instagramDmTemplate: `Halo Kak [Nama UMKM]! Suka banget lihat katalog produk di feed-nya.\n\nIzin tanya Kak, sudah punya website katalog digital di bio IG supaya pelanggan bisa pilih produk & langsung checkout otomatis ke WhatsApp? Di 1sLabs (1slabs.my.id) kami bisa bantu buatkan seperti contoh menu1s.my.id/menu-fullpack/ dengan sistem sekali bayar tanpa biaya bulanan lho. Boleh kami spill contohnya ke WA Kakak?`,
      socialCaptionTemplate: `Masih kirim foto daftar harga satu-satu setiap kali ada pelanggan chat di WhatsApp?\n\nSaatnya upgrade bio Instagram & Google Maps usaha Anda dengan Website Katalog Digital dari 1sLabs!\n\n- Pelanggan bisa lihat foto, kategori, dan harga menu dengan rapi di HP\n- Pesanan langsung terformat otomatis ke WhatsApp admin\n- 0% potongan komisi & Tanpa biaya sewa aplikasi bulanan (Pay Once)\n\nLihat contoh nyatanya dan konsultasikan kebutuhan usaha Anda secara gratis di: 1slabs.my.id/jasa-pembuatan-website`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: WEBSITE KATALOG & PEMESANAN UMKM (1sLABS)\n\n1. Solusi: Pembuatan website katalog produk/layanan interaktif untuk [Nama UMKM] yang terintegrasi langsung dengan alur pemesanan WhatsApp.\n2. Fitur Utama:\n   - Halaman Katalog Produk/Menu dengan Filter Kategori & Pencarian\n   - Ringkasan Keranjang Pesanan / Form Reservasi Langsung ke WhatsApp\n   - Integrasi Peta Lokasi Google Maps & Tautan Media Sosial\n   - Desain Mobile-First Cepat Dimuat dari Bio Instagram/TikTok\n3. Estimasi Pengerjaan: 5 – 7 Hari Kerja\n4. Estimasi Biaya: Mulai dari Rp1.500.000 (Sekali Bayar / Hak Milik Penuh)`
    }
  },
  {
    id: 'landing-page',
    name: 'High-Converting Landing Page Promosi & Event',
    category: 'Website & Landing Page',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Halaman web satu halaman (single-page) dengan struktur copywriting persuasif, kecepatan muat tinggi, dan pelacakan klik (analytics) untuk memaksimalkan konversi iklan atau kampanye produk.',
    primaryBenefit: 'Mengubah trafik iklan (Meta Ads / Google Ads / TikTok Ads) menjadi prospek atau pembeli dengan rasio konversi lebih tinggi.',
    targetCustomerSummary: 'Pengiklan digital, penyelenggara kursus/bootcamp, developer properti, klinik kecantikan, dan peluncuran produk baru.',
    indicativePrice: 'Mulai dari Rp1.500.000 (Pay Once)',
    priceNote: 'Sekali bayar untuk pembuatan landing page kustom berkecepatan tinggi.',
    actualUrl: '/jasa-pembuatan-website',
    urlLabel: '1slabs.my.id/jasa-pembuatan-website',
    screenshotUrl: '/images/playbook/home-hero.png',
    screenshotCaption: 'Tampilan hero modern 1sLabs dengan fokus konversi Call-to-Action yang jelas.',
    marketingPriority: 'Tinggi (High Margin)',
    portfolioProof: [
      { name: 'Digital Wedding (1sUndangan)', desc: 'Landing page undangan interaktif dengan RSVP, galeri, dan peta lokasi.', url: 'https://dzikriii24.github.io/1sUndangan/' },
      { name: '1sLabs Service Landing Pages', desc: 'Halaman landing layanan teroptimasi SEO dan konversi WhatsApp.', url: 'https://1slabs.my.id/jasa-pembuatan-website' }
    ],
    overview: {
      explanation: 'Landing Page adalah halaman web khusus yang dirancang dengan satu tujuan fokus: mendorong pengunjung melakukan tindakan tertentu (mendaftar event, mengklaim promo, menjadwalkan konsultasi, atau membeli produk unggulan).',
      purpose: 'Meningkatkan efektivitas biaya iklan digital agar pengunjung teredukasi dengan baik sebelum menekan tombol Call-to-Action (CTA).',
      availableFeatures: [
        'Struktur visual terfokus: Headline Hook, Masalah & Solusi, Keunggulan Produk, Bukti Sosial, FAQ, dan Tombol CTA',
        'Performa loading sangat cepat dengan teknologi modern (React/Vite/Tailwind)',
        'Integrasi pelacakan klik tombol & kunjungan (1sLabs Web Analytics Tracker / Pixel)',
        'Desain responsif yang dioptimalkan khusus untuk pengguna layar smartphone',
        '100% kepemilikan kode sumber (Pay Once)'
      ],
      customerBenefits: [
        'Menyaring pengunjung iklan yang benar-benar serius sehingga tim sales hanya melayani prospek berkualitas.',
        'Tidak terikat biaya langganan bulanan tool landing page builder.',
        'Tampilan visual jauh lebih eksklusif dibanding template landing page pasaran.'
      ],
      verificationNote: 'Tersedia aktif melalui /jasa-pembuatan-website dengan waktu pengerjaan cepat 5–10 hari kerja.'
    },
    icp: {
      businessTypes: ['Lembaga Kursus, Bootcamp & Pelatihan Profesional', 'Developer & Agen Properti / Perumahan', 'Klinik Estetika, Gigi & Kesehatan', 'Penyelenggara Event, Seminar & Workshop', 'Brand Produk Spesifik (Skincare, Herbal, Gadget)'],
      businessScale: 'Bisnis yang aktif menjalankan kampanye promosi atau iklan berbayar (Meta Ads / Google Ads / Influencer).',
      industries: ['Pendidikan Non-Formal', 'Properti & Real Estate', 'Kecantikan & Kesehatan', 'Event & Komunitas'],
      customerCharacteristics: [
        'Sudah mengeluarkan anggaran untuk iklan atau promosi media sosial.',
        'Membutuhkan halaman khusus untuk menjelaskan detail penawaran yang tidak muat di satu poster iklan.'
      ],
      triggerConditions: [
        'Sedang menjalankan iklan Instagram/Facebook (Sponsored) tetapi klik iklannya langsung diarahkan ke chat WhatsApp tanpa halaman penjelasan.',
        'Sedang menyiapkan peluncuran produk baru, batch kelas baru, atau pameran.'
      ]
    },
    painPoints: [
      {
        title: 'Banyak Klik Iklan Masuk ke WhatsApp Tapi Hanya Bertanya Lalu Menghilang',
        description: 'Karena tidak ada landing page yang menjelaskan manfaat dan harga di awal, banyak orang mengklik iklan tanpa memahami produk.'
      },
      {
        title: 'Landing Page Lama Lambat Dimuat Saat Diklik dari Iklan HP',
        description: 'Pengunjung iklan rata-rata menutup halaman jika waktu muat lebih dari 3–4 detik.'
      },
      {
        title: 'Tampilan Landing Page Terlihat Seperti Spam atau Kurang Meyakinkan',
        description: 'Desain yang terlalu ramai dan amatir menurunkan kepercayaan calon pembeli untuk mentransfer uang.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Jangan biarkan budget iklan terbuang sia-sia. Arahkan trafik iklan ke Landing Page yang cepat, elegan, dan menyaring prospek berkualitas.',
      narrativeStrategy: 'Fokus pada penghematan waktu CS dan peningkatan kualitas prospek dari iklan yang sudah mereka jalankan.',
      valueToHighlight: [
        'Kecepatan buka halaman tinggi di smartphone',
        'Sekali bayar (Pay Once), bisa dipakai berulang kali untuk kampanye berikutnya',
        'Dilengkapi analitik kunjungan dan pelacakan klik tombol CTA'
      ],
      claimsToAvoid: [
        'Jangan menjanjikan angka persentase konversi (conversion rate) pasti karena hasil iklan juga dipengaruhi targeting dan penawaran produk klien.'
      ]
    },
    leadGen: {
      howToFind: [
        'Perhatikan iklan "Sponsored" yang lewat di Instagram/Facebook atau cek Meta Ad Library untuk kategori properti, kursus, atau klinik.',
        'Klik iklan mereka: jika langsung mengarah ke wa.me atau halaman yang sangat lambat/berantakan, catat sebagai prospek.'
      ],
      platforms: ['Meta Ad Library', 'Instagram Sponsored', 'Google Search Ads', 'TikTok Ads'],
      searchKeywords: [
        'Kursus bahasa / bootcamp bersertifikat',
        'Perumahan cluster baru Bandung',
        'Klinik perawatan wajah promo',
        'Workshop bisnis & seminar'
      ],
      prospectCriteria: [
        'Aktif beriklan atau rutin membuka pendaftaran batch/promo baru.',
        'Belum punya landing page khusus untuk setiap kampanye promonya.'
      ],
      validationSteps: [
        'Uji link tujuan iklan mereka di smartphone.',
        'Catat penawaran utama yang sedang mereka promosikan.'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Sebutkan bahwa Anda melihat kampanye promo atau program terbaru mereka, lalu tawarkan cara meningkatkan kualitas prospek yang masuk lewat Landing Page khusus.',
      conversationOpener: 'Apresiasi materi promo/program mereka, lalu tanyakan apakah trafik promonya saat ini langsung diarahkan ke admin WhatsApp.',
      discoveryQuestions: [
        'Untuk kampanye pendaftaran/promo saat ini, apakah calon peserta langsung diarahkan ke chat admin atau sudah melewati halaman landing page terlebih dahulu?',
        'Apakah tim CS sering menghabiskan waktu menjelaskan info dasar berulang-ulang kepada prospek yang baru klik iklan?'
      ],
      solutionIntroduction: 'Tawarkan pembuatan High-Converting Landing Page 1sLabs yang mengedukasi pengunjung secara visual sebelum mereka menekan tombol WhatsApp, dengan sistem sekali bayar.',
      followUpStrategy: 'Kirimkan ide struktur 5 bagian landing page singkat yang cocok untuk program yang sedang mereka promosikan.'
    },
    objections: [
      {
        objection: '"Langsung arahkan iklan ke WhatsApp saja sudah banyak yang chat kok."',
        response: 'Betul Kak, jumlah chat memang banyak, namun biasanya admin harus menjelaskan dari nol satu per satu. Dengan Landing Page yang rapi, pengunjung sudah membaca keunggulan, paket, dan FAQ terlebih dahulu, sehingga yang masuk ke WhatsApp adalah prospek yang sudah siap membeli.',
        rationale: 'Bedakan antara kuantitas chat mentah dengan kualitas prospek yang siap closing.'
      },
      {
        objection: '"Kami cuma butuh untuk event 2 bulan saja, sayang kalau bayar mahal."',
        response: 'Karena sistem 1sLabs adalah Pay Once (sekali bayar), halaman landing page tersebut menjadi milik Kakak selamanya. Setelah event ini selesai, strukturnya bisa terus dipakai ulang untuk batch atau promo berikutnya tanpa biaya pembuatan baru.',
        rationale: 'Tunjukkan nilai guna ulang (reusability) untuk kampanye masa depan.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Tawarkan diskusi singkat 15 menit untuk membedah penawaran promo mereka menjadi kerangka struktur Landing Page.',
      requiredQualificationInfo: [
        'Produk / Program / Event yang ingin dipromosikan',
        'Target audiens dan sumber trafik (IG Ads, Google Ads, Organik)',
        'Aksi utama (CTA) yang diharapkan (Chat WA, Isi Form, atau Jadwalkan Kunjungan)',
        'Tenggat waktu kampanye dimulai'
      ],
      handoverProcedure: 'Sampaikan materi poster/brosur kampanye prospek ke tim teknis 1sLabs untuk disiapkan estimasi dan jadwal pengerjaannya.',
      closingStages: [
        'Bedah penawaran & struktur seksi halaman',
        'Persetujuan quotation & pembayaran DP',
        'Desain & pengembangan halaman (5–7 hari kerja)',
        'Pemasangan tracker/pixel & peluncuran kampanye'
      ]
    },
    materials: {
      whatsappTemplate: `Halo Kak / Tim [Nama Bisnis], selamat siang.\n\nSaya [Nama Anda] dari 1sLabs (1slabs.my.id). Kami sempat melihat kampanye program/promo [Nama Promo] yang sedang dijalankan oleh [Nama Bisnis].\n\nIzin bertanya Kak, saat ini untuk calon pelanggan yang tertarik dengan promo tersebut, apakah langsung diarahkan ke chat WhatsApp manual atau sudah memiliki halaman Landing Page khusus?\n\nDi 1sLabs kami membantu pembuatan Landing Page promosi yang cepat dan persuasif (sistem sekali bayar tanpa sewa bulanan) agar calon pelanggan teredukasi dengan lengkap sebelum menghubungi admin. Apakah boleh saya kirimkan contoh dan ringkasan penawarannya Kak?`,
      emailSubject: `Optimasi Konversi Kampanye [Nama Bisnis] dengan High-Speed Landing Page`,
      emailTemplate: `Yth. Tim Marketing & Manajemen [Nama Bisnis],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Kami memperhatikan bahwa [Nama Bisnis] aktif menjalankan program promosi untuk [Nama Produk/Layanan].\n\nUntuk membantu tim Anda menyaring prospek yang lebih siap membeli dan meningkatkan efektivitas kampanye digital, 1sLabs menawarkan pembuatan High-Converting Landing Page dengan keunggulan:\n- Kecepatan muat tinggi di perangkat mobile\n- Struktur informasi terfokus (Value Proposition, Bukti Sosial, FAQ, dan CTA WhatsApp/Form)\n- Kepemilikan kode penuh (Pay Once, mulai Rp1.500.000) yang dapat digunakan kembali untuk batch promosi berikutnya\n\nDetail layanan dapat dilihat di https://1slabs.my.id/jasa-pembuatan-website. Hubungi kami di +62 851-5629-6580 untuk diskusi struktur halaman gratis.\n\nSalam,\n[Nama Anda] — 1sLabs`,
      instagramDmTemplate: `Halo Kak [Nama Bisnis]! Kami lihat promo [Nama Program]-nya keren banget.\n\nKalau butuh halaman Landing Page khusus supaya calon pembeli yang klik dari bio/iklan bisa baca detail paketnya dengan rapi sebelum chat admin WA, tim 1sLabs (1slabs.my.id) siap bantu buatkan dengan sistem sekali bayar tanpa biaya bulanan Kak. Boleh kami kirimkan contohnya?`,
      socialCaptionTemplate: `Iklan sudah jalan, yang klik banyak, tapi yang benar-benar transfer sedikit?\n\nBisa jadi calon pembeli belum mendapatkan informasi yang cukup sebelum masuk ke chat admin.\n\nBangun High-Converting Landing Page bersama 1sLabs:\n- Loading ringan & optimal di layar HP\n- Struktur informasi persuasif yang menjawab keraguan pembeli\n- Sekali bayar (Pay Once), bebas dipakai untuk kampanye berikutnya\n\nKonsultasi gratis di: 1slabs.my.id/jasa-pembuatan-website`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: HIGH-CONVERTING LANDING PAGE (1sLABS)\n\n1. Fokus: Halaman promosi terfokus untuk kampanye [Nama Program/Produk].\n2. Komponen Halaman: Hero Hook & CTA, Penjelasan Masalah & Solusi, Detail Paket/Harga, Galeri/Bukti, FAQ, dan Integrasi Form/WhatsApp.\n3. Estimasi Durasi: 5 – 7 Hari Kerja.\n4. Investasi: Mulai dari Rp1.500.000 (Pay Once / Hak Milik Penuh).`
    }
  },
  {
    id: 'ecommerce-store',
    name: 'E-Commerce & Exclusive Online Store (Custom Storefront)',
    category: 'Website & Landing Page',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Pengembangan platform toko online mandiri milik brand sendiri lengkap dengan katalog filter multi-varian (SKU), keranjang belanja, kalkulasi ongkir otomatis, payment gateway (QRIS/Virtual Account), dan CMS Admin.',
    primaryBenefit: 'Memiliki toko online eksklusif dengan database pelanggan sendiri dan bebas dari potongan biaya admin marketplace yang tinggi.',
    targetCustomerSummary: 'Brand fashion/streetwear, sepatu, kosmetik/skincare, elektronik, dan retail yang ingin membangun D2C (Direct-to-Consumer) store.',
    indicativePrice: 'Mulai dari Rp3.000.000 – Rp6.500.000 (All-In Custom Package)',
    priceNote: 'Berdasarkan kompleksitas fitur. Sebagai referensi nyata, paket All-In Exclusive Fashion Commerce (prototipe Nocturne Atelier) ditawarkan seharga Rp6.500.000 dengan sistem Pay Once.',
    actualUrl: '/jasa-pembuatan-website',
    urlLabel: '1slabs.my.id/jasa-pembuatan-website',
    screenshotUrl: '/images/playbook/showcase-ecommerce-nocturne.png',
    screenshotCaption: 'Tangkapan layar prototipe produk nyata 1sLabs: Nocturne Atelier Exclusive Fashion E-Commerce (Storefront, Katalog SKU, Size Guide, & Xendit Checkout).',
    marketingPriority: 'Tinggi (High Margin)',
    portfolioProof: [
      { name: 'Nocturne // Atelier Fashion Commerce', desc: 'Platform E-Commerce streetwear eksklusif dengan katalog filter, manajemen stok SKU, kalkulator ongkir, dan integrasi pembayaran Xendit (QRIS/VA/E-Wallet).', url: 'https://nocturne.1slabs.my.id' }
    ],
    overview: {
      explanation: 'Pembangunan platform E-Commerce mandiri (Direct-to-Consumer) yang dirancang sesuai identitas visual brand klien, dilengkapi halaman storefront, katalog dengan filter ketersediaan/ukuran/harga, halaman detail produk (PDP) dengan tabel panduan ukuran (Size Guide), keranjang belanja, perhitungan ongkos kirim, integrasi pembayaran otomatis (QRIS, Virtual Account Bank, E-Wallet), serta panel Admin CMS.',
      purpose: 'Memberikan kemandirian penuh bagi brand retail/fashion untuk menjual produk secara langsung kepada konsumen tanpa perang harga dengan kompetitor di marketplace.',
      availableFeatures: [
        'Editorial Homepage & Campaign Hero yang mengangkat gengsi brand',
        'Katalog produk dengan pencarian langsung (live search), filter kategori, ukuran, warna, dan pengurutan harga',
        'Halaman Detail Produk dengan galeri multi-foto, status stok per ukuran (In Stock / Limited / Sold Out), dan tabel Size Guide',
        'Keranjang belanja & Checkout terintegrasi kalkulasi berat pengiriman (gram ke kg) serta kode voucher diskon',
        'Integrasi Payment Gateway (seperti Xendit: QRIS, Virtual Account BCA/Mandiri/BNI/BRI, OVO/GoPay/DANA) atau verifikasi manual',
        'Akun Pelanggan (riwayat pesanan, resi pengiriman, wishlist) & Admin Panel CMS lengkap'
      ],
      customerBenefits: [
        'Menghemat potongan biaya admin marketplace yang kini mencapai 8% hingga 15% per produk terjual.',
        'Memiliki 100% data pelanggan (nama, email, nomor HP, riwayat belanja) untuk kebutuhan repeat order.',
        'Meningkatkan citra eksklusivitas brand (terutama untuk fashion, rilisan terbatas/limited drop, dan produk premium).'
      ],
      verificationNote: '1sLabs memiliki prototipe lengkap yang sudah dibangun beserta dokumen proposal interaktif untuk segmen ini (Nocturne Atelier — https://nocturne.1slabs.my.id).'
    },
    icp: {
      businessTypes: ['Brand Fashion Lokal, Streetwear & Apparel', 'Brand Hijab, Modest Wear & Batik Modern', 'Brand Sepatu, Tas & Aksesoris Kulit', 'Brand Skincare, Parfum & Kosmetik Lokal', 'Toko Hobi, Koleksi & Merchandise Resmi'],
      businessScale: 'Brand yang sudah memiliki penjualan rutin di Instagram/Shopee/Tokopedia dan memiliki ribuan pengikut aktif.',
      industries: ['Fashion & Apparel', 'Beauty & Personal Care', 'Retail & Consumer Goods'],
      customerCharacteristics: [
        'Memiliki identitas visual brand yang kuat dan fotografi produk yang bagus.',
        'Sering melakukan rilis koleksi baru (product drop) atau promo eksklusif.',
        'Mengeluhkan potongan biaya admin marketplace yang terus naik setiap tahun.'
      ],
      triggerConditions: [
        'Mengumumkan rilis koleksi baru di Instagram tetapi pemesanan masih diarahkan ke marketplace atau admin WA yang kewalahan saat jam rilis.',
        'Memakai platform web store berlangganan bulanan yang membatasi kustomisasi tampilan.'
      ]
    },
    painPoints: [
      {
        title: 'Potongan Komisi Marketplace Semakin Mencekik Margin Brand',
        description: 'Jika sebuah brand menjual ratusan potong pakaian per bulan di marketplace, potongan admin 10%+ bisa menghabiskan belasan juta rupiah setiap bulan.'
      },
      {
        title: 'Perang Harga dan Rekomendasi Produk Kompetitor di Halaman Toko',
        description: 'Di marketplace, tepat di bawah produk mereka sering muncul iklan produk tiruan yang lebih murah dari toko lain.'
      },
      {
        title: 'Kewalahan Rekap Stok Ukuran (S/M/L/XL) Saat Order Lewat WhatsApp',
        description: 'Saat rilis produk baru, admin WA sering double-booking stok ukuran yang sudah habis karena tidak ada sistem pengunci stok otomatis.'
      },
      {
        title: 'Biaya Sewa Platform Web Store Bulanan (Shopify dll.) dalam Dolar Mahal',
        description: 'Platform SaaS e-commerce luar negeri membebankan biaya bulanan dalam USD ditambah potongan transaksi.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Bangun Flagship Online Store eksklusif milik brand Anda sendiri dengan sistem Pay Once — tanpa potongan komisi marketplace dan tanpa sewa bulanan dalam Dolar.',
      narrativeStrategy: 'Gunakan pendekatan apresiasi visual brand mereka, lalu tunjukkan demo nyata Nocturne Atelier (nocturne.1slabs.my.id) agar pemilik brand langsung jatuh hati melihat kualitas desain storefront, fitur Size Guide, dan checkout QRIS/VA yang sudah siap.',
      valueToHighlight: [
        'Sistem Pay Once (hak milik penuh tanpa sewa bulanan SaaS)',
        'Manajemen stok per ukuran/varian (SKU) otomatis agar tidak terjadi pesanan ganda',
        'Mendukung pembayaran otomatis QRIS, Virtual Account Bank, dan E-Wallet serta voucher diskon',
        'Demo live siap dicoba langsung oleh pemilik brand (nocturne.1slabs.my.id)'
      ],
      claimsToAvoid: [
        'Jangan mengatakan "gratis biaya transaksi payment gateway" — jelaskan secara jujur bahwa 1sLabs tidak memungut komisi penjualan, namun penyedia payment gateway resmi (seperti Xendit/Midtrans) memiliki biaya per transaksi standar bank (atau bisa memakai opsi QRIS manual tanpa fee gateway).'
      ]
    },
    leadGen: {
      howToFind: [
        'Cari brand fashion, streetwear, sepatu, atau parfum lokal di Instagram yang memiliki >5.000 followers dan foto katalog berkualitas.',
        'Cek bio mereka: jika hanya berisi link Shopee/Tokopedia dan WhatsApp (belum punya official website .com/.id), mereka adalah target utama.'
      ],
      platforms: ['Instagram', 'TikTok Shop / Brand Directory', 'Event Pop-up Market (USS, Brightspot, Trademark Bandung)'],
      searchKeywords: [
        'Brand streetwear lokal Bandung',
        'Local brand sepatu kulit Indonesia',
        'Brand modest fashion & hijab eksklusif',
        'Parfum lokal artisan Indonesia'
      ],
      prospectCriteria: [
        'Produk memiliki nilai brand (bukan sekadar reseller barang komoditas murah).',
        'Rutin merilis artikel/koleksi baru dan punya basis pelanggan setia.'
      ],
      validationSteps: [
        'Periksa apakah mereka sudah memiliki official website sendiri.',
        'Lihat kisaran harga produk dan frekuensi rilis koleksi di feed Instagram mereka.'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Kirimkan pesan yang berbicara dalam bahasa pemilik brand (sebutkan kata seperti "koleksi terbaru", "brand identity", "flagship webstore", dan "direct-to-consumer").',
      conversationOpener: 'Puji estetika katalog atau artikel terbaru mereka, lalu tanyakan apakah mereka sudah berencana memiliki Official Webstore sendiri di luar marketplace.',
      discoveryQuestions: [
        'Saat ini untuk rilisan artikel terbaru, apakah transaksi sepenuhnya diarahkan ke marketplace/WA atau sudah ada rencana membangun Official Webstore sendiri Kak?',
        'Apakah potongan biaya admin marketplace saat ini cukup terasa terhadap margin penjualan bulanan brand?',
        'Bolehkah kami kirimkan link Live Prototype E-Commerce Fashion yang baru kami bangun di 1sLabs untuk bahan referensi tim?'
      ],
      solutionIntroduction: 'Bagikan tautan demo live Nocturne Atelier (https://nocturne.1slabs.my.id) dan jelaskan bahwa 1sLabs merancang Official E-Commerce Store lengkap dengan manajemen SKU ukuran, kalkulator ongkir, pembayaran QRIS/VA, dan Admin CMS dengan sistem sekali bayar.',
      followUpStrategy: 'Tanyakan pendapat mereka setelah membuka demo live tersebut, dan tawarkan untuk mengirimkan dokumen proposal interaktif yang merinci seluruh fitur dan estimasi investasinya.'
    },
    objections: [
      {
        objection: '"Pembeli Indonesia lebih suka belanja lewat Shopee/Tokopedia karena gratis ongkir."',
        response: 'Betul sekali Kak, marketplace tetap bagus untuk menjangkau pembeli baru. Namun Official Webstore sangat penting untuk pelanggan setia, rilisan eksklusif (limited drop), dan pemberian kode voucher khusus tanpa terpotong biaya admin marketplace 10%+. Di sistem kami juga tersedia fitur ambang gratis ongkir (free shipping threshold) dan voucher diskon yang bisa diatur sendiri.',
        rationale: 'Posisikan official webstore sebagai kanal margin tinggi dan penguat citra brand.'
      },
      {
        objection: '"Kalau pakai Shopify harus bayar bulanan terus, kalau di 1sLabs bagaimana?"',
        response: 'Di 1sLabs tidak ada biaya langganan platform bulanan Kak. Sistemnya Pay Once (sekali bayar untuk pengembangan), dan seluruh source code storefront serta panel admin menjadi milik brand Kakak sepenuhnya.',
        rationale: 'Bandingkan penghematan jangka panjang Pay Once terhadap biaya langganan bulanan.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Ajak pemilik brand untuk sesi demo singkat 20 menit via Google Meet di mana tim 1sLabs mendemonstrasikan alur belanja dan panel Admin CMS secara langsung.',
      requiredQualificationInfo: [
        'Nama Brand & Kategori Produk (Fashion, Skincare, dll.)',
        'Jumlah kira-kira SKU / artikel produk aktif',
        'Preferensi metode pembayaran (Integrasi Payment Gateway Xendit/Midtrans atau Transfer/QRIS Manual)',
        'Kebutuhan fitur khusus (Lookbook komunitas, hitung mundur rilis/drop countdown, voucher)'
      ],
      handoverProcedure: 'Sampaikan profil Instagram brand dan catatan fitur yang diminati kepada Owner / Technical Team, serta gunakan file proposal interaktif di product_1slabs/docs/proposal.html yang bisa disesuaikan nama kliennya.',
      closingStages: [
        'Presentasi Live Demo Storefront & Proposal Interaktif',
        'Penyesuaian fitur & kesepakatan nilai investasi',
        'Pembayaran termin awal & serah terima aset visual brand',
        'Pengembangan storefront, backend, & integrasi pembayaran',
        'UAT (uji transaksi), input katalog awal, dan peluncuran resmi'
      ]
    },
    materials: {
      whatsappTemplate: `Halo Kak / Tim [Nama Brand], selamat siang!\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs Digital Product Studio (1slabs.my.id). Kami mengikuti perkembangan koleksi [Nama Brand] di Instagram dan sangat mengapresiasi konsep visualnya.\n\nIzin bertanya Kak, apakah saat ini [Nama Brand] sudah memiliki rencana membangun Official Webstore mandiri di luar marketplace agar bebas dari potongan biaya admin platform dan memiliki database pembeli sendiri?\n\nKebetulan tim kami baru saja merancang prototipe platform E-Commerce eksklusif (lengkap dengan stok per ukuran/SKU, Size Guide, hitung ongkir otomatis, pembayaran QRIS/Virtual Account, dan CMS Admin) yang bisa dicoba langsung di: https://nocturne.1slabs.my.id\n\nSeluruh sistem dibangun dengan prinsip Pay Once (sekali bayar, tanpa biaya sewa bulanan). Apakah boleh saya kirimkan dokumen proposal interaktifnya untuk bahan pertimbangan tim [Nama Brand]?`,
      emailSubject: `Proposal Official E-Commerce Storefront & CMS (Pay Once) untuk [Nama Brand]`,
      emailTemplate: `Yth. Founder & Brand Director [Nama Brand],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Kami melihat karakter visual dan koleksi [Nama Brand] sangat layak memiliki Flagship Online Store resmi milik sendiri.\n\nBanyak brand lokal saat ini mulai membangun kanal Direct-to-Consumer (D2C) mandiri untuk menghindari potongan komisi marketplace yang terus meningkat serta membangun database pelanggan eksklusif.\n\n1sLabs menghadirkan solusi Custom E-Commerce Platform dengan sistem Pay Once (Sekali Bayar, Tanpa Langganan Bulanan):\n- Storefront eksklusif dengan kampanye hero, lookbook, dan countdown rilisan terbatas\n- Manajemen katalog & stok per ukuran/varian (SKU) secara real-time\n- Kalkulasi ongkos kirim otomatis, voucher promo, dan integrasi pembayaran QRIS / Virtual Account\n- Panel Admin CMS mandiri untuk mengelola produk, pesanan, dan pelanggan\n\nAnda dapat mencoba langsung Live Demo prototipe kami di: https://nocturne.1slabs.my.id\n\nBalas email ini atau hubungi kami di +62 851-5629-6580 untuk menjadwalkan sesi demo singkat bersama tim engineer kami.\n\nHormat kami,\n[Nama Anda] — 1sLabs`,
      instagramDmTemplate: `Halo Tim [Nama Brand]! Koleksi dan arah visual brand-nya berkelas banget.\n\nIzin tanya Kak, apakah [Nama Brand] sudah punya rencana rilis Official Webstore (.com/.id) sendiri supaya punya pengalaman belanja eksklusif dan bebas potongan komisi marketplace? Kami di 1sLabs (1slabs.my.id) punya live demo webstore streetwear yang baru kami bangun di nocturne.1slabs.my.id (sistem sekali bayar tanpa biaya bulanan). Boleh kami kirimkan link proposalnya ke WA/email tim Kak?`,
      socialCaptionTemplate: `Potongan biaya admin marketplace makin tinggi setiap bulan? Saatnya brand Anda punya Flagship Online Store sendiri!\n\n1sLabs merancang Custom E-Commerce Storefront & Admin CMS untuk brand fashion dan retail yang ingin naik kelas:\n- Katalog filter ukuran, warna, & ketersediaan stok SKU otomatis\n- Tabel Size Guide interaktif & galeri produk multi-angle\n- Checkout dengan kalkulasi ongkir, voucher promo, & pembayaran QRIS/Virtual Account\n- Prinsip Pay Once: Sekali bayar, 100% milik brand Anda tanpa sewa bulanan\n\nCoba live demonya atau konsultasikan brand Anda di: 1slabs.my.id/jasa-pembuatan-website`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: EXCLUSIVE CUSTOM E-COMMERCE PLATFORM (1sLABS)\n\n1. Cakupan Sistem: Storefront E-Commerce Responsif, Katalog & Filter Multi-Varian (SKU), Halaman Detail Produk & Size Guide, Keranjang & Kalkulasi Ongkir, Integrasi Pembayaran (QRIS/VA/E-Wallet), Portal Akun Pelanggan, dan Panel Admin CMS.\n2. Referensi Prototipe Live: https://nocturne.1slabs.my.id\n3. Skema Kepemilikan: Pay Once (100% Source Code & Database milik Brand, tanpa biaya sewa bulanan).\n4. Paket Investasi Referensi: Mulai Rp3.000.000 – Rp6.500.000 (All-In Package sesuai spesifikasi kustomisasi).`
    }
  },
  {
    id: 'custom-web-app',
    name: 'Custom Web Application & Platform Digital Startup',
    category: 'Custom Software & Sistem',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Pengembangan aplikasi berbasis web kustom (SaaS, MVP Startup, portal layanan publik, sistem booking, dan platform komunitas) dengan arsitektur modern dan scalable.',
    primaryBenefit: 'Mewujudkan ide produk digital atau sistem layanan unik menjadi aplikasi web siap pakai dengan kepemilikan intelektual (source code) 100% di tangan klien.',
    targetCustomerSummary: 'Founder startup (MVP), perusahaan layanan digital, penyelenggara event/komunitas, dan institusi.',
    indicativePrice: 'Mulai dari Rp3.000.000 (Pay Once)',
    priceNote: 'Disesuaikan dengan jumlah modul, peran pengguna (role), dan integrasi API pihak ketiga.',
    actualUrl: '/software-development',
    urlLabel: '1slabs.my.id/software-development',
    screenshotUrl: '/images/playbook/service-custom-software.png',
    screenshotCaption: 'Halaman layanan Custom Software Development 1sLabs (/software-development).',
    marketingPriority: 'Tinggi (High Margin)',
    portfolioProof: [
      { name: 'Saffix.id', desc: 'Fullstack web application dengan RESTful API scalable dan panel admin interaktif.', url: 'https://saffix.id' },
      { name: 'BlastFlow SaaS Prototype', desc: 'Prototipe platform manajemen kampanye multi-role (Client, Provider, Admin).', url: 'https://blastflow.1slabs.my.id/' },
      { name: 'KampEase / Unicamp', desc: 'Platform navigasi kampus dan informasi titik penting (POI) berbasis web.', url: 'https://github.com/dzikriii24/KampEase' }
    ],
    overview: {
      explanation: 'Layanan rekayasa perangkat lunak berbasis web (Custom Web Application) dari tahap perancangan arsitektur database, pengembangan backend RESTful API, hingga antarmuka pengguna (frontend) interaktif menggunakan teknologi modern (React, Next.js, TypeScript, Node.js Express, PHP/Laravel, Python, PostgreSQL, MySQL).',
      purpose: 'Membantu startup membangun Minimum Viable Product (MVP) yang siap diuji ke pasar, atau membantu bisnis meluncurkan portal layanan digital bagi pelanggan mereka.',
      availableFeatures: [
        'Autentikasi pengguna & Role-Based Access Control (Multi-role: User, Mitra/Vendor, Admin)',
        'Arsitektur RESTful API terstruktur dengan database relasional (PostgreSQL / MySQL)',
        'Integrasi layanan pihak ketiga (Payment Gateway, peta OpenStreetMap/Google Maps, email notifikasi)',
        'Panel Admin lengkap untuk memantau pengguna, transaksi, dan konten',
        'Pengujian User Acceptance Testing (UAT), pelatihan penggunaan, dan dokumentasi teknis'
      ],
      customerBenefits: [
        'Kepemilikan penuh atas kekayaan intelektual (IP) dan source code — sangat penting bagi startup yang ingin mencari pendanaan atau investor.',
        'Arsitektur modular yang mudah dikembangkan (scale-up) seiring bertambahnya pengguna.',
        'Komunikasi langsung dengan tim engineer tanpa birokrasi agensi yang berbelit-belit.'
      ],
      verificationNote: 'Terverifikasi aktif di /software-development dengan berbagai bukti portofolio aplikasi web fullstack.'
    },
    icp: {
      businessTypes: ['Early-Stage Startup & Inkubator Bisnis', 'Perusahaan Layanan Penyewaan / Booking Online', 'Biro Perjalanan Wisata & Agen Umrah/Travel', 'Platform Edukasi Online (EdTech) & Lembaga Pelatihan', 'Komunitas Profesi & Asosiasi'],
      businessScale: 'Startup tahap ide/MVP hingga perusahaan menengah yang ingin meluncurkan produk digital baru.',
      industries: ['Teknologi & Startup', 'Pariwisata & Hospitality', 'Pendidikan', 'Olahraga & Hiburan'],
      customerCharacteristics: [
        'Memiliki konsep alur bisnis yang jelas namun belum memiliki tim CTO/developer internal.',
        'Membutuhkan partner teknis yang bisa menerjemahkan alur bisnis menjadi aplikasi yang berfungsi nyata.'
      ],
      triggerConditions: [
        'Founder sedang mencari software house atau technical partner untuk membangun MVP.',
        'Bisnis jasa sudah terlalu besar jika hanya dikelola lewat formulir Google Form dan chat manual.'
      ]
    },
    painPoints: [
      {
        title: 'Biaya Rekrut Tim Developer In-House Sangat Mahal bagi Startup Baru',
        description: 'Merekrut 2–3 programmer tetap membutuhkan biaya puluhan juta per bulan sebelum produk menghasilkan pendapatan.'
      },
      {
        title: 'Kesulitan Menerjemahkan Ide Bisnis Menjadi Spesifikasi Teknis',
        description: 'Banyak founder non-teknis bingung menentukan fitur mana yang harus dibangun lebih dulu agar biaya tidak membengkak.'
      },
      {
        title: 'Takut Kode Aplikasi Berantakan dan Tidak Bisa Dikembangkan Lagi',
        description: 'Sering terjadi proyek freelance murah berhenti di tengah jalan atau kodenya sulit dilanjutkan oleh developer lain.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Bangun MVP atau Web Application Anda bersama tim engineer 1sLabs dengan arsitektur modern, tahapan milestone transparan, dan 100% kepemilikan source code.',
      narrativeStrategy: 'Ajak calon klien memulai dari sesi pemetaan alur (Business Process Mapping) gratis agar mereka merasa terbantu merumuskan fitur inti (MVP) yang paling efisien biayanya.',
      valueToHighlight: [
        'Full IP & Source Code Ownership (100% milik klien)',
        'Tech stack standar industri (React, TypeScript, Node.js, Laravel, PostgreSQL/MySQL)',
        'Pengembangan bertahap (iterative development) dengan laporan progres berkala',
        'Sudah termasuk garansi perbaikan bug pasca-rilis dan sesi pelatihan'
      ],
      claimsToAvoid: [
        'Jangan menyanggupi pembuatan aplikasi mobile native iOS/Android App Store secara sepihak tanpa konfirmasi teknis, karena fokus utama yang terverifikasi di 1sLabs adalah Web & Progressive Web Application (PWA).'
      ]
    },
    leadGen: {
      howToFind: [
        'Pantau komunitas startup, inkubator kampus, LinkedIn founder, atau grup bisnis yang mencari partner developer/CTO.',
        'Cari bisnis layanan (seperti booking venue, travel, atau lembaga kursus) yang proses pendaftarannya masih memakai Google Form.'
      ],
      platforms: ['LinkedIn', 'Komunitas Startup & Inkubator', 'Google Search', 'Event Pitching & Networking'],
      searchKeywords: [
        'Biro perjalanan wisata & travel Bandung',
        'Penyewaan lapangan futsal / badminton / mini soccer',
        'Lembaga pelatihan & sertifikasi profesi',
        'Founder startup Indonesia LinkedIn'
      ],
      prospectCriteria: [
        'Memiliki kebutuhan alur interaksi pengguna (login, booking, dashboard, atau transaksi).',
        'Memiliki anggaran pengembangan software (>Rp3.000.000).'
      ],
      validationSteps: [
        'Pelajari proses layanan mereka saat ini: apakah pelanggan mereka harus mengisi form manual dan menunggu konfirmasi lama?',
        'Identifikasi 1–2 proses yang bisa diotomatisasi lewat aplikasi web.'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Gunakan pendekatan sebagai Technology Partner yang siap berdiskusi memetakan arsitektur dan estimasi biaya tanpa ikatan komitmen di awal.',
      conversationOpener: 'Perkenalkan 1sLabs sebagai tim engineering yang membantu bisnis dan startup membangun aplikasi web kustom.',
      discoveryQuestions: [
        'Untuk pengembangan platform digital yang sedang direncanakan, apakah saat ini sudah memiliki dokumen alur fitur (BRD/PRD) atau masih berupa konsep ide?',
        'Siapa saja peran pengguna (user roles) yang nantinya akan mengakses aplikasi tersebut (misalnya pelanggan, mitra, dan admin)?',
        'Apakah ada target waktu peluncuran (launch timeline) tertentu yang ingin dikejar?'
      ],
      solutionIntroduction: 'Jelaskan metode kerja 5 tahap 1sLabs (Process Mapping, Architecture Design, Iterative Development, UAT, dan Handover) yang menjamin proyek terukur dan kode sumber dimiliki penuh oleh klien.',
      followUpStrategy: 'Undang mereka ke sesi konsultasi teknis gratis via Google Meet (1slabs.my.id/schedule) untuk membedah fitur inti yang paling prioritas dibangun pada tahap pertama.'
    },
    objections: [
      {
        objection: '"Kami belum tahu detail teknisnya, takut biayanya membengkak."',
        response: 'Wajar sekali Pak/Bu. Justru di tahap awal, tim engineer 1sLabs akan membantu memetakan fitur menjadi skala prioritas (MVP) secara gratis dalam sesi konsultasi. Dengan begitu, Bapak/Ibu bisa membangun fitur inti yang paling penting dulu sesuai anggaran yang nyaman, baru dikembangkan bertahap.',
        rationale: 'Konsep MVP menurunkan hambatan harga dan membangun kepercayaan bahwa 1sLabs peduli pada efisiensi budget klien.'
      },
      {
        objection: '"Bagaimana dengan kerahasiaan ide bisnis kami?"',
        response: '1sLabs menjamin penuh kerahasiaan ide, dokumen alur bisnis, dan data klien (NDA). Seluruh hak cipta dan source code yang dibangun diserahkan 100% kepada pihak Bapak/Ibu.',
        rationale: 'Tegaskan jaminan NDA yang juga sudah tercantum resmi di halaman kontak 1sLabs.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Arahkan prospek untuk menjadwalkan sesi Discovery Meeting 30 menit bersama Technical Lead 1sLabs melalui https://1slabs.my.id/schedule.',
      requiredQualificationInfo: [
        'Deskripsi singkat konsep aplikasi dan masalah yang ingin diselesaikan',
        'Daftar peran pengguna (user roles) dan fitur utama yang dibayangkan',
        'Kebutuhan integrasi eksternal (Payment Gateway, WhatsApp, Maps, dll.)',
        'Rentang anggaran (budget range) dan target waktu rilis'
      ],
      handoverProcedure: 'Wajib dijadwalkan meeting atau diteruskan langsung ke Owner / Technical Lead karena penentuan harga Custom Web Application memerlukan analisis kompleksitas modul.',
      closingStages: [
        'Discovery Meeting & pemetaan spesifikasi fitur (Scope of Work)',
        'Penyusunan Proposal Teknis, Timeline Milestone, & Quotation',
        'Penandatanganan kesepakatan kerja & pembayaran termin 1',
        'Desain UI/UX, pengembangan iteratif & demo progres berkala',
        'UAT bersama klien, deployment ke server, pelatihan, & serah terima penuh'
      ]
    },
    materials: {
      whatsappTemplate: `Selamat siang Bapak/Ibu [Nama Prospek].\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id), tim software engineering & pengembangan aplikasi web.\n\nKami melihat [Nama Bisnis/Institusi] memiliki layanan [Sebutkan Layanan] yang berkembang pesat. Izin bertanya Bapak/Ibu, apakah saat ini sudah ada rencana untuk mendigitalisasi alur pendaftaran/layanan pelanggan ke dalam satu platform Web Application terpadu milik sendiri?\n\nDi 1sLabs kami membantu pembangunan Custom Web Application (mulai dari portal booking, platform member, hingga MVP startup) dengan sistem Pay Once — 100% kepemilikan source code di tangan Anda tanpa biaya lisensi bulanan.\n\nJika Bapak/Ibu berkenan, kami menyediakan sesi konsultasi pemetaan alur sistem & estimasi biaya secara gratis. Apakah boleh saya kirimkan informasi portofolio kami?`,
      emailSubject: `Kemitraan Pengembangan Custom Web Application & Sistem Digital — 1sLabs`,
      emailTemplate: `Yth. Bapak/Ibu [Nama Prospek],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Kami adalah tim rekayasa perangkat lunak yang berfokus pada pengembangan Custom Web Application menggunakan stack teknologi modern (React, Next.js, TypeScript, Node.js, Laravel, PostgreSQL/MySQL).\n\nApabila organisasi Anda sedang merencanakan pembangunan platform digital baru, portal layanan pelanggan, atau MVP produk teknologi, 1sLabs siap menjadi partner teknis Anda dengan keunggulan:\n1. 100% Full Source Code & IP Ownership (Prinsip Pay Once tanpa biaya sewa lisensi bulanan).\n2. Pemetaan alur proses bisnis & arsitektur database yang scalable.\n3. Pengerjaan transparan berbasis milestone disertai User Acceptance Testing (UAT) dan pelatihan tim.\n\nAnda dapat melihat detail layanan dan portofolio kami di https://1slabs.my.id/software-development atau langsung menjadwalkan diskusi teknis gratis di https://1slabs.my.id/schedule.\n\nHormat kami,\n[Nama Anda] — 1sLabs\nWhatsApp: +62 851-5629-6580`,
      instagramDmTemplate: `Halo Kak / Tim [Nama Bisnis]! Salam kenal dari 1sLabs (1slabs.my.id).\n\nKalau [Nama Bisnis] sedang berencana membangun platform Web Application kustom (seperti sistem booking online, portal member, atau aplikasi layanan digital) dengan kepemilikan source code 100% tanpa biaya langganan bulanan, tim engineer 1sLabs siap bantu dari tahap konsultasi arsitektur sampai rilis. Boleh kami kirimkan portofolio singkatnya Kak?`,
      socialCaptionTemplate: `Punya ide platform digital atau butuh aplikasi web khusus yang sesuai 100% dengan alur bisnis Anda?\n\nJangan paksakan bisnis Anda mengikuti software pasaran yang kaku.\n\nBangun Custom Web Application bersama tim engineer 1sLabs:\n- Dirancang dari nol sesuai alur kerja & kebutuhan pengguna Anda\n- Stack modern (React, Next.js, TypeScript, Node.js, Laravel, PostgreSQL/MySQL)\n- Prinsip Pay Once: 100% Source Code menjadi aset milik Anda tanpa biaya sewa bulanan\n\nJadwalkan sesi konsultasi arsitektur & estimasi biaya gratis di: 1slabs.my.id/software-development`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: CUSTOM WEB APPLICATION DEVELOPMENT (1sLABS)\n\n1. Solusi: Rekayasa aplikasi berbasis web kustom untuk [Nama Klien] sesuai alur operasional dan kebutuhan pengguna.\n2. Tahapan Pengerjaan: (01) Business Process Mapping -> (02) Database & Architecture Design -> (03) Iterative Development -> (04) User Acceptance Testing (UAT) -> (05) Training & Deployment.\n3. Hak Kepemilikan: 100% Source Code, Database, dan Aset Digital diserahkan penuh (Pay Once).\n4. Estimasi Investasi: Mulai dari Rp3.000.000 (disesuaikan dengan cakupan modul hasil sesi Discovery).`
    }
  },
  {
    id: 'pos-inventory-erp',
    name: 'Sistem Informasi Operasional, Kasir (POS) & Manajemen Inventori',
    category: 'Custom Software & Sistem',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Sistem manajemen operasional internal mencakup Point of Sale (POS) multi-cabang, kontrol stok gudang, pelacakan pesanan/lapangan, manajemen akses karyawan (RBAC), dan laporan keuangan PDF/Excel.',
    primaryBenefit: 'Menghentikan kebocoran stok dan kesalahan rekap manual dengan sistem operasional milik sendiri yang bebas biaya lisensi per akun karyawan atau per cabang.',
    targetCustomerSummary: 'Distributor, toko ritel/grosir, bisnis multi-cabang, jaringan laundry/F&B, gudang logistik, dan instansi.',
    indicativePrice: 'Mulai dari Rp3.000.000 (Pay Once — Bebas Jumlah User & Cabang)',
    priceNote: 'Investasi sekali bayar. Klien bebas menambah akun staf, kasir, atau cabang tanpa biaya langganan per user.',
    actualUrl: '/software-development',
    urlLabel: '1slabs.my.id/software-development',
    screenshotUrl: '/images/playbook/home-services-grid.png',
    screenshotCaption: 'Katalog layanan rekayasa software dan sistem operasional bisnis pada beranda 1sLabs.',
    marketingPriority: 'Sangat Tinggi (High Demand)',
    portfolioProof: [
      { name: 'DPD RI Enterprise Systems', desc: 'Platform web terpadu untuk pencatatan inventaris gudang dan pemantauan harian petugas lapangan di DPD RI Jawa Barat.' },
      { name: 'Smart POS System', desc: 'Sistem kasir ritel, kontrol stok barang, dan penyusunan laporan laba.', url: 'https://github.com/dzikriii24/supermarketGUI' },
      { name: 'Smart Laundry App', desc: 'Aplikasi manajemen operasional laundry untuk status pesanan, progres pencucian, dan histori pelanggan.', url: 'https://github.com/dzikriii24/SpringBoot' }
    ],
    overview: {
      explanation: 'Pembangunan sistem informasi manajemen operasional berbasis web yang menggantikan pencatatan buku/spreadsheet manual maupun software SaaS berlangganan mahal. Mencakup modul Kasir (POS), Manajemen Gudang & Stok Masuk/Keluar, Pelacakan Status Pekerjaan/Pengiriman, Manajemen Hak Akses Staf (RBAC), hingga ekspor laporan otomatis.',
      purpose: 'Memberikan kendali penuh dan transparansi data operasional harian kepada pemilik bisnis tanpa membebani pengeluaran rutin bulanan.',
      availableFeatures: [
        'Modul Kasir / Point of Sale (POS) dan pencatatan transaksi harian',
        'Manajemen Inventori & Gudang (stok masuk, stok keluar, peringatan stok menipis/low-stock alert)',
        'Role-Based Access Control (RBAC): pembatasan hak akses antara Kasir, Staf Gudang, Supervisor, dan Owner',
        'Ekspor laporan penjualan, stok, dan laba-rugi ke format PDF, Excel, atau CSV',
        'Dukungan integrasi perangkat keras standar (Printer Struk Thermal, Barcode Scanner) & notifikasi WhatsApp'
      ],
      customerBenefits: [
        'Bebas biaya lisensi per user/karyawan dan bebas biaya per cabang selamanya (Pay Once).',
        'Alur sistem mengikuti 100% SOP unik perusahaan, bukan memaksa karyawan mengikuti aplikasi pasaran yang kaku.',
        'Meminimalkan risiko kecurangan (fraud) atau selisih stok barang di gudang dan kasir.'
      ],
      verificationNote: 'Terverifikasi aktif di /software-development dan didukung rekam jejak proyek nyata seperti DPD RI Enterprise Systems, Smart POS, dan Smart Laundry.'
    },
    icp: {
      businessTypes: ['Distributor & Grosir Barang (FMCG, Bahan Bangunan, Sparepart)', 'Jaringan Retail, Minimarket Lokal & Toko Elektronik', 'Bisnis Jasa Berbasis Status Proses (Laundry, Bengkel, Servis Elektronik, Percetakan)', 'Gudang Logistik & Perusahaan dengan Petugas Lapangan', 'Instansi Pemerintah, Kampus & Lembaga Sosial'],
      businessScale: 'Bisnis dengan >3 staf operasional atau memiliki gudang/cabang yang membutuhkan kontrol transaksi dan stok harian.',
      industries: ['Retail & Perdagangan', 'Distribusi & Logistik', 'Jasa Operasional', 'Pemerintahan & Institusi'],
      customerCharacteristics: [
        'Mengalami kesulitan mencocokkan jumlah stok fisik di gudang dengan catatan penjualan.',
        'Merasa keberatan membayar biaya langganan aplikasi POS/ERP pasaran yang dihitung per outlet atau per akun staf setiap bulan.'
      ],
      triggerConditions: [
        'Bisnis baru membuka cabang baru dan kesulitan memantau stok/omset dari jarak jauh.',
        'Terjadi selisih stok atau keterlambatan rekap laporan akhir bulan karena masih memakai Excel manual.'
      ]
    },
    painPoints: [
      {
        title: 'Biaya Langganan Aplikasi POS/ERP Pasaran Membengkak Saat Tambah Cabang/Staf',
        description: 'Aplikasi SaaS kasir/inventori biasanya memungut Rp200rb–Rp500rb per cabang/bulan; jika punya 5 cabang, biaya sewanya mencapai belasan hingga puluhan juta per tahun.'
      },
      {
        title: 'Software Jadi Terlalu Kaku dan Tidak Sesuai SOP Lapangan',
        description: 'Banyak bisnis memiliki aturan harga grosir bertingkat, sistem titip jual, atau alur produksi khusus yang tidak ada di aplikasi kasir standar.'
      },
      {
        title: 'Stok Fisik Sering Selisih dengan Catatan Excel / Buku',
        description: 'Pencatatan manual rawan lupa dicatat atau salah ketik rumus, sehingga barang habis baru ketahuan saat pembeli memesan.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Hentikan biaya sewa aplikasi per cabang/per staf! Bangun Sistem Kasir (POS) & Inventori Gudang yang disesuaikan 100% dengan SOP bisnis Anda — cukup sekali bayar untuk seluruh cabang.',
      narrativeStrategy: 'Ajak pemilik bisnis menghitung berapa biaya langganan software tahunan yang mereka keluarkan (atau berapa kerugian akibat selisih stok), lalu bandingkan dengan solusi Pay Once 1sLabs yang bebas batasan jumlah user.',
      valueToHighlight: [
        'Investasi Sekali Bayar (Pay Once) — Bebas tambah akun karyawan dan cabang tanpa biaya tambahan per user',
        'Disesuaikan 100% dengan SOP unik bisnis (harga bertingkat, alur gudang, status pengerjaan)',
        'Laporan otomatis siap unduh ke PDF & Excel kapan saja',
        'Dilengkapi pelatihan penggunaan untuk operator dan admin'
      ],
      claimsToAvoid: [
        'Jangan menjanjikan harga Rp3.000.000 untuk sistem ERP skala pabrik raksasa yang memiliki puluhan modul akuntansi pajak rumit; gunakan frasa "mulai dari Rp3.000.000 sesuai modul yang dibutuhkan".'
      ]
    },
    leadGen: {
      howToFind: [
        'Cari distributor, supplier, grosir, percetakan, bengkel besar, atau jaringan laundry/retail di Google Maps dan direktori bisnis lokal.',
        'Gunakan Lead Discovery Dashboard 1sLabs (/admin?tab=marketing-discovery) untuk memfilter kategori perdagangan, distribusi, dan jasa.'
      ],
      platforms: ['Google Maps', 'Google Search', 'LinkedIn', 'Komunitas Pengusaha / Hipmi / Kadin', '1sLabs Lead Discovery Dashboard'],
      searchKeywords: [
        'Distributor sembako / FMCG Bandung',
        'Grosir bahan bangunan & teknik',
        'Percetakan offset & digital printing',
        'Bengkel mobil & sparepart',
        'Jaringan laundry kiloan & dry clean'
      ],
      prospectCriteria: [
        'Memiliki aktivitas keluar-masuk barang (inventori) atau antrean pesanan harian.',
        'Memiliki beberapa staf admin/kasir/gudang.'
      ],
      validationSteps: [
        'Cek skala operasional mereka dari foto gudang/toko di Google Maps.',
        'Identifikasi modul apa yang paling relevan (apakah kontrol stok gudang, kasir multi-cabang, atau pelacakan status pengerjaan).'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Sentuh langsung isu efisiensi operasional (kontrol stok gudang, rekap transaksi cabang, atau penghematan biaya langganan software bulanan).',
      conversationOpener: 'Perkenalkan 1sLabs dan tanyakan bagaimana pengelolaan pencatatan stok/transaksi harian di tempat mereka saat ini.',
      discoveryQuestions: [
        'Saat ini untuk pencatatan stok keluar-masuk barang dan transaksi harian, apakah sudah menggunakan sistem aplikasi terpusat atau masih direkap menggunakan Excel/manual Pak/Bu?',
        'Apakah ada alur SOP khusus di tempat Bapak/Ibu (seperti harga grosir khusus atau pelacakan status pesanan) yang belum terakomodasi oleh aplikasi kasir biasa?',
        'Berapa banyak staf atau cabang yang nantinya perlu mengakses sistem tersebut?'
      ],
      solutionIntroduction: 'Perkenalkan layanan Custom Operational System (POS / Inventori) 1sLabs yang dirancang mengikuti SOP mereka dengan sistem Pay Once (bebas jumlah akun karyawan tanpa biaya sewa bulanan per user).',
      followUpStrategy: 'Kirimkan studi kasus singkat bagaimana 1sLabs membangun sistem inventaris gudang & pemantauan petugas lapangan (seperti pada proyek DPD RI Jabar atau Smart POS) untuk memberikan gambaran nyata.'
    },
    objections: [
      {
        objection: '"Kami sudah terbiasa pakai Excel, karyawan takut bingung kalau ganti sistem."',
        response: 'Kami sangat memahami hal tersebut Pak/Bu. Karena sistem ini dibuat secara custom mengikuti kebiasaan kerja di tempat Bapak/Ibu, tampilannya kami buat sesederhana mungkin dalam Bahasa Indonesia, ditambah fitur ekspor-impor Excel dan sesi pelatihan langsung untuk staf operator sampai lancar.',
        rationale: 'Hilangkan ketakutan adaptasi staf dengan desain yang ramah pengguna dan pelatihan langsung.'
      },
      {
        objection: '"Lebih murah langganan aplikasi kasir yang Rp150 ribu per bulan."',
        response: 'Untuk 1 toko kecil dengan alur standar memang bisa Pak/Bu. Namun ketika bisnis Bapak/Ibu butuh fitur sesuai SOP sendiri atau memiliki beberapa staf dan cabang, biaya langganan bulanan per outlet dalam 1–2 tahun justru jauh lebih mahal, dan datanya tidak pernah menjadi hak milik Bapak/Ibu. Di 1sLabs, cukup sekali bayar dan bebas digunakan untuk berapa pun jumlah karyawan.',
        rationale: 'Tunjukkan perbandingan Total Cost of Ownership (TCO) dalam jangka menengah.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Ajak pemilik/manajer operasional untuk diskusi 20 menit via Google Meet atau WhatsApp guna menceritakan alur pencatatan mereka saat ini (dari barang masuk sampai laporan keuangan).',
      requiredQualificationInfo: [
        'Jenis bisnis & alur operasional utama (Gudang, Kasir, Produksi, atau Jasa)',
        'Modul yang dibutuhkan (Stok, POS, Piutang/Invoice, Laporan, Absensi/Petugas)',
        'Jumlah cabang dan staf pengguna',
        'Kebutuhan integrasi alat (Printer struk, scanner barcode)'
      ],
      handoverProcedure: 'Catat alur SOP prospek dan teruskan ke Technical Lead 1sLabs untuk disusun rincian modul beserta estimasi biayanya.',
      closingStages: [
        'Pemetaan SOP & masalah operasional saat ini',
        'Pengiriman proposal rincian modul & investasi Pay Once',
        'Pembayaran DP & perancangan skema database',
        'Pengembangan modul & uji coba (UAT) bersama staf klien',
        'Pelatihan staf, migrasi data awal, dan go-live'
      ]
    },
    materials: {
      whatsappTemplate: `Selamat siang Bapak/Ibu Pimpinan [Nama Bisnis].\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id), tim pengembang sistem informasi operasional & aplikasi bisnis.\n\nKami melihat aktivitas operasional [Nama Bisnis] di bidang [Bidang Usaha] cukup padat. Izin bertanya Bapak/Ibu, apakah saat ini pengelolaan stok barang, transaksi kasir, dan laporan bulanan sudah menggunakan sistem aplikasi terpusat, atau masih direkap secara manual/Excel?\n\nDi 1sLabs, kami membantu bisnis membangun Sistem Informasi Operasional (POS, Inventori Gudang, & Laporan Real-Time) yang disesuaikan 100% dengan SOP perusahaan Anda — menggunakan sistem Pay Once (sekali bayar, bebas digunakan oleh seluruh staf dan cabang tanpa biaya langganan per user).\n\nJika berkenan, bolehkah saya mengirimkan ringkasan fitur dan portofolio sistem yang pernah kami bangun? Terima kasih.`,
      emailSubject: `Solusi Sistem Informasi Inventori & POS Custom (Tanpa Biaya Bulanan Per User) — [Nama Bisnis]`,
      emailTemplate: `Yth. Bapak/Ibu Manajemen Operasional [Nama Bisnis],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Banyak bisnis distribusi, ritel, dan jasa yang sedang berkembang menghadapi kendala yang sama: pencatatan Excel manual yang rawan selisih stok, atau biaya sewa software SaaS bulanan yang semakin mahal ketika jumlah cabang dan staf bertambah.\n\n1sLabs menawarkan pengembangan Custom Business & Inventory Software dengan keunggulan:\n- Disesuaikan 100% dengan SOP unik perusahaan Anda (bukan software pasaran yang kaku)\n- Prinsip Pay Once (Mulai dari Rp3.000.000): Bebas batasan jumlah akun karyawan maupun cabang tanpa biaya lisensi bulanan\n- Pembagian hak akses staf yang aman (RBAC) serta laporan otomatis (PDF/Excel)\n- Sudah mencakup pelatihan staf operator dan garansi pemeliharaan\n\nPelajari lebih lanjut di https://1slabs.my.id/software-development atau jadwalkan sesi konsultasi alur sistem gratis di https://1slabs.my.id/schedule.\n\nHormat kami,\n[Nama Anda] — 1sLabs\nWhatsApp: +62 851-5629-6580`,
      instagramDmTemplate: `Halo Kak / Tim [Nama Bisnis]! Salam kenal dari 1sLabs (1slabs.my.id).\n\nKalau operasional [Nama Bisnis] butuh sistem pencatatan kasir (POS), kontrol stok gudang, atau pelacakan status pesanan pelanggan yang dibuat khusus mengikuti SOP bisnis Kakak (tanpa harus bayar biaya langganan bulanan per karyawan), tim engineer 1sLabs siap bantu. Boleh kami kirimkan info singkatnya ke WhatsApp Kak?`,
      socialCaptionTemplate: `Stok gudang sering selisih dengan catatan Excel? Atau keberatan bayar langganan aplikasi kasir yang dihitung per cabang setiap bulan?\n\nBeralih ke Custom Operational & POS System dari 1sLabs:\n- Alur aplikasi mengikuti 100% SOP bisnis Anda\n- Kontrol stok gudang, transaksi kasir, & hak akses karyawan (RBAC)\n- Ekspor laporan keuangan & inventori instan ke PDF/Excel\n- Prinsip Pay Once: Sekali bayar, bebas jumlah akun karyawan tanpa sewa bulanan!\n\nKonsultasikan alur bisnis Anda secara gratis di: 1slabs.my.id/software-development`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: SISTEM INFORMASI OPERASIONAL & POS CUSTOM (1sLABS)\n\n1. Cakupan Modul: Manajemen Inventori & Gudang, Point of Sale (POS) / Transaksi, Role-Based Access Control (RBAC) Karyawan, dan Laporan Ekspor PDF/Excel.\n2. Keunggulan Utama: 100% mengikuti SOP [Nama Klien], bebas batasan jumlah user/staf, dan sistem Pay Once (tanpa biaya sewa lisensi bulanan).\n3. Estimasi Investasi: Mulai dari Rp3.000.000 (termasuk sesi pelatihan staf & dokumentasi).`
    }
  },
  {
    id: 'business-dashboard',
    name: 'Dashboard Bisnis, Analitik Eksekutif & Pelaporan Real-Time',
    category: 'Custom Software & Sistem',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Pembuatan dashboard visualisasi data interaktif untuk memantau KPI penjualan, performa cabang, pergerakan stok, aktivitas petugas lapangan, dan analitik pengunjung web dalam satu layar.',
    primaryBenefit: 'Mempercepat pengambilan keputusan pemilik bisnis melalui grafik dan ringkasan angka real-time tanpa harus menunggu rekap laporan manual akhir bulan.',
    targetCustomerSummary: 'Owner bisnis multi-cabang, direktur operasional, manajer pemasaran, dan pimpinan institusi.',
    indicativePrice: 'Mulai dari Rp3.000.000 (Pay Once / Modul Terintegrasi)',
    priceNote: 'Dapat dibangun sebagai aplikasi mandiri yang membaca database perusahaan, atau sebagai bagian dari pembuatan Website / Custom Software.',
    actualUrl: '/software-development',
    urlLabel: '1slabs.my.id/software-development',
    screenshotUrl: '/images/playbook/portal-analytics.png',
    screenshotCaption: 'Tangkapan layar aktual modul Statistik & Analitik Kunjungan Website di dalam Customer Portal 1sLabs (/portal).',
    marketingPriority: 'Tinggi (High Margin)',
    portfolioProof: [
      { name: '1sLabs First-Party Web Analytics', desc: 'Dashboard analitik kunjungan halaman, pengunjung unik, CTR klik tombol, dan grafik tren harian di Customer Portal 1sLabs.' },
      { name: 'DPD RI Field Monitoring Dashboard', desc: 'Dashboard pemantauan harian petugas lapangan dan rekapitulasi inventaris.' },
      { name: 'Tanduria Smart Agriculture Dashboard', desc: 'Visualisasi data sensor lingkungan dan analitik jadwal tanam real-time menggunakan Chart.js.', url: 'https://github.com/dzikriii24/tanduria' }
    ],
    overview: {
      explanation: 'Layanan pembuatan Executive & Operational Dashboard berbasis web yang mengubah kumpulan data transaksi, spreadsheet, atau database operasional menjadi kartu indikator kinerja (KPI cards), grafik tren, tabel peringkat, dan laporan yang mudah dibaca oleh manajemen.',
      purpose: 'Menghilangkan kebutaan data (data blindness) sehingga pimpinan perusahaan dapat melihat kesehatan bisnisnya kapan saja dari laptop maupun smartphone.',
      availableFeatures: [
        'Kartu ringkasan KPI utama (omset harian/bulanan, jumlah transaksi, stok kritis, performa tim)',
        'Grafik interaktif tren waktu (harian, mingguan, bulanan) dan perbandingan antar-cabang/kategori',
        'Filter rentang tanggal dinamis dan fitur unduh laporan sekali klik (PDF / Excel / CSV)',
        'Pelacakan trafik dan konversi tombol website (menggunakan 1sLabs Analytics Tracker)',
        'Akses aman berbasis akun manajemen (RBAC)'
      ],
      customerBenefits: [
        'Menghemat waktu berjam-jam staf admin yang biasanya habis untuk menggabungkan banyak file Excel setiap minggu.',
        'Mendeteksi penurunan penjualan atau pembengkakan biaya lebih cepat sebelum terlambat.',
        'Tampilan bersih, modern, dan mudah dipahami oleh eksekutif non-teknis.'
      ],
      verificationNote: 'Tersedia aktif sebagai bagian dari layanan Custom Software (/software-development) dan Web Development (/jasa-pembuatan-website).'
    },
    icp: {
      businessTypes: ['Perusahaan dengan Banyak Cabang / Outlet', 'Perusahaan Distribusi & Sales Force Lapangan', 'Lembaga Pengelola Dana / Zakat / Yayasan Sosial', 'Agensi & Tim Marketing Internal'],
      businessScale: 'Bisnis menengah hingga korporasi atau organisasi yang memiliki volume data transaksi rutin.',
      industries: ['Retail Multi-Cabang', 'Logistik & Distribusi', 'Lembaga Keuangan & Filantropi', 'Pemerintahan & Pendidikan'],
      customerCharacteristics: [
        'Pemilik bisnis tidak selalu berada di kantor/toko namun ingin memantau angka operasional dari HP.',
        'Memiliki banyak data yang tersebar di berbagai file Excel namun sulit membaca kesimpulannya.'
      ],
      triggerConditions: [
        'Manajemen sering mengeluh laporan mingguan/bulanan terlambat diserahkan oleh admin.',
        'Sedang melakukan ekspansi cabang dan butuh kontrol terpusat.'
      ]
    },
    painPoints: [
      {
        title: 'Data Tersebar di Banyak File Excel dan Rawan Human Error',
        description: 'Ketika setiap cabang mengirim file Excel berbeda, rumus sering rusak dan angka tidak sinkron.'
      },
      {
        title: 'Pemilik Bisnis Baru Tahu Ada Masalah di Akhir Bulan',
        description: 'Tanpa dashboard harian, penurunan omset atau kebocoran stok baru terlihat saat tutup buku bulanan.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Pantau seluruh angka penting bisnis Anda dari satu layar dashboard real-time — kapan saja, dari mana saja, tanpa menunggu rekap Excel akhir bulan.',
      narrativeStrategy: 'Tawarkan kemudahan kontrol bagi pemilik bisnis (peace of mind & executive visibility).',
      valueToHighlight: [
        'Visualisasi KPI yang bersih dan mudah dipahami dalam hitungan detik',
        'Ekspor laporan instan ke PDF & Excel untuk rapat manajemen',
        'Sekali bayar (Pay Once) tanpa biaya lisensi dashboard per akun manajer'
      ],
      claimsToAvoid: [
        'Jangan menjanjikan prediksi AI otomatis jika klien belum memiliki histori data yang memadai.'
      ]
    },
    leadGen: {
      howToFind: [
        'Bidik perusahaan yang memiliki lebih dari 2 cabang/outlet atau memiliki tim sales lapangan.',
        'Tawarkan juga sebagai fitur tambahan (upsell) kepada setiap prospek yang memesan Sistem Informasi / POS.'
      ],
      platforms: ['LinkedIn', 'Google Maps', 'Google Search'],
      searchKeywords: [
        'Kantor pusat retail / franchise Bandung',
        'Perusahaan distribusi Jawa Barat',
        'Lembaga amil zakat / yayasan sosial'
      ],
      prospectCriteria: [
        'Memiliki aktivitas pelaporan rutin (penjualan, stok, penyaluran, atau kinerja lapangan).'
      ],
      validationSteps: [
        'Tanyakan saat discovery bagaimana pimpinan perusahaan memantau laporan cabang saat ini.'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Gunakan sudut pandang efisiensi pelaporan manajemen dan kecepatan pengambilan keputusan.',
      conversationOpener: 'Tanyakan apakah proses rekapitulasi laporan operasional antar-bagian/cabang saat ini sudah otomatis atau masih digabungkan manual.',
      discoveryQuestions: [
        'Saat ini berapa lama waktu yang dibutuhkan tim admin untuk menyiapkan laporan rekap penjualan/operasional bagi pimpinan?',
        'Angka indikator (KPI) apa yang paling ingin Bapak/Ibu lihat setiap pagi saat membuka HP atau laptop?'
      ],
      solutionIntroduction: 'Jelaskan bahwa 1sLabs dapat membangun Executive Business Dashboard berbasis web yang merangkum seluruh data operasional secara real-time dan siap diunduh ke PDF/Excel dalam satu klik.',
      followUpStrategy: 'Tunjukkan tangkapan layar tampilan dashboard analitik bersih ala 1sLabs untuk memberikan gambaran visual.'
    },
    objections: [
      {
        objection: '"Staf kami masih input data di Excel, apakah tetap bisa dibuatkan dashboard?"',
        response: 'Sangat bisa Pak/Bu. Kami dapat membuatkan fitur impor file Excel/CSV ke dalam dashboard, atau sekaligus menyiapkan form input web sederhana agar ketika staf menginput data, grafik di dashboard Bapak/Ibu otomatis terbarui detik itu juga.',
        rationale: 'Berikan jembatan transisi yang mudah dari Excel menuju sistem web terpusat.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Ajak prospek berdiskusi singkat untuk menentukan 5–10 indikator KPI utama yang ingin mereka tampilkan di layar dashboard.',
      requiredQualificationInfo: [
        'Sumber data saat ini (Excel, database MySQL/PostgreSQL, atau input baru)',
        'Daftar KPI dan grafik yang ingin ditampilkan',
        'Siapa saja yang berhak melihat dashboard (Owner, Manajer, Kepala Cabang)'
      ],
      handoverProcedure: 'Kirimkan daftar KPI yang diinginkan prospek beserta contoh format laporan Excel mereka (tanpa data rahasia) ke tim teknis 1sLabs.',
      closingStages: [
        'Identifikasi metrik KPI & sumber data',
        'Persetujuan mockup tata letak dashboard & quotation',
        'Pembangunan pipeline data & antarmuka grafik',
        'Uji akurasi angka & serah terima'
      ]
    },
    materials: {
      whatsappTemplate: `Selamat siang Bapak/Ibu [Nama Prospek].\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id). Izin bertanya Bapak/Ibu, untuk memantau laporan operasional dan performa penjualan di [Nama Perusahaan] saat ini, apakah sudah menggunakan Executive Dashboard real-time berbasis web atau masih menunggu rekapitulasi Excel berkala dari tim admin?\n\nDi 1sLabs kami membantu perusahaan membangun Dashboard Bisnis & Analitik Operasional kustom (sistem sekali bayar) agar pimpinan dapat memantau omset, stok, dan kinerja cabang secara langsung dari HP/laptop serta mengunduh laporan PDF/Excel dalam satu klik.\n\nApakah boleh saya kirimkan contoh tampilan dashboard dan informasi singkatnya Pak/Bu?`,
      emailSubject: `Modernisasi Pelaporan Manajemen dengan Real-Time Business Dashboard — [Nama Perusahaan]`,
      emailTemplate: `Yth. Bapak/Ibu Pimpinan [Nama Perusahaan],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Pengambilan keputusan bisnis yang cepat membutuhkan visibilitas data yang akurat setiap hari, bukan hanya di akhir bulan.\n\n1sLabs menyediakan layanan pengembangan Custom Business Dashboard & Reporting System:\n- Visualisasi KPI penjualan, inventori, dan kinerja cabang dalam satu layar\n- Ekspor laporan otomatis ke format PDF & Excel\n- Kepemilikan sistem 100% (Pay Once) tanpa biaya langganan per akun manajer\n\nPelajari selengkapnya di https://1slabs.my.id/software-development atau jadwalkan diskusi di https://1slabs.my.id/schedule.\n\nHormat kami,\n[Nama Anda] — 1sLabs`,
      instagramDmTemplate: `Halo Kak / Tim [Nama Bisnis]! Kalau butuh Executive Dashboard berbasis web untuk memantau rekap penjualan, stok, dan laporan cabang secara real-time dari HP tanpa harus gabungin file Excel manual, tim engineer 1sLabs (1slabs.my.id) siap bantu dengan sistem sekali bayar. Boleh kami spill contoh tampilannya?`,
      socialCaptionTemplate: `Masih menunggu akhir bulan hanya untuk tahu cabang mana yang paling untung dan stok mana yang menipis?\n\nUbah tumpukan spreadsheet Anda menjadi Executive Business Dashboard interaktif bersama 1sLabs:\n- Pantau KPI bisnis secara real-time dari laptop maupun smartphone\n- Unduh laporan PDF & Excel otomatis dalam 1 klik\n- Sistem Pay Once: Tanpa biaya sewa lisensi bulanan\n\nPelajari di: 1slabs.my.id/software-development`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: CUSTOM BUSINESS & ANALYTICS DASHBOARD (1sLABS)\n\n1. Solusi: Dashboard pemantauan KPI dan pelaporan operasional berbasis web untuk manajemen [Nama Klien].\n2. Fitur: Kartu Ringkasan KPI, Grafik Tren & Perbandingan, Filter Periode, Impor/Input Data Terpusat, dan Ekspor Laporan PDF/Excel.\n3. Investasi: Mulai dari Rp3.000.000 (Pay Once).`
    }
  },
  {
    id: 'api-ai-automation',
    name: 'Integrasi API, Sinkronisasi Sistem & Otomasi Alur Kerja / AI',
    category: 'Custom Software & Sistem',
    status: 'Terverifikasi (Via Konsultasi)',
    statusBadgeColor: 'blue',
    shortDesc: 'Pengembangan RESTful API, jembatan sinkronisasi data antar-sistem (seperti OpenBiblio ke SLiMS), integrasi Payment Gateway, web scraping legal, dan integrasi asisten AI/ML.',
    primaryBenefit: 'Menghubungkan sistem lama dengan aplikasi modern dan menghilangkan pekerjaan input data berulang (double-entry) secara otomatis.',
    targetCustomerSummary: 'Perpustakaan universitas/sekolah, perusahaan dengan software terpisah-pisah, dan bisnis yang membutuhkan otomasi data/AI.',
    indicativePrice: 'Mulai dari Rp3.000.000 (Berdasarkan Cakupan Teknis)',
    priceNote: 'Disusun berdasarkan hasil assessment teknis terhadap dokumentasi API atau struktur database sistem eksisting klien.',
    actualUrl: '/#services',
    urlLabel: '1slabs.my.id/#services (Katalog & Konsultasi)',
    screenshotUrl: '/images/playbook/portal-code-editor.png',
    screenshotCaption: 'Tangkapan layar aktual modul kode backend REST API Express Node.js pada lingkungan pengembangan 1sLabs.',
    marketingPriority: 'Menengah (Recurring / Upsell)',
    portfolioProof: [
      { name: 'Automasi API Perpustakaan UIN SGD Bandung', desc: 'Jembatan API untuk transmisi dan sinkronisasi data katalog OpenBiblio ke SLiMS.' },
      { name: 'Vocallet (AI Voice Finance)', desc: 'Sistem pencatatan keuangan inklusif berbasis perintah suara (voice-command) dan microservices.' },
      { name: 'Autism Smart Assistant & Yareunsnap', desc: 'Integrasi model machine learning/deep learning Python ke dalam aplikasi web melalui REST API.' }
    ],
    overview: {
      explanation: 'Layanan rekayasa integrasi sistem (System Integration) untuk menghubungkan dua atau lebih aplikasi yang terpisah menggunakan RESTful API, webhooks, scheduled background jobs, maupun pengintegrasian model kecerdasan buatan (AI/NLP/Computer Vision berbasis Python).',
      purpose: 'Memastikan data mengalir otomatis antar-aplikasi (misalnya dari website ke sistem gudang, dari katalog perpustakaan lama ke SLiMS baru, atau dari transaksi ke payment gateway).',
      availableFeatures: [
        'Pengembangan RESTful API & Microservices (Node.js Express, Python FastAPI/Flask, PHP/Laravel)',
        'Integrasi Payment Gateway (QRIS, Virtual Account, E-Wallet) dan WhatsApp Notification Gateway',
        'Sinkronisasi dan migrasi data sistem akademik/perpustakaan (OpenBiblio, SLiMS, database legacy)',
        'Otomasi ekstraksi data publik (web scraping terjadwal) dan background worker',
        'Integrasi asisten AI/Chatbot, pengolahan suara (NLP), atau pengolahan citra'
      ],
      customerBenefits: [
        'Staf tidak perlu lagi menyalin data secara manual dari satu aplikasi ke aplikasi lain.',
        'Tidak perlu membuang sistem lama yang masih berfungsi; cukup dibuatkan jembatan API ke sistem baru.',
        'Meningkatkan kecepatan layanan pelanggan melalui notifikasi dan verifikasi otomatis.'
      ],
      verificationNote: 'Tercantum resmi pada katalog layanan beranda (#services) dan public/llms.txt. Belum memiliki halaman landing terpisah, sehingga diarahkan ke /software-development atau jadwal konsultasi /schedule.'
    },
    icp: {
      businessTypes: ['Perpustakaan Universitas, Sekolah Tinggi & Instansi Pendidikan', 'Perusahaan yang Menggunakan Banyak Software Terpisah', 'Platform E-Commerce & Layanan Berlangganan', 'Lembaga Riset & Startup Berbasis AI'],
      businessScale: 'Institusi pendidikan, startup teknologi, dan perusahaan menengah.',
      industries: ['Pendidikan Tinggi & Perpustakaan', 'Teknologi Informasi', 'Keuangan & Perdagangan'],
      customerCharacteristics: [
        'Sudah memiliki aplikasi atau database yang berjalan namun belum terhubung satu sama lain.',
        'Membutuhkan tim engineer yang paham arsitektur backend, database, dan protokol API.'
      ],
      triggerConditions: [
        'Kampus/perpustakaan ingin migrasi atau sinkronisasi katalog buku ke SLiMS.',
        'Perusahaan ingin menghubungkan website mereka dengan pembayaran otomatis atau notifikasi WhatsApp.'
      ]
    },
    painPoints: [
      {
        title: 'Input Data Berulang (Double Entry) di Dua Aplikasi Berbeda',
        description: 'Staf harus mengetik ulang data transaksi dari website ke software internal karena kedua sistem tidak terhubung.'
      },
      {
        title: 'Kesulitan Migrasi Data dari Sistem Lama ke Sistem Baru',
        description: 'Ribuan data katalog atau pelanggan di database lama berisiko hilang atau berantakan jika dipindahkan secara manual.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Hubungkan sistem lama dan aplikasi baru Anda secara otomatis melalui jembatan API & automasi tanpa harus mengganti seluruh sistem dari nol.',
      narrativeStrategy: 'Tekankan pengalaman nyata 1sLabs dalam membangun jembatan API (seperti integrasi OpenBiblio ke SLiMS di Perpustakaan UIN Bandung) dan kemampuan backend multi-bahasa (Node.js, Python, PHP).',
      valueToHighlight: [
        'Berpengalaman dalam sinkronisasi database legacy dan sistem perpustakaan (SLiMS)',
        'Mendukung integrasi Payment Gateway, WhatsApp API, dan modul AI Python',
        'Didahului sesi audit kelayakan teknis gratis'
      ],
      claimsToAvoid: [
        'Jangan mengutip klaim angka persentase efisiensi yang tidak dapat diverifikasi secara independen; fokus pada fungsi teknis yang diselesaikan.',
        'Jangan menjanjikan integrasi dengan sistem tertutup (closed-source) milik pihak ketiga sebelum memastikan sistem tersebut memiliki akses API atau akses database.'
      ]
    },
    leadGen: {
      howToFind: [
        'Cari perpustakaan kampus, sekolah tinggi, atau instansi yang masih memakai katalog lama atau sedang mengembangkan sistem SLiMS.',
        'Cari bisnis yang sudah punya website tetapi proses pembayarannya atau sinkronisasi stoknya masih manual.'
      ],
      platforms: ['LinkedIn', 'Google Search', 'Jaringan Kampus & Akademik'],
      searchKeywords: [
        'Perpustakaan universitas / sekolah tinggi SLiMS',
        'Integrasi payment gateway website',
        'Otomasi data & API development Indonesia'
      ],
      prospectCriteria: [
        'Memiliki sistem eksisting yang membutuhkan koneksi API, migrasi database, atau otomasi workflow.'
      ],
      validationSteps: [
        'Tanyakan jenis aplikasi/database yang mereka gunakan saat ini.'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Gunakan pendekatan teknis yang solutif dan tawarkan diskusi dengan engineer 1sLabs untuk mengecek kompatibilitas sistem mereka.',
      conversationOpener: 'Perkenalkan kapabilitas 1sLabs dalam integrasi API, otomasi data, dan migrasi sistem informasi.',
      discoveryQuestions: [
        'Sistem atau database apa saja yang saat ini sedang digunakan dan ingin dihubungkan secara otomatis Pak/Bu?',
        'Apakah sistem yang lama sudah memiliki dokumentasi API atau akses langsung ke database MySQL/PostgreSQL?'
      ],
      solutionIntroduction: 'Sampaikan bahwa tim engineer 1sLabs berpengalaman membangun jembatan API kustom (seperti sinkronisasi sistem perpustakaan SLiMS maupun integrasi payment/AI) dengan aman.',
      followUpStrategy: 'Ajak tim IT atau pengelola sistem mereka untuk melakukan technical call singkat 15 menit.'
    },
    objections: [
      {
        objection: '"Kami takut data lama kami rusak saat proses integrasi."',
        response: 'Keamanan data adalah prioritas utama kami Pak/Bu. Seluruh pengembangan dan pengujian jembatan API dilakukan terlebih dahulu pada salinan data (staging/backup), sehingga sistem utama yang sedang berjalan tidak terganggu sama sekali.',
        rationale: 'Jelaskan prosedur backup & staging yang aman.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Arahkan langsung ke jadwal meeting teknis di https://1slabs.my.id/schedule karena proyek integrasi membutuhkan diskusi antara prospek dengan engineer 1sLabs.',
      requiredQualificationInfo: [
        'Nama sistem/aplikasi asal dan sistem tujuan yang ingin diintegrasikan',
        'Jenis database atau ketersediaan dokumentasi API',
        'Alur data atau proses manual yang ingin diotomatisasi'
      ],
      handoverProcedure: 'Serahkan catatan spesifikasi sistem eksisting prospek kepada Technical Lead 1sLabs sebelum memberikan estimasi harga.',
      closingStages: [
        'Technical discovery call & pengecekan struktur data/API',
        'Penyusunan arsitektur integrasi & penawaran biaya',
        'Pengembangan jembatan API / modul otomasi di lingkungan staging',
        'Pengujian sinkronisasi data & peluncuran produksi'
      ]
    },
    materials: {
      whatsappTemplate: `Selamat siang Bapak/Ibu Pengelola Sistem [Nama Institusi/Perusahaan].\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id), tim rekayasa perangkat lunak dan integrasi sistem informasi.\n\nKami memahami bahwa banyak institusi dan perusahaan memiliki kebutuhan untuk menghubungkan sistem yang sudah ada (seperti sinkronisasi katalog perpustakaan SLiMS, integrasi pembayaran otomatis, atau otomasi alur data antar-aplikasi) tanpa harus mengganti sistem lama.\n\nTim engineer 1sLabs memiliki pengalaman praktis dalam membangun jembatan RESTful API dan otomasi sistem (termasuk proyek automasi API Perpustakaan UIN Bandung). Jika di tempat Bapak/Ibu terdapat proses data yang ingin diintegrasikan atau diotomatisasi, apakah kami boleh menjadwalkan diskusi teknis singkat secara gratis?`,
      emailSubject: `Layanan Integrasi API, Sinkronisasi Database & Otomasi Sistem — 1sLabs`,
      emailTemplate: `Yth. Kepala Unit IT / Pengelola Sistem [Nama Institusi/Perusahaan],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Kami menyediakan layanan rekayasa RESTful API, sinkronisasi database antar-sistem (termasuk ekosistem perpustakaan SLiMS/OpenBiblio), integrasi Payment Gateway, serta otomasi workflow dan AI.\n\nJika tim Anda membutuhkan partner teknis untuk menghubungkan aplikasi yang terpisah atau mengotomatisasi pekerjaan input data berulang, Anda dapat menjadwalkan sesi diskusi teknis gratis bersama engineer kami di https://1slabs.my.id/schedule.\n\nHormat kami,\n[Nama Anda] — 1sLabs\nWhatsApp: +62 851-5629-6580`,
      instagramDmTemplate: `Halo Kak / Tim [Nama Bisnis]! Kalau butuh bantuan teknis untuk integrasi API (seperti pasang Payment Gateway QRIS/VA ke website, hubungkan database, atau buat bot otomasi data/AI), tim engineer 1sLabs (1slabs.my.id) siap bantu. Boleh diskusi gratis dulu via WA Kak!`,
      socialCaptionTemplate: `Punya dua aplikasi berbeda tapi staf masih harus salin data manual setiap hari?\n\nBiarkan sistem Anda saling berbicara secara otomatis dengan layanan API & System Integration dari 1sLabs:\n- Pembuatan RESTful API & jembatan sinkronisasi database (termasuk SLiMS)\n- Integrasi Payment Gateway & notifikasi otomatis\n- Otomasi workflow, data scraping legal, & integrasi model AI\n\nJadwalkan konsultasi teknis gratis di: 1slabs.my.id/schedule`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: API INTEGRATION & WORKFLOW AUTOMATION (1sLABS)\n\n1. Lingkup Teknis: Perancangan jembatan API / modul otomasi untuk menghubungkan [Sistem A] dengan [Sistem B].\n2. Prosedur Keamanan: Pengujian penuh pada lingkungan staging/backup sebelum diterapkan ke produksi.\n3. Langkah Awal: Sesi Technical Assessment gratis bersama engineer 1sLabs.`
    }
  },
  {
    id: 'website-maintenance',
    name: 'Annual Website Maintenance & Perbaikan Sistem Eksisting',
    category: 'Maintenance & Consulting',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Layanan kontrak pemeliharaan tahunan untuk menjaga website tetap aman, cepat, bebas bug, dan ter-backup rutin — menerima juga website yang sebelumnya dibuat oleh developer atau agensi lain.',
    primaryBenefit: 'Memiliki tim engineer siaga yang merawat, memperbaiki error, dan mengamankan website perusahaan sepanjang tahun tanpa harus menggaji staf IT tetap.',
    targetCustomerSummary: 'Perusahaan, kampus, instansi, atau UMKM yang websitenya sudah ada tetapi lambat, error, atau ditinggal developer lama.',
    indicativePrice: 'Sesuai Hasil Technical Assessment Awal',
    priceNote: 'Biaya kontrak tahunan ditentukan setelah tim engineer 1sLabs melakukan pengecekan kondisi kode dan server website eksisting.',
    actualUrl: '/docs/layanan-maintenance-website-tahunan',
    urlLabel: '1slabs.my.id/docs/layanan-maintenance-website-tahunan',
    screenshotUrl: '/images/playbook/page-docs.png',
    screenshotCaption: 'Dokumentasi resmi layanan dan panduan teknis pada Pusat Dokumentasi 1sLabs (/docs).',
    marketingPriority: 'Sangat Tinggi (High Demand)',
    portfolioProof: [
      { name: 'Pusat Dokumentasi Maintenance 1sLabs', desc: 'SOP resmi pemeliharaan website tahunan, backup database otomatis, dan penanganan bug.', url: 'https://1slabs.my.id/docs/layanan-maintenance-website-tahunan' }
    ],
    overview: {
      explanation: 'Layanan pemeliharaan dan perawatan teknis berkelanjutan untuk website maupun aplikasi web yang sudah berjalan. Uniknya, 1sLabs secara resmi menerima pengajuan perawatan untuk website yang sebelumnya dibangun oleh developer atau vendor lain setelah melalui tahap Technical Assessment.',
      purpose: 'Memastikan website bisnis tidak pernah terbengkalai, bebas dari error yang merusak reputasi, selalu memiliki cadangan data (backup), dan tetap responsif.',
      availableFeatures: [
        'Perbaikan bug berkala (broken links, tampilan berantakan, form error, script gagal jalan)',
        'Pembaruan keamanan (security patches & dependency updates) untuk mencegah celah kerentanan',
        'Optimasi performa database (query tuning) dan kecepatan muat halaman',
        'Pencadangan data (offsite backup) berkala agar data aman jika terjadi insiden',
        'Pendampingan pembaruan konten minor dan dukungan teknis langsung via WhatsApp Hotline'
      ],
      customerBenefits: [
        'Solusi penyelamat bagi perusahaan yang developer lamanya sudah tidak bisa dihubungi (lost contact).',
        'Jauh lebih hemat dibandingkan merekrut programmer in-house hanya untuk menjaga website.',
        'Website selalu dalam kondisi prima saat dikunjungi calon pelanggan atau diaudit manajemen.'
      ],
      verificationNote: 'Terverifikasi di public/llms.txt, katalog beranda (#services), pilihan form inquiry (/#contact), dan artikel dokumentasi /docs/layanan-maintenance-website-tahunan. Catatan: sampaikan pemantauan sebagai layanan pendampingan tim engineer, bukan sebagai klaim otomatis tanpa batas.'
    },
    icp: {
      businessTypes: ['Perusahaan Korporat & B2B yang Sudah Punya Website', 'Sekolah, Universitas & Lembaga Pelatihan', 'Instansi Pemerintah, Yayasan & Organisasi', 'Toko Online & Portal Berita Lokal'],
      businessScale: 'Bisnis atau institusi yang sudah memiliki website aktif namun tidak memiliki tim developer web internal.',
      industries: ['Semua Industri (B2B, Pendidikan, Kesehatan, Pemerintahan, Organisasi)'],
      customerCharacteristics: [
        'Sudah punya website tetapi jarang terurus atau ada bagian yang rusak.',
        'Kesulitan menghubungi freelancer/agensi lama yang dulu membuatkan website mereka.'
      ],
      triggerConditions: [
        'Website muncul peringatan "Not Secure" (SSL mati) atau loading-nya sangat lambat.',
        'Ada halaman yang error (404 / 500), gambar hilang, atau tampilan mobile-nya berantakan.',
        'Ingin mengupdate informasi/fitur kecil di website tapi tidak ada yang bisa mengerjakannya.'
      ]
    },
    painPoints: [
      {
        title: 'Developer / Freelancer Lama Menghilang Setelah Proyek Selesai',
        description: 'Ini adalah keluhan paling umum di Indonesia: saat website mengalami error beberapa bulan kemudian, pembuat lamanya sudah tidak merespons.'
      },
      {
        title: 'Banyak Vendor Menolak Merawat Website Buatan Orang Lain',
        description: 'Banyak software house hanya mau membuat website baru dari nol dan menolak memperbaiki website yang sudah ada.'
      },
      {
        title: 'Takut Website Kena Hack / Deface atau Data Hilang Tanpa Backup',
        description: 'Tanpa pembaruan keamanan dan backup rutin, website yang dibiarkan bertahun-tahun sangat rentan rusak.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Website lama Anda lambat, ada fitur error, atau ditinggal developer sebelumnya? Tim engineer 1sLabs siap mengambil alih perawatan dan perbaikannya melalui layanan Annual Website Maintenance.',
      narrativeStrategy: 'Saat melakukan prospecting, jangan langsung mengabaikan bisnis yang sudah punya website! Buka website mereka: jika Anda menemukan SSL mati, loading lambat, atau tampilan HP rusak, jadikan temuan tersebut sebagai pintu masuk menawarkan layanan Website Maintenance.',
      valueToHighlight: [
        'Menerima website eksisting buatan agensi atau developer lain (setelah technical assessment)',
        'Mencakup perbaikan bug, pembaruan keamanan, optimasi database, dan backup berkala',
        'Pendampingan responsif langsung dengan engineer via WhatsApp Hotline'
      ],
      claimsToAvoid: [
        'Jangan menjanjikan harga pasti sebelum tim teknis mengecek kondisi source code website lama mereka (karena kondisi kode setiap vendor berbeda-beda).'
      ]
    },
    leadGen: {
      howToFind: [
        'Periksa website perusahaan yang ditemukan di Google Maps atau halaman ke-2/ke-3 Google Search.',
        'Gunakan fitur Website Audit pada Marketing Dashboard 1sLabs (/admin?tab=marketing-review) yang memeriksa status SSL, load time, dan viewport mobile secara otomatis.'
      ],
      platforms: ['Google Search', 'Google Maps', '1sLabs Lead Review & Website Audit Dashboard'],
      searchKeywords: [
        'PT konstruksi / manufaktur / logistik (cek website mereka)',
        'Yayasan / sekolah tinggi / asosiasi (cek website mereka)',
        'Klinik / rumah sakit / laboratorium (cek website mereka)'
      ],
      prospectCriteria: [
        'Sudah memiliki website aktif, tetapi terdeteksi salah satu dari indikator berikut: tidak ada HTTPS (Not Secure), lambat (>4 detik), tampilan mobile berantakan, copyright footer masih tahun lama (misal 2019–2022), atau ada menu yang error.'
      ],
      validationSteps: [
        'Buka website prospek dan catat 1–2 temuan spesifik yang terlihat (misal: "Sertifikat SSL HTTPS belum aktif" atau "Tampilan menu di layar HP tertutup gambar").',
        'Temuan faktual ini akan membuat pesan outreach Anda sangat personal dan langsung direspons!'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Sampaikan temuan spesifik pada website mereka dengan bahasa yang sopan dan membantu (helpful, bukan menghakimi atau menakut-nakuti).',
      conversationOpener: 'Beri tahu bahwa saat Anda mengunjungi website resmi mereka, Anda menemukan kendala kecil (sebutkan temuannya) yang mungkin menghambat kenyamanan pengunjung.',
      discoveryQuestions: [
        'Apakah saat ini pengelolaan teknis dan pembaruan keamanan website [alamat-website.com] masih ditangani oleh developer internal, atau sedang membutuhkan tim teknis pendamping Pak/Bu?',
        'Apakah ada kendala lain pada website saat ini yang ingin sekalian diperbaiki atau dioptimalkan kecepatannya?'
      ],
      solutionIntroduction: 'Perkenalkan layanan Annual Website Maintenance 1sLabs yang menerima perawatan maupun perbaikan website eksisting (termasuk buatan vendor lain) melalui proses Technical Assessment yang aman.',
      followUpStrategy: 'Tawarkan pengecekan kesehatan website (Technical Assessment) awal secara gratis agar mereka mendapatkan rangkuman hal-hal yang perlu diperbaiki.'
    },
    objections: [
      {
        objection: '"Website ini dulu dibuat oleh vendor lain, apakah 1sLabs tetap bisa memperbaikinya?"',
        response: 'Bisa Pak/Bu. Layanan Annual Website Maintenance 1sLabs memang dirancang untuk menerima website eksisting yang sebelumnya dibuat oleh developer atau agensi lain. Tim engineer kami akan melakukan Technical Assessment awal terlebih dahulu untuk memeriksa struktur kode dan servernya.',
        rationale: 'Ini adalah keunggulan kompetitif utama yang tertulis langsung di dokumentasi resmi 1sLabs.'
      },
      {
        objection: '"Kami lupa akses cPanel/hosting lamanya karena dipegang developer dulu."',
        response: 'Kami sering menangani kasus seperti itu Pak/Bu. Tim engineer kami dapat membantu menelusuri informasi domain/hosting yang terdaftar dan memandu langkah-langkah pemulihan akses atau migrasi ke server baru yang Bapak/Ibu pegang penuh.',
        rationale: 'Tunjukkan empati dan solusi praktis atas masalah klasik kehilangan akses.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Ajak prospek mengirimkan URL website mereka dan kendala yang dirasakan melalui formulir Inquiry Maintenance di https://1slabs.my.id/#contact atau via WhatsApp untuk dilakukan Technical Assessment awal.',
      requiredQualificationInfo: [
        'URL website eksisting',
        'Daftar keluhan atau error yang ingin diperbaiki',
        'Teknologi/CMS yang digunakan (jika diketahui, misal WordPress, Laravel, PHP native, React)',
        'Apakah klien masih memegang akses login cPanel / server / domain'
      ],
      handoverProcedure: 'Kirimkan URL website prospek beserta catatan keluhan dan status kepemilikan akses server kepada Technical Team 1sLabs untuk diaudit.',
      closingStages: [
        'Pengiriman URL & pengajuan Technical Assessment',
        'Audit singkat oleh engineer 1sLabs & penyusunan rekomendasi perbaikan',
        'Penawaran biaya perbaikan / kontrak Annual Maintenance',
        'Eksekusi perbaikan bug, backup, & pemeliharaan berkala'
      ]
    },
    materials: {
      whatsappTemplate: `Selamat siang Bapak/Ibu Tim [Nama Perusahaan].\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id), tim rekayasa software & pemeliharaan website.\n\nKami sempat mengunjungi website resmi [Nama Perusahaan] di [URL Website], dan memperhatikan bahwa [Sebutkan Temuan Nyata, misal: sertifikat keamanan HTTPS/SSL sedang tidak aktif / tampilan halaman di layar smartphone sedikit bergeser / waktu muat halaman cukup lambat].\n\nIzin bertanya Bapak/Ibu, apakah saat ini perawatan teknis website tersebut sudah memiliki tim IT yang menangani secara rutin?\n\nKebetulan di 1sLabs kami menyediakan layanan Annual Website Maintenance & Bug Fixing (kami juga menerima perawatan website yang sebelumnya dibuat oleh vendor/developer lain). Jika Bapak/Ibu berkenan, tim engineer kami dapat membantu melakukan pengecekan awal. Apakah boleh saya kirimkan informasi layanannya?`,
      emailSubject: `Catatan Teknis & Penawaran Pemeliharaan Website Resmi [Nama Perusahaan] ([URL Website])`,
      emailTemplate: `Yth. Manajemen / Pengelola Website [Nama Perusahaan],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Saat meninjau website resmi perusahaan Anda di [URL Website], tim kami mencatat beberapa hal teknis yang dapat dioptimalkan untuk kenyamanan pengunjung:\n- [Temuan 1, misal: Optimasi kecepatan muat halaman & responsivitas pada perangkat mobile]\n- [Temuan 2, misal: Pembaruan sertifikat keamanan SSL HTTPS / perbaikan tautan halaman]\n\nApabila developer sebelumnya sudah tidak aktif mendampingi atau tim internal Anda membutuhkan partner teknis siaga, 1sLabs menyediakan layanan Annual Website Maintenance:\n1. Menerima website eksisting buatan agensi/developer lain melalui Technical Assessment.\n2. Perbaikan bug berkala, patch keamanan, optimasi database, dan backup rutin.\n3. Pendampingan teknis responsif langsung bersama tim engineer 1sLabs.\n\nDetail panduan layanan dapat dilihat di https://1slabs.my.id/docs/layanan-maintenance-website-tahunan atau hubungi kami di +62 851-5629-6580.\n\nHormat kami,\n[Nama Anda] — 1sLabs`,
      instagramDmTemplate: `Halo Kak / Tim [Nama Bisnis]! Kami tadi sempat membuka link website [URL Website] yang ada di profil Kakak, dan melihat ada bagian [Sebutkan Kendala Singkat, misal: loading agak lambat / SSL belum aktif].\n\nKalau Kakak butuh tim engineer untuk merawat, memperbaiki error, atau mengoptimalkan website yang sudah ada (meskipun dulu dibuat developer lain), tim 1sLabs (1slabs.my.id) siap bantu lewat layanan Website Maintenance kami. Boleh kami kirimkan infonya ke WA Kak?`,
      socialCaptionTemplate: `Punya website bisnis tapi error, lambat, atau developer lamanya sudah tidak bisa dihubungi?\n\nJangan buru-buru buat baru dari nol jika masih bisa diselamatkan!\n\nLayanan Annual Website Maintenance dari 1sLabs siap mengambil alih perawatan teknis website Anda:\n- Menerima website eksisting buatan developer/agensi lain (melalui Technical Assessment)\n- Perbaikan bug, error tampilan, & optimasi kecepatan database\n- Pembaruan keamanan (security patch) & backup data berkala\n\nKonsultasikan kondisi website Anda di: 1slabs.my.id/docs/layanan-maintenance-website-tahunan`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: ANNUAL WEBSITE MAINTENANCE & BUG FIXING (1sLABS)\n\n1. Objek Layanan: Pemeliharaan dan perbaikan teknis website eksisting [URL Website Klien].\n2. Ruang Lingkup: Technical Assessment Awal, Perbaikan Bug & Error, Pembaruan Keamanan & SSL, Optimasi Performa Database, serta Backup Berkala.\n3. Prosedur Mulai: Pemeriksaan struktur kode & akses server oleh tim engineer 1sLabs untuk menentukan skema perawatan tahunan yang paling efisien.`
    }
  },
  {
    id: 'managed-cloud-hosting',
    name: 'Managed Cloud Web Hosting (Node.js, Laravel & MySQL Panel)',
    category: 'Cloud Hosting & Infrastruktur',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Layanan cloud hosting NVMe SSD dengan Customer Portal mandiri untuk mendeploy aplikasi Node.js, Laravel, mengelola File Manager drag-and-drop, Database MySQL + SQL Console, FTP, dan Analitik Web.',
    primaryBenefit: 'Deploy website dan aplikasi Node.js/Laravel langsung dari browser melalui satu panel modern, pembayaran mudah via QRIS, serta gratis bantuan migrasi dari hosting lama.',
    targetCustomerSummary: 'Pemilik website bisnis, developer freelance, software house kecil, startup, dan mahasiswa IT.',
    indicativePrice: 'Mulai Rp750.000 – Rp1.200.000 / tahun (+ PPN 11% saat checkout)',
    priceNote: 'Tersedia 3 paket utama: Starter (30 GB NVMe, 10 DB), Business (60 GB NVMe, 25 DB — Recommended), dan Professional (Unlimited NVMe & DB). Harga dikelola dinamis dari database hosting_plans (kisaran Rp750rb–Rp1,2jt/tahun).',
    actualUrl: '/hosting',
    urlLabel: '1slabs.my.id/hosting',
    screenshotUrl: '/images/playbook/portal-nodejs.png',
    screenshotCaption: 'Tangkapan layar aktual Customer Portal 1sLabs (/portal): Node.js Application Manager dengan fitur Deploy ZIP, File Manager, Start/Restart, dan Log Server.',
    marketingPriority: 'Sangat Tinggi (High Demand)',
    portfolioProof: [
      { name: '1sLabs Customer Hosting Portal (/portal)', desc: 'Panel kontrol hosting mandiri buatan in-house dengan 5 tab layanan (Overview, Analitik Web, File Manager, FTP, Database MySQL) serta manajer aplikasi Node.js & Laravel.', url: 'https://1slabs.my.id/hosting' },
      { name: 'QRIS Checkout & Invoice System', desc: 'Alur pemesanan hosting terintegrasi perhitungan PPN 11%, pembayaran QRIS, verifikasi admin, dan cetak invoice berlencana LUNAS.' }
    ],
    overview: {
      explanation: 'Produk infrastruktur unggulan yang dioperasikan langsung oleh 1sLabs. Berbeda dari shared hosting konvensional yang hanya nyaman untuk PHP lama, platform hosting 1sLabs dilengkapi Customer Portal modern (/portal) yang memungkinkan pengguna menjalankan aplikasi Node.js, proyek Laravel (lengkap dengan Artisan Console & Composer), mengelola file lewat drag-and-drop browser, mengelola database MySQL & backup harian, hingga memantau analitik pengunjung.',
      purpose: 'Memudahkan pemilik bisnis maupun developer mengonlinekan website atau backend API dari file ZIP menjadi aplikasi live tanpa harus pusing mengkonfigurasi VPS/SSH dari nol.',
      availableFeatures: [
        'Node.js Application Manager: buat aplikasi, pilih versi Node, Start/Stop/Restart, lihat log server, atur .env, jalankan npm install, dan Deploy langsung dari file ZIP (maks 50 MB)',
        'Laravel Application Manager: Deploy ZIP (maks 100 MB), jalankan perintah Artisan Console, Composer install, dan editor .env langsung di browser',
        'File Manager Modern: antrean upload drag-and-drop, ekstrak arsip ZIP, dan in-browser code editor',
        'Database MySQL Manager: buat/hapus DB, penjelajah tabel, SQL Console, ekspor/impor SQL (50 MB), serta backup manual & otomatis harian (menyimpan 14 backup terakhir)',
        'Per-Site Web Analytics (pelacakan pageviews, pengunjung unik, dan klik tombol) & manajemen akun FTP',
        'Pembayaran lokal via QRIS dengan unggah bukti transfer & invoice resmi, ditambah bantuan migrasi gratis dari hosting lama'
      ],
      customerBenefits: [
        'Developer tidak perlu repot setup Linux VPS atau SSH hanya untuk mengonlinekan aplikasi Node.js Express atau Laravel.',
        'Pemilik bisnis mendapatkan pendampingan penuh setup DNS domain dan bantuan pemindahan (migrasi) website lama secara gratis.',
        'Semua pengelolaan (aplikasi, file, database, FTP, analitik) terkumpul rapi dalam satu panel berbahasa Indonesia.'
      ],
      verificationNote: 'Produk terverifikasi penuh di kode sumber (/hosting, /checkout/:planSlug, /payment/:orderNumber, /portal). PENTING UNTUK TIM MARKETING: Jangan pernah mengklaim "aktivasi otomatis instan dalam 1 detik" karena pembayaran QRIS diverifikasi secara manual oleh admin demi keamanan transaksi. Jangan pula menonjolkan fitur Python App Manager sebelum pembaruan keamanan selesai; fokuskan promosi pada Node.js, Laravel, dan Website Hosting.'
    },
    icp: {
      businessTypes: ['Web Developer Freelance & Agensi Digital Kecil', 'Bisnis / UMKM yang Sudah Punya Website tapi Hosting Lamanya Lambat/Mahal', 'Startup & Tim IT yang Butuh Hosting Backend Node.js / Laravel', 'Klien Pembuatan Website 1sLabs (Bundling Tahunan)'],
      businessScale: 'Individu developer, UMKM, hingga perusahaan menengah.',
      industries: ['Teknologi & Web Development', 'Semua Bisnis Pemilik Website'],
      customerCharacteristics: [
        'Ingin kemudahan panel visual tanpa kerumitan administrasi server Linux/SSH.',
        'Menyukai metode pembayaran lokal yang praktis (QRIS) dan dukungan teknis via WhatsApp berbahasa Indonesia.'
      ],
      triggerConditions: [
        'Masa aktif hosting di tempat lama hampir habis dan biaya perpanjangannya melonjak mahal.',
        'Baru selesai membuat aplikasi Node.js atau Laravel di laptop (localhost) dan bingung cara mengonlinekannya.',
        'Kecewa dengan customer support hosting lama yang lambat membalas tiket saat website error.'
      ]
    },
    painPoints: [
      {
        title: 'Aplikasi Node.js / Laravel Sudah Jalan di Laptop Tapi Bingung Deploy ke Internet',
        description: 'Menyewa VPS mengharuskan setup Nginx, PM2, SSL, dan MySQL via terminal SSH yang memakan waktu dan rawan salah konfigurasi.'
      },
      {
        title: 'Biaya Perpanjangan Hosting Lama Naik Drastis di Tahun Kedua',
        description: 'Banyak penyedia hosting memberi diskon tahun pertama namun menaikkan harga 2–3 kali lipat saat perpanjangan.'
      },
      {
        title: 'Takut Website Rusak Saat Pindah (Migrasi) dari Hosting Lama',
        description: 'Pemilik bisnis ingin pindah hosting tetapi tidak tahu cara memindahkan file dan database MySQL tanpa membuat website mati.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Dari file ZIP di laptop langsung Live di internet! Kelola aplikasi Node.js, Laravel, File Manager, dan Database MySQL langsung dari satu panel browser di 1sLabs Cloud Hosting.',
      narrativeStrategy: 'Bagi segmen developer: tonjolkan kemudahan "Deploy ZIP Node.js & Laravel tanpa SSH" dan pembayaran QRIS. Bagi segmen pemilik bisnis: tonjolkan "Penyimpanan NVMe cepat + Bantuan Migrasi & Setup Gratis oleh tim engineer 1sLabs".',
      valueToHighlight: [
        'Satu panel lengkap: Node.js Manager, Laravel Artisan Console, File Manager Drag-and-Drop, Database MySQL & Backup, FTP, dan Web Analytics',
        'Kapasitas penyimpanan besar (Starter 30 GB, Business 60 GB, hingga Professional Unlimited NVMe SSD)',
        'Gratis bantuan migrasi file & database dari hosting lama oleh tim engineer 1sLabs',
        'Pembayaran mudah menggunakan QRIS dari semua m-banking & e-wallet'
      ],
      claimsToAvoid: [
        'JANGAN mengatakan "Aktivasi Instan Otomatis" (karena bukti bayar QRIS diverifikasi oleh admin terlebih dahulu). Gunakan kalimat: "Bayar via QRIS, unggah bukti, dan tim kami memverifikasi layanan Anda."',
        'JANGAN mengklaim "Isolasi CageFS per akun cPanel terpisah" atau "phpMyAdmin SSO sekali klik" karena di dalam sistem aktual pengelolaan database dilakukan langsung lewat tab Database MySQL Manager & SQL Console bawaan portal.',
        'JANGAN mempromosikan Python App Manager terlebih dahulu; fokuslah pada Node.js, Laravel, dan PHP/Static Web.'
      ]
    },
    leadGen: {
      howToFind: [
        'Cari komunitas web developer Indonesia (grup Discord, Facebook, Telegram, Threads, atau kampus IT) yang sering bertanya cara hosting Node.js, Express, React/Vite, atau Laravel.',
        'Tawarkan paket Managed Hosting kepada setiap klien yang menggunakan jasa pembuatan website atau maintenance di 1sLabs.'
      ],
      platforms: ['Komunitas Developer (Facebook/Discord/Telegram)', 'Instagram & TikTok Edukasi Coding', 'Google Search', 'Cross-sell Klien Website 1sLabs'],
      searchKeywords: [
        'Cara deploy Node.js Express ke hosting',
        'Hosting murah support Node.js dan Laravel Indonesia',
        'Jasa pindah hosting website cPanel',
        'Cloud hosting NVMe untuk company profile'
      ],
      prospectCriteria: [
        'Memiliki proyek web (React/Vite, Node.js, Laravel, PHP, HTML) yang siap di-onlinekan, ATAU pemilik website yang ingin pindah dari hosting lama.'
      ],
      validationSteps: [
        'Tanyakan teknologi website mereka (apakah PHP/Laravel, Node.js, atau frontend statis) dan perkiraan ukuran penyimpanan yang dibutuhkan.'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Sesuaikan bahasa dengan lawan bicara: gunakan sudut pandang fitur panel (ZIP deploy, npm install, artisan console) untuk developer, dan sudut pandang "terima beres + gratis migrasi" untuk pemilik bisnis.',
      conversationOpener: 'Tanyakan apakah mereka sedang mencari tempat hosting untuk proyek aplikasi web atau berencana memindahkan website bisnis ke server yang lebih responsif.',
      discoveryQuestions: [
        'Website atau aplikasi yang ingin di-onlinekan saat ini dibangun menggunakan teknologi apa Kak (misalnya Node.js, Laravel, atau React)?',
        'Apakah saat ini sudah punya domain sendiri atau ingin dibantu sekalian untuk konfigurasi DNS dan migrasi dari hosting lama?'
      ],
      solutionIntroduction: 'Arahkan mereka melihat paket di https://1slabs.my.id/hosting dan jelaskan bahwa setelah mendaftar, mereka mendapatkan akses ke Customer Portal 1sLabs untuk mengelola aplikasi, file, database, dan analitik dalam satu layar.',
      followUpStrategy: 'Kirimkan link panduan dokumentasi resmi 1sLabs (seperti https://1slabs.my.id/docs/membuat-aplikasi-nodejs-cpanel atau https://1slabs.my.id/docs/deploy-react-vue-vite) untuk membuktikan betapa mudahnya proses deploy di 1sLabs.'
    },
    objections: [
      {
        objection: '"Kami tidak tahu cara memindahkan file dan database dari hosting lama."',
        response: 'Tenang saja Pak/Bu, tim engineer 1sLabs menyediakan bantuan pendampingan migrasi gratis dari hosting lama Anda. Tim kami yang akan membantu memindahkan file, database, hingga memastikan domain terhubung dengan aman.',
        rationale: 'Manfaatkan fasilitas migrasi gratis yang tercantum resmi di halaman Hosting 1sLabs.'
      },
      {
        objection: '"Bagaimana cara pembayarannya dan berapa lama sampai aktif?"',
        response: 'Pembayarannya sangat praktis menggunakan QRIS (mendukung semua mobile banking dan e-wallet). Setelah Kakak memilih paket di website dan mengunggah bukti pembayaran, tim admin kami akan memverifikasi dan mengaktifkan layanan ke Customer Portal Kakak beserta invoice resminya.',
        rationale: 'Jelaskan alur pembayaran QRIS dan verifikasi admin secara jujur dan jelas.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Untuk pembelian langsung (self-service), arahkan prospek memilih paket di https://1slabs.my.id/hosting dan lanjut ke halaman checkout. Untuk prospek yang butuh migrasi dari hosting lama, hubungkan ke WhatsApp Hotline (+62 851-5629-6580).',
      requiredQualificationInfo: [
        'Paket yang dipilih (Starter 30GB, Business 60GB, atau Professional Unlimited)',
        'Teknologi website/aplikasi yang akan di-deploy (Node.js, Laravel, PHP, Static)',
        'Nama domain yang akan digunakan (domain sendiri atau subdomain .1slabs.my.id)',
        'Apakah membutuhkan bantuan migrasi dari hosting lama'
      ],
      handoverProcedure: 'Jika pelanggan sudah mengunggah bukti pembayaran QRIS di halaman /payment/:orderNumber, beri tahu Admin/Owner untuk segera menyetujui verifikasi pembayaran di Admin Dashboard (/admin).',
      closingStages: [
        'Pemilihan paket hosting di 1slabs.my.id/hosting & registrasi akun portal',
        'Checkout pesanan (otomatis menghitung PPN 11%)',
        'Pembayaran via QRIS & unggah bukti transfer',
        'Verifikasi admin & penerbitan Invoice LUNAS',
        'Akses penuh ke Customer Portal (/portal) & pendampingan deploy/migrasi'
      ]
    },
    materials: {
      whatsappTemplate: `Halo Kak [Nama Prospek], selamat siang!\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id). Izin berbagi informasi, jika saat ini Kakak sedang membutuhkan Cloud Hosting untuk website bisnis maupun deployment aplikasi Node.js & Laravel, 1sLabs menyediakan Managed Cloud Hosting dengan panel kontrol modern langsung di browser.\n\nKeunggulan Hosting 1sLabs:\n- Deploy aplikasi Node.js & Laravel langsung lewat upload ZIP dari browser (tanpa ribet setup SSH/VPS)\n- Satu panel lengkap: File Manager drag-and-drop, Database MySQL + Backup Harian, FTP, & Analitik Pengunjung\n- Penyimpanan NVMe SSD mulai 30 GB (Starter), 60 GB (Business), hingga Unlimited (Professional)\n- Pembayaran mudah via QRIS & gratis bantuan migrasi dari hosting lama\n\nKakak bisa cek detail paketnya di: https://1slabs.my.id/hosting atau lihat panduan deploy di https://1slabs.my.id/docs. Apakah saat ini ada proyek web yang sedang siap di-onlinekan Kak?`,
      emailSubject: `Managed Cloud Hosting NVMe dengan Panel Node.js & Laravel Mandiri — 1sLabs`,
      emailTemplate: `Halo [Nama Prospek],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Mengonlinekan aplikasi web modern (Node.js, Laravel, React/Vite) maupun merawat website bisnis kini tidak lagi membutuhkan konfigurasi server yang rumit.\n\nMelalui 1sLabs Managed Cloud Hosting, Anda mendapatkan akses ke Customer Portal terpadu:\n1. Node.js & Laravel App Manager: Buat aplikasi, pilih versi runtime, unggah file ZIP, jalankan npm/composer install, dan pantau log langsung dari browser.\n2. File Manager & Database MySQL: Edit kode langsung di browser, kelola tabel database, dan nikmati backup otomatis.\n3. Gratis Pendampingan Migrasi: Tim engineer kami siap membantu memindahkan website Anda dari hosting lama.\n\nJelajahi paket kami (Starter, Business, dan Professional) di https://1slabs.my.id/hosting.\n\nSalam hangat,\n[Nama Anda] — 1sLabs\nWhatsApp: +62 851-5629-6580`,
      instagramDmTemplate: `Halo Kak! Kodenya sudah jalan di localhost tapi bingung mau deploy aplikasi Node.js / Laravel ke mana?\n\nDi 1sLabs Cloud Hosting (1slabs.my.id/hosting), Kakak bisa deploy Node.js & Laravel langsung lewat upload file ZIP dari browser, lengkap dengan File Manager, Database MySQL, dan bayar praktis pakai QRIS! Bisa coba Free Plan dulu juga lho. Mau kami kirimkan link panduannya Kak?`,
      socialCaptionTemplate: `Kodenya sudah jadi di laptop. Di localhost semuanya jalan. Di internet, belum?\n\nDeploy aplikasi Node.js dan Laravel langsung dari browser dengan Hosting dari 1sLabs:\n- Buat aplikasi Node.js dari panel, pilih versi, jalankan, dan lihat log-nya\n- Unggah file ZIP dan edit kode langsung di File Manager browser\n- Kelola Database MySQL, FTP, dan Analitik kunjungan dalam satu panel\n- Pilih paket, bayar lewat QRIS, kirim bukti, dan tim kami siap memverifikasi\n\nMulai sekarang di: 1slabs.my.id/hosting`,
      proposalSummaryTemplate: `RINGKASAN PENAWARAN: MANAGED CLOUD WEB HOSTING (1sLABS)\n\n1. Pilihan Paket Tahunan:\n   - Starter Hosting: 30 GB NVMe SSD, 10 MySQL DB, Unmetered Bandwidth, Auto-SSL\n   - Business Hosting (Recommended): 60 GB NVMe SSD, 25 MySQL DB, Backup Berkala, Prioritas Support\n   - Professional Hosting: Unlimited NVMe SSD & MySQL DB, Daily Backup, VIP Fast-Response Support\n2. Fitur Portal Mandiri (/portal): Node.js App Manager, Laravel Manager, File Manager Drag-and-Drop, Database MySQL Console, FTP, & Web Analytics.\n3. Layanan Tambahan: Gratis bantuan setup DNS domain & migrasi dari hosting lama.`
    }
  },
  {
    id: 'domain-freeplan',
    name: 'Subdomain .1slabs.my.id, Free Plan Developer & Setup Custom Domain',
    category: 'Cloud Hosting & Infrastruktur',
    status: 'Perlu Konfirmasi Teknis',
    statusBadgeColor: 'amber',
    shortDesc: 'Pengecekan dan klaim instan subdomain *.1slabs.my.id (Gratis Trial / Subdomain Pro Rp10.000/bulan), program Free Plan untuk pelajar/developer pemula, serta pendampingan konfigurasi DNS Custom Domain (.com / .id).',
    primaryBenefit: 'Belajar deploy aplikasi web atau menguji prototipe proyek ke internet dengan alamat subdomain instan tanpa biaya awal.',
    targetCustomerSummary: 'Mahasiswa IT, pelajar SMK RPL/TKJ, peserta bootcamp coding, developer pemula, dan UMKM yang ingin mencoba halaman trial.',
    indicativePrice: 'Rp 0 (Free Trial 1x Klaim) / Rp 10.000 per bulan (Subdomain Pro)',
    priceNote: 'Setiap akun pengguna baru berhak mengklaim 1x Free Plan / Free Subdomain. Untuk mendaftarkan banyak subdomain tanpa batas kuota, tersedia Subdomain Pro Rp10.000/bulan.',
    actualUrl: '/portal?tab=freeplan',
    urlLabel: '1slabs.my.id/portal?tab=freeplan & /#hosting',
    screenshotUrl: '/images/playbook/home-domain-checker.png',
    screenshotCaption: 'Tangkapan layar aktual fitur Realtime Subdomain Availability Checker (*.1slabs.my.id) dan kartu Free Subdomain vs Subdomain Pro pada beranda 1sLabs.',
    marketingPriority: 'Strategis (Trust Builder)',
    portfolioProof: [
      { name: 'Realtime Subdomain Checker (*.1slabs.my.id)', desc: 'Fitur pengecekan ketersediaan nama subdomain secara langsung di beranda 1sLabs (#hosting) dan halaman /domain/checkout.', url: 'https://1slabs.my.id/#hosting' },
      { name: 'Panduan Konfigurasi DNS Custom Domain', desc: 'Dokumentasi resmi pengarahan A Record dan Nameserver untuk pelanggan yang membawa domain pribadi (.com/.id).', url: 'https://1slabs.my.id/docs/konfigurasi-dns-custom-domain' }
    ],
    overview: {
      explanation: '1sLabs menyediakan dua mekanisme alamat domain bagi pengguna: (1) Subdomain instan berakhiran *.1slabs.my.id yang dapat dicek ketersediaannya secara real-time dan langsung terhubung ke server cloud 1sLabs (tersedia opsi Gratis untuk klaim pertama atau Subdomain Pro Rp10.000/bulan); serta (2) Pendampingan konfigurasi DNS / Nameserver bagi pelanggan yang menggunakan Custom Domain TLD (.com, .id, .co.id, .my.id). Selain itu, terdapat Free Plan Developer Program bagi pelajar dan developer pemula untuk mencoba deploy website statis dan 1 aplikasi Node.js.',
      purpose: 'Berfungsi sebagai pintu masuk komunitas (lead magnet) agar mahasiswa dan developer Indonesia merasakan langsung kemudahan panel 1sLabs sebelum beralih ke paket hosting berbayar atau merekomendasikan 1sLabs ke tempat kerja mereka.',
      availableFeatures: [
        'Realtime Subdomain Availability Checker (*.1slabs.my.id) di halaman /#hosting',
        'Klaim Free Plan / Free Subdomain (1x klaim per akun terverifikasi)',
        'Opsi Subdomain Pro (Rp10.000/bulan) untuk mendaftarkan banyak subdomain tambahan tanpa batas kuota',
        'Slot aplikasi Node.js dan akses File Manager pada akun portal untuk belajar deployment',
        'Fitur pemeriksaan A-Record & panduan konfigurasi DNS untuk Custom Domain di tab My Domains (/portal)'
      ],
      customerBenefits: [
        'Mahasiswa bisa mengonlinekan tugas kuliah, skripsi, atau portofolio web tanpa harus mengeluarkan biaya besar.',
        'DNS subdomain *.1slabs.my.id otomatis terhubung ke server tanpa perlu mengatur IP manual.',
        'Ketika proyek sudah siap komersial, pengguna dapat dengan mudah upgrade ke paket Starter/Business dan menghubungkan domain .com/.id.'
      ],
      verificationNote: 'CATATAN PENTING HASIL AUDIT KODE (WAJIB DIPATUHI TIM MARKETING): (1) 1sLabs BUKAN domain registrar TLD otomatis (tidak menjual domain .com/.id secara lepas tanpa hosting). Untuk domain .com/.id, pelanggan membawa domain sendiri atau dibantu pendaftarannya oleh tim 1sLabs dalam paket bundling pembuatan website / hosting tahunan. (2) Terdapat perbedaan penulisan durasi Free Plan di beberapa file sistem (14 hari trial di UI kartu hosting vs 1 bulan domain gratis vs 30 hari di llms.txt). Oleh karena itu, promosikan sebagai "Free Plan / Trial Belajar Deploy Tanpa Biaya Awal" dan jangan menjanjikan durasi gratis 1 tahun penuh tanpa konfirmasi Owner.'
    },
    icp: {
      businessTypes: ['Mahasiswa Informatika / Sistem Informasi / Ilmu Komputer', 'Siswa SMK Jurusan RPL / TKJ / SIJA', 'Peserta Coding Bootcamp & Komunitas Developer', 'Himpunan Mahasiswa Jurusan (seperti HIMATIF) & UKM Kampus'],
      businessScale: 'Individu pelajar, mahasiswa, dan komunitas pendidikan.',
      industries: ['Pendidikan & Komunitas Teknologi'],
      customerCharacteristics: [
        'Sedang mengerjakan tugas pemrograman web, proyek akhir/skripsi, atau lomba hackathon.',
        'Membutuhkan server online yang mendukung Node.js/MySQL untuk mendemokan aplikasinya kepada dosen atau penguji.'
      ],
      triggerConditions: [
        'Menjelang jadwal sidang skripsi, pengumpulan tugas besar mata kuliah web, atau kompetisi capstone project.'
      ]
    },
    painPoints: [
      {
        title: 'Kesulitan Mendemokan Tugas Kuliah / Skripsi Karena Hanya Jalan di Localhost',
        description: 'Saat sidang atau presentasi, dosen/penguji sering meminta link aplikasi yang bisa diakses langsung dari HP mereka.'
      },
      {
        title: 'Platform Gratis Luar Negeri Mengharuskan Kartu Kredit (Credit Card)',
        description: 'Banyak layanan cloud luar negeri mewajibkan input kartu kredit internasional yang tidak dimiliki oleh mahasiswa Indonesia.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Belajar deploy aplikasi web dan Node.js ke internet tanpa biaya awal dan tanpa kartu kredit melalui Free Plan Developer Program & Subdomain *.1slabs.my.id.',
      narrativeStrategy: 'Bagikan informasi ini sebagai program edukasi & dukungan komunitas developer Indonesia. Arahkan mereka untuk langsung mencoba cek nama subdomain impian mereka di 1slabs.my.id/#hosting.',
      valueToHighlight: [
        'Tanpa syarat kartu kredit — cukup daftar akun dengan email dan nomor WhatsApp aktif',
        'Sudah mendapatkan 1 subdomain kustom (*.1slabs.my.id) dan slot aplikasi Node.js',
        'Dilengkapi dokumentasi tutorial bahasa Indonesia langkah demi langkah di 1slabs.my.id/docs'
      ],
      claimsToAvoid: [
        'JANGAN mengatakan "Gratis domain .com di Free Plan" — tegaskan bahwa domain gratis pada Free Plan adalah subdomain *.1slabs.my.id.',
        'JANGAN menjanjikan durasi aktif Free Plan secara berlebihan sebelum dikonfirmasi owner; gunakan istilah "Free Plan Trial untuk belajar deploy tanpa biaya awal".',
        'JANGAN menjual pendaftaran domain .com/.id secara terpisah tanpa layanan hosting/website.'
      ]
    },
    leadGen: {
      howToFind: [
        'Jalin kolaborasi atau sebarkan informasi ke himpunan mahasiswa informatika (HIMATIF, BEM Fasilkom), grup belajar web programming, dan komunitas bootcamp.',
        'Bagikan artikel tutorial deploy React/Vite dan Node.js dari blog/docs 1sLabs ke forum mahasiswa.'
      ],
      platforms: ['Grup Kampus & Himpunan Mahasiswa IT', 'Instagram & TikTok Edukasi Coding', 'Discord / Telegram Web Developer Indonesia'],
      searchKeywords: [
        'Himpunan mahasiswa teknik informatika Indonesia',
        'Komunitas belajar web programming / Node.js',
        'Cara hosting tugas kuliah web gratis tanpa kartu kredit'
      ],
      prospectCriteria: [
        'Mahasiswa, pelajar, atau developer pemula yang sedang belajar membangun website atau REST API.'
      ],
      validationSteps: [
        'Pastikan mereka memahami bahwa Free Plan ditujukan untuk pembelajaran/prototipe (1x klaim per akun).'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Gunakan pendekatan berbagi fasilitas belajar (sharing resource) kepada pengurus himpunan mahasiswa, asisten laboratorium komputer, atau anggota komunitas coding.',
      conversationOpener: 'Perkenalkan program Free Plan Developer & Subdomain Gratis dari 1sLabs yang bisa dimanfaatkan oleh teman-teman mahasiswa untuk mengonlinekan tugas web atau portofolio.',
      discoveryQuestions: [
        'Apakah teman-teman mahasiswa di kampus/komunitas saat ini sedang ada mata kuliah pemrograman web atau proyek capstone yang butuh di-deploy ke server online Kak?',
        'Biasanya kalau butuh subdomain tambahan untuk banyak proyek praktikum, apakah tertarik dengan opsi Subdomain Pro yang hanya Rp10.000/bulan?'
      ],
      solutionIntroduction: 'Arahkan mereka untuk mengecek ketersediaan nama subdomain langsung di https://1slabs.my.id/#hosting (tab Domain .1slabs.my.id) dan mengklaim Free Plan melalui Customer Portal.',
      followUpStrategy: 'Kirimkan link tutorial resmi: https://1slabs.my.id/docs/deploy-react-vue-vite dan https://1slabs.my.id/docs/membuat-aplikasi-nodejs-cpanel agar mereka langsung berhasil melakukan deploy pertama.'
    },
    objections: [
      {
        objection: '"Apakah nanti harus memasukkan kartu kredit atau otomatis ditagih?"',
        response: 'Sama sekali tidak Kak. Di 1sLabs tidak ada penyimpanan kartu kredit atau pemotongan saldo otomatis. Kakak cukup daftar akun dengan email dan WhatsApp, lalu klaim Free Plan secara aman.',
        rationale: 'Berikan kepastian keamanan bagi mahasiswa.'
      },
      {
        objection: '"Kalau nanti saya mau pakai domain .com sendiri untuk skripsi/bisnis, apakah bisa?"',
        response: 'Bisa sekali Kak! Ketika proyeknya sudah siap menggunakan domain .com atau .id resmi, Kakak tinggal upgrade ke paket Starter/Business Hosting dan tim 1sLabs akan membantu mengarahkan DNS custom domain Kakak sampai aktif.',
        rationale: 'Jelaskan jalur naik kelas (upsell path) dari Free Plan ke paket berbayar.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Arahkan pengguna langsung ke https://1slabs.my.id/portal?tab=freeplan atau https://1slabs.my.id/#hosting untuk mengecek subdomain dan melakukan klaim mandiri.',
      requiredQualificationInfo: [
        'Nama subdomain *.1slabs.my.id yang diinginkan',
        'Email aktif dan nomor WhatsApp untuk verifikasi akun portal'
      ],
      handoverProcedure: 'Klaim Free Plan diproses melalui sistem portal. Jika ada kemitraan himpunan mahasiswa/kampus (seperti workshop deployment), teruskan ke Owner 1sLabs.',
      closingStages: [
        'Cek ketersediaan nama subdomain di 1slabs.my.id/#hosting',
        'Registrasi akun & verifikasi email',
        'Klaim Free Plan / Checkout Subdomain Pro (Rp10.000/bln)',
        'Mulai deploy proyek melalui Customer Portal (/portal)'
      ]
    },
    materials: {
      whatsappTemplate: `Halo Kak / Rekan-rekan [Nama Himpunan/Komunitas], salam kenal!\n\nSaya [Nama Anda] dari 1sLabs (1slabs.my.id). Kami ingin berbagi informasi fasilitas belajar untuk teman-teman mahasiswa dan developer pemula: saat ini 1sLabs membuka program Free Plan Developer & Free Subdomain (*.1slabs.my.id) untuk belajar deploy website maupun REST API Node.js langsung dari browser tanpa syarat kartu kredit.\n\nBagi teman-teman yang membutuhkan subdomain tambahan untuk banyak proyek, tersedia juga Subdomain Pro seharga Rp10.000/bulan.\n\nTeman-teman bisa langsung cek ketersediaan nama subdomain di: https://1slabs.my.id/#hosting dan membaca tutorial deploy di https://1slabs.my.id/docs. Semoga bermanfaat untuk menunjang praktikum dan proyek portofolio teman-teman ya!`,
      emailSubject: `Dukungan Fasilitas Free Plan Hosting & Subdomain .1slabs.my.id untuk Mahasiswa / Komunitas [Nama Kampus]`,
      emailTemplate: `Yth. Pengurus [Nama Himpunan Mahasiswa / Laboratorium / Komunitas],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Sebagai bentuk dukungan terhadap ekosistem pelajar dan developer muda di Indonesia, 1sLabs menyediakan fasilitas Free Plan Developer Program:\n- Klaim gratis subdomain kustom (*.1slabs.my.id) untuk keperluan belajar, tugas kuliah, dan portofolio\n- Akses ke Customer Portal 1sLabs (File Manager & Node.js App Manager) tanpa syarat kartu kredit\n- Pusat dokumentasi tutorial deployment berbahasa Indonesia di https://1slabs.my.id/docs\n\nSilakan bagikan informasi ini kepada anggota komunitas Anda, atau hubungi kami di +62 851-5629-6580 apabila tertarik mengadakan sesi kolaborasi edukasi/deployment bersama tim engineer 1sLabs.\n\nSalam hangat,\n[Nama Anda] — 1sLabs`,
      instagramDmTemplate: `Halo Kak! Lagi ngerjain tugas web, skripsi, atau project Node.js dan butuh tempat deploy online gratis tanpa kartu kredit?\n\nCobain Free Plan & Subdomain Gratis (*.1slabs.my.id) dari 1sLabs yuk! Langsung cek nama subdomain impianmu di 1slabs.my.id/#hosting dan ikuti panduan deploy mudahnya di 1slabs.my.id/docs ya!`,
      socialCaptionTemplate: `Tugas kuliah web atau REST API Node.js sudah beres di laptop, tapi bingung cara online-kan untuk demo ke dosen atau klien?\n\nBelajar deploy tanpa biaya awal dengan Free Plan Developer Program dari 1sLabs!\n- Dapatkan subdomain eksklusif *.1slabs.my.id\n- Kelola File Manager & aplikasi Node.js langsung dari browser\n- Tanpa syarat kartu kredit\n- Butuh banyak subdomain tambahan? Tersedia Subdomain Pro hanya Rp10.000/bulan!\n\nCek ketersediaan nama subdomain Anda sekarang di: 1slabs.my.id/#hosting`,
      proposalSummaryTemplate: `RINGKASAN PROGRAM: SUBDOMAIN .1SLABS.MY.ID & FREE PLAN DEVELOPER (1sLABS)\n\n1. Free Subdomain & Free Plan Trial: Rp 0 (1x klaim per akun pengguna baru untuk belajar deployment web & Node.js).\n2. Subdomain Pro (*.1slabs.my.id): Rp 10.000 / bulan (bebas kuota, bisa mendaftarkan banyak subdomain untuk berbagai proyek/API).\n3. Custom Domain (.com / .id): Didukung penuh melalui paket Managed Cloud Hosting tahunan dengan bantuan konfigurasi DNS & AutoSSL.`
    }
  },
  {
    id: 'it-consulting',
    name: 'IT Consulting, Audit Sistem & Software Architecture Advisory',
    category: 'Maintenance & Consulting',
    status: 'Terverifikasi & Aktif',
    statusBadgeColor: 'emerald',
    shortDesc: 'Layanan konsultasi strategi teknologi, pemilihan tech stack, audit kualitas kode/database sistem yang lambat, estimasi kelayakan biaya proyek, dan pendampingan pengawasan vendor IT.',
    primaryBenefit: 'Menghindarkan bisnis dari pemborosan puluhan juta rupiah akibat salah pilih teknologi atau salah memilih vendor software.',
    targetCustomerSummary: 'Pemilik bisnis non-teknis, direktur perusahaan yang hendak digitalisasi, startup founder, dan manajer operasional.',
    indicativePrice: 'Konsultasi Awal Gratis | Paket Advisory Mulai Rp750.000 / sesi',
    priceNote: 'Sesi konsultasi awal untuk diskusi kebutuhan proyek & estimasi biaya di 1sLabs adalah GRATIS. Untuk audit arsitektur mendalam, review source code, atau pendampingan khusus, tersedia paket mulai Rp750.000/sesi.',
    actualUrl: '/it-consulting',
    urlLabel: '1slabs.my.id/it-consulting & /schedule',
    screenshotUrl: '/images/playbook/service-it-consulting.png',
    screenshotCaption: 'Tangkapan layar aktual halaman layanan Jasa IT Consulting & Software Architecture Advisory (/it-consulting).',
    marketingPriority: 'Strategis (Trust Builder)',
    portfolioProof: [
      { name: 'Online Meeting Scheduler (/schedule)', desc: 'Sistem penjadwalan sesi konsultasi online bersama technical lead 1sLabs (Google Meet / Zoom / WA Video Call / Tatap Muka Bandung).', url: 'https://1slabs.my.id/schedule' },
      { name: 'Inpartner Enterprise IT Advisory', desc: 'Kontribusi rekayasa solusi enterprise dan automasi proses.', url: 'https://inpartner.id' }
    ],
    overview: {
      explanation: 'Layanan konsultasi dan pendampingan teknis oleh engineer 1sLabs yang terbagi menjadi dua tingkatan: (1) Free Initial IT Consultation untuk membantu calon klien memetakan kebutuhan proyek, memilih teknologi yang tepat, dan mendapatkan estimasi biaya transparan tanpa komitmen awal; serta (2) Dedicated Architecture Advisory & Technical Audit (mulai Rp750.000/sesi) untuk mengaudit source code aplikasi yang lambat/sering down, mengoptimalkan query database, atau mendampingi pemilik bisnis mengawasi pekerjaan vendor IT.',
      purpose: 'Menjadi penasihat teknologi yang objektif dan jujur bagi pemilik bisnis agar setiap rupiah investasi digital mereka tepat sasaran.',
      availableFeatures: [
        'Sesi Discovery & Konsultasi Awal Gratis untuk pemetaan kebutuhan dan estimasi biaya proyek',
        'Audit Arsitektur Software & Review Kualitas Source Code eksisting',
        'Evaluasi pemilihan Tech Stack (React, Next.js, Laravel, Node.js, Python, PostgreSQL, MySQL)',
        'Optimasi Query Database & penurunan waktu respon server (latency)',
        'Perencanaan infrastruktur cloud/VPS dan pendampingan teknis pengawasan vendor IT',
        'Penjadwalan sesi online mandiri di 1slabs.my.id/schedule (terintegrasi konfirmasi email & Google Calendar)'
      ],
      customerBenefits: [
        'Calon klien yang masih ragu atau belum paham IT bisa bertanya dengan nyaman tanpa takut langsung ditagih biaya.',
        'Mencegah kesalahan arsitektur sejak awal yang sering membuat proyek software gagal di tengah jalan.',
        'Jika klien setuju dengan rekomendasi yang disusun, tim engineer 1sLabs juga dapat langsung mengeksekusi pembangunannya.'
      ],
      verificationNote: 'Terverifikasi aktif di /it-consulting dan terhubung langsung dengan halaman penjadwalan meeting /schedule.'
    },
    icp: {
      businessTypes: ['Pemilik Bisnis / Direktur Non-Teknis yang Ingin Digitalisasi', 'Perusahaan yang Sistem Aplikasinya Sering Lambat atau Down Saat Jam Sibuk', 'Founder Startup yang Butuh Second Opinion Arsitektur Sistem', 'Perusahaan yang Sedang Mengevaluasi Penawaran Vendor Software'],
      businessScale: 'UMKM berkembang, startup, hingga perusahaan menengah-besar.',
      industries: ['Semua Sektor Bisnis & Institusi'],
      customerCharacteristics: [
        'Ingin berdiskusi dengan orang teknis yang bisa menjelaskan dengan bahasa bisnis yang mudah dimengerti.',
        'Berhati-hati sebelum mengeluarkan anggaran pengembangan teknologi.'
      ],
      triggerConditions: [
        'Bingung harus mulai dari buat website, pakai SaaS, atau bangun sistem custom.',
        'Baru saja mengalami kegagalan proyek dengan vendor IT sebelumnya.'
      ]
    },
    painPoints: [
      {
        title: 'Salah Pilih Teknologi yang Mengakibatkan Pemborosan Anggaran',
        description: 'Tanpa arahan arsitektur yang benar, bisnis sering membeli server atau membangun fitur rumit yang sebenarnya tidak dibutuhkan.'
      },
      {
        title: 'Sistem Sering Tumbang atau Lambat Saat Pelanggan Sedang Ramai',
        description: 'Query database yang tidak teroptimasi membuat aplikasi macet ketika data transaksi sudah mencapai ribuan baris.'
      },
      {
        title: 'Kesulitan Mengawasi Kualitas Kerja Vendor atau Freelancer IT',
        description: 'Pemilik bisnis non-teknis tidak tahu apakah kode yang diserahkan vendor sudah aman dan sesuai standar atau belum.'
      }
    ],
    marketingAngle: {
      primaryHook: 'Bingung menentukan solusi teknologi yang paling hemat dan tepat untuk bisnis Anda? Mulailah dengan sesi Konsultasi IT & Estimasi Proyek Gratis bersama tim engineer 1sLabs.',
      narrativeStrategy: 'Gunakan layanan IT Consulting sebagai "Door Opener" (pembuka pintu) untuk semua prospek yang masih ragu-ragu. Ketika prospek belum yakin mau membeli layanan apa, jangan paksa mereka memilih produk — ajak saja mereka ke sesi konsultasi gratis di 1slabs.my.id/schedule!',
      valueToHighlight: [
        'Sesi konsultasi awal & estimasi biaya proyek 100% gratis tanpa ikatan kontrak',
        'Penjelasan menggunakan bahasa bisnis yang mudah dipahami, bukan jargon teknis yang membingungkan',
        'Jadwal meeting fleksibel (Google Meet, Zoom, WA Video Call, atau tatap muka untuk area Bandung)',
        'Tersedia juga layanan audit mendalam mulai Rp750.000/sesi untuk sistem kompleks yang sudah berjalan'
      ],
      claimsToAvoid: [
        'Jangan memberikan kesimpulan diagnosis teknis yang pasti sebelum engineer memeriksa sistem klien.'
      ]
    },
    leadGen: {
      howToFind: [
        'Tawarkan kepada seluruh prospek Warm Lead atau Cold Lead yang mengatakan "Kami masih bingung butuh sistem seperti apa" atau "Kami mau diskusi internal dulu".',
        'Cari direktur/owner bisnis di LinkedIn yang sedang membahas transformasi digital atau keluhan operasional.'
      ],
      platforms: ['LinkedIn', 'WhatsApp Follow-up', 'Email Outreach', 'Networking Bisnis'],
      searchKeywords: [
        'Jasa konsultan IT Bandung / Indonesia',
        'Audit sistem informasi & database perusahaan',
        'Konsultasi pembuatan aplikasi bisnis'
      ],
      prospectCriteria: [
        'Pemilik bisnis atau pengambil keputusan yang memiliki masalah operasional/digital namun belum tahu solusi teknis yang paling pas.'
      ],
      validationSteps: [
        'Pastikan prospek memiliki masalah bisnis nyata yang ingin didiskusikan, lalu arahkan memilih slot jadwal di /schedule.'
      ]
    },
    outreach: {
      firstApproachStrategy: 'Turunkan hambatan psikologis prospek dengan menegaskan bahwa Anda tidak sedang memaksa mereka membeli hari ini, melainkan mengundang mereka berdiskusi gratis untuk memetakan solusi.',
      conversationOpener: 'Tawarkan sesi diskusi pemetaan kebutuhan teknologi atau second-opinion gratis bersama technical lead 1sLabs.',
      discoveryQuestions: [
        'Tantangan operasional atau target digital apa yang paling ingin diselesaikan oleh perusahaan Bapak/Ibu dalam 3–6 bulan ke depan?',
        'Apakah Bapak/Ibu lebih nyaman jika kita jadwalkan sesi diskusi singkat 20 menit via Google Meet agar tim engineer kami bisa memberikan saran arsitektur dan estimasi biayanya?'
      ],
      solutionIntroduction: 'Bagikan tautan penjadwalan https://1slabs.my.id/schedule di mana mereka bisa memilih tanggal dan jam diskusi (tersedia slot pagi, siang, sore, hingga malam 19:30 WIB) secara mandiri.',
      followUpStrategy: 'Jika prospek sibuk untuk meeting video, tawarkan alternatif konsultasi melalui chat/voice note WhatsApp terlebih dahulu.'
    },
    objections: [
      {
        objection: '"Kalau ikut sesi konsultasi awal, apakah kami wajib langsung pesan proyek di 1sLabs?"',
        response: 'Sama sekali tidak wajib Pak/Bu. Sesi konsultasi awal ini 100% gratis dan tanpa komitmen kontrak. Tujuannya agar Bapak/Ibu mendapatkan gambaran solusi teknis dan estimasi anggaran yang objektif untuk dibawa ke rapat manajemen.',
        rationale: 'Kejujuran tanpa paksaan justru membuat mayoritas klien merasa nyaman dan akhirnya memilih 1sLabs.'
      }
    ],
    conversion: {
      howToDirectToConsultation: 'Kirimkan link https://1slabs.my.id/schedule (atau bantu isikan jadwal mereka melalui tab "Jadwalkan Diskusi / Meeting" di halaman utama) sehingga konfirmasi jadwal otomatis terkirim ke email prospek dan tim 1sLabs.',
      requiredQualificationInfo: [
        'Nama Kontak Person & Nama Perusahaan',
        'Alamat Email & Nomor WhatsApp aktif',
        'Tanggal, Jam (slot WIB), dan Platform Meeting (Google Meet / Zoom / WA / Offline Bandung)',
        'Catatan singkat topik yang ingin didiskusikan'
      ],
      handoverProcedure: 'Begitu prospek menjadwalkan meeting di /schedule, beri tahu Technical Lead / Owner 1sLabs beserta ringkasan latar belakang bisnis prospek hasil riset Anda.',
      closingStages: [
        'Booking jadwal konsultasi di 1slabs.my.id/schedule',
        'Pelaksanaan sesi Problem Discovery bersama Technical Lead',
        'Rekomendasi solusi (Website, Custom Software, Maintenance, Hosting, atau Paket Audit Mendalam)',
        'Pengiriman Proposal / Quotation resmi & konversi menjadi klien aktif'
      ]
    },
    materials: {
      whatsappTemplate: `Selamat siang Bapak/Ibu [Nama Prospek].\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (1slabs.my.id). Kami memahami bahwa merencanakan pembuatan sistem digital, memilih teknologi yang tepat, atau memperbaiki sistem lama yang sering bermasalah membutuhkan pertimbangan yang matang agar tidak salah investasi.\n\nSebagai langkah awal, tim engineer 1sLabs menyediakan sesi Konsultasi IT & Estimasi Biaya Proyek secara GRATIS (tanpa komitmen awal) untuk membantu memetakan solusi yang paling efisien bagi [Nama Perusahaan].\n\nUntuk audit arsitektur mendalam dan pendampingan teknis khusus, kami juga menyediakan layanan IT Consulting & Architecture Advisory (1slabs.my.id/it-consulting).\n\nApakah Bapak/Ibu berkenan jika kita jadwalkan sesi diskusi singkat 20 menit via Google Meet minggu ini melalui https://1slabs.my.id/schedule? Terima kasih.`,
      emailSubject: `Undangan Sesi Konsultasi Teknis & Pemetaan Digitalisasi Bisnis — [Nama Perusahaan]`,
      emailTemplate: `Yth. Bapak/Ibu Pimpinan [Nama Perusahaan],\n\nPerkenalkan, saya [Nama Anda] dari 1sLabs (https://1slabs.my.id). Banyak pemilik bisnis menunda transformasi digital atau pembaruan website karena khawatir salah memilih teknologi dan biaya yang membengkak.\n\nMelalui layanan IT Consulting & Architecture Advisory 1sLabs, tim engineer kami siap mendampingi Anda dalam:\n- Memilih arsitektur teknologi (website, aplikasi operasional, atau cloud server) yang paling efisien biayanya\n- Mengaudit kendala sistem/database eksisting yang lambat\n- Menyusun estimasi biaya pengembangan dengan prinsip Pay Once (kepemilikan penuh tanpa biaya sewa aplikasi bulanan)\n\nAnda dapat menjadwalkan sesi diskusi awal gratis pada waktu yang paling nyaman bagi Anda melalui halaman penjadwalan resmi kami: https://1slabs.my.id/schedule\n\nHormat kami,\n[Nama Anda] — 1sLabs\nWhatsApp: +62 851-5629-6580`,
      instagramDmTemplate: `Halo Kak / Tim [Nama Bisnis]! Lagi berencana bikin website atau sistem aplikasi untuk bisnis tapi masih bingung harus mulai dari mana dan berapa estimasi biayanya?\n\nYuk ngobrol santai dulu di sesi Konsultasi IT Gratis bareng tim engineer 1sLabs! Kakak bisa pilih jadwal diskusi online sendiri di 1slabs.my.id/schedule tanpa komitmen biaya di awal. Mau kami bantu jadwalkan Kak?`,
      socialCaptionTemplate: `Salah pilih teknologi atau vendor software bisa membuat biaya membengkak tanpa hasil nyata.\n\nSebelum memutuskan membangun website atau sistem aplikasi bisnis, diskusikan dulu kebutuhan Anda bersama tim engineer 1sLabs!\n\n- Konsultasi pemetaan kebutuhan & estimasi biaya awal GRATIS\n- Audit arsitektur software, kode sumber, & optimasi database\n- Rekomendasi objektif dengan bahasa bisnis yang mudah dipahami\n\nPilih jadwal diskusi online Anda sekarang di: 1slabs.my.id/schedule atau pelajari di 1slabs.my.id/it-consulting`,
      proposalSummaryTemplate: `RINGKASAN LAYANAN: IT CONSULTING & ARCHITECTURE ADVISORY (1sLABS)\n\n1. Sesi Konsultasi Awal & Estimasi Proyek: Rp 0 (Gratis — Pemetaan kebutuhan & rekomendasi solusi via Google Meet / Zoom / WA).\n2. Dedicated Architecture Advisory & Technical Audit: Mulai dari Rp750.000 / sesi (Audit source code, optimasi latency database, blueprint arsitektur sistem, & pendampingan pengawasan vendor IT).\n3. Penjadwalan Resmi: https://1slabs.my.id/schedule`
    }
  }
];

