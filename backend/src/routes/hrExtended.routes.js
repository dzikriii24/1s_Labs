const express = require('express');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { query, withTransaction } = require('../db');
const { sendHREmail } = require('../services/hrEmail.service');
const {
  encryptSensitive,
  decryptSensitive,
  maskNIK,
  maskBankAccount,
  resolveDepartmentRecord,
  ensureDefaultDocumentTemplates,
  generateOrSyncCandidateContracts
} = require('../services/hrDocument.service');

const publicRouter = express.Router();
const adminRouter = express.Router();

// ============================================================================
// FILE UPLOAD CONFIGURATIONS (Resumes & Onboarding Documents)
// ============================================================================
const hrUploadsBase = path.join(__dirname, '../../uploads/hr');
const resumesDir = path.join(hrUploadsBase, 'resumes');
const onboardingDocsDir = path.join(hrUploadsBase, 'onboarding');

[hrUploadsBase, resumesDir, onboardingDocsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, resumesDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const rand = crypto.randomBytes(10).toString('hex');
    cb(null, `cv_${Date.now()}_${rand}${ext}`);
  }
});

const onboardingDocStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, onboardingDocsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const rand = crypto.randomBytes(10).toString('hex');
    cb(null, `doc_${Date.now()}_${rand}${ext}`);
  }
});

const allowedDocFilter = (req, file, cb) => {
  const allowedExt = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExt.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Format file tidak didukung. Gunakan PDF, DOC, DOCX, JPG, PNG, atau WebP.'), false);
  }
};

const uploadResumeMiddleware = multer({
  storage: resumeStorage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: allowedDocFilter
});

const uploadOnboardingDocMiddleware = multer({
  storage: onboardingDocStorage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: allowedDocFilter
});

function sanitize(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[<>]/g, '').trim();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

// Simple in-memory rate limiter for public applications
const publicApplyRateMap = new Map();
function checkRateLimit(ip, maxPerWindow = 10, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const entry = publicApplyRateMap.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 1;
    entry.resetAt = now + windowMs;
  } else {
    entry.count += 1;
  }
  publicApplyRateMap.set(ip, entry);
  return entry.count <= maxPerWindow;
}

// ============================================================================
// 1. PUBLIC CAREERS & APPLICATION ENDPOINTS
// ============================================================================

/**
 * GET /api/hr/public/careers
 * List all active & public job vacancies for https://1slabs.my.id/careers
 */
publicRouter.get('/public/careers', async (req, res) => {
  try {
    const { department, employment_type, work_arrangement, search } = req.query;
    let where = ["p.status = 'active'", 'COALESCE(p.is_public, 1) = 1'];
    const params = [];

    if (department && department !== 'all') {
      where.push('p.department = ?');
      params.push(department);
    }
    if (employment_type && employment_type !== 'all') {
      where.push('p.employment_type = ?');
      params.push(employment_type);
    }
    if (work_arrangement && work_arrangement !== 'all') {
      where.push('p.work_arrangement = ?');
      params.push(work_arrangement);
    }
    if (search && search.trim()) {
      where.push('(p.name LIKE ? OR p.department LIKE ? OR p.description LIKE ?)');
      const q = `%${search.trim()}%`;
      params.push(q, q, q);
    }

    const positions = await query(
      `SELECT p.id, p.name, p.department, p.employment_type, p.location,
              COALESCE(p.work_arrangement, 'remote') AS work_arrangement,
              p.description, p.responsibilities, p.requirements, p.benefits,
              p.compensation_info, p.application_deadline, p.quota,
              COALESCE(p.category, p.department) AS category,
              p.status, p.created_at,
              COUNT(c.id) AS applicants_count
       FROM hr_positions p
       LEFT JOIN hr_candidates c ON p.id = c.position_id
       WHERE ${where.join(' AND ')}
       GROUP BY p.id
       ORDER BY p.id ASC`,
      params
    );

    const departments = await query('SELECT id, name, code, description FROM hr_departments WHERE is_active = 1 ORDER BY id ASC');

    return res.json({
      success: true,
      positions,
      departments
    });
  } catch (err) {
    console.error('Error fetching public careers:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar lowongan pekerjaan.' });
  }
});

/**
 * GET /api/hr/public/careers/:id
 */
publicRouter.get('/public/careers/:id', async (req, res) => {
  try {
    const [position] = await query(
      `SELECT p.*, COUNT(c.id) AS applicants_count
       FROM hr_positions p
       LEFT JOIN hr_candidates c ON p.id = c.position_id
       WHERE p.id = ?
       GROUP BY p.id LIMIT 1`,
      [req.params.id]
    );
    if (!position) {
      return res.status(404).json({ success: false, message: 'Lowongan pekerjaan tidak ditemukan.' });
    }
    return res.json({ success: true, position });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memuat detail lowongan.' });
  }
});

/**
 * POST /api/hr/public/upload-cv
 * Upload CV/Resume file for public job application
 */
publicRouter.post('/public/upload-cv', (req, res) => {
  uploadResumeMiddleware.single('file')(req, res, err => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message || 'Gagal mengunggah file CV.' });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File CV tidak ditemukan.' });
    }
    const fileUrl = `/api/uploads/hr/resumes/${req.file.filename}`;
    return res.json({
      success: true,
      message: 'CV / Resume berhasil diunggah.',
      file_url: fileUrl,
      original_name: req.file.originalname,
      size: req.file.size
    });
  });
});

/**
 * POST /api/hr/public/apply
 * Public Job Application Submission -> Auto-inserts into hr_candidates
 */
publicRouter.post('/public/apply', async (req, res) => {
  try {
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(String(clientIp))) {
      return res.status(429).json({
        success: false,
        message: 'Terlalu banyak permintaan pendaftaran dari perangkat Anda. Silakan coba beberapa saat lagi.'
      });
    }

    const {
      full_name,
      email,
      phone,
      position_id,
      domicile,
      education,
      work_experience,
      skills,
      portfolio_url,
      resume_url,
      cover_letter,
      data_consent
    } = req.body;

    if (!full_name || !full_name.trim()) {
      return res.status(400).json({ success: false, message: 'Nama lengkap wajib diisi.' });
    }
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Alamat email aktif tidak valid.' });
    }
    if (!phone || !phone.trim()) {
      return res.status(400).json({ success: false, message: 'Nomor telepon / WhatsApp wajib diisi.' });
    }
    if (!position_id) {
      return res.status(400).json({ success: false, message: 'Posisi yang dilamar wajib dipilih.' });
    }
    if (!data_consent) {
      return res.status(400).json({
        success: false,
        message: 'Anda wajib menyetujui kebijakan pemrosesan data pribadi untuk melamar.'
      });
    }

    const [position] = await query('SELECT * FROM hr_positions WHERE id = ? LIMIT 1', [position_id]);
    if (!position || position.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Lowongan yang dipilih sudah tidak aktif atau tidak ditemukan.'
      });
    }

    if (position.application_deadline) {
      const deadline = new Date(position.application_deadline);
      deadline.setHours(23, 59, 59, 999);
      if (deadline < new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Batas waktu pendaftaran untuk posisi ini telah berakhir.'
        });
      }
    }

    const cleanEmail = email.trim().toLowerCase().slice(0, 190);
    const cleanName = sanitize(full_name).slice(0, 190);
    const cleanPhone = sanitize(phone).slice(0, 50);

    // Prevent duplicate application for the same position
    const [existing] = await query(
      'SELECT id, recruitment_status FROM hr_candidates WHERE LOWER(email) = ? AND position_id = ? LIMIT 1',
      [cleanEmail, position_id]
    );

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Email ${cleanEmail} sudah terdaftar sebagai pelamar untuk posisi ${position.name}. Tim HR kami sedang meninjau lamaran Anda.`
      });
    }

    const cleanDomicile = domicile ? sanitize(domicile).slice(0, 190) : null;
    const cleanEdu = education ? sanitize(education).slice(0, 190) : null;
    const cleanExp = work_experience ? sanitize(work_experience).slice(0, 5000) : null;
    const cleanSkills = skills ? sanitize(skills).slice(0, 2000) : null;
    const cleanCover = cover_letter ? sanitize(cover_letter).slice(0, 5000) : null;
    const cleanPortfolio = portfolio_url ? sanitize(portfolio_url).slice(0, 500) : null;
    const cleanResume = resume_url ? sanitize(resume_url).slice(0, 500) : null;

    const compiledNotes = [
      cleanDomicile ? `Domisili: ${cleanDomicile}` : null,
      cleanEdu ? `Pendidikan: ${cleanEdu}` : null,
      cleanSkills ? `Keahlian: ${cleanSkills}` : null,
      cleanCover ? `Motivasi: ${cleanCover}` : null
    ].filter(Boolean).join('\n');

    const insertRes = await query(
      `INSERT INTO hr_candidates
       (position_id, full_name, email, phone, source, recruitment_status, email_status,
        domicile, education, work_experience, skills, cover_letter,
        resume_url, portfolio_url, notes, data_consent,
        employment_type_assigned, work_arrangement_assigned,
        last_activity_at, created_at)
       VALUES (?, ?, ?, ?, 'website', 'new_candidate', 'not_contacted',
               ?, ?, ?, ?, ?,
               ?, ?, ?, 1,
               ?, ?,
               NOW(), NOW())`,
      [
        position.id,
        cleanName,
        cleanEmail,
        cleanPhone,
        cleanDomicile,
        cleanEdu,
        cleanExp,
        cleanSkills,
        cleanCover,
        cleanResume,
        cleanPortfolio,
        compiledNotes || null,
        position.employment_type || 'full_time',
        position.work_arrangement || 'remote'
      ]
    );

    const candidateId = insertRes.insertId;

    // Log activity
    await query(
      `INSERT INTO hr_candidate_activities
       (candidate_id, activity_type, title, description, metadata_json, created_by, created_at)
       VALUES (?, 'application_submitted', ?, ?, ?, 'Candidate (Public Careers)', NOW())`,
      [
        candidateId,
        `Lamaran Masuk via Halaman Careers: ${position.name}`,
        `${cleanName} (${cleanEmail}) mendaftar posisi ${position.name} (${position.department}). Domisili: ${cleanDomicile || '-'}.`,
        JSON.stringify({ position_id: position.id, position_name: position.name, domicile: cleanDomicile, education: cleanEdu })
      ]
    );

    // Notify HR Admin
    await query(
      `INSERT INTO hr_notifications (type, candidate_id, title, message, is_read, created_at)
       VALUES ('new_application', ?, ?, ?, 0, NOW())`,
      [
        candidateId,
        `Pelamar Baru: ${cleanName} – ${position.name}`,
        `${cleanName} (${cleanEmail}) baru saja mengirimkan lamaran melalui halaman Careers 1sLabs untuk posisi ${position.name}.`
      ]
    );

    // Send Automated Confirmation Email to Candidate (non-blocking)
    sendHREmail({
      candidateId,
      to: cleanEmail,
      toName: cleanName,
      subject: `Konfirmasi Pendaftaran Lamaran 1sLabs – ${position.name}`,
      htmlContent: `
        <p>Halo <strong>${cleanName}</strong>,</p>
        <p>Terima kasih telah mengirimkan lamaran kerja untuk posisi <strong>${position.name}</strong> (${position.department}) melalui portal karir resmi <strong>1sLabs</strong>.</p>
        <p>Berkas pendaftaran Anda telah tercatat di dalam sistem rekrutmen kami dengan rincian:</p>
        <div style="background: #fafafa; border: 1px solid #e4e4e7; border-radius: 8px; padding: 14px 18px; margin: 16px 0; font-size: 13px;">
          <p style="margin: 4px 0;"><strong>Nama Pelamar:</strong> ${cleanName}</p>
          <p style="margin: 4px 0;"><strong>Posisi:</strong> ${position.name}</p>
          <p style="margin: 4px 0;"><strong>Departemen:</strong> ${position.department}</p>
          <p style="margin: 4px 0;"><strong>Status Awal:</strong> New Application (Dalam Peninjauan Tim HR)</p>
        </div>
        <p>Tim HR &amp; Talent Acquisition 1sLabs akan meninjau profil serta portofolio Anda. Apabila kualifikasi Anda sesuai, kami akan mengirimkan undangan tahap berikutnya melalui email resmi <strong>hr@1slabs.my.id</strong>.</p>
        <p>Salam hangat,<br><strong>Tim Rekrutmen 1sLabs</strong></p>
      `
    }).catch(e => console.warn('[Public Apply] Confirmation email notice:', e.message));

    return res.json({
      success: true,
      message: 'Lamaran Anda berhasil dikirim! Tim HR 1sLabs telah menerima berkas Anda.',
      application: {
        candidate_id: candidateId,
        full_name: cleanName,
        email: cleanEmail,
        position_name: position.name,
        status: 'new_candidate'
      }
    });
  } catch (err) {
    console.error('Error submitting public job application:', err);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memproses lamaran Anda. Silakan coba lagi.'
    });
  }
});

// ============================================================================
// 2. PUBLIC PERSONALIZED EMPLOYEE ONBOARDING ENDPOINTS
// ============================================================================

const ELIGIBLE_ONBOARDING_STATUSES = [
  'offered',
  'accepted',
  'passed_interview',
  'onboarding_pending',
  'documents_pending',
  'hr_verification',
  'active_employee'
];

/**
 * Helper to validate onboarding token and load candidate + onboarding context
 */
async function verifyOnboardingToken(token) {
  if (!token || String(token).length < 24) {
    return { error: 'Tautan onboarding tidak valid.', status: 400 };
  }

  const [tokRecord] = await query(
    `SELECT t.*, c.full_name, c.email, c.phone, c.position_id, c.recruitment_status,
            c.domicile, c.compensation_info, c.employment_type_assigned, c.work_arrangement_assigned,
            c.start_date_assigned, c.contract_duration_assigned, c.payment_schedule_assigned,
            c.supervisor_assigned, c.job_description_assigned,
            p.name AS position_name, p.department, p.employment_type AS position_employment_type,
            p.work_arrangement AS position_work_arrangement, p.location AS position_location,
            p.description AS position_description, p.responsibilities AS position_responsibilities
     FROM hr_onboarding_tokens t
     JOIN hr_candidates c ON t.candidate_id = c.id
     LEFT JOIN hr_positions p ON c.position_id = p.id
     WHERE t.token = ?
     LIMIT 1`,
    [token]
  );

  if (!tokRecord) {
    return { error: 'Tautan onboarding tidak ditemukan atau tidak terdaftar.', status: 404 };
  }

  if (tokRecord.status === 'revoked') {
    return { error: 'Tautan onboarding ini telah dinonaktifkan oleh Administrator HR. Silakan hubungi hr@1slabs.my.id.', status: 403 };
  }

  if (new Date(tokRecord.expires_at) < new Date() && tokRecord.status !== 'completed') {
    return { error: 'Masa berlaku tautan onboarding ini telah berakhir. Silakan hubungi tim HR 1sLabs untuk memperbarui akses.', status: 410 };
  }

  if (!ELIGIBLE_ONBOARDING_STATUSES.includes(tokRecord.recruitment_status)) {
    return { error: 'Akses onboarding hanya tersedia bagi kandidat yang telah dinyatakan lolos seleksi.', status: 403 };
  }

  return { tokRecord };
}

/**
 * GET /api/hr/public/onboarding/:token
 * Load personalized onboarding portal data
 */
publicRouter.get('/public/onboarding/:token', async (req, res) => {
  try {
    const check = await verifyOnboardingToken(req.params.token);
    if (check.error) {
      return res.status(check.status || 400).json({ success: false, message: check.error });
    }

    const tok = check.tokRecord;
    const candidateId = tok.candidate_id;

    // Update last accessed timestamp
    await query(
      'UPDATE hr_onboarding_tokens SET last_accessed_at = NOW(), access_count = access_count + 1 WHERE id = ?',
      [tok.id]
    );

    // Ensure onboarding record exists
    let [onboarding] = await query('SELECT * FROM hr_employee_onboarding WHERE candidate_id = ? LIMIT 1', [candidateId]);
    if (!onboarding) {
      await query(
        `INSERT INTO hr_employee_onboarding
         (candidate_id, token_id, current_step, completion_percentage, administration_status, nda_status, spk_status, created_at)
         VALUES (?, ?, 1, 10, 'in_progress', 'pending_candidate_signature', 'pending_candidate_signature', NOW())`,
        [candidateId, tok.id]
      );
      [onboarding] = await query('SELECT * FROM hr_employee_onboarding WHERE candidate_id = ? LIMIT 1', [candidateId]);
    }

    // Ensure employment info record exists (seeded from HR candidate & position settings)
    let [employmentInfo] = await query('SELECT * FROM hr_employee_employment_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
    if (!employmentInfo) {
      const year = new Date().getFullYear();
      const empCode = `1SL-EMP-${year}-${String(candidateId).padStart(3, '0')}`;
      const resolvedDept = await resolveDepartmentRecord(query, tok.department || 'Digital Marketing');
      await query(
        `INSERT INTO hr_employee_employment_info
         (candidate_id, employee_code, job_title, department, department_id, employment_type, work_arrangement, work_location,
          start_date, contract_duration, supervisor_name, supervisor_title, job_description, responsibilities,
          compensation_amount, payment_schedule, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Project Manager – 1s Labs', ?, ?, ?, ?, NOW())`,
        [
          candidateId,
          empCode,
          tok.position_name || 'Specialist',
          resolvedDept.name,
          resolvedDept.id,
          tok.employment_type_assigned || tok.position_employment_type || 'freelance',
          tok.work_arrangement_assigned || tok.position_work_arrangement || 'remote',
          tok.position_location || 'Remote / Bandung, Indonesia',
          tok.start_date_assigned || new Date().toISOString().slice(0, 10),
          tok.contract_duration_assigned || '6 Bulan (Evaluasi Berkala)',
          tok.supervisor_assigned || 'Dzikri Rabbani',
          tok.job_description_assigned || tok.position_description || 'Melaksanakan tugas dan pengembangan sesuai posisi di 1s Labs.',
          tok.position_responsibilities || 'Bertanggung jawab atas pencapaian target dan deliverables tim.',
          tok.compensation_info || 'Sesuai Penawaran Kerja (Offering) HR 1s Labs',
          tok.payment_schedule_assigned || 'Bulanan / Per Milestone Proyek'
        ]
      );
      [employmentInfo] = await query('SELECT * FROM hr_employee_employment_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
    }

    // Load personal info (NEVER return raw encrypted NIK to general payload, only masked + boolean flag)
    const [personalRaw] = await query('SELECT * FROM hr_employee_personal_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
    const personalInfo = personalRaw
      ? {
          full_name_ktp: personalRaw.full_name_ktp,
          nik_masked: personalRaw.nik_masked,
          has_nik: Boolean(personalRaw.nik_encrypted),
          address_ktp: personalRaw.address_ktp,
          domicile_address: personalRaw.domicile_address,
          phone: personalRaw.phone,
          personal_email: personalRaw.personal_email,
          birth_place: personalRaw.birth_place,
          birth_date: personalRaw.birth_date,
          emergency_contact_name: personalRaw.emergency_contact_name,
          emergency_contact_phone: personalRaw.emergency_contact_phone,
          ktp_file_url: personalRaw.ktp_file_url,
          data_processing_consent: Boolean(personalRaw.data_processing_consent)
        }
      : null;

    // Load bank info (masked account number)
    const [bankRaw] = await query('SELECT * FROM hr_employee_bank_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
    const bankInfo = bankRaw
      ? {
          bank_name: bankRaw.bank_name,
          account_number_masked: bankRaw.account_number_masked,
          has_account_number: Boolean(bankRaw.account_number_encrypted),
          account_holder_name: bankRaw.account_holder_name,
          bank_branch: bankRaw.bank_branch
        }
      : null;

    // Supporting documents
    const documents = await query(
      'SELECT id, doc_category, doc_title, file_url, file_type, verification_status, created_at FROM hr_employee_documents WHERE candidate_id = ? ORDER BY id DESC',
      [candidateId]
    );

    // Generate / sync current NDA and SPK contracts
    const contracts = await generateOrSyncCandidateContracts(candidateId, false);

    // Check if employee record already activated
    const [employeeRecord] = await query(
      'SELECT employee_id, full_name, department_name, position_title, employment_status, start_date, activated_at FROM hr_employees WHERE candidate_id = ? LIMIT 1',
      [candidateId]
    );

    return res.json({
      success: true,
      candidate: {
        id: candidateId,
        full_name: tok.full_name,
        email: tok.email,
        phone: tok.phone,
        position_name: employmentInfo?.job_title || tok.position_name || '1sLabs Team',
        department: employmentInfo?.department || tok.department || '1sLabs',
        employment_type: employmentInfo?.employment_type || tok.employment_type_assigned || tok.position_employment_type || 'freelance',
        work_arrangement: employmentInfo?.work_arrangement || tok.work_arrangement_assigned || tok.position_work_arrangement || 'remote',
        recruitment_status: tok.recruitment_status
      },
      token_info: {
        status: tok.status,
        expires_at: tok.expires_at,
        last_accessed_at: tok.last_accessed_at
      },
      onboarding,
      personal_info: personalInfo,
      employment_info: employmentInfo,
      bank_info: bankInfo,
      documents,
      contracts,
      employee_record: employeeRecord || null
    });
  } catch (err) {
    console.error('Error loading public onboarding:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat halaman onboarding.' });
  }
});

