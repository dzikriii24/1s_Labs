export interface MarketingPricingPackage {
  id: 'monthly' | 'annual' | 'lifetime';
  name: string;
  badge?: string;
  priceLabel: string;
  periodLabel: string;
  shortDescription: string;
  savingsNote?: string;
  maintenanceLabel: string;
  featureUpdatesLabel: string;
  ctaLabel: string;
  whatsappMessage: string;
  recommended?: boolean;
  features: string[];
}

export interface MarketingFaqItem {
  question: string;
  answer: string;
}

export interface MarketingComparisonRow {
  feature: string;
  monthly: string;
  annual: string;
  lifetime: string;
}

export const KOLEKT_MARKETING_CONFIG = {
  brand: {
    productName: 'KOLEKT',
    makerName: '1sLabs',
    makerUrl: 'https://1slabs.my.id',
    positioning: 'Universal Product Catalog CMS',
    tagline: 'Katalog digital profesional, siap pakai untuk bisnismu.',
    supportingCopy:
      'Kelola seluruh produk bisnismu dalam satu website katalog yang modern, fleksibel, dan mudah digunakan.',
  },
  contact: {
    /** Centralized WhatsApp fallback; overridden dynamically by VITE_WHATSAPP_NUMBER or CMS contact_settings.whatsapp_number */
    defaultWhatsappNumber:
      (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '6285156296580',
    generalInquiryMessage:
      'Halo 1sLabs, saya tertarik dengan produk KOLEKT dan ingin mengetahui lebih lanjut mengenai website katalog produk.',
  },
  demo: {
    title: 'Coba KOLEKT secara langsung',
    description:
      'Jelajahi tampilan katalog dan dashboard admin KOLEKT. Coba bagaimana produk, kategori, dan tampilan website dapat dikelola melalui CMS.',
    loginUrl: '/admin/login?demo=1',
    catalogPreviewUrl: '/',
    email: 'demo@1slabs.my.id',
    password: 'demo1234',
    restrictionNote:
      'Akun demo berjalan dalam mode baca (read-only sandbox) demi keamanan data produksi. Anda tetap dapat membuka seluruh menu admin, melihat struktur atribut dinamis, serta mencoba preview interaktif di Visual Studio.',
  },
  seo: {
    title: 'KOLEKT — Website Katalog Produk Siap Pakai | 1sLabs',
    description:
      'KOLEKT by 1sLabs adalah website katalog produk siap pakai dengan admin CMS, domain, hosting, unlimited produk, dan maintenance. Mulai Rp75.000 per bulan.',
    ogImage: 'https://kolekt.1slabs.my.id/images/previews/catalog-home.jpg',
  },
  hero: {
    eyebrow: 'KOLEKT by 1sLabs',
    headline: 'Website katalog produk profesional, siap digunakan.',
    description:
      'Bangun katalog digital bisnismu tanpa perlu membuat website dari awal. KOLEKT sudah dilengkapi admin CMS, manajemen produk, kategori, branding, domain, hosting, dan maintenance.',
    primaryCta: 'Lihat Paket',
    secondaryCta: 'Coba Demo',
    startingPriceNote: 'Mulai dari Rp75.000/bulan',
  },
  previewTabs: [
    {
      id: 'public',
      label: 'Katalog Publik',
      caption:
        'Tampilan website katalog lengkap dengan navbar dropdown, hero banner otomatis, pencarian instan, filter dinamis, hingga halaman detail produk siap order via WhatsApp.',
      imageUrl: '/images/previews/catalog-home.jpg',
      secondaryImageUrl: '/images/previews/catalog-detail.jpg',
      mobileImageUrl: '/images/previews/catalog-mobile.jpg',
    },
    {
      id: 'dashboard',
      label: 'Dashboard Admin',
      caption:
        'Ringkasan status katalog berbasis database riil: jumlah produk terbit maupun draft, kategori, brand, koleksi, aset media, hingga riwayat publish CMS.',
      imageUrl: '/images/previews/admin-dashboard.jpg',
    },
    {
      id: 'products',
      label: 'Manajemen Produk',
      caption:
        'Filter multi-kategori, pencarian cepat, manajemen varian & harga override, serta form atribut dinamis yang otomatis menyesuaikan kategori produk yang dipilih.',
      imageUrl: '/images/previews/admin-products.jpg',
      secondaryImageUrl: '/images/previews/admin-editor.jpg',
    },
    {
      id: 'customization',
      label: 'Kustomisasi Website',
      caption:
        'Visual Studio 3 panel untuk mengatur urutan section halaman utama, banner, menu navigasi, identitas website, dan tema warna dengan preview desktop/tablet/HP.',
      imageUrl: '/images/previews/admin-studio.jpg',
      secondaryImageUrl: '/images/previews/admin-appearance.jpg',
    },
  ],
  adminShowcaseTabs: [
    {
      id: 'overview',
      label: 'Dashboard Overview',
      title: 'Pantau seluruh katalog dari satu layar',
      description:
        'Lihat metrik produk aktif, draf, kategori, koleksi, dan status publikasi perubahan CMS tanpa perlu memahami teknis server.',
      imageUrl: '/images/previews/admin-dashboard.jpg',
    },
    {
      id: 'catalog',
      label: 'Daftar & Filter Produk',
      title: 'Cari dan filter ribuan item dalam hitungan detik',
      description:
        'Kelompokkan berdasarkan status terbit, kategori, koleksi, brand, ketersediaan, maupun atribut spesifik produk dengan bulk action dan ekspor/impor CSV.',
      imageUrl: '/images/previews/admin-products.jpg',
    },
    {
      id: 'editor',
      label: 'Form Atribut Dinamis',
      title: 'Satu form cerdas untuk semua jenis produk',
      description:
        'Atribut produk otomatis menyesuaikan kategori (misal ukuran & bahan untuk fashion, volume & konsentrasi untuk parfum, atau RAM & storage untuk elektronik).',
      imageUrl: '/images/previews/admin-editor.jpg',
    },
    {
      id: 'studio',
      label: 'Visual Studio',
      title: 'Atur section halaman utama, banner & menu secara visual',
      description:
        'Tambah, urutkan, aktif/nonaktifkan section homepage, banner promosi, dan struktur menu navigasi sambil melihat pratinjau langsung.',
      imageUrl: '/images/previews/admin-studio.jpg',
    },
    {
      id: 'theme',
      label: 'Tema & Tampilan',
      title: 'Sesuaikan warna, font, dan gaya kartu produk',
      description:
        'Atur palet warna utama, latar, tipografi Inter, radius sudut, hingga elemen yang muncul di kartu produk agar selaras dengan karakter brand.',
      imageUrl: '/images/previews/admin-appearance.jpg',
    },
  ],
  benefits: [
    {
      title: 'Siap Digunakan',
      description:
        'Website sudah disiapkan dan dikonfigurasi oleh tim 1sLabs sehingga Anda tidak perlu mengurus setup teknis sendiri.',
    },
    {
      title: 'Produk Tanpa Batas',
      description:
        'Tambahkan dan kelola produk sebanyak yang dibutuhkan tanpa batasan jumlah item berdasarkan paket.',
    },
    {
      title: 'CMS Sepenuhnya Fleksibel',
      description:
        'Kelola tampilan, warna, kategori, banner, navigasi, dan section halaman utama langsung dari dashboard admin.',
    },
    {
      title: 'Termasuk Domain & Hosting',
      description:
        'Setiap paket sudah mencakup penyediaan domain dan hosting awal sesuai ketentuan layanan 1sLabs.',
    },
    {
      title: 'Maintenance Terkelola',
      description:
        'Pemeliharaan teknis website dan penanganan kendala fitur ditangani oleh tim 1sLabs sesuai periode paket.',
    },
    {
      title: 'Jatah Update Fitur Baru',
      description:
        'Dapatkan kuota pengajuan penambahan fitur baru di luar fitur standar untuk menyesuaikan perkembangan bisnis Anda.',
    },
  ],
  featureGroups: [
    {
      category: 'Manajemen Katalog & Produk',
      summary: 'Semua alat inti untuk menyusun produk fisik maupun digital secara rapi.',
      items: [
        {
          name: 'Manajemen Produk Lengkap',
          description:
            'Tambah, edit, duplikasi, dan atur status publish atau draft produk beserta multi-gambar, deskripsi, harga, dan ketersediaan.',
        },
        {
          name: 'Katalog Produk Tanpa Batas',
          description:
            'Tidak ada pembatasan jumlah entri produk per paket. Kapasitas penyimpanan dan hosting mengikuti ketentuan layanan.',
        },
        {
          name: 'Kategori & Subkategori Dinamis',
          description:
            'Susun hierarki kategori (misal Fashion → Outerwear atau Kecantikan → Parfum → EDP) lengkap dengan gambar dan urutan tampil.',
        },
        {
          name: 'Manajemen Brand & Koleksi',
          description:
            'Tampilkan halaman khusus tiap merek dan kelompokkan produk ke dalam koleksi tematik seperti New Arrivals atau Limited Edition.',
        },
        {
          name: 'Atribut Dinamis per Kategori',
          description:
            'Buat atribut spesifikasi kustom (teks, angka, pilihan, warna, satuan ukur) tanpa mengubah kode aplikasi.',
        },
        {
          name: 'Varian Produk Fleksibel',
          description:
            'Kelola pilihan ukuran, volume, warna, atau kapasitas dalam satu halaman produk lengkap dengan harga varian masing-masing.',
        },
      ],
    },
    {
      category: 'Kustomisasi Tampilan & Pengalaman Pengunjung',
      summary: 'Kontrol penuh identitas visual dan cara pelanggan menemukan produk Anda.',
      items: [
        {
          name: 'Visual Studio & Section Homepage',
          description:
            'Aktifkan, susun ulang, dan ubah judul section beranda seperti produk unggulan, grid kategori, brand, koleksi, hingga FAQ.',
        },
        {
          name: 'Manajemen Banner Promosi',
          description:
            'Perbarui slide banner utama untuk desktop maupun mobile lengkap dengan judul, deskripsi, dan tautan campaign.',
        },
        {
          name: 'Navigasi Menu & Footer',
          description:
            'Atur label menu, tautan internal/eksternal, dropdown katalog otomatis, serta kolom informasi pada bagian footer.',
        },
        {
          name: 'Tema & Identitas Brand',
          description:
            'Ubah palet warna, logo, favicon, tata letak kartu produk, rasio gambar, hingga radius sudut langsung dari pengaturan CMS.',
        },
        {
          name: 'Pencarian & Filter Dinamis',
          description:
            'Pengunjung dapat mencari produk berdasarkan nama, brand, koleksi, rentang harga, dan atribut filter yang aktif pada kategori terkait.',
        },
        {
          name: 'Responsif di Desktop, Tablet & HP',
          description:
            'Seluruh halaman katalog dan dashboard admin menyesuaikan layar perangkat secara nyaman tanpa layout terpotong.',
        },
        {
          name: 'Media Library Terpusat',
          description:
            'Unggah, cari, dan kelola aset gambar produk, logo brand, dan banner dengan pelacakan pemakaian file.',
        },
      ],
    },
    {
      category: 'Operasional Bisnis, SEO & Dukungan 1sLabs',
      summary: 'Kesiapan operasional dari integrasi WhatsApp hingga infrastruktur server.',
      items: [
        {
          name: 'Kontrol Visibilitas Fitur',
          description:
            'Sembunyikan harga, status stok, filter tertentu, atau halaman tertentu kapan saja lewat satu sakelar fitur tanpa menghapus data.',
        },
        {
          name: 'Pengaturan Metadata SEO & Sitemap',
          description:
            'Atur SEO title, meta description, gambar Open Graph per halaman maupun produk, dan sitemap XML otomatis.',
        },
        {
          name: 'Manajemen Akun Admin',
          description:
            'Buat beberapa akun login untuk tim dengan pembagian hak akses (Administrator, Content Editor, Catalog Manager).',
        },
        {
          name: 'Integrasi WhatsApp Bisnis',
          description:
            'Setiap halaman produk dilengkapi tombol pesan WhatsApp dengan detail produk, varian terpilih, jumlah, dan tautan otomatis.',
        },
        {
          name: 'Domain, Hosting & Maintenance',
          description:
            'Setup awal, konfigurasi domain, deployment ke hosting, serta pemeliharaan berkala ditangani oleh tim 1sLabs.',
        },
      ],
    },
  ],
  industries: [
    { name: 'Fashion & Apparel', detail: 'Kaos, jaket, jersey, dan busana musiman beserta pilihan ukuran' },
    { name: 'Parfum & Fragrance', detail: 'Komposisi aroma, konsentrasi EDP/EDT, dan varian volume ml' },
    { name: 'Beauty & Skincare', detail: 'Kandungan aktif, tipe kulit, ukuran kemasan, dan seri perawatan' },
    { name: 'Sepatu & Aksesoris', detail: 'Ukuran EU/US, warna, material, dan panduan size chart' },
    { name: 'Elektronik & Gadget', detail: 'Prosesor, RAM, kapasitas penyimpanan, dan spesifikasi teknis' },
    { name: 'Furniture & Home Living', detail: 'Dimensi produk, material kayu/logam, dan varian warna' },
    { name: 'Makanan & Minuman', detail: 'Katalog menu, varian rasa/kemasan, dan pemesanan via WhatsApp' },
    { name: 'Otomotif & Sparepart', detail: 'Kode part SKU, kompatibilitas model, dan kategori suku cadang' },
    { name: 'Perlengkapan Olahraga', detail: 'Alat fitness, gear tim, dan perlengkapan outdoor' },
    { name: 'Produk Digital', detail: 'Template, lisensi, e-book, atau layanan dengan tautan eksternal' },
    { name: 'Grosir & Distributor', detail: 'Katalog B2B terstruktur tanpa menampilkan harga jika diperlukan' },
    { name: 'Berbagai Bisnis Produk', detail: 'Kategori dan atribut bebas dibuat sesuai model usaha Anda' },
  ],
  howItWorks: [
    {
      step: '01',
      title: 'Pilih Paket',
      description: 'Pilih paket KOLEKT yang paling sesuai dengan kebutuhan dan rencana bisnis Anda.',
    },
    {
      step: '02',
      title: 'Hubungi 1sLabs',
      description: 'Konsultasikan kebutuhan domain, branding, dan proses pemesanan melalui WhatsApp 1sLabs.',
    },
    {
      step: '03',
      title: 'Website Disiapkan',
      description: 'Tim 1sLabs membantu setup domain, hosting, identitas brand, dan konfigurasi awal website.',
    },
    {
      step: '04',
      title: 'Kelola Katalog',
      description: 'Login ke dashboard admin dan mulai kelola produk, kategori, dan tampilan website secara mandiri.',
    },
  ],
  pricingPackages: [
    {
      id: 'monthly',
      name: 'Paket Bulanan',
      priceLabel: 'Rp75.000',
      periodLabel: '/ bulan',
      shortDescription: 'Cocok untuk bisnis yang ingin mulai menggunakan katalog digital dengan komitmen bulanan ringan.',
      maintenanceLabel: 'Free maintenance selama langganan aktif',
      featureUpdatesLabel: '2x pengajuan update fitur baru',
      ctaLabel: 'Pilih Paket Bulanan',
      whatsappMessage:
        'Halo 1sLabs, saya tertarik memesan KOLEKT Paket Bulanan Rp75.000/bulan. Mohon informasi mengenai proses pemesanan dan setup website.',
      features: [
        'Website katalog produk KOLEKT siap pakai',
        'Setup awal & konfigurasi oleh tim 1sLabs',
        'Dashboard Admin CMS lengkap',
        'Domain & hosting termasuk dalam layanan',
        'Katalog produk tanpa batas jumlah entri',
        'Manajemen produk, kategori, brand & koleksi',
        'Kustomisasi tema, banner & halaman utama',
        'Free maintenance selama langganan aktif',
        '2x update fitur baru (konsultasi ruang lingkup)',
      ],
    },
    {
      id: 'annual',
      name: 'Paket Tahunan',
      badge: 'Recommended',
      priceLabel: 'Rp750.000',
      periodLabel: '/ tahun',
      shortDescription: 'Pilihan lebih hemat untuk bisnis aktif sepanjang tahun dengan jatah update fitur lebih banyak.',
      savingsNote: 'Hemat Rp150.000 per tahun dibandingkan paket bulanan.',
      maintenanceLabel: 'Free maintenance selama langganan aktif',
      featureUpdatesLabel: '4x pengajuan update fitur baru',
      ctaLabel: 'Pilih Paket Tahunan',
      recommended: true,
      whatsappMessage:
        'Halo 1sLabs, saya tertarik memesan KOLEKT Paket Tahunan Rp750.000/tahun. Mohon informasi mengenai proses pemesanan dan setup website.',
      features: [
        'Website katalog produk KOLEKT siap pakai',
        'Setup awal & konfigurasi oleh tim 1sLabs',
        'Dashboard Admin CMS lengkap',
        'Domain & hosting termasuk dalam layanan',
        'Katalog produk tanpa batas jumlah entri',
        'Manajemen produk, kategori, brand & koleksi',
        'Kustomisasi tema, banner & halaman utama',
        'Free maintenance selama langganan aktif',
        '4x update fitur baru (konsultasi ruang lingkup)',
      ],
    },
    {
      id: 'lifetime',
      name: 'Paket Lifetime',
      priceLabel: 'Rp2.600.000',
      periodLabel: '/ lifetime',
      shortDescription: 'Pembelian satu kali untuk bisnis jangka panjang dengan dukungan maintenance lifetime.',
      maintenanceLabel: 'Free lifetime maintenance',
      featureUpdatesLabel: '4x pengajuan update fitur baru',
      ctaLabel: 'Pilih Paket Lifetime',
      whatsappMessage:
        'Halo 1sLabs, saya tertarik memesan KOLEKT Paket Lifetime Rp2.600.000. Mohon informasi mengenai proses pemesanan dan setup website.',
      features: [
        'Website katalog produk KOLEKT siap pakai',
        'Setup awal & konfigurasi oleh tim 1sLabs',
        'Dashboard Admin CMS lengkap',
        'Domain & hosting termasuk sesuai ketentuan',
        'Katalog produk tanpa batas jumlah entri',
        'Manajemen produk, kategori, brand & koleksi',
        'Kustomisasi tema, banner & halaman utama',
        'Free lifetime maintenance',
        '4x update fitur baru (konsultasi ruang lingkup)',
      ],
    },
  ] as MarketingPricingPackage[],
  comparisonRows: [
    { feature: 'Harga Paket', monthly: 'Rp75.000', annual: 'Rp750.000', lifetime: 'Rp2.600.000' },
    { feature: 'Periode Pembayaran', monthly: 'Bulanan', annual: 'Tahunan', lifetime: 'Sekali Bayar' },
    { feature: 'Setup Website Awal', monthly: 'Termasuk', annual: 'Termasuk', lifetime: 'Termasuk' },
    { feature: 'Domain', monthly: 'Termasuk*', annual: 'Termasuk*', lifetime: 'Termasuk*' },
    { feature: 'Hosting', monthly: 'Termasuk*', annual: 'Termasuk*', lifetime: 'Termasuk*' },
    { feature: 'Unlimited Produk', monthly: 'Ya', annual: 'Ya', lifetime: 'Ya' },
    { feature: 'Admin CMS', monthly: 'Ya', annual: 'Ya', lifetime: 'Ya' },
    { feature: 'Kustomisasi Tema', monthly: 'Ya', annual: 'Ya', lifetime: 'Ya' },
    { feature: 'Manajemen Produk', monthly: 'Ya', annual: 'Ya', lifetime: 'Ya' },
    { feature: 'Manajemen Kategori', monthly: 'Ya', annual: 'Ya', lifetime: 'Ya' },
    { feature: 'Manajemen Brand', monthly: 'Ya', annual: 'Ya', lifetime: 'Ya' },
    { feature: 'Manajemen Koleksi', monthly: 'Ya', annual: 'Ya', lifetime: 'Ya' },
    { feature: 'Maintenance', monthly: 'Selama aktif', annual: 'Selama aktif', lifetime: 'Lifetime' },
    { feature: 'Update Fitur Baru', monthly: '2x', annual: '4x', lifetime: '4x' },
  ] as MarketingComparisonRow[],
  serviceTerms: {
    maintenanceDefinition:
      'Maintenance mencakup pemeliharaan website agar tetap berjalan normal dan penanganan kendala pada fitur standar yang sudah tersedia.',
    featureUpdateDefinition:
      'Update fitur merupakan kesempatan untuk mengajukan penambahan fitur baru di luar fitur standar KOLEKT. Detail dan ruang lingkup pengembangan akan dikonsultasikan terlebih dahulu bersama tim 1sLabs.',
    domainHostingNote:
      'Cakupan ekstensi domain standar, durasi registrasi & perpanjangan domain, kapasitas sumber daya hosting, serta ketentuan layanan paket lifetime mengikuti kesepakatan layanan resmi bersama tim 1sLabs saat pemesanan.',
  },
  faqs: [
    {
      question: 'Apa itu KOLEKT?',
      answer:
        'KOLEKT adalah platform website katalog produk yang dilengkapi dashboard admin CMS untuk mengelola produk, kategori, brand, konten, dan tampilan website secara mandiri.',
    },
    {
      question: 'Apakah KOLEKT hanya untuk katalog jersey?',
      answer:
        'Tidak. KOLEKT dapat digunakan untuk berbagai jenis produk seperti fashion, parfum, elektronik, skincare, furniture, dan produk bisnis lainnya.',
    },
    {
      question: 'Apakah website sudah siap digunakan?',
      answer:
        'Ya. Tim 1sLabs membantu proses setup awal hingga website siap digunakan sesuai konfigurasi yang disepakati.',
    },
    {
      question: 'Apakah domain dan hosting sudah termasuk?',
      answer:
        'Ya, domain dan hosting sudah termasuk dalam paket. Ketentuan domain dan hosting mengikuti layanan yang disepakati bersama tim 1sLabs.',
    },
    {
      question: 'Apakah saya bisa menambahkan produk sendiri?',
      answer:
        'Ya. Produk dapat ditambahkan, diedit, dan dikelola melalui dashboard admin tanpa perlu coding.',
    },
    {
      question: 'Apakah jumlah produk dibatasi?',
      answer:
        'Tidak ada batas jumlah produk berdasarkan paket KOLEKT. Penggunaan penyimpanan dan sumber daya hosting tetap mengikuti ketentuan layanan.',
    },
    {
      question: 'Apakah saya bisa mengubah desain website?',
      answer:
        'Ya. Admin dapat mengatur tema, warna, logo, banner, section, navigasi, dan pengaturan tampilan yang tersedia melalui CMS.',
    },
    {
      question: 'Apakah saya harus bisa coding?',
      answer:
        'Tidak. KOLEKT dirancang agar pemilik bisnis dapat mengelola katalog melalui dashboard admin.',
    },
    {
      question: 'Apakah website bisa diakses melalui HP?',
      answer:
        'Ya. Website dirancang responsif untuk desktop, tablet, dan smartphone.',
    },
    {
      question: 'Apakah tersedia maintenance?',
      answer:
        'Ya. Seluruh paket sudah termasuk maintenance sesuai periode paket. Paket lifetime mendapatkan maintenance lifetime sesuai ketentuan layanan.',
    },
    {
      question: 'Apa yang dimaksud dengan update fitur?',
      answer:
        'Update fitur adalah kesempatan untuk mengajukan penambahan fungsi baru di luar fitur standar yang sudah tersedia. Ruang lingkup pengembangan dikonsultasikan bersama tim 1sLabs.',
    },
    {
      question: 'Apakah bisa mencoba demo terlebih dahulu?',
      answer:
        'Ya. Pengunjung dapat mencoba demo KOLEKT melalui halaman login demo yang tersedia dengan kredensial yang tercantum di halaman ini.',
    },
    {
      question: 'Apakah bisa menggunakan domain bisnis sendiri?',
      answer:
        'Konsultasikan kebutuhan domain dengan tim 1sLabs sebelum pemesanan agar konfigurasi domain dapat disesuaikan.',
    },
    {
      question: 'Bagaimana cara memesan KOLEKT?',
      answer:
        'Pilih paket yang diinginkan, kemudian hubungi tim 1sLabs melalui WhatsApp untuk melanjutkan proses pemesanan.',
    },
  ] as MarketingFaqItem[],
  finalCta: {
    title: 'Siap memiliki katalog digital untuk bisnismu?',
    description:
      'Mulai gunakan KOLEKT dan kelola katalog produkmu sendiri dengan website yang profesional, fleksibel, dan siap digunakan.',
    primaryCta: 'Hubungi 1sLabs',
    secondaryCta: 'Coba Demo',
    note: 'Mulai dari Rp75.000/bulan.',
  },
};
