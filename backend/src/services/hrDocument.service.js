const crypto = require('crypto');
const { query } = require('../db');

// Derive 32-byte AES-256 key from JWT_SECRET or HR_ENCRYPTION_KEY
const SECRET_SEED = process.env.HR_ENCRYPTION_KEY || process.env.JWT_SECRET || 'oneslabs_secure_hr_encryption_key_2026_aes256gcm';
const ENCRYPTION_KEY = crypto.createHash('sha256').update(String(SECRET_SEED)).digest();

/**
 * Encrypt sensitive string (NIK, Bank Account Number) using AES-256-GCM
 */
function encryptSensitive(plainText) {
  if (!plainText) return '';
  const clean = String(plainText).trim();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(clean, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

/**
 * Decrypt AES-256-GCM payload
 */
function decryptSensitive(payload) {
  if (!payload || typeof payload !== 'string') return '';
  try {
    const parts = payload.split(':');
    if (parts.length !== 3) return '';
    const iv = Buffer.from(parts[0], 'hex');
    const authTag = Buffer.from(parts[1], 'hex');
    const encryptedText = parts[2];
    const decipher = crypto.createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.warn('[HR Crypto] Failed to decrypt sensitive field:', err.message);
    return '';
  }
}

/**
 * Mask NIK for safe display (e.g. 3273********0001)
 */
function maskNIK(nik) {
  if (!nik) return '-';
  const clean = String(nik).replace(/\D/g, '');
  if (clean.length <= 6) return '****' + clean.slice(-2);
  return `${clean.slice(0, 4)}${'*'.repeat(Math.max(4, clean.length - 8))}${clean.slice(-4)}`;
}

/**
 * Mask Bank Account Number for safe display (e.g. ******4829)
 */
function maskBankAccount(accountNumber) {
  if (!accountNumber) return '-';
  const clean = String(accountNumber).replace(/\s+/g, '');
  if (clean.length <= 4) return '****' + clean;
  return `${'*'.repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatIndonesianDate(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) return String(dateInput || '-');
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function formatEmploymentTypeLabel(type) {
  const map = {
    full_time: 'Full-Time (Waktu Penuh)',
    part_time: 'Part-Time (Paruh Waktu)',
    freelance: 'Freelance / Mitra Independen',
    contract: 'Contract (PKWT / Kontrak Proyek)',
    internship: 'Internship (Program Magang)'
  };
  return map[type] || type || 'Freelance';
}

function formatWorkArrangementLabel(arr) {
  const map = {
    remote: 'Remote (Work From Anywhere)',
    hybrid: 'Hybrid (Kombinasi Remote & Tatap Muka)',
    onsite: 'On-Site (Kantor Operasional)'
  };
  return map[arr] || arr || 'Remote';
}

const DEFAULT_NDA_CLAUSES = {
  confidential_definition:
    'Informasi Rahasia mencakup seluruh kode sumber (source code), arsitektur sistem, kredensial server, database pelanggan, daftar prospek B2B/UMKM, strategi pemasaran digital, playbook internal, dokumen keuangan, harga penawaran khusus, algoritma AI, desain UI/UX yang belum dipublikasikan, serta seluruh informasi teknis maupun bisnis milik 1s Labs atau klien 1s Labs yang diperoleh Pihak Kedua selama masa kerja sama.',
  confidentiality_obligations:
    'Pihak Kedua wajib menjaga kerahasiaan seluruh Informasi Rahasia dengan standar kehati-hatian tertinggi, menyimpan akses kerja menggunakan kredensial yang aman, dan tidak membiarkan pihak ketiga mengakses perangkat atau akun kerja 1s Labs.',
  permitted_usage:
    'Informasi Rahasia hanya boleh digunakan oleh Pihak Kedua semata-mata untuk melaksanakan tugas, tanggung jawab pekerjaan, dan penyelesaian proyek resmi 1s Labs sesuai instruksi Project Manager.',
  disclosure_prohibition:
    'Pihak Kedua dilarang keras menyalin, membocorkan, mempublikasikan, menjual, membagikan, atau memindahkan Informasi Rahasia kepada pihak ketiga mana pun tanpa persetujuan tertulis dari Pihak Pertama.',
  exceptions:
    'Kewajiban kerahasiaan tidak berlaku terhadap informasi yang telah menjadi domain publik secara sah bukan karena kelalaian Pihak Kedua, atau informasi yang wajib diungkapkan berdasarkan perintah pengadilan/hukum yang berlaku di Republik Indonesia dengan pemberitahuan tertulis terlebih dahulu kepada Pihak Pertama.',
  agreement_duration:
    'Kewajiban menjaga kerahasiaan dalam Perjanjian ini berlaku efektif sejak tanggal ditandatangani dan tetap berlaku selama masa kerja atau kemitraan berlangsung.',
  breach_consequences:
    'Pelanggaran terhadap ketentuan Perjanjian Kerahasiaan ini merupakan pelanggaran berat yang memberikan hak kepada Pihak Pertama untuk mengakhiri hubungan kerja/kemitraan secara seketika, mencabut seluruh hak akses, menuntut ganti rugi atas kerugian materiil maupun immateriil, serta menempuh upaya hukum perdata maupun pidana sesuai Undang-Undang Republik Indonesia.',
  dispute_resolution:
    'Segala perselisihan yang timbul dari pelaksanaan Perjanjian ini akan diselesaikan terlebih dahulu secara musyawarah untuk mufakat dalam waktu 30 (tiga puluh) hari kalender. Apabila tidak tercapai kesepakatan, Para Pihak sepakat memilih domisili hukum di Pengadilan Negeri Bandung.'
};

const DEFAULT_SPK_CLAUSES = {
  evaluation_policy:
    'Evaluasi kinerja dilakukan secara berkala oleh Project Manager 1s Labs berdasarkan pencapaian target/KPI, ketepatan waktu penyelesaian deliverables, kualitas pekerjaan, responsivitas komunikasi, dan kepatuhan terhadap budaya kerja 1s Labs.',
  rights_and_obligations:
    'Pihak Pertama berkewajiban memberikan arahan ruang lingkup pekerjaan, akses sistem pendukung yang relevan, serta membayarkan fee/kompensasi sesuai jadwal yang disepakati. Pihak Kedua berkewajiban melaksanakan pekerjaan secara profesional, jujur, berintegritas, mematuhi standar keamanan data, serta melaporkan perkembangan pekerjaan secara berkala.',
  intellectual_property:
    'Seluruh hasil karya, kode program, desain, konten pemasaran, database prospek, dokumentasi, dan kekayaan intelektual yang dihasilkan Pihak Kedua dalam rangka pelaksanaan pekerjaan untuk 1s Labs sepenuhnya menjadi hak milik eksklusif 1s Labs.',
  termination_policy:
    'Perjanjian ini dapat berakhir apabila jangka waktu perjanjian telah selesai, berdasarkan kesepakatan tertulis kedua belah pihak, atau diakhiri lebih awal dengan pemberitahuan tertulis minimal 14 (empat belas) hari kalender sebelumnya. Pihak Pertama berhak mengakhiri perjanjian secara seketika apabila Pihak Kedua melakukan pelanggaran berat, pelanggaran NDA, atau penelantaran tugas.',
  dispute_resolution:
    'Perselisihan yang timbul dari Surat Perjanjian Kerja ini diselesaikan secara musyawarah untuk mufakat. Apabila musyawarah tidak mencapai titik temu, Para Pihak sepakat menyelesaikannya sesuai ketentuan hukum yang berlaku di Republik Indonesia melalui yurisdiksi Kota Bandung.',
  additional_terms:
    'Hal-hal lain yang belum diatur atau perubahan ketentuan dalam Surat Perjanjian Kerja ini akan dituangkan dalam Addendum tertulis yang disetujui dan ditandatangani oleh kedua belah pihak.'
};

/**
 * Ensure default NDA and SPK templates exist in hr_document_templates
 */
async function ensureDefaultDocumentTemplates() {
  const existing = await query('SELECT template_code FROM hr_document_templates');
  const codes = new Set((existing || []).map(r => r.template_code));

  if (!codes.has('NDA_DEFAULT')) {
    await query(
      `INSERT INTO hr_document_templates
       (template_code, doc_type, title, version, first_party_name, first_party_title, first_party_company, first_party_address, clauses_json, is_approved_by_owner, requires_owner_review_note, is_active, created_at)
       VALUES (?, 'NDA', ?, '1.0', 'Dzikri Rabbani', 'Project Manager – 1s Labs', '1s Labs', 'Bandung, Jawa Barat, Indonesia', ?, 1, 'Template standar NDA 1s Labs. Dapat disesuaikan oleh Owner/HR melalui menu HR Documents.', 1, NOW())`,
      [
        'NDA_DEFAULT',
        'PERJANJIAN KERAHASIAAN (NON-DISCLOSURE AGREEMENT)',
        JSON.stringify(DEFAULT_NDA_CLAUSES)
      ]
    );
  }

  if (!codes.has('SPK_DEFAULT')) {
    await query(
      `INSERT INTO hr_document_templates
       (template_code, doc_type, title, version, first_party_name, first_party_title, first_party_company, first_party_address, clauses_json, is_approved_by_owner, requires_owner_review_note, is_active, created_at)
       VALUES (?, 'SPK', ?, '1.0', 'Dzikri Rabbani', 'Project Manager – 1s Labs', '1s Labs', 'Bandung, Jawa Barat, Indonesia', ?, 1, 'Template standar SPK 1s Labs. Pastikan nominal fee dan masa kontrak dikonfigurasi pada setiap kandidat sebelum diterbitkan.', 1, NOW())`,
      [
        'SPK_DEFAULT',
        'SURAT PERJANJIAN KERJA (SPK)',
        JSON.stringify(DEFAULT_SPK_CLAUSES)
      ]
    );
  }
}

/**
 * Render structured HTML for NDA (14 standard sections)
 */
function renderNDAHtml({
  documentNumber,
  version,
  template,
  candidate,
  personalInfo,
  employmentInfo,
  candidateSignature,
  pmSignature,
  contentHash
}) {
  let clauses = DEFAULT_NDA_CLAUSES;
  try {
    if (template && template.clauses_json) {
      clauses = { ...DEFAULT_NDA_CLAUSES, ...JSON.parse(template.clauses_json) };
    }
  } catch {}

  const firstPartyName = template?.first_party_name || 'Dzikri Rabbani';
  const firstPartyTitle = (template?.first_party_title || 'Project Manager – 1s Labs').replace(/1sLabs/g, '1s Labs');
  const firstPartyCompany = (template?.first_party_company || '1s Labs')
    .replace(/\s*\(PT Satu Solusi Digital\)/gi, '')
    .replace(/1sLabs/g, '1s Labs')
    .trim() || '1s Labs';
  const firstPartyAddress = template?.first_party_address || 'Bandung, Jawa Barat, Indonesia';

  const secondPartyName = personalInfo?.full_name_ktp || candidate?.full_name || '-';
  const decryptedNik = personalInfo?.nik_encrypted ? decryptSensitive(personalInfo.nik_encrypted) : '';
  const secondPartyNik = decryptedNik || personalInfo?.nik_masked || '[Belum Diisi]';
  const secondPartyAddress = personalInfo?.address_ktp || candidate?.domicile || '[Belum Diisi]';
  const secondPartyPhone = personalInfo?.phone || candidate?.phone || '-';
  const secondPartyEmail = personalInfo?.personal_email || candidate?.email || '-';
  const jobTitle = employmentInfo?.job_title || candidate?.position_name || 'Mitra / Pekerja';
  const department = employmentInfo?.department || candidate?.department || '1s Labs';

  const todayDisplay = formatIndonesianDate(new Date());

  return `
    <div class="hr-legal-document" style="font-family: 'Georgia', 'Times New Roman', serif; color: #18181b; line-height: 1.65; max-width: 820px; margin: 0 auto; padding: 36px 40px; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px;">
      <!-- 1 & 2. Header, Title & Document Number -->
      <div style="border-bottom: 2px solid #18181b; padding-bottom: 18px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; gap: 16px;">
        <div>
          <img src="https://r0.image2url.com/images/1757349056783-832654d1-b551-403e-9291-8aff487b3668.png" alt="1s Labs Logo" style="height: 36px; width: auto; object-fit: contain; display: block; margin-bottom: 6px;" />
          <div style="font-family: sans-serif; font-size: 11px; color: #52525b;">1s Labs Technology Studio &bull; Bandung, Indonesia &bull; https://1slabs.my.id</div>
        </div>
        <div style="text-align: right; font-family: monospace; font-size: 11px; color: #3f3f46;">
          <div><strong>NO. DOKUMEN:</strong> ${escapeHtml(documentNumber)}</div>
          <div><strong>TANGGAL:</strong> ${escapeHtml(todayDisplay)}</div>
        </div>
      </div>

      <div style="text-align: center; margin-bottom: 28px;">
        <h1 style="font-size: 18px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; margin: 0 0 6px 0; color: #18181b;">
          1. PERJANJIAN KERAHASIAAN (NON-DISCLOSURE AGREEMENT)
        </h1>
        <div style="font-family: monospace; font-size: 12px; color: #52525b; font-weight: 600;">
          2. Nomor: ${escapeHtml(documentNumber)}
        </div>
      </div>

      <p style="font-size: 13px; text-align: justify; margin-bottom: 18px;">
        Perjanjian Kerahasiaan (<em>Non-Disclosure Agreement</em>) ini dibuat dan disepakati pada <strong>${escapeHtml(todayDisplay)}</strong> oleh dan antara:
      </p>

      <!-- 3. Identitas Pihak Pertama -->
      <div style="background: #fafafa; border: 1px solid #e4e4e7; border-radius: 8px; padding: 14px 18px; margin-bottom: 14px; font-size: 13px;">
        <div style="font-weight: 700; margin-bottom: 6px; font-family: sans-serif; font-size: 12px; text-transform: uppercase; color: #27272a;">
          3. PIHAK PERTAMA (Pemberi Informasi / Perusahaan)
        </div>
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <tr><td style="width: 160px; padding: 2px 0; color: #52525b;">Nama Lengkap</td><td style="padding: 2px 0;">: <strong>${escapeHtml(firstPartyName)}</strong></td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Jabatan</td><td style="padding: 2px 0;">: ${escapeHtml(firstPartyTitle)}</td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Perusahaan</td><td style="padding: 2px 0;">: ${escapeHtml(firstPartyCompany)}</td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Kedudukan</td><td style="padding: 2px 0;">: ${escapeHtml(firstPartyAddress)}</td></tr>
        </table>
        <div style="margin-top: 6px; font-size: 12px; color: #52525b;">Selanjutnya disebut sebagai <strong>"PIHAK PERTAMA"</strong> atau <strong>"1s Labs"</strong>.</div>
      </div>

      <!-- 4. Identitas Pihak Kedua -->
      <div style="background: #fafafa; border: 1px solid #e4e4e7; border-radius: 8px; padding: 14px 18px; margin-bottom: 22px; font-size: 13px;">
        <div style="font-weight: 700; margin-bottom: 6px; font-family: sans-serif; font-size: 12px; text-transform: uppercase; color: #27272a;">
          4. PIHAK KEDUA (Penerima Informasi / Pekerja)
        </div>
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <tr><td style="width: 160px; padding: 2px 0; color: #52525b;">Nama Lengkap (KTP)</td><td style="padding: 2px 0;">: <strong>${escapeHtml(secondPartyName)}</strong></td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">NIK</td><td style="padding: 2px 0; font-family: monospace; font-weight: 600;">: ${escapeHtml(secondPartyNik)}</td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Alamat Identitas</td><td style="padding: 2px 0;">: ${escapeHtml(secondPartyAddress)}</td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Email &amp; Telepon</td><td style="padding: 2px 0;">: ${escapeHtml(secondPartyEmail)} / ${escapeHtml(secondPartyPhone)}</td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Posisi &amp; Departemen</td><td style="padding: 2px 0;">: <strong>${escapeHtml(jobTitle)}</strong> (${escapeHtml(department)})</td></tr>
        </table>
        <div style="margin-top: 6px; font-size: 12px; color: #52525b;">Selanjutnya disebut sebagai <strong>"PIHAK KEDUA"</strong>.</div>
      </div>

      <!-- Clauses 5 to 13 -->
      <div style="font-size: 13px; space-y: 14px;">
        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">5. PASAL 1 – DEFINISI INFORMASI RAHASIA</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.confidential_definition)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">6. PASAL 2 – KEWAJIBAN MENJAGA KERAHASIAAN</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.confidentiality_obligations)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">7. PASAL 3 – PENGGUNAAN INFORMASI</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.permitted_usage)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">8. PASAL 4 – LARANGAN PENYEBARAN INFORMASI</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.disclosure_prohibition)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">9. PASAL 5 – PENGECUALIAN KERAHASIAAN</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.exceptions)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">10. PASAL 6 – JANGKA WAKTU PERJANJIAN</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.agreement_duration)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">11. PASAL 7 – KONSEKUENSI PELANGGARAN</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.breach_consequences)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">12. PASAL 8 – PENYELESAIAN PERSELISIHAN</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.dispute_resolution)}</p>
        </div>

        <div style="margin-bottom: 22px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">13. PASAL 9 – PENUTUP</h3>
          <p style="margin: 0; text-align: justify;">
            Demikian Perjanjian Kerahasiaan (NDA) ini dibuat dalam keadaan sadar, tanpa paksaan dari pihak mana pun, serta disetujui secara elektronik oleh Para Pihak untuk dilaksanakan dengan penuh tanggung jawab.
          </p>
        </div>
      </div>

      <!-- 14. Signature Section -->
      <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid #d4d4d8;">
        <div style="font-family: sans-serif; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #52525b; margin-bottom: 14px;">
          14. PENGESAHAN &amp; TANDA TANGAN PARA PIHAK
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
          <!-- Pihak Pertama -->
          <div style="border: 1px solid #e4e4e7; border-radius: 10px; padding: 16px; text-align: center; background: #fafafa;">
            <div style="font-family: sans-serif; font-size: 11px; font-weight: 700; color: #3f3f46; margin-bottom: 8px;">PIHAK PERTAMA (1s Labs)</div>
            <div style="height: 85px; display: flex; align-items: center; justify-content: center; border-bottom: 1px dashed #d4d4d8; margin-bottom: 8px;">
              ${
                pmSignature && pmSignature.signature_image_data
                  ? `<img src="${pmSignature.signature_image_data}" alt="Tanda Tangan PM" style="max-height: 75px; max-width: 200px; object-fit: contain;" />`
                  : `<span style="font-family: sans-serif; font-size: 11px; color: #a1a1aa; font-style: italic;">[Menunggu Tanda Tangan Project Manager]</span>`
              }
            </div>
            <div style="font-weight: 700; font-size: 13px; color: #18181b;">${escapeHtml(firstPartyName)}</div>
            <div style="font-family: sans-serif; font-size: 11px; color: #52525b;">${escapeHtml(firstPartyTitle)}</div>
            ${
              pmSignature
                ? `<div style="font-family: monospace; font-size: 10px; color: #059669; margin-top: 4px;">Ditandatangani: ${escapeHtml(new Date(pmSignature.signed_at).toLocaleString('id-ID'))}</div>`
                : ''
            }
          </div>

          <!-- Pihak Kedua -->
          <div style="border: 1px solid #e4e4e7; border-radius: 10px; padding: 16px; text-align: center; background: #fafafa;">
            <div style="font-family: sans-serif; font-size: 11px; font-weight: 700; color: #3f3f46; margin-bottom: 8px;">PIHAK KEDUA (Pekerja)</div>
            <div style="height: 85px; display: flex; align-items: center; justify-content: center; border-bottom: 1px dashed #d4d4d8; margin-bottom: 8px;">
              ${
                candidateSignature && candidateSignature.signature_image_data
                  ? `<img src="${candidateSignature.signature_image_data}" alt="Tanda Tangan Kandidat" style="max-height: 75px; max-width: 200px; object-fit: contain;" />`
                  : `<span style="font-family: sans-serif; font-size: 11px; color: #a1a1aa; font-style: italic;">[Menunggu Tanda Tangan Kandidat]</span>`
              }
            </div>
            <div style="font-weight: 700; font-size: 13px; color: #18181b;">${escapeHtml(secondPartyName)}</div>
            <div style="font-family: sans-serif; font-size: 11px; color: #52525b;">${escapeHtml(jobTitle)}</div>
            ${
              candidateSignature
                ? `<div style="font-family: monospace; font-size: 10px; color: #059669; margin-top: 4px;">Ditandatangani: ${escapeHtml(new Date(candidateSignature.signed_at).toLocaleString('id-ID'))}</div>`
                : ''
            }
          </div>
        </div>
      </div>

      <!-- Electronic Signature Audit Certificate Footer -->
      <div style="margin-top: 22px; padding: 12px 16px; background: #f4f4f5; border-radius: 8px; font-family: monospace; font-size: 10px; color: #52525b; line-height: 1.5;">
        <div><strong>SERTIFIKAT JEJAK AUDIT DOKUMEN ELEKTRONIK INTERNAL 1S LABS</strong></div>
        <div>Doc No: ${escapeHtml(documentNumber)} | Content SHA-256: ${escapeHtml((contentHash || '').slice(0, 32))}...</div>
        <div>Keterangan: Dokumen ini menggunakan mekanisme Tanda Tangan Elektronik Non-Sertifikasi dengan pencatatan jejak audit internal 1s Labs (waktu, IP, token otorisasi, dan hash integritas). Untuk kebutuhan tanda tangan tersertifikasi PSrE, dapat dilanjutkan melalui penyelenggara PSrE resmi.</div>
      </div>
    </div>
  `;
}

/**
 * Render structured HTML for SPK (21 standard sections)
 */
function renderSPKHtml({
  documentNumber,
  version,
  template,
  candidate,
  personalInfo,
  employmentInfo,
  bankInfo,
  candidateSignature,
  pmSignature,
  contentHash
}) {
  let clauses = DEFAULT_SPK_CLAUSES;
  try {
    if (template && template.clauses_json) {
      clauses = { ...DEFAULT_SPK_CLAUSES, ...JSON.parse(template.clauses_json) };
    }
  } catch {}

  const firstPartyName = template?.first_party_name || 'Dzikri Rabbani';
  const firstPartyTitle = (template?.first_party_title || 'Project Manager – 1s Labs').replace(/1sLabs/g, '1s Labs');
  const firstPartyCompany = (template?.first_party_company || '1s Labs')
    .replace(/\s*\(PT Satu Solusi Digital\)/gi, '')
    .replace(/1sLabs/g, '1s Labs')
    .trim() || '1s Labs';

  const secondPartyName = personalInfo?.full_name_ktp || candidate?.full_name || '-';
  const decryptedNik = personalInfo?.nik_encrypted ? decryptSensitive(personalInfo.nik_encrypted) : '';
  const secondPartyNik = decryptedNik || personalInfo?.nik_masked || '[Belum Diisi]';
  const secondPartyAddress = personalInfo?.address_ktp || candidate?.domicile || '[Belum Diisi]';
  const secondPartyPhone = personalInfo?.phone || candidate?.phone || '-';
  const secondPartyEmail = personalInfo?.personal_email || candidate?.email || '-';

  const jobTitle = employmentInfo?.job_title || candidate?.position_name || '-';
  const department = employmentInfo?.department || candidate?.department || '-';
  const empTypeLabel = formatEmploymentTypeLabel(employmentInfo?.employment_type || candidate?.employment_type_assigned || candidate?.position_employment_type);
  const workArrLabel = formatWorkArrangementLabel(employmentInfo?.work_arrangement || candidate?.work_arrangement_assigned || 'remote');
  const workLocation = employmentInfo?.work_location || 'Remote / Bandung, Indonesia';
  const startDate = employmentInfo?.start_date ? formatIndonesianDate(employmentInfo.start_date) : (candidate?.start_date_assigned ? formatIndonesianDate(candidate.start_date_assigned) : '[Menunggu Konfigurasi Tanggal Mulai]');
  const contractDuration = employmentInfo?.contract_duration || candidate?.contract_duration_assigned || '[Menunggu Konfigurasi Durasi Kontrak oleh HR]';
  const compensationAmount = employmentInfo?.compensation_amount || candidate?.compensation_info || '[BELUM DIKONFIGURASI HR - MEMBUTUHKAN PERSETUJUAN KOMPENSASI]';
  const paymentSchedule = employmentInfo?.payment_schedule || candidate?.payment_schedule_assigned || 'Sesuai Jadwal Pencairan / Milestone Proyek yang Disepakati';
  const jobDescription = employmentInfo?.job_description || candidate?.job_description_assigned || 'Melaksanakan tugas operasional dan pengembangan sesuai posisi serta arahan Project Manager 1s Labs.';
  const responsibilities = employmentInfo?.responsibilities || 'Menjalankan tugas harian secara profesional, menjaga kualitas hasil kerja, dan berkoordinasi aktif dengan tim 1s Labs.';
  const deliverablesKpi = employmentInfo?.deliverables_kpi || 'Target pencapaian, deliverables proyek, dan indikator kinerja utama (KPI) ditetapkan serta dievaluasi secara berkala oleh Project Manager.';

  const bankName = bankInfo?.bank_name || '[Belum Diisi]';
  const bankAccMasked = bankInfo?.account_number_masked || '[Belum Diisi]';
  const bankHolder = bankInfo?.account_holder_name || secondPartyName;

  const todayDisplay = formatIndonesianDate(new Date());

  return `
    <div class="hr-legal-document" style="font-family: 'Georgia', 'Times New Roman', serif; color: #18181b; line-height: 1.65; max-width: 820px; margin: 0 auto; padding: 36px 40px; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 12px;">
      <!-- 1 & 2. Header, Title & Document Number -->
      <div style="border-bottom: 2px solid #18181b; padding-bottom: 18px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; gap: 16px;">
        <div>
          <img src="https://r0.image2url.com/images/1757349056783-832654d1-b551-403e-9291-8aff487b3668.png" alt="1s Labs Logo" style="height: 36px; width: auto; object-fit: contain; display: block; margin-bottom: 6px;" />
          <div style="font-family: sans-serif; font-size: 11px; color: #52525b;">1s Labs Technology Studio &bull; Bandung, Indonesia &bull; https://1slabs.my.id</div>
        </div>
        <div style="text-align: right; font-family: monospace; font-size: 11px; color: #3f3f46;">
          <div><strong>NO. DOKUMEN:</strong> ${escapeHtml(documentNumber)}</div>
          <div><strong>TANGGAL:</strong> ${escapeHtml(todayDisplay)}</div>
        </div>
      </div>

      <div style="text-align: center; margin-bottom: 28px;">
        <h1 style="font-size: 18px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; margin: 0 0 6px 0; color: #18181b;">
          1. SURAT PERJANJIAN KERJA (SPK)
        </h1>
        <div style="font-family: monospace; font-size: 12px; color: #52525b; font-weight: 600;">
          2. Nomor: ${escapeHtml(documentNumber)}
        </div>
      </div>

      <p style="font-size: 13px; text-align: justify; margin-bottom: 18px;">
        Pada hari ini, <strong>${escapeHtml(todayDisplay)}</strong>, telah dibuat dan disepakati Surat Perjanjian Kerja oleh dan antara:
      </p>

      <!-- 3. Identitas Pihak Pertama -->
      <div style="background: #fafafa; border: 1px solid #e4e4e7; border-radius: 8px; padding: 14px 18px; margin-bottom: 14px; font-size: 13px;">
        <div style="font-weight: 700; margin-bottom: 6px; font-family: sans-serif; font-size: 12px; text-transform: uppercase; color: #27272a;">
          3. PIHAK PERTAMA (Pemberi Kerja)
        </div>
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <tr><td style="width: 160px; padding: 2px 0; color: #52525b;">Nama Lengkap</td><td style="padding: 2px 0;">: <strong>${escapeHtml(firstPartyName)}</strong></td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Jabatan</td><td style="padding: 2px 0;">: ${escapeHtml(firstPartyTitle)}</td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Perusahaan</td><td style="padding: 2px 0;">: ${escapeHtml(firstPartyCompany)}</td></tr>
        </table>
        <div style="margin-top: 6px; font-size: 12px; color: #52525b;">Selanjutnya disebut sebagai <strong>"PIHAK PERTAMA"</strong>.</div>
      </div>

      <!-- 4. Identitas Pihak Kedua -->
      <div style="background: #fafafa; border: 1px solid #e4e4e7; border-radius: 8px; padding: 14px 18px; margin-bottom: 22px; font-size: 13px;">
        <div style="font-weight: 700; margin-bottom: 6px; font-family: sans-serif; font-size: 12px; text-transform: uppercase; color: #27272a;">
          4. PIHAK KEDUA (Pekerja / Pelaksana)
        </div>
        <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
          <tr><td style="width: 160px; padding: 2px 0; color: #52525b;">Nama Lengkap (KTP)</td><td style="padding: 2px 0;">: <strong>${escapeHtml(secondPartyName)}</strong></td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">NIK</td><td style="padding: 2px 0; font-family: monospace; font-weight: 600;">: ${escapeHtml(secondPartyNik)}</td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Alamat Identitas</td><td style="padding: 2px 0;">: ${escapeHtml(secondPartyAddress)}</td></tr>
          <tr><td style="padding: 2px 0; color: #52525b;">Email &amp; Telepon</td><td style="padding: 2px 0;">: ${escapeHtml(secondPartyEmail)} / ${escapeHtml(secondPartyPhone)}</td></tr>
        </table>
        <div style="margin-top: 6px; font-size: 12px; color: #52525b;">Selanjutnya disebut sebagai <strong>"PIHAK KEDUA"</strong>.</div>
      </div>

      <!-- Clauses 5 to 20 -->
      <div style="font-size: 13px;">
        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">5. PASAL 1 – JABATAN ATAU POSISI</h3>
          <p style="margin: 0; text-align: justify;">
            PIHAK PERTAMA menunjuk PIHAK KEDUA untuk bekerja pada posisi <strong>${escapeHtml(jobTitle)}</strong> di dalam Departemen <strong>${escapeHtml(department)}</strong> di bawah supervisi langsung <strong>${escapeHtml(employmentInfo?.supervisor_name || firstPartyName)}</strong> (${escapeHtml((employmentInfo?.supervisor_title || firstPartyTitle).replace(/1sLabs/g, '1s Labs'))}).
          </p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">6. PASAL 2 – RUANG LINGKUP PEKERJAAN</h3>
          <p style="margin: 0; text-align: justify; white-space: pre-line;">${escapeHtml(jobDescription)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">7. PASAL 3 – TANGGUNG JAWAB PEKERJAAN</h3>
          <p style="margin: 0; text-align: justify; white-space: pre-line;">${escapeHtml(responsibilities)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">8. PASAL 4 – SISTEM KERJA</h3>
          <p style="margin: 0; text-align: justify;">
            Status ketenagakerjaan/kemitraan PIHAK KEDUA adalah <strong>${escapeHtml(empTypeLabel)}</strong> dengan pengaturan sistem kerja <strong>${escapeHtml(workArrLabel)}</strong> yang berorientasi pada pencapaian hasil (<em>output-driven</em>) dan koordinasi aktif sesuai standar operasional 1s Labs.
          </p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">9. PASAL 5 – LOKASI KERJA</h3>
          <p style="margin: 0; text-align: justify;">
            Lokasi pelaksanaan pekerjaan adalah <strong>${escapeHtml(workLocation)}</strong> dengan koordinasi daring melalui sistem komunikasi resmi 1s Labs.
          </p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">10. PASAL 6 – JANGKA WAKTU PEKERJAAN</h3>
          <p style="margin: 0; text-align: justify;">
            Perjanjian kerja ini berlaku terhitung mulai tanggal <strong>${escapeHtml(startDate)}</strong> dengan masa kerja/durasi kontrak selama <strong>${escapeHtml(contractDuration)}</strong>, dan dapat diperpanjang berdasarkan hasil evaluasi kinerja serta kesepakatan Para Pihak.
          </p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">11. PASAL 7 – NILAI FEE ATAU KOMPENSASI</h3>
          <p style="margin: 0; text-align: justify;">
            Atas pelaksanaan pekerjaan tersebut, PIHAK KEDUA berhak menerima kompensasi/fee sebesar: <strong>${escapeHtml(compensationAmount)}</strong>.
          </p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">12. PASAL 8 – SISTEM PEMBAYARAN</h3>
          <p style="margin: 0; text-align: justify;">
            Pembayaran kompensasi dilaksanakan dengan jadwal/mekanisme <strong>${escapeHtml(paymentSchedule)}</strong> melalui transfer ke rekening resmi PIHAK KEDUA:<br/>
            &bull; Bank: <strong>${escapeHtml(bankName)}</strong><br/>
            &bull; Nomor Rekening (Terproteksi): <strong style="font-family: monospace;">${escapeHtml(bankAccMasked)}</strong><br/>
            &bull; Atas Nama: <strong>${escapeHtml(bankHolder)}</strong>
          </p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">13. PASAL 9 – TARGET DAN DELIVERABLES</h3>
          <p style="margin: 0; text-align: justify; white-space: pre-line;">${escapeHtml(deliverablesKpi)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">14. PASAL 10 – EVALUASI PEKERJAAN</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.evaluation_policy)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">15. PASAL 11 – HAK DAN KEWAJIBAN</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.rights_and_obligations)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">16. PASAL 12 – KERAHASIAAN &amp; HAK KEKAYAAN INTELEKTUAL</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.intellectual_property)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">17. PASAL 13 – PENGAKHIRAN KERJA SAMA</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.termination_policy)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">18. PASAL 14 – PENYELESAIAN PERSELISIHAN</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(clauses.dispute_resolution)}</p>
        </div>

        <div style="margin-bottom: 14px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">19. PASAL 15 – KETENTUAN TAMBAHAN</h3>
          <p style="margin: 0; text-align: justify;">${escapeHtml(employmentInfo?.special_terms || clauses.additional_terms)}</p>
        </div>

        <div style="margin-bottom: 22px;">
          <h3 style="font-size: 13px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase;">20. PASAL 16 – PENUTUP</h3>
          <p style="margin: 0; text-align: justify;">
            Demikian Surat Perjanjian Kerja (SPK) ini dibuat dan disetujui secara sadar oleh kedua belah pihak untuk dilaksanakan sebagaimana mestinya.
          </p>
        </div>
      </div>

      <!-- 21. Signature Section -->
      <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid #d4d4d8;">
        <div style="font-family: sans-serif; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #52525b; margin-bottom: 14px;">
          21. PENGESAHAN &amp; TANDA TANGAN PARA PIHAK
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
          <!-- Pihak Pertama -->
          <div style="border: 1px solid #e4e4e7; border-radius: 10px; padding: 16px; text-align: center; background: #fafafa;">
            <div style="font-family: sans-serif; font-size: 11px; font-weight: 700; color: #3f3f46; margin-bottom: 8px;">PIHAK PERTAMA (1s Labs)</div>
            <div style="height: 85px; display: flex; align-items: center; justify-content: center; border-bottom: 1px dashed #d4d4d8; margin-bottom: 8px;">
              ${
                pmSignature && pmSignature.signature_image_data
                  ? `<img src="${pmSignature.signature_image_data}" alt="Tanda Tangan PM" style="max-height: 75px; max-width: 200px; object-fit: contain;" />`
                  : `<span style="font-family: sans-serif; font-size: 11px; color: #a1a1aa; font-style: italic;">[Menunggu Tanda Tangan Project Manager]</span>`
              }
            </div>
            <div style="font-weight: 700; font-size: 13px; color: #18181b;">${escapeHtml(firstPartyName)}</div>
            <div style="font-family: sans-serif; font-size: 11px; color: #52525b;">${escapeHtml(firstPartyTitle)}</div>
            ${
              pmSignature
                ? `<div style="font-family: monospace; font-size: 10px; color: #059669; margin-top: 4px;">Ditandatangani: ${escapeHtml(new Date(pmSignature.signed_at).toLocaleString('id-ID'))}</div>`
                : ''
            }
          </div>

          <!-- Pihak Kedua -->
          <div style="border: 1px solid #e4e4e7; border-radius: 10px; padding: 16px; text-align: center; background: #fafafa;">
            <div style="font-family: sans-serif; font-size: 11px; font-weight: 700; color: #3f3f46; margin-bottom: 8px;">PIHAK KEDUA (Pekerja)</div>
            <div style="height: 85px; display: flex; align-items: center; justify-content: center; border-bottom: 1px dashed #d4d4d8; margin-bottom: 8px;">
              ${
                candidateSignature && candidateSignature.signature_image_data
                  ? `<img src="${candidateSignature.signature_image_data}" alt="Tanda Tangan Kandidat" style="max-height: 75px; max-width: 200px; object-fit: contain;" />`
                  : `<span style="font-family: sans-serif; font-size: 11px; color: #a1a1aa; font-style: italic;">[Menunggu Tanda Tangan Kandidat]</span>`
              }
            </div>
            <div style="font-weight: 700; font-size: 13px; color: #18181b;">${escapeHtml(secondPartyName)}</div>
            <div style="font-family: sans-serif; font-size: 11px; color: #52525b;">${escapeHtml(jobTitle)}</div>
            ${
              candidateSignature
                ? `<div style="font-family: monospace; font-size: 10px; color: #059669; margin-top: 4px;">Ditandatangani: ${escapeHtml(new Date(candidateSignature.signed_at).toLocaleString('id-ID'))}</div>`
                : ''
            }
          </div>
        </div>
      </div>

      <!-- Electronic Signature Audit Certificate Footer -->
      <div style="margin-top: 22px; padding: 12px 16px; background: #f4f4f5; border-radius: 8px; font-family: monospace; font-size: 10px; color: #52525b; line-height: 1.5;">
        <div><strong>SERTIFIKAT JEJAK AUDIT DOKUMEN ELEKTRONIK INTERNAL 1S LABS</strong></div>
        <div>Doc No: ${escapeHtml(documentNumber)} | Content SHA-256: ${escapeHtml((contentHash || '').slice(0, 32))}...</div>
        <div>Keterangan: Dokumen ini menggunakan mekanisme Tanda Tangan Elektronik Non-Sertifikasi dengan pencatatan jejak audit internal 1s Labs (waktu, IP, token otorisasi, dan hash integritas). Untuk kebutuhan tanda tangan tersertifikasi PSrE, dapat dilanjutkan melalui penyelenggara PSrE resmi.</div>
      </div>
    </div>
  `;
}

/**
 * Generate or refresh current NDA and SPK contracts for a candidate.
 * If an already-signed contract's underlying data changes, creates a new version (v+1)
 * and marks the previous version as superseded so signed documents are NEVER silently altered.
 */
async function generateOrSyncCandidateContracts(candidateId, forceNewVersion = false) {
  await ensureDefaultDocumentTemplates();

  const [candidate] = await query(
    `SELECT c.*, p.name AS position_name, p.department, p.employment_type AS position_employment_type
     FROM hr_candidates c
     LEFT JOIN hr_positions p ON c.position_id = p.id
     WHERE c.id = ? LIMIT 1`,
    [candidateId]
  );
  if (!candidate) throw new Error('Kandidat tidak ditemukan.');

  const [personalInfo] = await query('SELECT * FROM hr_employee_personal_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
  const [employmentInfo] = await query('SELECT * FROM hr_employee_employment_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
  const [bankInfo] = await query('SELECT * FROM hr_employee_bank_info WHERE candidate_id = ? LIMIT 1', [candidateId]);

  const templates = await query('SELECT * FROM hr_document_templates WHERE is_active = 1');
  const ndaTemplate = templates.find(t => t.doc_type === 'NDA') || null;
  const spkTemplate = templates.find(t => t.doc_type === 'SPK') || null;

  const year = new Date().getFullYear();
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  const seq = String(candidateId).padStart(4, '0');

  const results = {};

  for (const docType of ['NDA', 'SPK']) {
    const [currentContract] = await query(
      'SELECT * FROM hr_employee_contracts WHERE candidate_id = ? AND doc_type = ? AND is_current = 1 ORDER BY version DESC LIMIT 1',
      [candidateId, docType]
    );

    const snapshotObj = {
      docType,
      candidateName: personalInfo?.full_name_ktp || candidate.full_name,
      nikMasked: personalInfo?.nik_masked || '',
      address: personalInfo?.address_ktp || '',
      jobTitle: employmentInfo?.job_title || candidate.position_name || '',
      department: employmentInfo?.department || candidate.department || '',
      employmentType: employmentInfo?.employment_type || candidate.employment_type_assigned || '',
      workArrangement: employmentInfo?.work_arrangement || candidate.work_arrangement_assigned || '',
      startDate: employmentInfo?.start_date || candidate.start_date_assigned || '',
      contractDuration: employmentInfo?.contract_duration || candidate.contract_duration_assigned || '',
      compensationAmount: employmentInfo?.compensation_amount || candidate.compensation_info || '',
      paymentSchedule: employmentInfo?.payment_schedule || candidate.payment_schedule_assigned || '',
      bankName: bankInfo?.bank_name || '',
      bankAccMasked: bankInfo?.account_number_masked || '',
      bankHolder: bankInfo?.account_holder_name || ''
    };
    const newHash = crypto.createHash('sha256').update(JSON.stringify(snapshotObj)).digest('hex');

    let targetVersion = currentContract ? currentContract.version : 1;
    let contractId = currentContract ? currentContract.id : null;
    let docNumber = currentContract
      ? currentContract.document_number
      : `1SL/HR-${docType}/${year}/${month}/${seq}-V1`;

    const isAlreadySigned = currentContract && ['candidate_signed', 'pending_pm_signature', 'fully_signed'].includes(currentContract.status);
    const dataChangedAfterSign = isAlreadySigned && currentContract.content_hash && currentContract.content_hash !== newHash;

    if (!currentContract || forceNewVersion || dataChangedAfterSign) {
      if (currentContract) {
        await query(
          "UPDATE hr_employee_contracts SET is_current = 0, status = 'superseded', updated_at = NOW() WHERE id = ?",
          [currentContract.id]
        );
        targetVersion = currentContract.version + 1;
      }
      docNumber = `1SL/HR-${docType}/${year}/${month}/${seq}-V${targetVersion}`;

      const renderedHtml = docType === 'NDA'
        ? renderNDAHtml({
            documentNumber: docNumber,
            version: targetVersion,
            template: ndaTemplate,
            candidate,
            personalInfo,
            employmentInfo,
            candidateSignature: null,
            pmSignature: null,
            contentHash: newHash
          })
        : renderSPKHtml({
            documentNumber: docNumber,
            version: targetVersion,
            template: spkTemplate,
            candidate,
            personalInfo,
            employmentInfo,
            bankInfo,
            candidateSignature: null,
            pmSignature: null,
            contentHash: newHash
          });

      const ins = await query(
        `INSERT INTO hr_employee_contracts
         (candidate_id, doc_type, document_number, version, status, rendered_html, metadata_snapshot_json, content_hash, is_current, created_at)
         VALUES (?, ?, ?, ?, 'pending_candidate_signature', ?, ?, ?, 1, NOW())`,
        [candidateId, docType, docNumber, targetVersion, renderedHtml, JSON.stringify(snapshotObj), newHash]
      );
      contractId = ins.insertId;

      if (dataChangedAfterSign) {
        // Reset onboarding signature status for this document
        const col = docType === 'NDA' ? 'nda_status' : 'spk_status';
        await query(
          `UPDATE hr_employee_onboarding SET ${col} = 'pending_candidate_signature', candidate_signature_status = 'pending', pm_signature_status = 'pending' WHERE candidate_id = ?`,
          [candidateId]
        );
        await query(
          `UPDATE hr_candidates SET ${col} = 'pending_candidate_signature' WHERE id = ?`,
          [candidateId]
        );
      }
    } else {
      // Contract exists and is not signed yet (or hash hasn't changed); re-render HTML with current signatures
      const sigs = await query('SELECT * FROM hr_employee_signatures WHERE contract_id = ? AND is_valid = 1', [contractId]);
      const candSig = sigs.find(s => s.signer_role === 'candidate') || null;
      const pmSig = sigs.find(s => s.signer_role === 'project_manager') || null;

      const renderedHtml = docType === 'NDA'
        ? renderNDAHtml({
            documentNumber: docNumber,
            version: targetVersion,
            template: ndaTemplate,
            candidate,
            personalInfo,
            employmentInfo,
            candidateSignature: candSig,
            pmSignature: pmSig,
            contentHash: newHash
          })
        : renderSPKHtml({
            documentNumber: docNumber,
            version: targetVersion,
            template: spkTemplate,
            candidate,
            personalInfo,
            employmentInfo,
            bankInfo,
            candidateSignature: candSig,
            pmSignature: pmSig,
            contentHash: newHash
          });

      await query(
        'UPDATE hr_employee_contracts SET rendered_html = ?, metadata_snapshot_json = ?, content_hash = ?, updated_at = NOW() WHERE id = ?',
        [renderedHtml, JSON.stringify(snapshotObj), newHash, contractId]
      );
    }

    const [updatedContract] = await query('SELECT * FROM hr_employee_contracts WHERE id = ?', [contractId]);
    const signatures = await query('SELECT id, signer_role, signer_name, signer_title, signature_hash, auth_method, signed_at, signature_image_data FROM hr_employee_signatures WHERE contract_id = ? AND is_valid = 1', [contractId]);
    results[docType] = {
      ...updatedContract,
      signatures
    };
  }

  return results;
}

const DEPARTMENT_ALIASES = {
  marketing: 'Digital Marketing',
  'digital marketing': 'Digital Marketing',
  dm: 'Digital Marketing',
  'sales & marketing': 'Sales & Business Development',
  'business development': 'Sales & Business Development',
  'sales & business development': 'Sales & Business Development',
  sales: 'Sales & Business Development',
  sbd: 'Sales & Business Development',
  engineering: 'Engineering / Development',
  'engineering / development': 'Engineering / Development',
  'software engineering': 'Engineering / Development',
  development: 'Engineering / Development',
  eng: 'Engineering / Development',
  'product design': 'UI/UX Design',
  'ui/ux': 'UI/UX Design',
  'ui/ux design': 'UI/UX Design',
  design: 'UI/UX Design',
  uix: 'UI/UX Design',
  'it & operations': 'IT Support & Infrastructure',
  'it support': 'IT Support & Infrastructure',
  'it support & infrastructure': 'IT Support & Infrastructure',
  operations: 'IT Support & Infrastructure',
  infrastructure: 'IT Support & Infrastructure',
  its: 'IT Support & Infrastructure',
  'finance & admin': 'Finance & People Operations',
  finance: 'Finance & People Operations',
  hr: 'Finance & People Operations',
  'people operations': 'Finance & People Operations',
  'finance & people operations': 'Finance & People Operations',
  hrf: 'Finance & People Operations'
};

/**
 * Resolve canonical department record `{ id, name, code }` from `hr_departments`
 * using ID, exact name/code match, or legacy alias mapping.
 */
async function resolveDepartmentRecord(executor, rawName, rawId = null) {
  const exec = executor || query;
  const rows = await exec('SELECT id, name, code FROM hr_departments WHERE is_active = 1 ORDER BY id ASC');
  const depts = Array.isArray(rows) ? rows : [];

  if (rawId) {
    const byId = depts.find(d => Number(d.id) === Number(rawId));
    if (byId) return { id: byId.id, name: byId.name, code: byId.code || 'EMP' };
  }

  const trimmed = String(rawName || '').trim();
  if (!trimmed) {
    const fallback = depts[0];
    return fallback
      ? { id: fallback.id, name: fallback.name, code: fallback.code || 'EMP' }
      : { id: null, name: 'Digital Marketing', code: 'DM' };
  }

  const lower = trimmed.toLowerCase();
  const exact = depts.find(
    d => String(d.name || '').trim().toLowerCase() === lower || String(d.code || '').trim().toLowerCase() === lower
  );
  if (exact) return { id: exact.id, name: exact.name, code: exact.code || 'EMP' };

  const aliasTarget = DEPARTMENT_ALIASES[lower];
  if (aliasTarget) {
    const aliasMatch = depts.find(d => String(d.name || '').trim().toLowerCase() === aliasTarget.toLowerCase());
    if (aliasMatch) return { id: aliasMatch.id, name: aliasMatch.name, code: aliasMatch.code || 'EMP' };
  }

  const partial = depts.find(d => {
    const dn = String(d.name || '').trim().toLowerCase();
    return dn.includes(lower) || lower.includes(dn);
  });
  if (partial) return { id: partial.id, name: partial.name, code: partial.code || 'EMP' };

  return { id: null, name: trimmed, code: 'EMP' };
}

module.exports = {
  encryptSensitive,
  decryptSensitive,
  maskNIK,
  maskBankAccount,
  resolveDepartmentRecord,
  ensureDefaultDocumentTemplates,
  generateOrSyncCandidateContracts,
  renderNDAHtml,
  renderSPKHtml
};