/**
 * POST /api/hr/public/onboarding/:token/save-step
 * Save step data progressively (Steps 1 to 5)
 */
publicRouter.post('/public/onboarding/:token/save-step', async (req, res) => {
  try {
    const check = await verifyOnboardingToken(req.params.token);
    if (check.error) {
      return res.status(check.status || 400).json({ success: false, message: check.error });
    }

    const tok = check.tokRecord;
    const candidateId = tok.candidate_id;
    const { step, data = {} } = req.body;

    const [onboarding] = await query('SELECT * FROM hr_employee_onboarding WHERE candidate_id = ? LIMIT 1', [candidateId]);

    // Prevent overwriting if already finally approved/completed unless revision was requested
    if (
      onboarding &&
      onboarding.employee_activation_status === 'active'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Proses onboarding Anda telah selesai dan disetujui. Hubungi HR jika membutuhkan perubahan data.'
      });
    }

    if (
      onboarding &&
      onboarding.administration_status === 'submitted' &&
      onboarding.hr_verification_status !== 'revision_requested' &&
      step < 6
    ) {
      return res.status(403).json({
        success: false,
        message: 'Data administrasi sedang dalam tahap verifikasi HR dan tidak dapat diubah kecuali diminta revisi.'
      });
    }

    let nextStep = Math.max(Number(step) + 1, onboarding?.current_step || 1);
    let pct = onboarding?.completion_percentage || 15;

    if (Number(step) === 1) {
      // Welcome step completed
      pct = Math.max(pct, 20);
      nextStep = Math.max(nextStep, 2);
    } else if (Number(step) === 2) {
      // Personal Information
      const {
        full_name_ktp,
        nik,
        address_ktp,
        domicile_address,
        phone,
        personal_email,
        birth_place,
        birth_date,
        emergency_contact_name,
        emergency_contact_phone,
        ktp_file_url,
        data_processing_consent
      } = data;

      if (!full_name_ktp || !full_name_ktp.trim()) {
        return res.status(400).json({ success: false, message: 'Nama lengkap sesuai KTP wajib diisi.' });
      }
      if (!address_ktp || !address_ktp.trim()) {
        return res.status(400).json({ success: false, message: 'Alamat sesuai identitas wajib diisi.' });
      }
      if (!phone || !phone.trim()) {
        return res.status(400).json({ success: false, message: 'Nomor telepon aktif wajib diisi.' });
      }
      if (!personal_email || !isValidEmail(personal_email)) {
        return res.status(400).json({ success: false, message: 'Email pribadi tidak valid.' });
      }
      if (!data_processing_consent) {
        return res.status(400).json({
          success: false,
          message: 'Persetujuan pemrosesan data pribadi sesuai UU PDP wajib dicentang.'
        });
      }

      const [existingPersonal] = await query('SELECT * FROM hr_employee_personal_info WHERE candidate_id = ? LIMIT 1', [candidateId]);

      let nikEncrypted = existingPersonal?.nik_encrypted || '';
      let nikMasked = existingPersonal?.nik_masked || '';

      if (nik && String(nik).trim() && !String(nik).includes('*')) {
        const cleanNik = String(nik).replace(/\D/g, '');
        if (cleanNik.length < 12 || cleanNik.length > 20) {
          return res.status(400).json({
            success: false,
            message: 'Nomor Induk Kependudukan (NIK) harus berupa 16 digit angka yang valid.'
          });
        }
        nikEncrypted = encryptSensitive(cleanNik);
        nikMasked = maskNIK(cleanNik);
      } else if (!nikEncrypted) {
        return res.status(400).json({
          success: false,
          message: 'NIK wajib diisi untuk keperluan administrasi dan pembuatan kontrak kerja.'
        });
      }

      if (existingPersonal) {
        await query(
          `UPDATE hr_employee_personal_info
           SET full_name_ktp = ?, nik_encrypted = ?, nik_masked = ?, address_ktp = ?, domicile_address = ?,
               phone = ?, personal_email = ?, birth_place = ?, birth_date = ?,
               emergency_contact_name = ?, emergency_contact_phone = ?, ktp_file_url = COALESCE(?, ktp_file_url),
               data_processing_consent = 1, consent_timestamp = NOW(), updated_at = NOW()
           WHERE candidate_id = ?`,
          [
            sanitize(full_name_ktp).slice(0, 190),
            nikEncrypted,
            nikMasked,
            sanitize(address_ktp).slice(0, 2000),
            domicile_address ? sanitize(domicile_address).slice(0, 2000) : null,
            sanitize(phone).slice(0, 50),
            personal_email.trim().toLowerCase().slice(0, 190),
            birth_place ? sanitize(birth_place).slice(0, 100) : null,
            birth_date || null,
            emergency_contact_name ? sanitize(emergency_contact_name).slice(0, 190) : null,
            emergency_contact_phone ? sanitize(emergency_contact_phone).slice(0, 50) : null,
            ktp_file_url || null,
            candidateId
          ]
        );
      } else {
        await query(
          `INSERT INTO hr_employee_personal_info
           (candidate_id, full_name_ktp, nik_encrypted, nik_masked, address_ktp, domicile_address,
            phone, personal_email, birth_place, birth_date, emergency_contact_name, emergency_contact_phone,
            ktp_file_url, data_processing_consent, consent_timestamp, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NOW(), NOW())`,
          [
            candidateId,
            sanitize(full_name_ktp).slice(0, 190),
            nikEncrypted,
            nikMasked,
            sanitize(address_ktp).slice(0, 2000),
            domicile_address ? sanitize(domicile_address).slice(0, 2000) : null,
            sanitize(phone).slice(0, 50),
            personal_email.trim().toLowerCase().slice(0, 190),
            birth_place ? sanitize(birth_place).slice(0, 100) : null,
            birth_date || null,
            emergency_contact_name ? sanitize(emergency_contact_name).slice(0, 190) : null,
            emergency_contact_phone ? sanitize(emergency_contact_phone).slice(0, 50) : null,
            ktp_file_url || null
          ]
        );
      }

      pct = Math.max(pct, 40);
      nextStep = Math.max(nextStep, 3);
    } else if (Number(step) === 3) {
      // Employment Information confirmation, preferred start date, or correction note
      const { is_confirmed_by_candidate = true, candidate_correction_notes, start_date } = data;
      const cleanStartDate = start_date && /^\d{4}-\d{2}-\d{2}$/.test(String(start_date).trim())
        ? String(start_date).trim()
        : null;

      await query(
        `UPDATE hr_employee_employment_info
         SET is_confirmed_by_candidate = ?,
             candidate_correction_notes = ?,
             start_date = COALESCE(?, start_date),
             updated_at = NOW()
         WHERE candidate_id = ?`,
        [
          is_confirmed_by_candidate ? 1 : 0,
          candidate_correction_notes ? sanitize(candidate_correction_notes).slice(0, 2000) : null,
          cleanStartDate,
          candidateId
        ]
      );

      if (cleanStartDate) {
        await query(
          'UPDATE hr_candidates SET start_date_assigned = ?, updated_at = NOW() WHERE id = ?',
          [cleanStartDate, candidateId]
        );
      }

      if (candidate_correction_notes && candidate_correction_notes.trim()) {
        await query(
          `INSERT INTO hr_notifications (type, candidate_id, title, message, is_read, created_at)
           VALUES ('onboarding_correction_request', ?, ?, ?, 0, NOW())`,
          [
            candidateId,
            `Permohonan Koreksi Data Pekerjaan: ${tok.full_name}`,
            `Kandidat mengajukan catatan koreksi informasi pekerjaan: "${sanitize(candidate_correction_notes).slice(0, 300)}"`
          ]
        );
      }
      pct = Math.max(pct, 55);
      nextStep = Math.max(nextStep, 4);
    } else if (Number(step) === 4) {
      // Banking Information
      const { bank_name, account_number, account_holder_name, bank_branch } = data;
      if (!bank_name || !bank_name.trim()) {
        return res.status(400).json({ success: false, message: 'Nama bank wajib diisi.' });
      }
      if (!account_holder_name || !account_holder_name.trim()) {
        return res.status(400).json({ success: false, message: 'Nama pemilik rekening wajib diisi.' });
      }

      const [existingBank] = await query('SELECT * FROM hr_employee_bank_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
      let accEncrypted = existingBank?.account_number_encrypted || '';
      let accMasked = existingBank?.account_number_masked || '';

      if (account_number && String(account_number).trim() && !String(account_number).includes('*')) {
        const cleanAcc = String(account_number).replace(/[^\d-]/g, '');
        if (cleanAcc.length < 5) {
          return res.status(400).json({ success: false, message: 'Nomor rekening bank tidak valid.' });
        }
        accEncrypted = encryptSensitive(cleanAcc);
        accMasked = maskBankAccount(cleanAcc);
      } else if (!accEncrypted) {
        return res.status(400).json({ success: false, message: 'Nomor rekening wajib diisi.' });
      }

      if (existingBank) {
        await query(
          `UPDATE hr_employee_bank_info
           SET bank_name = ?, account_number_encrypted = ?, account_number_masked = ?,
               account_holder_name = ?, bank_branch = ?, updated_at = NOW()
           WHERE candidate_id = ?`,
          [
            sanitize(bank_name).slice(0, 120),
            accEncrypted,
            accMasked,
            sanitize(account_holder_name).slice(0, 190),
            bank_branch ? sanitize(bank_branch).slice(0, 150) : null,
            candidateId
          ]
        );
      } else {
        await query(
          `INSERT INTO hr_employee_bank_info
           (candidate_id, bank_name, account_number_encrypted, account_number_masked, account_holder_name, bank_branch, created_at)
           VALUES (?, ?, ?, ?, ?, ?, NOW())`,
          [
            candidateId,
            sanitize(bank_name).slice(0, 120),
            accEncrypted,
            accMasked,
            sanitize(account_holder_name).slice(0, 190),
            bank_branch ? sanitize(bank_branch).slice(0, 150) : null
          ]
        );
      }

      pct = Math.max(pct, 70);
      nextStep = Math.max(nextStep, 5);
    } else if (Number(step) === 5) {
      // Document Review confirmed -> proceed to Step 6 (NDA & SPK Signing)
      pct = Math.max(pct, 80);
      nextStep = Math.max(nextStep, 6);
    }

    // Re-sync contracts with latest personal/bank info
    const contracts = await generateOrSyncCandidateContracts(candidateId, false);

    await query(
      `UPDATE hr_employee_onboarding
       SET current_step = ?, completion_percentage = ?,
           administration_status = CASE WHEN administration_status = 'draft' THEN 'in_progress' ELSE administration_status END,
           privacy_consent_accepted = 1, privacy_consent_at = COALESCE(privacy_consent_at, NOW()),
           updated_at = NOW()
       WHERE candidate_id = ?`,
      [nextStep, pct, candidateId]
    );

    await query(
      `UPDATE hr_candidates
       SET onboarding_status = 'in_progress',
           recruitment_status = CASE WHEN recruitment_status IN ('offered', 'accepted', 'passed_interview') THEN 'onboarding_pending' ELSE recruitment_status END,
           last_activity_at = NOW()
       WHERE id = ?`,
      [candidateId]
    );

    return res.json({
      success: true,
      message: 'Kemajuan onboarding berhasil disimpan.',
      current_step: nextStep,
      completion_percentage: pct,
      contracts
    });
  } catch (err) {
    console.error('Error saving onboarding step:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan data onboarding.' });
  }
});

/**
 * POST /api/hr/public/onboarding/:token/upload-doc
 * Upload supporting document (KTP / NPWP / Certificate) during onboarding
 */
publicRouter.post('/public/onboarding/:token/upload-doc', async (req, res) => {
  try {
    const check = await verifyOnboardingToken(req.params.token);
    if (check.error) {
      return res.status(check.status || 400).json({ success: false, message: check.error });
    }
    const candidateId = check.tokRecord.candidate_id;

    uploadOnboardingDocMiddleware.single('file')(req, res, async err => {
      if (err) {
        return res.status(400).json({ success: false, message: err.message || 'Gagal mengunggah dokumen.' });
      }
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'File tidak ditemukan.' });
      }

      const docCategory = sanitize(req.body.doc_category || 'identitas').slice(0, 60);
      const docTitle = sanitize(req.body.doc_title || req.file.originalname).slice(0, 190);
      const fileUrl = `/api/uploads/hr/onboarding/${req.file.filename}`;

      const ins = await query(
        `INSERT INTO hr_employee_documents
         (candidate_id, doc_category, doc_title, file_url, file_type, file_size, verification_status, uploaded_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', 'Candidate', NOW())`,
        [candidateId, docCategory, docTitle, fileUrl, req.file.mimetype, req.file.size]
      );

      if (docCategory === 'ktp') {
        await query('UPDATE hr_employee_personal_info SET ktp_file_url = ? WHERE candidate_id = ?', [fileUrl, candidateId]);
      }

      return res.json({
        success: true,
        message: 'Dokumen pendukung berhasil diunggah.',
        document: {
          id: ins.insertId,
          doc_category: docCategory,
          doc_title: docTitle,
          file_url: fileUrl
        }
      });
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memproses unggahan dokumen.' });
  }
});

/**
 * POST /api/hr/public/onboarding/:token/sign-document
 * Candidate signs NDA or SPK via digital signature pad
 */
publicRouter.post('/public/onboarding/:token/sign-document', async (req, res) => {
  try {
    const check = await verifyOnboardingToken(req.params.token);
    if (check.error) {
      return res.status(check.status || 400).json({ success: false, message: check.error });
    }

    const tok = check.tokRecord;
    const candidateId = tok.candidate_id;
    const { doc_type, signer_name, signature_image_data, consent_accepted } = req.body;

    if (!['NDA', 'SPK'].includes(doc_type)) {
      return res.status(400).json({ success: false, message: 'Jenis dokumen harus NDA atau SPK.' });
    }
    if (!signer_name || !signer_name.trim()) {
      return res.status(400).json({ success: false, message: 'Nama lengkap penanda tangan wajib diisi sebagai konfirmasi.' });
    }
    if (!signature_image_data || !String(signature_image_data).startsWith('data:image/')) {
      return res.status(400).json({ success: false, message: 'Tanda tangan pada signature pad wajib digambar terlebih dahulu.' });
    }
    if (!consent_accepted) {
      return res.status(400).json({ success: false, message: 'Anda wajib memberikan persetujuan elektronik atas isi dokumen.' });
    }

    // Ensure contracts exist and are current
    await generateOrSyncCandidateContracts(candidateId, false);

    const [contract] = await query(
      'SELECT * FROM hr_employee_contracts WHERE candidate_id = ? AND doc_type = ? AND is_current = 1 LIMIT 1',
      [candidateId, doc_type]
    );

    if (!contract) {
      return res.status(404).json({ success: false, message: 'Dokumen kontrak tidak ditemukan.' });
    }

    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').slice(0, 60);
    const userAgent = String(req.headers['user-agent'] || 'unknown').slice(0, 490);
    const cleanSignerName = sanitize(signer_name).slice(0, 190);
    const signedAtIso = new Date().toISOString();

    const sigHash = crypto
      .createHash('sha256')
      .update(`${contract.id}:${contract.version}:candidate:${cleanSignerName}:${signedAtIso}:${signature_image_data.slice(0, 256)}`)
      .digest('hex');

    // Invalidate any previous candidate signature on this contract version
    await query(
      "UPDATE hr_employee_signatures SET is_valid = 0 WHERE contract_id = ? AND signer_role = 'candidate'",
      [contract.id]
    );

    const consentStatement = `Saya, ${cleanSignerName}, menyatakan telah membaca, memahami, dan menyetujui seluruh isi dokumen ${contract.document_number} (Versi v${contract.version}.0) secara sadar dan menandatanganinya secara elektronik melalui portal onboarding resmi 1sLabs.`;

    await query(
      `INSERT INTO hr_employee_signatures
       (contract_id, candidate_id, doc_type, doc_version, signer_role, signer_name, signer_title,
        signature_image_data, consent_statement, ip_address, user_agent, auth_method, signature_hash, is_valid, signed_at)
       VALUES (?, ?, ?, ?, 'candidate', ?, 'Kandidat / Pihak Kedua', ?, ?, ?, ?, 'onboarding_secure_token', ?, 1, NOW())`,
      [
        contract.id,
        candidateId,
        doc_type,
        contract.version,
        cleanSignerName,
        signature_image_data,
        consentStatement,
        clientIp,
        userAgent,
        sigHash
      ]
    );

    // Check if PM has already signed this contract version
    const [pmSig] = await query(
      "SELECT id FROM hr_employee_signatures WHERE contract_id = ? AND signer_role = 'project_manager' AND is_valid = 1 LIMIT 1",
      [contract.id]
    );

    const newContractStatus = pmSig ? 'fully_signed' : 'pending_pm_signature';

    await query(
      'UPDATE hr_employee_contracts SET status = ?, candidate_signed_at = NOW(), updated_at = NOW() WHERE id = ?',
      [newContractStatus, contract.id]
    );

    // Re-render contract HTML so candidate signature appears embedded immediately
    const updatedContracts = await generateOrSyncCandidateContracts(candidateId, false);

    // Check both NDA & SPK candidate signature statuses
    const allCurrent = await query(
      'SELECT doc_type, status, candidate_signed_at, pm_signed_at FROM hr_employee_contracts WHERE candidate_id = ? AND is_current = 1',
      [candidateId]
    );
    const ndaRow = allCurrent.find(r => r.doc_type === 'NDA');
    const spkRow = allCurrent.find(r => r.doc_type === 'SPK');
    const bothCandidateSigned = Boolean(ndaRow?.candidate_signed_at && spkRow?.candidate_signed_at);

    await query(
      `UPDATE hr_employee_onboarding
       SET nda_status = ?,
           spk_status = ?,
           candidate_signature_status = ?,
           completion_percentage = GREATEST(completion_percentage, ?),
           updated_at = NOW()
       WHERE candidate_id = ?`,
      [
        ndaRow?.status || 'pending_candidate_signature',
        spkRow?.status || 'pending_candidate_signature',
        bothCandidateSigned ? 'signed' : 'partial',
        bothCandidateSigned ? 85 : 82,
        candidateId
      ]
    );

    await query(
      `UPDATE hr_candidates
       SET nda_status = ?, spk_status = ?,
           recruitment_status = CASE WHEN recruitment_status IN ('offered', 'accepted', 'onboarding_pending') THEN 'documents_pending' ELSE recruitment_status END,
           last_activity_at = NOW()
       WHERE id = ?`,
      [
        ndaRow?.status || 'pending_candidate_signature',
        spkRow?.status || 'pending_candidate_signature',
        candidateId
      ]
    );

    // Audit Log
    await query(
      `INSERT INTO hr_document_audit_logs
       (candidate_id, contract_id, action, actor_name, actor_role, ip_address, details, created_at)
       VALUES (?, ?, ?, ?, 'candidate', ?, ?, NOW())`,
      [
        candidateId,
        contract.id,
        `CANDIDATE_SIGNED_${doc_type}`,
        cleanSignerName,
        clientIp,
        `Kandidat menandatangani dokumen ${doc_type} (${contract.document_number} v${contract.version}.0). Hash: ${sigHash.slice(0, 24)}...`
      ]
    );

    await query(
      `INSERT INTO hr_candidate_activities
       (candidate_id, activity_type, title, description, metadata_json, created_by, created_at)
       VALUES (?, 'document_signed', ?, ?, ?, ?, NOW())`,
      [
        candidateId,
        `Dokumen ${doc_type} Ditandatangani Kandidat`,
        `${cleanSignerName} telah menandatangani dokumen ${doc_type} (${contract.document_number}). Status dokumen: ${newContractStatus}.`,
        JSON.stringify({ contract_id: contract.id, doc_type, document_number: contract.document_number, signature_hash: sigHash }),
        cleanSignerName
      ]
    );

    return res.json({
      success: true,
      message: `Dokumen ${doc_type} berhasil ditandatangani secara elektronik!`,
      contracts: updatedContracts,
      both_signed: bothCandidateSigned
    });
  } catch (err) {
    console.error('Error signing document by candidate:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan tanda tangan dokumen.' });
  }
});

/**
 * POST /api/hr/public/onboarding/:token/submit-final
 * Candidate completes onboarding and submits for HR Verification & PM Countersignature
 */
publicRouter.post('/public/onboarding/:token/submit-final', async (req, res) => {
  try {
    const check = await verifyOnboardingToken(req.params.token);
    if (check.error) {
      return res.status(check.status || 400).json({ success: false, message: check.error });
    }

    const tok = check.tokRecord;
    const candidateId = tok.candidate_id;

    const [personal] = await query('SELECT id FROM hr_employee_personal_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
    const [bank] = await query('SELECT id FROM hr_employee_bank_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
    if (!personal || !bank) {
      return res.status(400).json({
        success: false,
        message: 'Harap lengkapi Data Pribadi dan Informasi Rekening Bank terlebih dahulu.'
      });
    }

    const contracts = await query(
      'SELECT id, doc_type, document_number, candidate_signed_at FROM hr_employee_contracts WHERE candidate_id = ? AND is_current = 1',
      [candidateId]
    );
    const nda = contracts.find(c => c.doc_type === 'NDA');
    const spk = contracts.find(c => c.doc_type === 'SPK');

    if (!nda?.candidate_signed_at || !spk?.candidate_signed_at) {
      return res.status(400).json({
        success: false,
        message: 'Harap menandatangani kedua dokumen (NDA dan SPK) sebelum menyelesaikan proses onboarding.'
      });
    }

    await query(
      `UPDATE hr_employee_onboarding
       SET current_step = 7,
           completion_percentage = 90,
           administration_status = 'submitted',
           hr_verification_status = 'pending',
           hr_revision_notes = NULL,
           submitted_at = NOW(),
           updated_at = NOW()
       WHERE candidate_id = ?`,
      [candidateId]
    );

    await query(
      `UPDATE hr_candidates
       SET recruitment_status = 'hr_verification',
           onboarding_status = 'submitted',
           last_activity_at = NOW()
       WHERE id = ?`,
      [candidateId]
    );

    await query(
      `INSERT INTO hr_candidate_activities
       (candidate_id, activity_type, title, description, created_by, created_at)
       VALUES (?, 'onboarding_submitted', 'Administrasi Onboarding & Tanda Tangan Dikirim ke HR', ?, ?, NOW())`,
      [
        candidateId,
        `${tok.full_name} telah menyelesaikan seluruh formulir administrasi, menandatangani NDA & SPK, dan mengajukan verifikasi akhir ke HR.`,
        tok.full_name
      ]
    );

    await query(
      `INSERT INTO hr_notifications (type, candidate_id, title, message, is_read, created_at)
       VALUES ('onboarding_submitted', ?, ?, ?, 0, NOW())`,
      [
        candidateId,
        `Menunggu Verifikasi HR & Tanda Tangan PM: ${tok.full_name}`,
        `${tok.full_name} telah menyelesaikan seluruh tahapan onboarding serta menandatangani NDA & SPK. Silakan periksa di tab Document Verification.`
      ]
    );

    return res.json({
      success: true,
      message: 'Seluruh data onboarding dan dokumen berhasil dikirimkan untuk verifikasi HR!'
    });
  } catch (err) {
    console.error('Error submitting final onboarding:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyelesaikan pengiriman onboarding.' });
  }
});

// ============================================================================
// 3. PROTECTED ADMIN HR ENDPOINTS (Requires Admin/HR Auth)
// ============================================================================

/**
 * Configure candidate employment & contract parameters (HR/PM)
 * PUT /api/admin/hr/candidates/:id/employment-config
 */
adminRouter.put('/candidates/:id/employment-config', async (req, res) => {
  try {
    const candidateId = req.params.id;
    const {
      job_title,
      department,
      department_id,
      employment_type,
      work_arrangement,
      work_location,
      start_date,
      end_date,
      contract_duration,
      supervisor_name,
      supervisor_title,
      job_description,
      responsibilities,
      deliverables_kpi,
      compensation_amount,
      payment_schedule,
      special_terms,
      selection_result
    } = req.body;

    const [candidate] = await query(
      `SELECT c.*, p.name AS position_name, p.department AS position_department
       FROM hr_candidates c
       LEFT JOIN hr_positions p ON c.position_id = p.id
       WHERE c.id = ? LIMIT 1`,
      [candidateId]
    );
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Kandidat tidak ditemukan.' });
    }

    await query(
      `UPDATE hr_candidates
       SET selection_result = COALESCE(?, selection_result),
           compensation_info = COALESCE(?, compensation_info),
           employment_type_assigned = COALESCE(?, employment_type_assigned),
           work_arrangement_assigned = COALESCE(?, work_arrangement_assigned),
           start_date_assigned = COALESCE(?, start_date_assigned),
           contract_duration_assigned = COALESCE(?, contract_duration_assigned),
           payment_schedule_assigned = COALESCE(?, payment_schedule_assigned),
           supervisor_assigned = COALESCE(?, supervisor_assigned),
           job_description_assigned = COALESCE(?, job_description_assigned),
           last_activity_at = NOW(), updated_at = NOW()
       WHERE id = ?`,
      [
        selection_result || null,
        compensation_amount || null,
        employment_type || null,
        work_arrangement || null,
        start_date || null,
        contract_duration || null,
        payment_schedule || null,
        supervisor_name || 'Dzikri Rabbani',
        job_description || null,
        candidateId
      ]
    );

    const [existingEmp] = await query('SELECT id FROM hr_employee_employment_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
    const year = new Date().getFullYear();
    const empCode = `1SL-EMP-${year}-${String(candidateId).padStart(3, '0')}`;
    const resolvedDept = await resolveDepartmentRecord(
      query,
      sanitize(department || candidate.position_department || 'Digital Marketing'),
      department_id || null
    );

    if (existingEmp) {
      await query(
        `UPDATE hr_employee_employment_info
         SET job_title = ?, department = ?, department_id = ?, employment_type = ?,
             work_arrangement = ?, work_location = ?, start_date = ?, end_date = ?,
             contract_duration = ?, supervisor_name = ?, supervisor_title = ?,
             job_description = ?, responsibilities = ?, deliverables_kpi = ?,
             compensation_amount = ?, payment_schedule = ?, special_terms = ?,
             updated_at = NOW()
         WHERE candidate_id = ?`,
        [
          sanitize(job_title || candidate.position_name || 'Specialist'),
          resolvedDept.name,
          resolvedDept.id,
          employment_type || 'freelance',
          work_arrangement || 'remote',
          sanitize(work_location || 'Remote / Bandung, Indonesia'),
          start_date || null,
          end_date || null,
          sanitize(contract_duration || '6 Bulan (Evaluasi Berkala)'),
          sanitize(supervisor_name || 'Dzikri Rabbani'),
          sanitize(supervisor_title || 'Project Manager – 1s Labs'),
          job_description || null,
          responsibilities || null,
          deliverables_kpi || null,
          compensation_amount || null,
          payment_schedule || 'Bulanan / Per Milestone Proyek',
          special_terms || null,
          candidateId
        ]
      );
    } else {
      await query(
        `INSERT INTO hr_employee_employment_info
         (candidate_id, employee_code, job_title, department, department_id, employment_type,
          work_arrangement, work_location, start_date, end_date, contract_duration,
          supervisor_name, supervisor_title, job_description, responsibilities, deliverables_kpi,
          compensation_amount, payment_schedule, special_terms, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
        [
          candidateId,
          empCode,
          sanitize(job_title || candidate.position_name || 'Specialist'),
          resolvedDept.name,
          resolvedDept.id,
          employment_type || 'freelance',
          work_arrangement || 'remote',
          sanitize(work_location || 'Remote / Bandung, Indonesia'),
          start_date || null,
          end_date || null,
          sanitize(contract_duration || '6 Bulan (Evaluasi Berkala)'),
          sanitize(supervisor_name || 'Dzikri Rabbani'),
          sanitize(supervisor_title || 'Project Manager – 1s Labs'),
          job_description || null,
          responsibilities || null,
          deliverables_kpi || null,
          compensation_amount || null,
          payment_schedule || 'Bulanan / Per Milestone Proyek',
          special_terms || null
        ]
      );
    }

    // Sync contracts (if already signed and terms changed, this automatically creates version v+1!)
    const contracts = await generateOrSyncCandidateContracts(candidateId, false);

    await query(
      `INSERT INTO hr_candidate_activities
       (candidate_id, activity_type, title, description, created_by, created_at)
       VALUES (?, 'employment_configured', 'Konfigurasi Kontrak & Pekerjaan Diperbarui', ?, ?, NOW())`,
      [
        candidateId,
        `Konfigurasi pekerjaan dan parameter SPK/NDA diperbarui oleh ${req.user?.name || 'Admin'}. Kompensasi: ${compensation_amount || '-'}.`,
        req.user?.name || 'Admin'
      ]
    );

    return res.json({
      success: true,
      message: 'Konfigurasi pekerjaan dan dokumen kontrak kandidat berhasil disimpan!',
      contracts
    });
  } catch (err) {
    console.error('Error configuring candidate employment:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan konfigurasi pekerjaan.' });
  }
});

/**
 * POST /api/admin/hr/candidates/:id/onboarding-link
 * Generate Personalized Onboarding Link (Only for Passed/Accepted/Selected candidates)
 */
adminRouter.post('/candidates/:id/onboarding-link', async (req, res) => {
  try {
    const candidateId = req.params.id;
    const {
      expires_in_days = 14,
      send_email = false,
      regenerate = false,
      auto_accept = false
    } = req.body;

    const [candidate] = await query(
      `SELECT c.*, p.name AS position_name, p.department, p.employment_type AS position_employment_type,
              p.work_arrangement AS position_work_arrangement, p.description AS position_description
       FROM hr_candidates c
       LEFT JOIN hr_positions p ON c.position_id = p.id
       WHERE c.id = ? LIMIT 1`,
      [candidateId]
    );

    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Kandidat tidak ditemukan.' });
    }

    let currentStatus = candidate.recruitment_status;
    if (auto_accept && !ELIGIBLE_ONBOARDING_STATUSES.includes(currentStatus)) {
      currentStatus = 'offered';
      await query(
        "UPDATE hr_candidates SET recruitment_status = 'offered', selection_result = 'Accepted / Selected', last_activity_at = NOW() WHERE id = ?",
        [candidateId]
      );
    }

    if (!ELIGIBLE_ONBOARDING_STATUSES.includes(currentStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Link Onboarding hanya dapat dibuat untuk kandidat yang telah dinyatakan Lolos / Diterima (Passed Interview atau Offered / Accepted).'
      });
    }

    // Check existing active token
    const [existingToken] = await query(
      "SELECT * FROM hr_onboarding_tokens WHERE candidate_id = ? AND status = 'active' AND expires_at > NOW() ORDER BY id DESC LIMIT 1",
      [candidateId]
    );

    let activeTokenRecord = existingToken;

    if (!existingToken || regenerate) {
      if (existingToken) {
        await query("UPDATE hr_onboarding_tokens SET status = 'revoked', updated_at = NOW() WHERE candidate_id = ? AND status = 'active'", [candidateId]);
      }

      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const days = Math.max(1, Math.min(90, parseInt(expires_in_days, 10) || 14));
      const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

      const ins = await query(
        `INSERT INTO hr_onboarding_tokens
         (candidate_id, token, token_hash, status, expires_at, sent_via, sent_at, created_by, created_at)
         VALUES (?, ?, ?, 'active', ?, ?, ?, ?, NOW())`,
        [
          candidateId,
          rawToken,
          tokenHash,
          expiresAt,
          send_email ? 'email' : 'manual',
          send_email ? new Date() : null,
          req.user?.name || 'HR Admin'
        ]
      );

      [activeTokenRecord] = await query('SELECT * FROM hr_onboarding_tokens WHERE id = ?', [ins.insertId]);
    }

    const baseUrl = process.env.BASE_URL || 'https://1slabs.my.id';
    const onboardingUrl = `${baseUrl}/onboarding/${activeTokenRecord.token}`;

    // Initialize onboarding state & employment info if not existing
    const [existingOnb] = await query('SELECT id FROM hr_employee_onboarding WHERE candidate_id = ? LIMIT 1', [candidateId]);
    if (!existingOnb) {
      await query(
        `INSERT INTO hr_employee_onboarding
         (candidate_id, token_id, current_step, completion_percentage, administration_status, nda_status, spk_status, created_at)
         VALUES (?, ?, 1, 5, 'draft', 'pending_candidate_signature', 'pending_candidate_signature', NOW())`,
        [candidateId, activeTokenRecord.id]
      );
    } else {
      await query('UPDATE hr_employee_onboarding SET token_id = ?, updated_at = NOW() WHERE candidate_id = ?', [activeTokenRecord.id, candidateId]);
    }

    await query(
      `UPDATE hr_candidates
       SET onboarding_status = CASE WHEN onboarding_status = 'not_started' THEN 'link_generated' ELSE onboarding_status END,
           nda_status = CASE WHEN nda_status = 'not_started' THEN 'pending_candidate_signature' ELSE nda_status END,
           spk_status = CASE WHEN spk_status = 'not_started' THEN 'pending_candidate_signature' ELSE spk_status END,
           last_activity_at = NOW()
       WHERE id = ?`,
      [candidateId]
    );

    // Ensure initial contracts are generated
    await generateOrSyncCandidateContracts(candidateId, false);

    if (send_email) {
      await sendHREmail({
        candidateId: candidate.id,
        to: candidate.email,
        toName: candidate.full_name,
        subject: `Selamat! Undangan Onboarding & Bergabung Bersama 1sLabs – ${candidate.position_name || 'Tim 1sLabs'}`,
        htmlContent: `
          <p>Halo <strong>${candidate.full_name}</strong>,</p>
          <p>Selamat! Kami dengan senang hati menginformasikan bahwa Anda telah dinyatakan <strong>Lolos Seleksi &amp; Diterima</strong> untuk bergabung bersama <strong>1sLabs</strong> pada posisi <strong>${candidate.position_name || 'Spesialis'}</strong> (${candidate.department || '1sLabs'}).</p>
          <p>Untuk melanjutkan proses administrasi pekerja, peninjauan kontrak, serta penandatanganan dokumen <strong>Non-Disclosure Agreement (NDA)</strong> dan <strong>Surat Perjanjian Kerja (SPK)</strong> secara elektronik, silakan akses Portal Onboarding Personal Anda melalui tombol di bawah ini:</p>
          <p style="text-align: center; margin: 28px 0;">
            <a href="${onboardingUrl}" style="background: #18181b; color: #ffffff; padding: 13px 28px; border-radius: 10px; text-decoration: none; font-weight: 700; display: inline-block;">
              Buka Portal Onboarding 1sLabs &rarr;
            </a>
          </p>
          <p style="font-size: 12px; color: #52525b;">Tautan personal ini bersifat rahasia, terenkripsi, dan hanya berlaku untuk Anda hingga <strong>${new Date(activeTokenRecord.expires_at).toLocaleDateString('id-ID')}</strong>. Mohon tidak membagikan tautan ini kepada pihak lain.</p>
          <p>Selamat datang di keluarga 1sLabs!<br><strong>Tim HR &amp; Manajemen 1sLabs</strong></p>
        `
      });

      await query(
        "UPDATE hr_onboarding_tokens SET sent_via = 'email', sent_at = NOW() WHERE id = ?",
        [activeTokenRecord.id]
      );
    }

    await query(
      `INSERT INTO hr_candidate_activities
       (candidate_id, activity_type, title, description, metadata_json, created_by, created_at)
       VALUES (?, 'onboarding_link_generated', ?, ?, ?, ?, NOW())`,
      [
        candidateId,
        regenerate ? 'Link Onboarding Personal Dibuat Ulang' : 'Link Onboarding Personal Dibuat',
        `Link onboarding personal berhasil dibuat untuk ${candidate.full_name}.${send_email ? ' Email undangan onboarding telah dikirim.' : ''}`,
        JSON.stringify({ token_id: activeTokenRecord.id, expires_at: activeTokenRecord.expires_at, sent_email: send_email }),
        req.user?.name || 'HR Admin'
      ]
    );

    return res.json({
      success: true,
      message: send_email
        ? 'Link onboarding berhasil dibuat dan dikirim ke email kandidat!'
        : 'Link onboarding personal berhasil dibuat!',
      onboarding_url: onboardingUrl,
      token_record: activeTokenRecord
    });
  } catch (err) {
    console.error('Error generating onboarding link:', err);
    return res.status(500).json({ success: false, message: 'Gagal membuat link onboarding.' });
  }
});

/**
 * PATCH /api/admin/hr/candidates/:id/onboarding-link/revoke
 */
adminRouter.patch('/candidates/:id/onboarding-link/revoke', async (req, res) => {
  try {
    const candidateId = req.params.id;
    await query("UPDATE hr_onboarding_tokens SET status = 'revoked', updated_at = NOW() WHERE candidate_id = ? AND status = 'active'", [candidateId]);
    await query(
      `INSERT INTO hr_candidate_activities
       (candidate_id, activity_type, title, description, created_by, created_at)
       VALUES (?, 'onboarding_link_revoked', 'Link Onboarding Dinonaktifkan', 'Tautan onboarding kandidat telah dinonaktifkan oleh admin.', ?, NOW())`,
      [candidateId, req.user?.name || 'HR Admin']
    );
    return res.json({ success: true, message: 'Link onboarding aktif telah dinonaktifkan.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal menonaktifkan link onboarding.' });
  }
});

/**
 * POST /api/admin/hr/candidates/:id/onboarding-link/send
 * Log sending or dispatch email/whatsapp for onboarding link
 */
adminRouter.post('/candidates/:id/onboarding-link/send', async (req, res) => {
  try {
    const candidateId = req.params.id;
    const { channel = 'email' } = req.body;

    const [tok] = await query(
      "SELECT * FROM hr_onboarding_tokens WHERE candidate_id = ? AND status = 'active' ORDER BY id DESC LIMIT 1",
      [candidateId]
    );
    if (!tok) {
      return res.status(404).json({ success: false, message: 'Belum ada link onboarding aktif untuk kandidat ini.' });
    }

    const [candidate] = await query(
      `SELECT c.*, p.name AS position_name, p.department
       FROM hr_candidates c
       LEFT JOIN hr_positions p ON c.position_id = p.id
       WHERE c.id = ? LIMIT 1`,
      [candidateId]
    );

    const baseUrl = process.env.BASE_URL || 'https://1slabs.my.id';
    const onboardingUrl = `${baseUrl}/onboarding/${tok.token}`;

    if (channel === 'email' && candidate) {
      await sendHREmail({
        candidateId: candidate.id,
        to: candidate.email,
        toName: candidate.full_name,
        subject: `Undangan Onboarding Pekerja 1sLabs – ${candidate.position_name || 'Tim 1sLabs'}`,
        htmlContent: `
          <p>Halo <strong>${candidate.full_name}</strong>,</p>
          <p>Berikut adalah tautan Portal Onboarding Personal Anda untuk melengkapi administrasi dan penandatanganan dokumen kerja (NDA &amp; SPK) di <strong>1sLabs</strong>:</p>
          <p style="text-align: center; margin: 26px 0;">
            <a href="${onboardingUrl}" style="background: #18181b; color: #ffffff; padding: 12px 26px; border-radius: 10px; text-decoration: none; font-weight: 700; display: inline-block;">
              Lanjutkan Onboarding 1sLabs &rarr;
            </a>
          </p>
          <p>Salam hangat,<br><strong>Tim HR 1sLabs</strong></p>
        `
      });
    }

    await query(
      'UPDATE hr_onboarding_tokens SET sent_via = ?, sent_at = NOW(), updated_at = NOW() WHERE id = ?',
      [channel, tok.id]
    );

    await query(
      `INSERT INTO hr_candidate_activities
       (candidate_id, activity_type, title, description, created_by, created_at)
       VALUES (?, 'onboarding_link_sent', ?, ?, ?, NOW())`,
      [
        candidateId,
        `Link Onboarding Dikirim (${channel.toUpperCase()})`,
        `Tautan onboarding dikirimkan kepada kandidat melalui ${channel}.`,
        req.user?.name || 'HR Admin'
      ]
    );

    return res.json({
      success: true,
      message: channel === 'email' ? 'Link onboarding berhasil dikirim ke email kandidat!' : 'Pengiriman link via WhatsApp tercatat!',
      onboarding_url: onboardingUrl
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal mengirim link onboarding.' });
  }
});

/**
 * GET /api/admin/hr/candidates/:id/onboarding-detail
 * Complete onboarding tracking panel for Candidate Detail Drawer
 */
adminRouter.get('/candidates/:id/onboarding-detail', async (req, res) => {
  try {
    const candidateId = req.params.id;
    const [tokenRecord] = await query(
      'SELECT * FROM hr_onboarding_tokens WHERE candidate_id = ? ORDER BY id DESC LIMIT 1',
      [candidateId]
    );
    const [onboarding] = await query(
      'SELECT * FROM hr_employee_onboarding WHERE candidate_id = ? LIMIT 1',
      [candidateId]
    );
    const [personalRaw] = await query(
      'SELECT * FROM hr_employee_personal_info WHERE candidate_id = ? LIMIT 1',
      [candidateId]
    );
    const [employmentInfo] = await query(
      'SELECT * FROM hr_employee_employment_info WHERE candidate_id = ? LIMIT 1',
      [candidateId]
    );
    const [bankRaw] = await query(
      'SELECT * FROM hr_employee_bank_info WHERE candidate_id = ? LIMIT 1',
      [candidateId]
    );
    const documents = await query(
      'SELECT * FROM hr_employee_documents WHERE candidate_id = ? ORDER BY id DESC',
      [candidateId]
    );
    const contracts = await query(
      'SELECT id, doc_type, document_number, version, status, candidate_signed_at, pm_signed_at, is_current, rendered_html, created_at FROM hr_employee_contracts WHERE candidate_id = ? AND is_current = 1',
      [candidateId]
    );
    for (const c of contracts) {
      c.signatures = await query(
        'SELECT id, signer_role, signer_name, signer_title, auth_method, signature_hash, signed_at, signature_image_data FROM hr_employee_signatures WHERE contract_id = ? AND is_valid = 1',
        [c.id]
      );
    }

    const [employeeRecord] = await query(
      'SELECT * FROM hr_employees WHERE candidate_id = ? LIMIT 1',
      [candidateId]
    );
    const verificationLogs = await query(
      'SELECT * FROM hr_verification_logs WHERE candidate_id = ? ORDER BY created_at DESC',
      [candidateId]
    );
    const auditLogs = await query(
      'SELECT * FROM hr_document_audit_logs WHERE candidate_id = ? ORDER BY created_at DESC LIMIT 30',
      [candidateId]
    );

    const baseUrl = process.env.BASE_URL || 'https://1slabs.my.id';
    const onboardingUrl = tokenRecord ? `${baseUrl}/onboarding/${tokenRecord.token}` : null;

    return res.json({
      success: true,
      onboarding_url: onboardingUrl,
      token_record: tokenRecord || null,
      onboarding: onboarding || null,
      personal_info: personalRaw
        ? {
            ...personalRaw,
            nik_encrypted: undefined
          }
        : null,
      employment_info: employmentInfo || null,
      bank_info: bankRaw
        ? {
            ...bankRaw,
            account_number_encrypted: undefined
          }
        : null,
      documents,
      contracts,
      employee_record: employeeRecord || null,
      verification_logs: verificationLogs,
      audit_logs: auditLogs
    });
  } catch (err) {
    console.error('Error fetching candidate onboarding detail:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat detail onboarding kandidat.' });
  }
});

/**
 * POST /api/admin/hr/candidates/:id/reveal-sensitive
 * Authorized Admin/HR reveals unmasked NIK & Bank Account Number (Strictly Audit Logged)
 */
adminRouter.post('/candidates/:id/reveal-sensitive', async (req, res) => {
  try {
    const candidateId = req.params.id;
    const [personal] = await query('SELECT nik_encrypted, nik_masked FROM hr_employee_personal_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
    const [bank] = await query('SELECT account_number_encrypted, account_number_masked FROM hr_employee_bank_info WHERE candidate_id = ? LIMIT 1', [candidateId]);

    const nikPlain = personal?.nik_encrypted ? decryptSensitive(personal.nik_encrypted) : (personal?.nik_masked || '-');
    const accPlain = bank?.account_number_encrypted ? decryptSensitive(bank.account_number_encrypted) : (bank?.account_number_masked || '-');

    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').slice(0, 60);
    await query(
      `INSERT INTO hr_document_audit_logs
       (candidate_id, action, actor_name, actor_role, ip_address, details, created_at)
       VALUES (?, 'SENSITIVE_DATA_REVEALED', ?, ?, ?, 'Admin membuka masking data sensitif (NIK & Nomor Rekening) untuk verifikasi HR.', NOW())`,
      [candidateId, req.user?.name || 'Admin', req.user?.role || 'admin', clientIp]
    );

    return res.json({
      success: true,
      nik_unmasked: nikPlain,
      account_number_unmasked: accPlain
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal mendekripsi data sensitif.' });
  }
});

// ============================================================================
// 4. NDA & SPK TEMPLATES, CONTRACTS & PROJECT MANAGER DIGITAL SIGNATURE
// ============================================================================

adminRouter.get('/documents/templates', async (req, res) => {
  try {
    await ensureDefaultDocumentTemplates();
    const templates = await query('SELECT * FROM hr_document_templates ORDER BY id ASC');
    return res.json({ success: true, templates });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memuat template dokumen legal.' });
  }
});

adminRouter.put('/documents/templates/:code', async (req, res) => {
  try {
    const {
      title,
      version,
      first_party_name,
      first_party_title,
      first_party_company,
      first_party_address,
      clauses_json,
      is_approved_by_owner,
      requires_owner_review_note
    } = req.body;

    const clausesStr = typeof clauses_json === 'string' ? clauses_json : JSON.stringify(clauses_json || {});

    await query(
      `UPDATE hr_document_templates
       SET title = COALESCE(?, title),
           version = COALESCE(?, version),
           first_party_name = COALESCE(?, first_party_name),
           first_party_title = COALESCE(?, first_party_title),
           first_party_company = COALESCE(?, first_party_company),
           first_party_address = COALESCE(?, first_party_address),
           clauses_json = ?,
           is_approved_by_owner = COALESCE(?, is_approved_by_owner),
           requires_owner_review_note = COALESCE(?, requires_owner_review_note),
           updated_at = NOW()
       WHERE template_code = ?`,
      [
        title || null,
        version || null,
        first_party_name || null,
        first_party_title || null,
        first_party_company || null,
        first_party_address || null,
        clausesStr,
        is_approved_by_owner !== undefined ? (is_approved_by_owner ? 1 : 0) : null,
        requires_owner_review_note || null,
        req.params.code
      ]
    );

    return res.json({ success: true, message: 'Template dokumen berhasil diperbarui.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui template dokumen.' });
  }
});

/**
 * GET /api/admin/hr/contracts
 * List all generated NDA and SPK contracts across candidates
 */
adminRouter.get('/contracts', async (req, res) => {
  try {
    const { status, doc_type, candidate_id } = req.query;
    let where = ['ct.is_current = 1'];
    const params = [];

    if (status && status !== 'all') {
      where.push('ct.status = ?');
      params.push(status);
    }
    if (doc_type && doc_type !== 'all') {
      where.push('ct.doc_type = ?');
      params.push(doc_type);
    }
    if (candidate_id) {
      where.push('ct.candidate_id = ?');
      params.push(candidate_id);
    }

    const contracts = await query(
      `SELECT ct.*, c.full_name AS candidate_name, c.email AS candidate_email,
              p.name AS position_name, p.department
       FROM hr_employee_contracts ct
       JOIN hr_candidates c ON ct.candidate_id = c.id
       LEFT JOIN hr_positions p ON c.position_id = p.id
       WHERE ${where.join(' AND ')}
       ORDER BY ct.updated_at DESC`,
      params
    );

    for (const c of contracts) {
      c.signatures = await query(
        'SELECT id, signer_role, signer_name, signer_title, auth_method, signature_hash, signed_at, signature_image_data FROM hr_employee_signatures WHERE contract_id = ? AND is_valid = 1',
        [c.id]
      );
    }

    return res.json({ success: true, contracts });
  } catch (err) {
    console.error('Error listing contracts:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar dokumen NDA & SPK.' });
  }
});

/**
 * POST /api/admin/hr/candidates/:id/contracts/regenerate
 * Force create a new version of NDA & SPK contracts
 */
adminRouter.post('/candidates/:id/contracts/regenerate', async (req, res) => {
  try {
    const candidateId = req.params.id;
    const contracts = await generateOrSyncCandidateContracts(candidateId, true);

    await query(
      `INSERT INTO hr_document_audit_logs
       (candidate_id, action, actor_name, actor_role, details, created_at)
       VALUES (?, 'CONTRACTS_REGENERATED_NEW_VERSION', ?, ?, 'Admin membuat versi baru dokumen NDA & SPK. Tanda tangan ulang diperlukan.', NOW())`,
      [candidateId, req.user?.name || 'Admin', req.user?.role || 'admin']
    );

    return res.json({
      success: true,
      message: 'Versi baru dokumen NDA & SPK berhasil dibuat.',
      contracts
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal membuat ulang dokumen kontrak.' });
  }
});

/**
 * POST /api/admin/hr/contracts/:contractId/pm-sign
 * Project Manager (Dzikri Rabbani – Project Manager – 1sLabs) signs NDA or SPK
 */
adminRouter.post('/contracts/:contractId/pm-sign', async (req, res) => {
  try {
    const contractId = req.params.contractId;
    const {
      signature_image_data,
      signer_name = 'Dzikri Rabbani',
      signer_title = 'Project Manager – 1sLabs'
    } = req.body;

    if (!signature_image_data || !String(signature_image_data).startsWith('data:image/')) {
      return res.status(400).json({
        success: false,
        message: 'Tanda tangan Project Manager wajib digambar pada signature pad.'
      });
    }

    const [contract] = await query('SELECT * FROM hr_employee_contracts WHERE id = ? LIMIT 1', [contractId]);
    if (!contract) {
      return res.status(404).json({ success: false, message: 'Dokumen kontrak tidak ditemukan.' });
    }

    const candidateId = contract.candidate_id;
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').slice(0, 60);
    const userAgent = String(req.headers['user-agent'] || 'unknown').slice(0, 490);
    const cleanName = sanitize(signer_name || 'Dzikri Rabbani').slice(0, 190);
    const cleanTitle = sanitize(signer_title || 'Project Manager – 1sLabs').slice(0, 190);

    const sigHash = crypto
      .createHash('sha256')
      .update(`${contract.id}:${contract.version}:project_manager:${cleanName}:${new Date().toISOString()}:${signature_image_data.slice(0, 256)}`)
      .digest('hex');

    await query(
      "UPDATE hr_employee_signatures SET is_valid = 0 WHERE contract_id = ? AND signer_role = 'project_manager'",
      [contract.id]
    );

    const consentStatement = `Saya, ${cleanName} (${cleanTitle}), telah memeriksa dan menyetujui dokumen ${contract.document_number} (Versi v${contract.version}.0) serta menandatanganinya secara elektronik atas nama 1sLabs.`;

    await query(
      `INSERT INTO hr_employee_signatures
       (contract_id, candidate_id, doc_type, doc_version, signer_role, signer_name, signer_title,
        signature_image_data, consent_statement, ip_address, user_agent, auth_method, signature_hash, is_valid, signed_at)
       VALUES (?, ?, ?, ?, 'project_manager', ?, ?, ?, ?, ?, ?, 'admin_jwt_authenticated', ?, 1, NOW())`,
      [
        contract.id,
        candidateId,
        contract.doc_type,
        contract.version,
        cleanName,
        cleanTitle,
        signature_image_data,
        consentStatement,
        clientIp,
        userAgent,
        sigHash
      ]
    );

    const [candSig] = await query(
      "SELECT id FROM hr_employee_signatures WHERE contract_id = ? AND signer_role = 'candidate' AND is_valid = 1 LIMIT 1",
      [contract.id]
    );

    const newStatus = candSig ? 'fully_signed' : 'pending_candidate_signature';

    await query(
      'UPDATE hr_employee_contracts SET status = ?, pm_signed_at = NOW(), updated_at = NOW() WHERE id = ?',
      [newStatus, contract.id]
    );

    // Re-render HTML with PM signature embedded
    const updatedContracts = await generateOrSyncCandidateContracts(candidateId, false);

    // Update onboarding status flags
    const allCurrent = await query(
      'SELECT doc_type, status, pm_signed_at FROM hr_employee_contracts WHERE candidate_id = ? AND is_current = 1',
      [candidateId]
    );
    const ndaRow = allCurrent.find(r => r.doc_type === 'NDA');
    const spkRow = allCurrent.find(r => r.doc_type === 'SPK');
    const bothPmSigned = Boolean(ndaRow?.pm_signed_at && spkRow?.pm_signed_at);

    await query(
      `UPDATE hr_employee_onboarding
       SET nda_status = ?, spk_status = ?, pm_signature_status = ?, updated_at = NOW()
       WHERE candidate_id = ?`,
      [
        ndaRow?.status || 'pending_pm_signature',
        spkRow?.status || 'pending_pm_signature',
        bothPmSigned ? 'signed' : 'partial',
        candidateId
      ]
    );

    await query(
      'UPDATE hr_candidates SET nda_status = ?, spk_status = ?, last_activity_at = NOW() WHERE id = ?',
      [ndaRow?.status || 'pending_pm_signature', spkRow?.status || 'pending_pm_signature', candidateId]
    );

    await query(
      `INSERT INTO hr_document_audit_logs
       (candidate_id, contract_id, action, actor_name, actor_role, ip_address, details, created_at)
       VALUES (?, ?, ?, ?, 'project_manager', ?, ?, NOW())`,
      [
        candidateId,
        contract.id,
        `PM_SIGNED_${contract.doc_type}`,
        cleanName,
        clientIp,
        `${cleanName} (${cleanTitle}) menandatangani dokumen ${contract.doc_type} (${contract.document_number}). Status: ${newStatus}.`
      ]
    );

    await query(
      `INSERT INTO hr_candidate_activities
       (candidate_id, activity_type, title, description, created_by, created_at)
       VALUES (?, 'pm_signed', ?, ?, ?, NOW())`,
      [
        candidateId,
        `Dokumen ${contract.doc_type} Ditandatangani Project Manager`,
        `${cleanName} (${cleanTitle}) telah menandatangani dokumen ${contract.document_number}.`,
        cleanName
      ]
    );

    return res.json({
      success: true,
      message: `Dokumen ${contract.doc_type} (${contract.document_number}) berhasil ditandatangani oleh Project Manager!`,
      contracts: updatedContracts
    });
  } catch (err) {
    console.error('Error PM signing contract:', err);
    return res.status(500).json({ success: false, message: 'Gagal memproses tanda tangan Project Manager.' });
  }
});

// ============================================================================
// 5. HR DOCUMENT VERIFICATION & EMPLOYEE ACTIVATION (PHASE 8)
// ============================================================================

/**
 * GET /api/admin/hr/verifications
 * List all candidates in onboarding / pending verification / approved / revision
 */
adminRouter.get('/verifications', async (req, res) => {
  try {
    const { status } = req.query;
    let where = [];
    const params = [];

    if (status && status !== 'all') {
      where.push('o.hr_verification_status = ?');
      params.push(status);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const items = await query(
      `SELECT o.*,
              c.full_name, c.email, c.phone, c.recruitment_status, c.source,
              p.name AS position_name, p.department,
              pi.full_name_ktp, pi.nik_masked, pi.address_ktp, pi.personal_email, pi.ktp_file_url,
              ei.employee_code, ei.job_title, ei.department AS assigned_department,
              ei.employment_type, ei.work_arrangement, ei.start_date, ei.contract_duration,
              ei.compensation_amount, ei.payment_schedule, ei.supervisor_name, ei.candidate_correction_notes,
              bi.bank_name, bi.account_number_masked, bi.account_holder_name,
              emp.employee_id AS active_employee_code
       FROM hr_employee_onboarding o
       JOIN hr_candidates c ON o.candidate_id = c.id
       LEFT JOIN hr_positions p ON c.position_id = p.id
       LEFT JOIN hr_employee_personal_info pi ON o.candidate_id = pi.candidate_id
       LEFT JOIN hr_employee_employment_info ei ON o.candidate_id = ei.candidate_id
       LEFT JOIN hr_employee_bank_info bi ON o.candidate_id = bi.candidate_id
       LEFT JOIN hr_employees emp ON o.candidate_id = emp.candidate_id
       ${whereSql}
       ORDER BY
         CASE WHEN o.hr_verification_status = 'pending' AND o.administration_status = 'submitted' THEN 0
              WHEN o.hr_verification_status = 'revision_requested' THEN 1
              ELSE 2 END,
         o.updated_at DESC`,
      params
    );

    for (const item of items) {
      item.contracts = await query(
        'SELECT id, doc_type, document_number, version, status, candidate_signed_at, pm_signed_at FROM hr_employee_contracts WHERE candidate_id = ? AND is_current = 1',
        [item.candidate_id]
      );
      item.documents = await query(
        'SELECT id, doc_category, doc_title, file_url, verification_status, created_at FROM hr_employee_documents WHERE candidate_id = ?',
        [item.candidate_id]
      );
    }

    return res.json({ success: true, verifications: items });
  } catch (err) {
    console.error('Error fetching HR verifications:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar verifikasi onboarding.' });
  }
});

/**
 * POST /api/admin/hr/verifications/:candidateId/review
 * HR Review Actions: approve (activates employee), request_revision, reject, mark_completed
 */
adminRouter.post('/verifications/:candidateId/review', async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId, 10);
    const { action, notes } = req.body;

    if (!['approve', 'request_revision', 'reject', 'mark_completed'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Tindakan verifikasi tidak valid.' });
    }

    const [candidate] = await query(
      `SELECT c.*, p.name AS position_name, p.department
       FROM hr_candidates c
       LEFT JOIN hr_positions p ON c.position_id = p.id
       WHERE c.id = ? LIMIT 1`,
      [candidateId]
    );
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Kandidat tidak ditemukan.' });
    }

    const [onboarding] = await query('SELECT * FROM hr_employee_onboarding WHERE candidate_id = ? LIMIT 1', [candidateId]);
    const [employmentInfo] = await query('SELECT * FROM hr_employee_employment_info WHERE candidate_id = ? LIMIT 1', [candidateId]);
    const [personalInfo] = await query('SELECT * FROM hr_employee_personal_info WHERE candidate_id = ? LIMIT 1', [candidateId]);

    const actorName = req.user?.name || 'HR Admin';

    if (action === 'request_revision') {
      if (!notes || !notes.trim()) {
        return res.status(400).json({ success: false, message: 'Harap tuliskan catatan bagian yang perlu direvisi oleh kandidat.' });
      }

      const cleanNotes = sanitize(notes);

      await query(
        `UPDATE hr_employee_onboarding
         SET hr_verification_status = 'revision_requested',
             administration_status = 'revision_requested',
             hr_revision_notes = ?,
             updated_at = NOW()
         WHERE candidate_id = ?`,
        [cleanNotes, candidateId]
      );

      await query(
        "UPDATE hr_candidates SET recruitment_status = 'onboarding_pending', onboarding_status = 'revision_requested', last_activity_at = NOW() WHERE id = ?",
        [candidateId]
      );

      // Ensure onboarding token is active so candidate can re-open and edit
      await query(
        "UPDATE hr_onboarding_tokens SET status = 'active', expires_at = DATE_ADD(NOW(), INTERVAL 7 DAY) WHERE candidate_id = ? ORDER BY id DESC LIMIT 1",
        [candidateId]
      );

      const [tok] = await query('SELECT token FROM hr_onboarding_tokens WHERE candidate_id = ? ORDER BY id DESC LIMIT 1', [candidateId]);
      const onboardingUrl = tok ? `${process.env.BASE_URL || 'https://1slabs.my.id'}/onboarding/${tok.token}` : null;

      await query(
        `INSERT INTO hr_verification_logs (candidate_id, onboarding_id, action, notes, verified_by, created_at)
         VALUES (?, ?, 'request_revision', ?, ?, NOW())`,
        [candidateId, onboarding?.id || null, cleanNotes, actorName]
      );

      await query(
        `INSERT INTO hr_candidate_activities
         (candidate_id, activity_type, title, description, created_by, created_at)
         VALUES (?, 'revision_requested', 'HR Meminta Revisi Data Onboarding', ?, ?, NOW())`,
        [candidateId, `Catatan revisi: ${cleanNotes}`, actorName]
      );

      if (onboardingUrl) {
        sendHREmail({
          candidateId,
          to: candidate.email,
          toName: candidate.full_name,
          subject: `Permintaan Revisi Data Onboarding 1sLabs – ${candidate.position_name || ''}`,
          htmlContent: `
            <p>Halo <strong>${candidate.full_name}</strong>,</p>
            <p>Tim HR 1sLabs telah memeriksa dokumen onboarding Anda dan memerlukan perbaikan/kelengkapan pada bagian berikut:</p>
            <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 14px 18px; margin: 16px 0; color: #92400e;">
              <strong>Catatan HR:</strong><br/>${cleanNotes}
            </div>
            <p>Silakan buka kembali Portal Onboarding Anda untuk memperbarui data tersebut:</p>
            <p style="text-align: center; margin: 24px 0;">
              <a href="${onboardingUrl}" style="background: #18181b; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                Perbarui Data Onboarding &rarr;
              </a>
            </p>
            <p>Salam hangat,<br><strong>Tim HR 1sLabs</strong></p>
          `
        }).catch(() => {});
      }

      return res.json({
        success: true,
        message: 'Permintaan revisi berhasil dikirimkan kepada kandidat!'
      });
    }

    if (action === 'reject') {
      const cleanNotes = notes ? sanitize(notes) : 'Ditolak pada tahap verifikasi HR.';
      await query(
        `UPDATE hr_employee_onboarding
         SET hr_verification_status = 'rejected', administration_status = 'rejected', hr_revision_notes = ?, updated_at = NOW()
         WHERE candidate_id = ?`,
        [cleanNotes, candidateId]
      );
      await query(
        "UPDATE hr_candidates SET recruitment_status = 'rejected', onboarding_status = 'rejected', last_activity_at = NOW() WHERE id = ?",
        [candidateId]
      );
      await query("UPDATE hr_onboarding_tokens SET status = 'revoked' WHERE candidate_id = ?", [candidateId]);
      await query(
        `INSERT INTO hr_verification_logs (candidate_id, onboarding_id, action, notes, verified_by, created_at)
         VALUES (?, ?, 'reject', ?, ?, NOW())`,
        [candidateId, onboarding?.id || null, cleanNotes, actorName]
      );
      return res.json({ success: true, message: 'Onboarding kandidat telah ditolak.' });
    }

    // ACTION: approve or mark_completed -> Final Approval & Employee Activation
    const contracts = await query(
      'SELECT id, doc_type, status, candidate_signed_at, pm_signed_at FROM hr_employee_contracts WHERE candidate_id = ? AND is_current = 1',
      [candidateId]
    );
    const nda = contracts.find(c => c.doc_type === 'NDA');
    const spk = contracts.find(c => c.doc_type === 'SPK');

    if (!nda?.candidate_signed_at || !spk?.candidate_signed_at) {
      return res.status(400).json({
        success: false,
        message: 'Kandidat belum menandatangani dokumen NDA dan SPK.'
      });
    }
    if (!nda?.pm_signed_at || !spk?.pm_signed_at) {
      return res.status(400).json({
        success: false,
        message: 'Project Manager (Dzikri Rabbani) harus menandatangani dokumen NDA dan SPK terlebih dahulu sebelum aktivasi pekerja.'
      });
    }

    const activationResult = await withTransaction(async conn => {
      // Check if employee record already exists to prevent duplicate activation
      const [existingEmps] = await conn.query(
        'SELECT * FROM hr_employees WHERE candidate_id = ? LIMIT 1 FOR UPDATE',
        [candidateId]
      );

      let employeeIdCode;
      let employeeDbId;

      const rawDeptName = employmentInfo?.department || candidate.department || 'Digital Marketing';
      const resolvedDept = await resolveDepartmentRecord(
        async (sqlStr, params) => {
          const [rows] = await conn.query(sqlStr, params);
          return rows;
        },
        rawDeptName,
        employmentInfo?.department_id || null
      );
      const deptName = resolvedDept.name;
      const deptId = resolvedDept.id;
      const deptCode = resolvedDept.code || 'EMP';

      if (existingEmps && existingEmps.length > 0) {
        employeeIdCode = existingEmps[0].employee_id;
        employeeDbId = existingEmps[0].id;
        await conn.query(
          `UPDATE hr_employees
           SET department_id = ?, department_name = ?, full_name = ?, email = ?, phone = ?,
               position_title = ?, employment_type = ?, work_arrangement = ?, work_location = ?,
               start_date = ?, contract_duration = ?, supervisor_name = ?, compensation_amount = ?,
               payment_schedule = ?, employment_status = 'active', contract_status = 'active',
               document_status = 'complete', nda_contract_id = ?, spk_contract_id = ?, updated_at = NOW()
           WHERE id = ?`,
          [
            deptId,
            deptName,
            personalInfo?.full_name_ktp || candidate.full_name,
            candidate.email,
            personalInfo?.phone || candidate.phone,
            employmentInfo?.job_title || candidate.position_name || 'Specialist',
            employmentInfo?.employment_type || 'freelance',
            employmentInfo?.work_arrangement || 'remote',
            employmentInfo?.work_location || 'Remote',
            employmentInfo?.start_date || new Date().toISOString().slice(0, 10),
            employmentInfo?.contract_duration || '6 Bulan',
            employmentInfo?.supervisor_name || 'Dzikri Rabbani',
            employmentInfo?.compensation_amount || candidate.compensation_info,
            employmentInfo?.payment_schedule || 'Bulanan',
            nda.id,
            spk.id,
            employeeDbId
          ]
        );
      } else {
        const year = new Date().getFullYear();
        const [cntRows] = await conn.query('SELECT COUNT(*) AS cnt FROM hr_employees');
        const nextNum = (Number(cntRows?.[0]?.cnt) || 0) + 1;
        employeeIdCode = `1SL-${deptCode}-${year}-${String(nextNum).padStart(3, '0')}`;

        const [insEmp] = await conn.query(
          `INSERT INTO hr_employees
           (employee_id, candidate_id, department_id, department_name, full_name, email, phone,
            position_title, employment_type, work_arrangement, work_location, start_date,
            contract_end_date, contract_duration, supervisor_name, compensation_amount,
            payment_schedule, employment_status, contract_status, document_status,
            nda_contract_id, spk_contract_id, activated_by, activated_at, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 'active', 'complete', ?, ?, ?, NOW(), NOW())`,
          [
            employeeIdCode,
            candidateId,
            deptId,
            deptName,
            personalInfo?.full_name_ktp || candidate.full_name,
            candidate.email,
            personalInfo?.phone || candidate.phone,
            employmentInfo?.job_title || candidate.position_name || 'Specialist',
            employmentInfo?.employment_type || 'freelance',
            employmentInfo?.work_arrangement || 'remote',
            employmentInfo?.work_location || 'Remote',
            employmentInfo?.start_date || new Date().toISOString().slice(0, 10),
            employmentInfo?.end_date || null,
            employmentInfo?.contract_duration || '6 Bulan',
            employmentInfo?.supervisor_name || 'Dzikri Rabbani',
            employmentInfo?.compensation_amount || candidate.compensation_info,
            employmentInfo?.payment_schedule || 'Bulanan',
            nda.id,
            spk.id,
            actorName
          ]
        );
        employeeDbId = insEmp.insertId;
      }

      // Update employment_info with official employee_code
      await conn.query(
        'UPDATE hr_employee_employment_info SET employee_code = ? WHERE candidate_id = ?',
        [employeeIdCode, candidateId]
      );

      // Update onboarding state
      await conn.query(
        `UPDATE hr_employee_onboarding
         SET current_step = 8,
             completion_percentage = 100,
             administration_status = 'approved',
             nda_status = 'fully_signed',
             spk_status = 'fully_signed',
             hr_verification_status = 'approved',
             employee_activation_status = 'active',
             approved_at = NOW(),
             approved_by = ?,
             updated_at = NOW()
         WHERE candidate_id = ?`,
        [actorName, candidateId]
      );

      // Update candidate state
      await conn.query(
        `UPDATE hr_candidates
         SET recruitment_status = 'active_employee',
             onboarding_status = 'completed',
             nda_status = 'fully_signed',
             spk_status = 'fully_signed',
             employee_status = 'active',
             last_activity_at = NOW(),
             updated_at = NOW()
         WHERE id = ?`,
        [candidateId]
      );

      // Mark onboarding token as completed
      await conn.query(
        "UPDATE hr_onboarding_tokens SET status = 'completed', updated_at = NOW() WHERE candidate_id = ? AND status = 'active'",
        [candidateId]
      );

      // Log verification
      await conn.query(
        `INSERT INTO hr_verification_logs (candidate_id, onboarding_id, action, notes, verified_by, created_at)
         VALUES (?, ?, 'approve', ?, ?, NOW())`,
        [candidateId, onboarding?.id || null, notes ? sanitize(notes) : 'Disetujui & Diaktifkan sebagai Pekerja 1sLabs.', actorName]
      );

      // Log employee activity
      await conn.query(
        `INSERT INTO hr_employee_activity_logs (employee_id, candidate_id, action_type, title, description, actor_name, created_at)
         VALUES (?, ?, 'employee_activated', ?, ?, ?, NOW())`,
        [
          employeeDbId,
          candidateId,
          `Pekerja Resmi Diaktifkan (${employeeIdCode})`,
          `${candidate.full_name} resmi diaktifkan sebagai pekerja 1sLabs pada departemen ${deptName}.`,
          actorName
        ]
      );

      // Log candidate activity
      await conn.query(
        `INSERT INTO hr_candidate_activities
         (candidate_id, activity_type, title, description, metadata_json, created_by, created_at)
         VALUES (?, 'employee_activated', ?, ?, ?, ?, NOW())`,
        [
          candidateId,
          `Resmi Diaktifkan Sebagai Pekerja 1sLabs (${employeeIdCode})`,
          `Verifikasi HR disetujui oleh ${actorName}. Kandidat telah aktif di dashboard Employees & departemen ${deptName}.`,
          JSON.stringify({ employee_id: employeeIdCode, employee_db_id: employeeDbId, department: deptName }),
          actorName
        ]
      );

      return { employee_id: employeeIdCode, id: employeeDbId, department: deptName };
    });

    // Send Welcome Active Employee Email (non-blocking)
    sendHREmail({
      candidateId,
      to: candidate.email,
      toName: candidate.full_name,
      subject: `Selamat Bergabung Resmi di 1sLabs! (ID Pekerja: ${activationResult.employee_id})`,
      htmlContent: `
        <p>Halo <strong>${candidate.full_name}</strong>,</p>
        <p>Selamat! Seluruh dokumen administrasi, <strong>Non-Disclosure Agreement (NDA)</strong>, dan <strong>Surat Perjanjian Kerja (SPK)</strong> Anda telah diverifikasi oleh HR dan ditandatangani oleh Project Manager 1sLabs.</p>
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 16px 20px; margin: 18px 0;">
          <p style="margin: 4px 0;"><strong>Employee ID:</strong> ${activationResult.employee_id}</p>
          <p style="margin: 4px 0;"><strong>Posisi:</strong> ${employmentInfo?.job_title || candidate.position_name}</p>
          <p style="margin: 4px 0;"><strong>Departemen:</strong> ${activationResult.department}</p>
          <p style="margin: 4px 0;"><strong>Status:</strong> Active Employee</p>
        </div>
        <p>Anda tetap dapat mengunduh salinan PDF final dokumen NDA dan SPK yang telah ditandatangani kedua belah pihak melalui tautan onboarding Anda.</p>
        <p>Selamat berkarya bersama 1sLabs!<br><strong>Dzikri Rabbani &amp; Tim Manajemen 1sLabs</strong></p>
      `
    }).catch(() => {});

    return res.json({
      success: true,
      message: `Verifikasi disetujui! ${candidate.full_name} resmi aktif sebagai pekerja (${activationResult.employee_id}).`,
      employee: activationResult
    });
  } catch (err) {
    console.error('Error reviewing onboarding verification:', err);
    return res.status(500).json({ success: false, message: err.message || 'Gagal memproses verifikasi HR.' });
  }
});

// ============================================================================
// 6. EMPLOYEE MANAGEMENT & DEPARTMENT DASHBOARDS (PHASE 9)
// ============================================================================

/**
 * GET /api/admin/hr/employees/overview
 * Real-time employee & onboarding statistics from database
 */
adminRouter.get('/employees/overview', async (req, res) => {
  try {
    const [empCounts] = await query(`
      SELECT
        COUNT(*) AS total_employees,
        SUM(CASE WHEN employment_status = 'active' THEN 1 ELSE 0 END) AS active_employees,
        SUM(CASE WHEN contract_end_date IS NOT NULL AND contract_end_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) AS upcoming_expirations
      FROM hr_employees
    `);

    const [onbCounts] = await query(`
      SELECT
        SUM(CASE WHEN recruitment_status IN ('offered', 'accepted', 'onboarding_pending') THEN 1 ELSE 0 END) AS pending_onboarding,
        SUM(CASE WHEN recruitment_status IN ('documents_pending', 'hr_verification') THEN 1 ELSE 0 END) AS pending_documents
      FROM hr_candidates
    `);

    const byDepartment = await query(`
      SELECT d.id, d.name AS department, d.code, d.description, d.head_name,
             COUNT(DISTINCT e.id) AS total_count,
             COUNT(DISTINCT CASE WHEN e.employment_status = 'active' THEN e.id END) AS active_count
      FROM hr_departments d
      LEFT JOIN hr_employees e ON (e.department_id = d.id OR LOWER(e.department_name) = LOWER(d.name))
      WHERE d.is_active = 1
      GROUP BY d.id
      ORDER BY total_count DESC, d.id ASC
    `);

    const byEmploymentType = await query(`
      SELECT employment_type, COUNT(*) AS count
      FROM hr_employees
      GROUP BY employment_type
    `);

    const recentlyJoined = await query(`
      SELECT id, employee_id, candidate_id, full_name, email, phone, department_name,
             position_title, employment_type, work_arrangement, start_date,
             employment_status, contract_status, document_status, activated_at
      FROM hr_employees
      ORDER BY activated_at DESC
      LIMIT 8
    `);

    const upcomingExpirationsList = await query(`
      SELECT id, employee_id, full_name, department_name, position_title, contract_end_date, employment_status
      FROM hr_employees
      WHERE contract_end_date IS NOT NULL AND contract_end_date >= CURDATE()
      ORDER BY contract_end_date ASC
      LIMIT 6
    `);

    // Digital Marketing Specific Dashboard Data
    const digitalMarketingMembers = await query(`
      SELECT e.*,
             nda.document_number AS nda_number, nda.status AS nda_status,
             spk.document_number AS spk_number, spk.status AS spk_status
      FROM hr_employees e
      LEFT JOIN hr_employee_contracts nda ON e.nda_contract_id = nda.id
      LEFT JOIN hr_employee_contracts spk ON e.spk_contract_id = spk.id
      WHERE e.department_name LIKE '%Marketing%' OR e.position_title LIKE '%Marketing%'
      ORDER BY e.activated_at DESC
    `);

    const dmPendingCandidates = await query(`
      SELECT c.id, c.full_name, c.email, c.phone, c.recruitment_status, c.onboarding_status,
             c.nda_status, c.spk_status, c.created_at,
             p.name AS position_name, p.department, p.employment_type,
             o.completion_percentage, o.current_step, o.hr_verification_status
      FROM hr_candidates c
      LEFT JOIN hr_positions p ON c.position_id = p.id
      LEFT JOIN hr_employee_onboarding o ON c.id = o.candidate_id
      WHERE (p.department LIKE '%Marketing%' OR p.name LIKE '%Marketing%')
        AND c.recruitment_status IN ('offered', 'accepted', 'passed_interview', 'onboarding_pending', 'documents_pending', 'hr_verification')
      ORDER BY c.last_activity_at DESC
    `);

    return res.json({
      success: true,
      stats: {
        total_employees: Number(empCounts?.total_employees || 0),
        active_employees: Number(empCounts?.active_employees || 0),
        pending_onboarding: Number(onbCounts?.pending_onboarding || 0),
        pending_documents: Number(onbCounts?.pending_documents || 0),
        upcoming_contract_expiration: Number(empCounts?.upcoming_expirations || 0)
      },
      by_department: byDepartment,
      by_employment_type: byEmploymentType,
      recently_joined: recentlyJoined,
      upcoming_expirations: upcomingExpirationsList,
      digital_marketing: {
        total_members: digitalMarketingMembers.length,
        active_members: digitalMarketingMembers.filter(m => m.employment_status === 'active').length,
        pending_onboarding: dmPendingCandidates.length,
        recently_joined: digitalMarketingMembers.slice(0, 5).length,
        members: digitalMarketingMembers,
        pending_candidates: dmPendingCandidates
      }
    });
  } catch (err) {
    console.error('Error fetching employees overview:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat statistik karyawan.' });
  }
});

/**
 * GET /api/admin/hr/employees
 */
adminRouter.get('/employees', async (req, res) => {
  try {
    const { department, employment_type, status, search } = req.query;
    let where = [];
    const params = [];

    if (department && department !== 'all') {
      const resolvedFilter = await resolveDepartmentRecord(query, String(department));
      if (resolvedFilter.id) {
        where.push('(e.department_id = ? OR LOWER(e.department_name) = LOWER(?) OR LOWER(e.department_name) = LOWER(?))');
        params.push(resolvedFilter.id, resolvedFilter.name, String(department));
      } else {
        where.push('LOWER(e.department_name) = LOWER(?)');
        params.push(String(department));
      }
    }
    if (employment_type && employment_type !== 'all') {
      where.push('e.employment_type = ?');
      params.push(employment_type);
    }
    if (status && status !== 'all') {
      where.push('e.employment_status = ?');
      params.push(status);
    }
    if (search && search.trim()) {
      where.push('(e.full_name LIKE ? OR e.email LIKE ? OR e.employee_id LIKE ? OR e.position_title LIKE ?)');
      const q = `%${search.trim()}%`;
      params.push(q, q, q, q);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const employees = await query(
      `SELECT e.*,
              nda.document_number AS nda_number, nda.status AS nda_status,
              spk.document_number AS spk_number, spk.status AS spk_status
       FROM hr_employees e
       LEFT JOIN hr_employee_contracts nda ON e.nda_contract_id = nda.id
       LEFT JOIN hr_employee_contracts spk ON e.spk_contract_id = spk.id
       ${whereSql}
       ORDER BY e.activated_at DESC`,
      params
    );

    return res.json({ success: true, employees });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar pekerja.' });
  }
});

/**
 * GET /api/admin/hr/employees/:id
 * Full employee profile with masked personal/bank data, contracts, and activity logs
 */
adminRouter.get('/employees/:id', async (req, res) => {
  try {
    const empId = req.params.id;
    const [employee] = await query('SELECT * FROM hr_employees WHERE id = ? LIMIT 1', [empId]);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Data pekerja tidak ditemukan.' });
    }

    const [personalInfo] = await query(
      'SELECT full_name_ktp, nik_masked, address_ktp, domicile_address, phone, personal_email, birth_place, birth_date, emergency_contact_name, emergency_contact_phone, ktp_file_url FROM hr_employee_personal_info WHERE candidate_id = ? LIMIT 1',
      [employee.candidate_id]
    );
    const [bankInfo] = await query(
      'SELECT bank_name, account_number_masked, account_holder_name, bank_branch FROM hr_employee_bank_info WHERE candidate_id = ? LIMIT 1',
      [employee.candidate_id]
    );
    const contracts = await query(
      'SELECT id, doc_type, document_number, version, status, candidate_signed_at, pm_signed_at, rendered_html FROM hr_employee_contracts WHERE candidate_id = ? AND is_current = 1',
      [employee.candidate_id]
    );
    const documents = await query(
      'SELECT * FROM hr_employee_documents WHERE candidate_id = ? ORDER BY id DESC',
      [employee.candidate_id]
    );
    const activityLogs = await query(
      'SELECT * FROM hr_employee_activity_logs WHERE employee_id = ? ORDER BY created_at DESC',
      [employee.id]
    );

    return res.json({
      success: true,
      employee,
      personal_info: personalInfo || null,
      bank_info: bankInfo || null,
      contracts,
      documents,
      activity_logs: activityLogs
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memuat detail pekerja.' });
  }
});

/**
 * PUT /api/admin/hr/employees/:id
 */
adminRouter.put('/employees/:id', async (req, res) => {
  try {
    const empId = req.params.id;
    const {
      department_name,
      position_title,
      employment_type,
      work_arrangement,
      work_location,
      start_date,
      contract_end_date,
      contract_duration,
      supervisor_name,
      compensation_amount,
      payment_schedule,
      employment_status,
      contract_status,
      kpi_notes
    } = req.body;

    const [existing] = await query('SELECT * FROM hr_employees WHERE id = ? LIMIT 1', [empId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Pekerja tidak ditemukan.' });
    }

    let resolvedEmpDept = null;
    if (department_name) {
      resolvedEmpDept = await resolveDepartmentRecord(query, department_name);
    }

    await query(
      `UPDATE hr_employees
       SET department_id = COALESCE(?, department_id),
           department_name = COALESCE(?, department_name),
           position_title = COALESCE(?, position_title),
           employment_type = COALESCE(?, employment_type),
           work_arrangement = COALESCE(?, work_arrangement),
           work_location = COALESCE(?, work_location),
           start_date = COALESCE(?, start_date),
           contract_end_date = ?,
           contract_duration = COALESCE(?, contract_duration),
           supervisor_name = COALESCE(?, supervisor_name),
           compensation_amount = COALESCE(?, compensation_amount),
           payment_schedule = COALESCE(?, payment_schedule),
           employment_status = COALESCE(?, employment_status),
           contract_status = COALESCE(?, contract_status),
           kpi_notes = COALESCE(?, kpi_notes),
           updated_at = NOW()
       WHERE id = ?`,
      [
        resolvedEmpDept?.id || null,
        resolvedEmpDept?.name || department_name || null,
        position_title || null,
        employment_type || null,
        work_arrangement || null,
        work_location || null,
        start_date || null,
        contract_end_date || null,
        contract_duration || null,
        supervisor_name || null,
        compensation_amount || null,
        payment_schedule || null,
        employment_status || null,
        contract_status || null,
        kpi_notes !== undefined ? kpi_notes : null,
        empId
      ]
    );

    if (employment_status && employment_status !== existing.employment_status) {
      await query(
        `INSERT INTO hr_employee_activity_logs
         (employee_id, candidate_id, action_type, title, description, actor_name, created_at)
         VALUES (?, ?, 'status_changed', ?, ?, ?, NOW())`,
        [
          empId,
          existing.candidate_id,
          `Status Pekerja Diubah: ${employment_status}`,
          `Status diubah dari "${existing.employment_status}" menjadi "${employment_status}".`,
          req.user?.name || 'HR Admin'
        ]
      );
    }

    return res.json({ success: true, message: 'Data pekerja berhasil diperbarui.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui data pekerja.' });
  }
});

// ============================================================================
// 7. DEPARTMENTS MANAGEMENT
// ============================================================================
adminRouter.get('/departments', async (req, res) => {
  try {
    const departments = await query(`
      SELECT d.*,
             COUNT(e.id) AS employee_count
      FROM hr_departments d
      LEFT JOIN hr_employees e ON (e.department_id = d.id OR e.department_name = d.name)
      GROUP BY d.id
      ORDER BY d.id ASC
    `);
    return res.json({ success: true, departments });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memuat daftar departemen.' });
  }
});

adminRouter.post('/departments', async (req, res) => {
  try {
    const { name, code, description, head_name = 'Dzikri Rabbani' } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, message: 'Nama dan kode departemen wajib diisi.' });
    }
    const ins = await query(
      'INSERT INTO hr_departments (name, code, description, head_name, is_active, created_at) VALUES (?, ?, ?, ?, 1, NOW())',
      [sanitize(name).slice(0, 150), sanitize(code).toUpperCase().slice(0, 30), description ? sanitize(description) : null, sanitize(head_name)]
    );
    return res.json({ success: true, message: 'Departemen baru berhasil ditambahkan.', id: ins.insertId });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal menambahkan departemen (Pastikan nama/kode belum digunakan).' });
  }
});

adminRouter.put('/departments/:id', async (req, res) => {
  try {
    const { name, code, description, head_name, is_active } = req.body;
    await query(
      `UPDATE hr_departments
       SET name = COALESCE(?, name),
           code = COALESCE(?, code),
           description = COALESCE(?, description),
           head_name = COALESCE(?, head_name),
           is_active = COALESCE(?, is_active),
           updated_at = NOW()
       WHERE id = ?`,
      [
        name ? sanitize(name) : null,
        code ? sanitize(code).toUpperCase() : null,
        description !== undefined ? sanitize(description) : null,
        head_name ? sanitize(head_name) : null,
        is_active !== undefined ? (is_active ? 1 : 0) : null,
        req.params.id
      ]
    );
    return res.json({ success: true, message: 'Departemen berhasil diperbarui.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal memperbarui departemen.' });
  }
});

adminRouter.delete('/departments/:id', async (req, res) => {
  try {
    await query('DELETE FROM hr_departments WHERE id = ?', [req.params.id]);
    return res.json({ success: true, message: 'Departemen berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Gagal menghapus departemen.' });
  }
});

module.exports = {
  publicRouter,
  adminRouter
};

