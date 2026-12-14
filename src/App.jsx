import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Menu,
  X,
  ArrowRight,
  ArrowUpRight,
  Users,
  Layers,
  Newspaper,
  Image as ImageIcon,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Eye,
  Database,
  CheckCircle2,
  AlertCircle,
  Filter,
  Sparkles,
  Maximize2,
  RefreshCw,
  Code2,
  Check,
  Camera,
  Wallet,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

/**
 * ============================================================================
 * 1. GLOBAL STYLES & MOTION KEYFRAMES
 * ============================================================================
 */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

    :root {
      --neo-blue: #0066FF;
      --neo-blue-hover: #0052CC;
      --neo-blue-soft: #EFF6FF;
      --surface-neutral: #F4F6F9;
      --ink-primary: #0F172A;
      --ink-muted: #64748B;
    }

    html {
      scroll-behavior: smooth;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: var(--ink-primary);
      background-color: #FFFFFF;
    }

    .font-display {
      font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
    }

    /* Text Reveal animation for Hero Title */
    @keyframes textRevealUp {
      0% {
        opacity: 0;
        transform: translateY(26px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .animate-text-reveal {
      display: inline-block;
      opacity: 0;
      animation: textRevealUp 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* Subtle Page Transition */
    @keyframes pageFadeIn {
      0% {
        opacity: 0;
        transform: translateY(10px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .animate-page-enter {
      animation: pageFadeIn 0.42s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* Modal Scale & Fade */
    @keyframes modalScaleIn {
      0% {
        opacity: 0;
        transform: scale(0.96) translateY(8px);
      }
      100% {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .animate-modal-in {
      animation: modalScaleIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* Hide scrollbar for clean horizontal mobile pill bars */
    .no-scrollbar::-webkit-scrollbar {
      display: none;
    }
    .no-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }

    /* Custom subtle scrollbar */
    ::-webkit-scrollbar {
      width: 7px;
      height: 7px;
    }
    ::-webkit-scrollbar-track {
      background: #F8FAFC;
    }
    ::-webkit-scrollbar-thumb {
      background: #CBD5E1;
      border-radius: 9999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #94A3B8;
    }
  `}</style>
);

/**
 * ============================================================================
 * 2. DATABASE SCHEMA (5 STRICT ERD ENTITIES) + BERANDA MEDIA STORAGE
 * ============================================================================
 * 1. ADMINS  : id, username, password, created_at, updated_at
 * 2. DIVISI  : id, nama_divisi, urutan
 * 3. ANGGOTA : id, divisi_id, nama, jenis_kelamin ('ikhwan' | 'akhwat'), foto, visi_misi, created_at, updated_at
 * 4. BERITA  : id, judul, isi, gambar, tanggal, created_at, updated_at
 * 5. GALERI  : id, judul, foto, keterangan, created_at, updated_at
 */
const STORAGE_KEYS = {
  ADMINS: 'osis_bq_erd_admins_v2',
  DIVISI: 'osis_bq_erd_divisi_v1',
  ANGGOTA: 'osis_bq_erd_anggota_v1',
  BERITA: 'osis_bq_erd_berita_v1',
  GALERI: 'osis_bq_erd_galeri_v1',
  BERANDA_MEDIA: 'osis_bq_beranda_media_v1',
  PILAR: 'osis_bq_pilar_organisasi_v1',
  DANA_OSIS: 'osis_bq_dana_osis_v1',
  SANCTUM_TOKEN: 'osis_bq_sanctum_auth_token_v1'
};

const INITIAL_DANA_OSIS = [
  {
    id: 1,
    tanggal: '2026-01-15',
    jenis: 'pemasukan',
    kategori: 'Dana Bantuan Sekolah',
    keterangan: 'Alokasi anggaran awal program kerja OSIS semester genap SMP Baitul Quran Yogyakarta',
    nominal: 3500000,
    created_at: '2026-01-15T08:00:00.000Z',
    updated_at: '2026-01-15T08:00:00.000Z'
  },
  {
    id: 2,
    tanggal: '2026-01-24',
    jenis: 'pengeluaran',
    kategori: 'Program Kerja & Kegiatan',
    keterangan: 'Konsumsi, perlengkapan materi, dan cetak sertifikat Latihan Dasar Kepemimpinan Siswa (LDKS)',
    nominal: 1150000,
    created_at: '2026-01-24T13:30:00.000Z',
    updated_at: '2026-01-24T13:30:00.000Z'
  },
  {
    id: 3,
    tanggal: '2026-02-04',
    jenis: 'pemasukan',
    kategori: 'Infaq & Kas Siswa',
    keterangan: 'Himpunan infaq rutin Jum’at Berkah siswa kelas VII, VIII, dan IX',
    nominal: 1450000,
    created_at: '2026-02-04T10:15:00.000Z',
    updated_at: '2026-02-04T10:15:00.000Z'
  },
  {
    id: 4,
    tanggal: '2026-02-05',
    jenis: 'pengeluaran',
    kategori: 'Bakti Sosial',
    keterangan: 'Pengadaan paket sembako dan santunan sosial Jum’at Berkah lingkungan sekolah',
    nominal: 1300000,
    created_at: '2026-02-05T15:00:00.000Z',
    updated_at: '2026-02-05T15:00:00.000Z'
  },
  {
    id: 5,
    tanggal: '2026-02-15',
    jenis: 'pengeluaran',
    kategori: 'Perlengkapan & Kesekretariatan',
    keterangan: 'Pengadaan atribut mading kreatif, ATK kesekretariatan, dan papan informasi OSIS',
    nominal: 425000,
    created_at: '2026-02-15T11:20:00.000Z',
    updated_at: '2026-02-15T11:20:00.000Z'
  }
];

const INITIAL_PILAR = [
  {
    id: 1,
    title: 'Karakter Qur’ani & Adab',
    desc: 'Menjadikan nilai-nilai Al-Qur’an dan akhlakul karimah sebagai fondasi utama dalam setiap langkah kepemimpinan siswa.',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    urutan: 1
  },
  {
    id: 2,
    title: 'Kemandirian & Kepemimpinan',
    desc: 'Melatih tanggung jawab, kedisiplinan, dan kemampuan berorganisasi bagi seluruh pengurus ikhwan maupun akhwat.',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    urutan: 2
  },
  {
    id: 3,
    title: 'Prestasi & Kepedulian Sosial',
    desc: 'Mendorong budaya literasi, inovasi akademik, serta kepekaan berbagi kepada sesama di lingkungan Yogyakarta.',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    urutan: 3
  }
];

const INITIAL_BERANDA_MEDIA = {
  heroFoto:
    'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=1000&q=85',
  bannerFoto:
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
  items: [
    {
      id: 1,
      judul: 'Foto Utama Hero (Default)',
      posisi: 'hero',
      foto: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=1000&q=85',
      updated_at: '2026-01-10T08:00:00.000Z'
    },
    {
      id: 2,
      judul: 'Foto Banner Pengenalan (Default)',
      posisi: 'banner',
      foto: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
      updated_at: '2026-01-10T08:00:00.000Z'
    }
  ]
};

const INITIAL_SEED = {
  admins: [
    {
      id: 1,
      username: 'Osisbalqisaja',
      password: 'marikitabersatu!!',
      created_at: '2026-01-10T08:00:00.000Z',
      updated_at: '2026-01-10T08:00:00.000Z'
    }
  ],
  divisi: [
    { id: 1, nama_divisi: 'Badan Pengurus Harian (BPH)', urutan: 1 },
    { id: 2, nama_divisi: 'Divisi Keagamaan & Tahfidz Al-Qur’an', urutan: 2 },
    { id: 3, nama_divisi: 'Divisi Pendidikan, Literasi & Prestasi', urutan: 3 },
    { id: 4, nama_divisi: 'Divisi Humas, Media & Kreativitas Siswa', urutan: 4 }
  ],
  anggota: [
    {
      id: 1,
      divisi_id: 1,
      nama: 'Muhammad Rayyan Al-Fatih',
      jenis_kelamin: 'ikhwan',
      foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80',
      visi_misi:
        'Visi: Mewujudkan OSIS SMP Baitul Quran Yogyakarta yang berkarakter Qur’ani, disiplin, dan berprestasi.\nMisi: Memperkuat ukhuwah antar siswa serta mengoptimalkan program kerja yang bermanfaat bagi seluruh warga sekolah.',
      created_at: '2026-01-12T09:00:00.000Z',
      updated_at: '2026-01-12T09:00:00.000Z'
    },
    {
      id: 2,
      divisi_id: 1,
      nama: 'Aisyah Humaira Azzahra',
      jenis_kelamin: 'akhwat',
      foto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80',
      visi_misi:
        'Visi: Tata kelola administrasi dan kesekretariatan OSIS SMP Baitul Quran Yogyakarta yang rapi dan akuntabel.\nMisi: Mendokumentasikan seluruh agenda sekolah dan laporan kegiatan secara tertib dan transparan.',
      created_at: '2026-01-12T09:15:00.000Z',
      updated_at: '2026-01-12T09:15:00.000Z'
    },
    {
      id: 3,
      divisi_id: 2,
      nama: 'Zaidan Hakim Pratama',
      jenis_kelamin: 'ikhwan',
      foto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=80',
      visi_misi:
        'Visi: Menghidupkan budaya cinta Al-Qur’an dan adab Islami di lingkungan SMP Baitul Quran Yogyakarta.\nMisi: Menyelenggarakan tasmi’ pekanan, kajian keislaman remaja, dan pembiasaan ibadah berjamaah.',
      created_at: '2026-01-13T10:00:00.000Z',
      updated_at: '2026-01-13T10:00:00.000Z'
    },
    {
      id: 4,
      divisi_id: 3,
      nama: 'Nayla Salsabila Putri',
      jenis_kelamin: 'akhwat',
      foto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=700&q=80',
      visi_misi:
        'Visi: Mendorong budaya literasi, riset muda, dan prestasi akademik siswa SMP Baitul Quran Yogyakarta.\nMisi: Mengadakan klub belajar sains dan bahasa, pojok baca kelas, serta pelatihan olimpiade.',
      created_at: '2026-01-14T11:20:00.000Z',
      updated_at: '2026-01-14T11:20:00.000Z'
    },
    {
      id: 5,
      divisi_id: 4,
      nama: 'Fathan Mubarak',
      jenis_kelamin: 'ikhwan',
      foto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=700&q=80',
      visi_misi:
        'Visi: Menjadikan media OSIS SMP Baitul Quran Yogyakarta sebagai sarana syiar positif dan informasi sekolah.\nMisi: Mengelola mading sekolah, dokumentasi foto video kegiatan, dan publikasi prestasi siswa.',
      created_at: '2026-01-15T13:00:00.000Z',
      updated_at: '2026-01-15T13:00:00.000Z'
    },
    {
      id: 6,
      divisi_id: 2,
      nama: 'Khadijah Nurul Izzah',
      jenis_kelamin: 'akhwat',
      foto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=700&q=80',
      visi_misi:
        'Visi: Membina akhlakul karimah dan semangat murojaah hafalan siswi akhwat SMP Baitul Quran Yogyakarta.\nMisi: Menggerakkan halaqah murojaah pagi dan peringatan hari besar Islam yang inspiratif.',
      created_at: '2026-01-16T08:45:00.000Z',
      updated_at: '2026-01-16T08:45:00.000Z'
    },
    {
      id: 7,
      divisi_id: 3,
      nama: 'Rafa Aditya Nugraha',
      jenis_kelamin: 'ikhwan',
      foto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=80',
      visi_misi:
        'Visi: Mencetak pelajar SMP Baitul Quran Yogyakarta yang siap berkompetisi di tingkat kota hingga nasional.\nMisi: Mengkoordinasikan bimbingan lomba akademik, pidato bahasa Arab-Inggris, dan karya tulis.',
      created_at: '2026-01-17T14:10:00.000Z',
      updated_at: '2026-01-17T14:10:00.000Z'
    },
    {
      id: 8,
      divisi_id: 4,
      nama: 'Zahra Aliyah Rahma',
      jenis_kelamin: 'akhwat',
      foto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80',
      visi_misi:
        'Visi: Mengembangkan bakat seni Islami, desain grafis, dan jurnalistik pelajar.\nMisi: Menerbitkan buletin berkala OSIS dan menyelenggarakan pentas kreativitas akhir semester.',
      created_at: '2026-01-18T15:30:00.000Z',
      updated_at: '2026-01-18T15:30:00.000Z'
    }
  ],
  berita: [
    {
      id: 1,
      judul: 'Pelantikan Pengurus OSIS SMP Baitul Quran Yogyakarta Masa Bakti 2026/2027',
      isi: 'SMP Baitul Quran Yogyakarta secara resmi melantik jajaran pengurus OSIS masa bakti 2026/2027 dalam upacara khidmat di lapangan utama sekolah. Dalam sambutannya, Kepala Sekolah berpesan agar seluruh pengurus ikhwan dan akhwat menjadi teladan dalam kedisiplinan, akhlak mulia, serta penjagaan hafalan Al-Qur’an.\n\nSetelah prosesi ikrar jabatan, seluruh divisi langsung menggelar rapat kerja perdana untuk menyelaraskan program unggulan satu tahun ke depan yang berfokus pada penguatan karakter Qur’ani, budaya literasi, dan kreativitas pelajar.',
      gambar:
        'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1100&q=80',
      tanggal: '2026-02-24',
      created_at: '2026-02-24T09:00:00.000Z',
      updated_at: '2026-02-24T09:00:00.000Z'
    },
    {
      id: 2,
      judul: 'Semarak Musabaqah Hifdzil Qur’an & Festival Literasi Pelajar Yogyakarta',
      isi: 'Divisi Keagamaan bersama Divisi Pendidikan OSIS SMP Baitul Quran Yogyakarta sukses menyelenggarakan Musabaqah Hifdzil Qur’an (MHQ) internal dan Festival Literasi Siswa. Kegiatan ini diikuti oleh perwakilan seluruh kelas VII, VIII, dan IX dengan penuh antusias.\n\nSelain cabang sambung ayat dan tilawah, para siswa juga menampilkan karya resensi buku, kaligrafi kontemporer, serta pidato tiga bahasa. Kegiatan ini bertujuan menumbuhkan kepercayaan diri siswa sekaligus menjaga semangat murojaah harian.',
      gambar:
        'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1100&q=80',
      tanggal: '2026-02-16',
      created_at: '2026-02-16T10:30:00.000Z',
      updated_at: '2026-02-16T10:30:00.000Z'
    },
    {
      id: 3,
      judul: 'Bakti Sosial Jum’at Berkah OSIS SMP Baitul Quran untuk Masyarakat Sekitar',
      isi: 'Sebagai wujud kepedulian sosial dan pengamalan nilai-nilai Al-Qur’an, OSIS SMP Baitul Quran Yogyakarta menyalurkan ratusan paket sembako dan santunan pendidikan kepada warga sekitar lingkungan sekolah di Yogyakarta.\n\nProgram Jum’at Berkah ini dihimpun dari infak rutin siswa, guru, dan wali murid, kemudian dikemas serta didistribusikan secara tertib oleh panitia OSIS.',
      gambar:
        'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1100&q=80',
      tanggal: '2026-02-05',
      created_at: '2026-02-05T14:00:00.000Z',
      updated_at: '2026-02-05T14:00:00.000Z'
    },
    {
      id: 4,
      judul: 'Latihan Dasar Kepemimpinan Siswa (LDKS) Pengurus OSIS Baitul Quran',
      isi: 'Guna membekali keterampilan manajemen organisasi, komunikasi publik, dan kerja sama tim, seluruh anggota OSIS SMP Baitul Quran Yogyakarta mengikuti Latihan Dasar Kepemimpinan Siswa (LDKS) selama dua hari.\n\nPara peserta mendapatkan materi penyusunan proposal kegiatan, tata persuratan, pemecahan masalah, serta simulasi kepemimpinan lapangan yang dipandu oleh pembina OSIS.',
      gambar:
        'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1100&q=80',
      tanggal: '2026-01-25',
      created_at: '2026-01-25T11:15:00.000Z',
      updated_at: '2026-01-25T11:15:00.000Z'
    },
    {
      id: 5,
      judul: 'Peluncuran Portal Digital & Mading Kreatif OSIS SMP Baitul Quran Yogyakarta',
      isi: 'Divisi Humas, Media & Kreativitas Siswa resmi meluncurkan sistem informasi digital OSIS SMP Baitul Quran Yogyakarta untuk memudahkan siswa, guru, dan orang tua mengakses jadwal kegiatan, struktur divisi, serta dokumentasi prestasi sekolah secara transparan dan modern.',
      gambar:
        'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1100&q=80',
      tanggal: '2026-01-14',
      created_at: '2026-01-14T08:45:00.000Z',
      updated_at: '2026-01-14T08:45:00.000Z'
    }
  ],
  galeri: [
    {
      id: 1,
      judul: 'Upacara Pelantikan Pengurus OSIS',
      foto: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80',
      keterangan:
        'Momen pengukuhan pengurus OSIS SMP Baitul Quran Yogyakarta masa bakti 2026/2027 bersama kepala sekolah dan pembina.',
      created_at: '2026-02-24T12:00:00.000Z',
      updated_at: '2026-02-24T12:00:00.000Z'
    },
    {
      id: 2,
      judul: 'Rapat Kerja & Musyawarah Program',
      foto: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
      keterangan:
        'Musyawarah penyusunan kalender program kerja tahunan oleh Badan Pengurus Harian dan koordinator divisi.',
      created_at: '2026-02-18T14:20:00.000Z',
      updated_at: '2026-02-18T14:20:00.000Z'
    },
    {
      id: 3,
      judul: 'Kegiatan Tasmi’ & Kajian Keislaman',
      foto: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80',
      keterangan:
        'Suasana kebersamaan siswa dalam kegiatan pembinaan karakter Qur’ani dan murojaah hafalan bersama.',
      created_at: '2026-02-10T09:10:00.000Z',
      updated_at: '2026-02-10T09:10:00.000Z'
    },
    {
      id: 4,
      judul: 'Aksi Sosial Jum’at Berkah Yogyakarta',
      foto: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80',
      keterangan:
        'Penyaluran paket bantuan sosial oleh pengurus OSIS SMP Baitul Quran Yogyakarta kepada masyarakat sekitar.',
      created_at: '2026-02-02T16:00:00.000Z',
      updated_at: '2026-02-02T16:00:00.000Z'
    },
    {
      id: 5,
      judul: 'Pelatihan Kepemimpinan & Public Speaking',
      foto: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1000&q=80',
      keterangan:
        'Sesi diskusi interaktif dan latihan berbicara di depan umum pada rangkaian LDKS SMP Baitul Quran Yogyakarta.',
      created_at: '2026-01-25T15:00:00.000Z',
      updated_at: '2026-01-25T15:00:00.000Z'
    },
    {
      id: 6,
      judul: 'Pekan Kreativitas & Literasi Siswa',
      foto: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
      keterangan:
        'Pameran karya literasi, kaligrafi, dan prestasi akademik siswa yang diinisiasi oleh OSIS SMP Baitul Quran Yogyakarta.',
      created_at: '2026-01-19T11:30:00.000Z',
      updated_at: '2026-01-19T11:30:00.000Z'
    }
  ]
};

/**
 * ============================================================================
 * 3. STORAGE & UTILITY HELPERS
 * ============================================================================
 */
function loadTable(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Storage read error:', err);
    return fallback;
  }
}

function saveTable(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Storage write error:', err);
    throw new Error('Kapasitas penyimpanan browser penuh. Gunakan gambar berukuran lebih kecil.');
  }
}

function formatTanggalID(dateString) {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  } catch {
    return dateString;
  }
}

function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(num);
}

function compressImageFile(file, maxWidth = 900, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File yang dipilih harus berupa gambar (JPG, PNG, WEBP).'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Gagal memproses gambar.'));
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Reusable Scroll-Triggered FadeUp Component
 */
const FadeUp = ({ children, delay = 0, className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef(null);

  useEffect(() => {
    const node = domRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={domRef}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Safe Image with Fallback Placeholder
 */
const SmartImage = ({ src, alt, className = '', fallbackText = 'Foto' }) => {
  const [imgSrc, setImgSrc] = useState(src);

  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  const fallbackUrl = `https://placehold.co/800x600/EFF6FF/0066FF?text=${encodeURIComponent(
    fallbackText
  )}`;

  return (
    <img
      src={imgSrc || fallbackUrl}
      alt={alt || 'Gambar Organisasi'}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallbackUrl) setImgSrc(fallbackUrl);
      }}
      className={className}
    />
  );
};

/**
 * ============================================================================
 * 4. BRAND MARK & NAVIGATION BAR
 * ============================================================================
 */
const BrandMark = () => (
  <div className="flex items-center gap-2.5 sm:gap-3 select-none min-w-0">
    <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full bg-white shadow-xs">
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full"
        role="img"
        aria-label="Logo Balqis Pesantren Baitul Qur'an Islamic School Yogyakarta"
      >
        <defs>
          <linearGradient id="balqisRingGrad" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#167A34" />
            <stop offset="50%" stopColor="#6AB52F" />
            <stop offset="100%" stopColor="#147330" />
          </linearGradient>
          <radialGradient id="balqisInnerGrad" cx="50%" cy="45%" r="55%">
            <stop offset="45%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E4E7EB" />
          </radialGradient>
        </defs>

        {/* Outer Green Circular Ring */}
        <circle cx="60" cy="60" r="57" fill="url(#balqisRingGrad)" />
        {/* Inner Bevel & Radial Light Canvas */}
        <circle cx="60" cy="60" r="48.5" fill="#CBD5E1" />
        <circle cx="60" cy="60" r="47" fill="url(#balqisInnerGrad)" />

        {/* Rising Green Silhouette & Leaf */}
        <path
          d="M58 59 C56 44, 47 34, 34 30 C45 35, 53 45, 56 59 Z"
          fill="#77BC2E"
        />
        <path
          d="M59 59 C60 44, 57 32, 49 25 C56 29, 62 38, 61 59 Z"
          fill="#147632"
        />
        <path
          d="M52 24 C50 18, 53 13, 56 11 C57 16, 56 21, 52 24 Z"
          fill="#77BC2E"
        />

        {/* Open Book / Al-Qur'an Pages (Left) */}
        <path
          d="M57.5 60.5 C47 54.5, 34 51.5, 21.5 51.5"
          stroke="#187C35"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M57.5 61 C46 56.5, 34 54.5, 21.5 55"
          stroke="#55A931"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M57.5 61.8 C46 58.5, 34 57.5, 21.5 58.5"
          stroke="#187C35"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M57.5 62.5 C46 60.8, 34 60.8, 21.5 62.2"
          stroke="#55A931"
          strokeWidth="1.9"
          strokeLinecap="round"
          fill="none"
        />

        {/* Open Book / Al-Qur'an Pages (Right) */}
        <path
          d="M61.5 60.5 C72 54.5, 85 51.5, 97.5 51.5"
          stroke="#187C35"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M61.5 61 C73 56.5, 85 54.5, 97.5 55"
          stroke="#55A931"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M61.5 61.8 C73 58.5, 85 57.5, 97.5 58.5"
          stroke="#187C35"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M61.5 62.5 C73 60.8, 85 60.8, 97.5 62.2"
          stroke="#55A931"
          strokeWidth="1.9"
          strokeLinecap="round"
          fill="none"
        />

        {/* Balqis Wordmark & School Subtitle */}
        <text
          x="59.5"
          y="77.5"
          textAnchor="middle"
          fill="#147632"
          fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
          fontWeight="800"
          fontSize="17.5"
          letterSpacing="-0.3"
        >
          balqis
        </text>
        <text
          x="59.5"
          y="85"
          textAnchor="middle"
          fill="#237D3B"
          fontFamily="'Inter', sans-serif"
          fontWeight="600"
          fontSize="4.1"
        >
          Pesantren Baitul Qur&apos;an Islamic School
        </text>
        <text
          x="59.5"
          y="90.5"
          textAnchor="middle"
          fill="#237D3B"
          fontFamily="'Inter', sans-serif"
          fontWeight="600"
          fontSize="4.2"
        >
          Yogyakarta
        </text>
      </svg>
    </div>
    <div className="leading-tight min-w-0">
      <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-slate-900 block truncate">
        OSIS SMP BQ<span className="text-[#0066FF]">.</span>
      </span>
      <span className="text-[9px] sm:text-[10px] font-medium tracking-wider uppercase text-slate-400 block truncate">
        Baitul Quran Yogyakarta
      </span>
    </div>
  </div>
);

const PublicNavbar = ({
  activePage,
  onNavigate,
  isAuthenticated,
  divisiList,
  anggotaList,
  beritaList,
  onSelectMember,
  onSelectNews
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const navItems = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'divisi', label: 'Divisi' },
    { id: 'anggota', label: 'Anggota' },
    { id: 'berita', label: 'Berita' },
    { id: 'galeri', label: 'Galeri' }
  ];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { divisi: [], anggota: [], berita: [] };
    return {
      divisi: divisiList.filter((d) => d.nama_divisi.toLowerCase().includes(q)).slice(0, 3),
      anggota: anggotaList
        .filter(
          (a) =>
            a.nama.toLowerCase().includes(q) ||
            a.visi_misi.toLowerCase().includes(q) ||
            a.jenis_kelamin.toLowerCase().includes(q)
        )
        .slice(0, 4),
      berita: beritaList
        .filter((b) => b.judul.toLowerCase().includes(q) || b.isi.toLowerCase().includes(q))
        .slice(0, 3)
    };
  }, [searchQuery, divisiList, anggotaList, beritaList]);

  const hasResults =
    searchResults.divisi.length > 0 ||
    searchResults.anggota.length > 0 ||
    searchResults.berita.length > 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-100">
      <div className="mx-auto flex h-16 sm:h-18 max-w-7xl items-center justify-between gap-2.5 sm:gap-4 px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="text-left focus:outline-none min-w-0 shrink"
        >
          <BrandMark />
        </button>

        {/* Center: Sleek Pill Search Input */}
        <div className="relative hidden md:block flex-1 max-w-xs lg:max-w-sm">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari anggota, divisi, atau berita..."
              className="w-full rounded-full bg-[#F1F5F9] pl-10 pr-4 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF]/20 border border-transparent focus:border-[#0066FF]/40 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Live Search Dropdown */}
          {searchFocused && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white p-3 shadow-xl border border-slate-100 z-50 text-xs">
              {!hasResults ? (
                <p className="py-3 text-center text-slate-500">
                  Tidak ditemukan hasil untuk &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {searchResults.divisi.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Divisi
                      </p>
                      {searchResults.divisi.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            onNavigate('divisi');
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left hover:bg-[#EFF6FF] hover:text-[#0066FF] transition"
                        >
                          <span className="font-medium">{d.nama_divisi}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.anggota.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Anggota
                      </p>
                      {searchResults.anggota.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            onSelectMember(a);
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left hover:bg-[#EFF6FF] transition"
                        >
                          <SmartImage
                            src={a.foto}
                            alt={a.nama}
                            fallbackText={a.nama}
                            className="h-7 w-7 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-semibold text-slate-800">{a.nama}</p>
                            <p className="text-[11px] capitalize text-slate-400">
                              {a.jenis_kelamin}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.berita.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Berita
                      </p>
                      {searchResults.berita.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            onSelectNews(b);
                            setSearchQuery('');
                          }}
                          className="block w-full truncate rounded-xl px-2.5 py-2 text-left font-medium text-slate-700 hover:bg-[#EFF6FF] hover:text-[#0066FF] transition"
                        >
                          {b.judul}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Navigation Links + Admin Pill CTA */}
        <div className="hidden lg:flex items-center gap-1">
          <nav className="flex items-center gap-1 mr-3">
            {navItems.map((item) => {
              const isActive =
                activePage === item.id ||
                (item.id === 'berita' && activePage === 'berita-detail');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#0066FF] font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => onNavigate(isAuthenticated ? 'admin-dashboard' : 'admin-login')}
            className="inline-flex items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-[#0052CC] transition-all"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{isAuthenticated ? 'Dashboard Admin' : 'Portal Admin'}</span>
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(isAuthenticated ? 'admin-dashboard' : 'admin-login')}
            className="rounded-full bg-[#0066FF] px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-white shadow-2xs"
          >
            {isAuthenticated ? 'Dashboard' : 'Admin'}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className="rounded-full p-2 text-slate-700 hover:bg-slate-100 transition"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pt-3.5 pb-5 lg:hidden space-y-3.5 shadow-xl">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari anggota, divisi, berita..."
              className="w-full rounded-full bg-[#F1F5F9] pl-10 pr-9 py-2 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0066FF]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Mobile Instant Search Results */}
          {searchQuery.trim() !== '' && (
            <div className="rounded-2xl bg-[#F8FAFC] p-3 border border-slate-200/70 space-y-2.5 text-xs max-h-60 overflow-y-auto">
              {!hasResults ? (
                <p className="py-2 text-center text-slate-500">
                  Tidak ada hasil untuk &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                <>
                  {searchResults.divisi.map((d) => (
                    <button
                      key={`m-div-${d.id}`}
                      type="button"
                      onClick={() => {
                        onNavigate('divisi');
                        setSearchQuery('');
                        setMobileMenuOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-xl bg-white px-3 py-2 text-left font-semibold text-slate-800"
                    >
                      <span className="truncate">{d.nama_divisi}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#0066FF] shrink-0" />
                    </button>
                  ))}
                  {searchResults.anggota.map((a) => (
                    <button
                      key={`m-ang-${a.id}`}
                      type="button"
                      onClick={() => {
                        onSelectMember(a);
                        setSearchQuery('');
                        setMobileMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl bg-white px-3 py-2 text-left"
                    >
                      <SmartImage
                        src={a.foto}
                        alt={a.nama}
                        fallbackText={a.nama}
                        className="h-7 w-7 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-800">{a.nama}</p>
                        <p className="text-[11px] capitalize text-slate-400">{a.jenis_kelamin}</p>
                      </div>
                    </button>
                  ))}
                  {searchResults.berita.map((b) => (
                    <button
                      key={`m-ber-${b.id}`}
                      type="button"
                      onClick={() => {
                        onSelectNews(b);
                        setSearchQuery('');
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full truncate rounded-xl bg-white px-3 py-2 text-left font-medium text-slate-700"
                    >
                      {b.judul}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}

          <nav className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`rounded-2xl px-4 py-2.5 text-left text-xs sm:text-sm font-medium transition ${
                  activePage === item.id
                    ? 'bg-[#EFF6FF] text-[#0066FF] font-semibold'
                    : 'bg-[#F8FAFC] text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

/**
 * ============================================================================
 * 5. PUBLIC PAGE A: BERANDA
 * ============================================================================
 */
const BerandaView = ({
  divisiList,
  anggotaList,
  beritaList,
  galeriList,
  berandaMedia,
  pilarList = INITIAL_PILAR,
  onNavigate,
  onSelectMember,
  onSelectNews,
  onOpenLightbox
}) => {
  const sortedDivisi = useMemo(
    () => [...divisiList].sort((a, b) => Number(a.urutan) - Number(b.urutan)),
    [divisiList]
  );

  const sortedPilar = useMemo(
    () => [...pilarList].sort((a, b) => Number(a.urutan) - Number(b.urutan)),
    [pilarList]
  );

  const featuredMembers = useMemo(() => anggotaList.slice(0, 4), [anggotaList]);

  const latestNews = useMemo(
    () =>
      [...beritaList]
        .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
        .slice(0, 3),
    [beritaList]
  );

  const latestGallery = useMemo(() => galeriList.slice(0, 4), [galeriList]);

  const cardBackdrops = [
    'bg-[#E6EEF8]',
    'bg-[#E4EFEA]',
    'bg-[#EAE8F4]',
    'bg-[#F1ECE4]'
  ];

  return (
    <div className="animate-page-enter">
      {/* 1. HERO SECTION */}
      <section className="bg-[#F4F6F9] overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-7 pb-0 sm:pt-10 lg:pt-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-8 lg:gap-10">
            {/* Left Editorial Headline & Pill CTA */}
            <div className="lg:col-span-6 pb-4 sm:pb-8 lg:pb-16">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold text-[#0066FF] shadow-2xs border border-slate-200/70 mb-4 sm:mb-6">
                <span className="h-2 w-2 rounded-full bg-[#0066FF] shrink-0" />
                <span className="truncate">Profil Resmi OSIS SMP Baitul Quran Yogyakarta</span>
              </div>

              <h1 className="font-display text-[32px] sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-slate-900 leading-[1.15] sm:leading-[1.12] mb-4 sm:mb-5">
                <span className="block overflow-hidden">
                  <span className="animate-text-reveal">Generasi Qur&apos;ani,</span>
                </span>
                <span className="block overflow-hidden">
                  <span className="animate-text-reveal" style={{ animationDelay: '110ms' }}>
                    Cerdas &amp; Berakhlak
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span
                    className="animate-text-reveal text-[#0066FF]"
                    style={{ animationDelay: '220ms' }}
                  >
                    Mulia Berkarya.
                  </span>
                </span>
              </h1>

              <p className="max-w-lg text-xs sm:text-base leading-relaxed text-slate-600 mb-6 sm:mb-8">
                Organisasi Siswa Intra Sekolah (OSIS) SMP Baitul Quran Yogyakarta hadir sebagai
                wadah pembinaan kepemimpinan, pengembangan potensi akademik, kreativitas, dan
                pengabdian pelajar yang berlandaskan nilai-nilai Al-Qur&apos;an.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('divisi')}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0066FF] px-6 sm:px-7 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-[#0052CC] hover:-translate-y-0.5 transition-all"
                >
                  <span>Jelajahi Struktur Divisi</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('anggota')}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-800 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all"
                >
                  <span>Direktori Anggota ({anggotaList.length})</span>
                </button>
              </div>
            </div>

            {/* Right Hero Portrait Visual (Editable via Admin Dashboard -> Foto Beranda) */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end self-end">
              <div className="relative w-full max-w-md lg:max-w-lg">
                <div className="relative overflow-hidden rounded-t-[1.75rem] sm:rounded-t-[2.25rem] bg-[#E8EEF5] aspect-[4/3.8] sm:aspect-[4/4.2] shadow-sm">
                  <SmartImage
                    src={berandaMedia?.heroFoto || INITIAL_BERANDA_MEDIA.heroFoto}
                    alt="Pengurus OSIS SMP Baitul Quran Yogyakarta"
                    fallbackText="BQ"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                {/* Minimalist Floating Stat Pill */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-auto rounded-2xl bg-white/95 backdrop-blur-md px-3.5 py-2.5 sm:px-5 sm:py-3.5 shadow-lg border border-slate-100">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0066FF]">
                      <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                        OSIS SMP Baitul Quran Yogyakarta
                      </p>
                      <p className="font-display text-xs sm:text-base font-bold text-slate-900">
                        {anggotaList.length} Pengurus &bull; {divisiList.length} Bidang Kerja
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECONDARY SUB-HEADER + WIDE ROUNDED EDITORIAL BANNER */}
      <section className="bg-white py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-5 sm:pb-7 border-b border-slate-100 mb-6 sm:mb-8">
            <div className="flex items-center justify-between">
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900">
                Tentang Organisasi
              </span>
              <button
                type="button"
                onClick={() => onNavigate('galeri')}
                className="sm:hidden rounded-full border border-slate-200 px-3.5 py-1.5 text-[11px] font-semibold text-slate-700"
              >
                Galeri
              </button>
            </div>
            <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar whitespace-nowrap text-xs sm:text-sm font-medium text-slate-500 pb-0.5 sm:pb-0">
              <a href="#pengenalan" className="hover:text-[#0066FF] transition">
                Visi &amp; Pilar
              </a>
              <a href="#ringkasan-divisi" className="hover:text-[#0066FF] transition">
                Struktur Divisi
              </a>
              <a href="#anggota-pilihan" className="hover:text-[#0066FF] transition">
                Pengurus Pilihan
              </a>
              <a href="#berita-terbaru" className="hover:text-[#0066FF] transition">
                Publikasi
              </a>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('galeri')}
              className="hidden sm:inline-flex rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF] transition"
            >
              Dokumentasi Kegiatan
            </button>
          </div>

          {/* Wide Rounded Banner Card (Editable via Admin Dashboard -> Foto Beranda) */}
          <FadeUp>
            <div
              id="pengenalan"
              className="relative overflow-hidden rounded-[1.5rem] sm:rounded-[2rem] bg-[#0F172A] shadow-sm"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                <div className="lg:col-span-6 p-6 sm:p-12 lg:p-14 z-10">
                  <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-blue-300 mb-2.5 sm:mb-3">
                    Pengenalan OSIS SMP Baitul Quran Yogyakarta
                  </p>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight mb-3.5 sm:mb-4">
                    Mari bertumbuh dan berprestasi bersama!
                  </h2>
                  <p className="text-xs sm:text-base text-slate-300 leading-relaxed mb-6 sm:mb-7 max-w-md">
                    Menyatukan semangat ukhuwah siswa ikhwan dan akhwat SMP Baitul Quran Yogyakarta
                    untuk melahirkan program kerja yang kreatif, tertib, dan menginspirasi.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('anggota')}
                    className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-white px-6 py-3 text-xs sm:text-sm font-semibold text-slate-900 hover:bg-[#EFF6FF] hover:text-[#0066FF] transition-all shadow-sm"
                  >
                    <span>Kenali Pengurus OSIS</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="lg:col-span-6 h-52 sm:h-80 lg:h-[380px] relative">
                  <SmartImage
                    src={berandaMedia?.bannerFoto || INITIAL_BERANDA_MEDIA.bannerFoto}
                    alt="Kolaborasi Pengurus OSIS SMP Baitul Quran Yogyakarta"
                    fallbackText="BQ"
                    className="h-full w-full object-cover"
                  />
                  <div className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0F172A] to-transparent" />
                </div>
              </div>
            </div>
          </FadeUp>

          {/* 3-Column Organizational Pillars Strip */}
          {sortedPilar.length > 0 && (
            <div className="mt-8 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8 pt-2 sm:pt-4">
              {sortedPilar.map((pillar, idx) => (
                <FadeUp key={pillar.id || pillar.title} delay={idx * 90}>
                  <div className="rounded-2xl bg-[#F8FAFC] md:bg-transparent border border-slate-100 md:border-0 p-4 sm:p-2 transition">
                    <div className="flex items-center gap-3.5 mb-2.5 sm:mb-3">
                      <SmartImage
                        src={pillar.avatar}
                        alt={pillar.title}
                        fallbackText={pillar.title}
                        className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-full object-cover object-top ring-2 ring-[#EFF6FF]"
                      />
                      <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">
                        {pillar.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-500">
                      {pillar.desc}
                    </p>
                  </div>
                </FadeUp>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. RINGKASAN DIVISI (Ordered by `urutan`) */}
      <section id="ringkasan-divisi" className="bg-white border-t border-slate-100 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0066FF] mb-1">
                Struktur Kepengurusan
              </p>
              <h2 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Ringkasan Divisi Organisasi
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('divisi')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0066FF] hover:text-[#0052CC] transition"
            >
              <span>Lihat Semua Divisi</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {sortedDivisi.map((div, index) => {
              const memberCount = anggotaList.filter(
                (a) => Number(a.divisi_id) === Number(div.id)
              ).length;
              return (
                <FadeUp key={div.id} delay={index * 75}>
                  <div
                    onClick={() => onNavigate('divisi')}
                    className="group cursor-pointer rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 hover:border-[#0066FF]/40 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300 h-full flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[#EFF6FF] font-display text-xs font-bold text-[#0066FF]">
                          0{div.urutan}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600">
                          {memberCount} Anggota
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-[#0066FF] transition leading-snug">
                        {div.nama_divisi}
                      </h3>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-400 group-hover:text-[#0066FF] transition">
                      <span>Lihat Daftar Anggota</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                  </div>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. PROFIL ANGGOTA PILIHAN */}
      <section id="anggota-pilihan" className="bg-[#F4F6F9] py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
            <div>
              <h2 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Profil Anggota Pilihan
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Mengenal lebih dekat para penggerak utama di setiap divisi organisasi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('anggota')}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold text-slate-800 border border-slate-200 hover:border-[#0066FF] hover:text-[#0066FF] transition"
            >
              <span>Semua Anggota</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {featuredMembers.map((member, idx) => {
              const divObj = divisiList.find((d) => Number(d.id) === Number(member.divisi_id));
              return (
                <FadeUp key={member.id} delay={idx * 85}>
                  <div onClick={() => onSelectMember(member)} className="group cursor-pointer">
                    <div
                      className={`relative overflow-hidden rounded-2xl sm:rounded-[1.5rem] ${
                        cardBackdrops[idx % cardBackdrops.length]
                      } aspect-[4/4.3] mb-2.5 sm:mb-3.5 shadow-2xs`}
                    >
                      <SmartImage
                        src={member.foto}
                        alt={member.nama}
                        fallbackText={member.nama}
                        className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2 right-2 sm:top-3 sm:right-3">
                        <span className="rounded-full bg-white/90 backdrop-blur-xs px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] font-semibold uppercase tracking-wide text-slate-700 shadow-2xs">
                          {member.jenis_kelamin === 'ikhwan' ? 'Ikhwan' : 'Akhwat'}
                        </span>
                      </div>
                    </div>
                    <h3 className="font-display text-xs sm:text-base font-bold text-slate-900 group-hover:text-[#0066FF] transition line-clamp-1">
                      {member.nama}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {divObj ? divObj.nama_divisi : 'Anggota Aktif'}
                    </p>
                  </div>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. BERITA TERBARU */}
      <section id="berita-terbaru" className="bg-white py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0066FF] mb-1">
                Kabar &amp; Publikasi
              </p>
              <h2 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Berita &amp; Kegiatan Terbaru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('berita')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0066FF] hover:text-[#0052CC] transition"
            >
              <span>Arsip Berita Lengkap</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 sm:space-y-6">
            {latestNews.map((item, idx) => (
              <FadeUp key={item.id} delay={idx * 90}>
                <article className="group rounded-2xl sm:rounded-3xl border border-slate-100 bg-white p-3.5 sm:p-5 hover:border-slate-200 hover:shadow-md transition-all">
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-4 sm:gap-6">
                    <div
                      onClick={() => onSelectNews(item)}
                      className="w-full md:w-64 lg:w-72 shrink-0 overflow-hidden rounded-xl sm:rounded-2xl bg-slate-100 aspect-[16/9] sm:aspect-[16/10] cursor-pointer"
                    >
                      <SmartImage
                        src={item.gambar}
                        alt={item.judul}
                        fallbackText="Berita"
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="flex-1 min-w-0 w-full">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 mb-2">
                        <h3
                          onClick={() => onSelectNews(item)}
                          className="font-display text-base sm:text-xl font-bold text-slate-900 group-hover:text-[#0066FF] transition cursor-pointer line-clamp-2 sm:line-clamp-1"
                        >
                          {item.judul}
                        </h3>
                        <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-slate-400 shrink-0">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatTanggalID(item.tanggal)}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm leading-relaxed text-slate-500 line-clamp-2 mb-4 sm:mb-5">
                        {item.isi}
                      </p>

                      <div className="flex items-center justify-between gap-3 pt-2 sm:pt-0 border-t border-slate-100 sm:border-0">
                        <div className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-400">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0066FF] shrink-0">
                            <Newspaper className="h-3 w-3" />
                          </span>
                          <span className="truncate">Publikasi Resmi Organisasi</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectNews(item)}
                          className="shrink-0 rounded-full bg-[#0066FF] px-4 sm:px-5 py-2 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-2xs"
                        >
                          Baca Artikel
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FOTO GALERI TERBARU */}
      <section className="bg-[#F4F6F9] py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0066FF] mb-1">
                Lensa Kegiatan
              </p>
              <h2 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Foto Galeri Terbaru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('galeri')}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-semibold text-slate-800 border border-slate-200 hover:border-[#0066FF] hover:text-[#0066FF] transition"
            >
              <span>Buka Galeri Penuh</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {latestGallery.map((photo, idx) => (
              <FadeUp key={photo.id} delay={idx * 80}>
                <div
                  onClick={() => onOpenLightbox(photo)}
                  className="group relative cursor-pointer overflow-hidden rounded-2xl sm:rounded-3xl bg-white shadow-2xs aspect-[4/3]"
                >
                  <SmartImage
                    src={photo.foto}
                    alt={photo.judul}
                    fallbackText={photo.judul}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />
                  <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                    <p className="font-display text-sm font-bold line-clamp-1">{photo.judul}</p>
                    <p className="text-[11px] text-slate-200 line-clamp-1 mt-0.5">
                      {photo.keterangan}
                    </p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

/**
 * ============================================================================
 * 6. PUBLIC PAGE B: DIVISI (SORTED BY `urutan` + MEMBERS PER DIVISION)
 * ============================================================================
 */
const DivisiView = ({ divisiList, anggotaList, onSelectMember }) => {
  const sortedDivisi = useMemo(
    () => [...divisiList].sort((a, b) => Number(a.urutan) - Number(b.urutan)),
    [divisiList]
  );

  return (
    <div className="animate-page-enter bg-white py-8 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3.5 py-1 text-xs font-semibold text-[#0066FF] mb-3">
            <Layers className="h-3.5 w-3.5" />
            <span>Struktur &amp; Tata Kelola</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-2.5 sm:mb-3">
            Divisi &amp; Susunan Pengurus
          </h1>
          <p className="text-xs sm:text-base text-slate-500 leading-relaxed">
            Seluruh divisi diurutkan berdasarkan hierarki tata kelola organisasi beserta anggota
            ikhwan dan akhwat yang tergabung di dalamnya.
          </p>
        </div>

        {sortedDivisi.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 p-12 text-center">
            <p className="text-sm text-slate-500">Belum ada data divisi yang ditambahkan.</p>
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-10">
            {sortedDivisi.map((div, dIdx) => {
              const members = anggotaList.filter((a) => Number(a.divisi_id) === Number(div.id));
              return (
                <FadeUp key={div.id} delay={dIdx * 80}>
                  <section className="rounded-2xl sm:rounded-[2rem] border border-slate-200/80 bg-[#F8FAFC] p-4 sm:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 mb-4 sm:mb-6 border-b border-slate-200/70">
                      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                        <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#0066FF] font-display text-sm sm:text-base font-bold text-white shadow-sm">
                          #{div.urutan}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                            Urutan Tampilan: {div.urutan}
                          </span>
                          <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-900 leading-snug">
                            {div.nama_divisi}
                          </h2>
                        </div>
                      </div>
                      <span className="self-start sm:self-auto rounded-full bg-white px-3.5 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-slate-700 border border-slate-200">
                        {members.length} Anggota Tergabung
                      </span>
                    </div>

                    {members.length === 0 ? (
                      <p className="text-xs sm:text-sm text-slate-500 italic py-4">
                        Belum ada anggota terdaftar pada divisi ini.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
                        {members.map((member) => (
                          <div
                            key={member.id}
                            onClick={() => onSelectMember(member)}
                            className="group cursor-pointer rounded-2xl bg-white p-4 border border-slate-200/70 hover:border-[#0066FF]/40 hover:shadow-md transition-all"
                          >
                            <div className="flex items-center gap-3.5">
                              <SmartImage
                                src={member.foto}
                                alt={member.nama}
                                fallbackText={member.nama}
                                className="h-14 w-14 rounded-2xl object-cover object-top shrink-0"
                              />
                              <div className="min-w-0">
                                <span
                                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide mb-1 ${
                                    member.jenis_kelamin === 'ikhwan'
                                      ? 'bg-[#EFF6FF] text-[#0066FF]'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {member.jenis_kelamin === 'ikhwan' ? 'Ikhwan' : 'Akhwat'}
                                </span>
                                <h3 className="font-display text-sm font-bold text-slate-900 truncate group-hover:text-[#0066FF] transition">
                                  {member.nama}
                                </h3>
                              </div>
                            </div>
                            <p className="mt-3 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                              {member.visi_misi}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </FadeUp>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 7. PUBLIC PAGE C: ANGGOTA (FILTER BY DIVISI & IKHWAN/AKHWAT + DETAIL MODAL)
 * ============================================================================
 */
const AnggotaView = ({ divisiList, anggotaList, onSelectMember }) => {
  const [selectedDivisi, setSelectedDivisi] = useState('all');
  const [selectedGender, setSelectedGender] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const sortedDivisi = useMemo(
    () => [...divisiList].sort((a, b) => Number(a.urutan) - Number(b.urutan)),
    [divisiList]
  );

  const filteredAnggota = useMemo(() => {
    return anggotaList.filter((item) => {
      const matchDivisi =
        selectedDivisi === 'all' || Number(item.divisi_id) === Number(selectedDivisi);
      const matchGender =
        selectedGender === 'all' || item.jenis_kelamin.toLowerCase() === selectedGender;
      const q = searchTerm.trim().toLowerCase();
      const matchSearch =
        !q || item.nama.toLowerCase().includes(q) || item.visi_misi.toLowerCase().includes(q);
      return matchDivisi && matchGender && matchSearch;
    });
  }, [anggotaList, selectedDivisi, selectedGender, searchTerm]);

  return (
    <div className="animate-page-enter bg-white py-8 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-7 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3.5 py-1 text-xs font-semibold text-[#0066FF] mb-3">
              <Users className="h-3.5 w-3.5" />
              <span>Direktori Pengurus</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-2">
              Profil Anggota Organisasi
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
              Saring profil anggota berdasarkan divisi maupun kategori Ikhwan dan Akhwat, serta
              klik kartu untuk melihat visi dan misi lengkap.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 sm:top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama atau visi misi..."
              className="w-full rounded-full border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 py-2 sm:py-2.5 text-xs sm:text-sm text-slate-800 focus:border-[#0066FF] focus:bg-white focus:outline-none transition"
            />
          </div>
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl sm:rounded-3xl bg-[#F4F6F9] p-3.5 sm:p-5 mb-7 sm:mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible no-scrollbar pb-1 sm:pb-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-1 shrink-0">
              <Filter className="h-3.5 w-3.5" />
              Divisi:
            </span>
            <button
              type="button"
              onClick={() => setSelectedDivisi('all')}
              className={`shrink-0 rounded-full px-3.5 sm:px-4 py-1.5 text-xs font-semibold transition ${
                selectedDivisi === 'all'
                  ? 'bg-[#0066FF] text-white shadow-2xs'
                  : 'bg-white text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua ({anggotaList.length})
            </button>
            {sortedDivisi.map((div) => (
              <button
                key={div.id}
                type="button"
                onClick={() => setSelectedDivisi(String(div.id))}
                className={`shrink-0 rounded-full px-3.5 sm:px-4 py-1.5 text-xs font-semibold transition ${
                  String(selectedDivisi) === String(div.id)
                    ? 'bg-[#0066FF] text-white shadow-2xs'
                    : 'bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                {div.nama_divisi}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 sm:flex items-center gap-1 bg-white p-1 rounded-full border border-slate-200/70 w-full sm:w-auto">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'ikhwan', label: 'Ikhwan' },
              { id: 'akhwat', label: 'Akhwat' }
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGender(g.id)}
                className={`rounded-full px-3 sm:px-4 py-1.5 text-xs font-semibold text-center transition ${
                  selectedGender === g.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {/* Members Grid */}
        {filteredAnggota.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 p-14 text-center">
            <p className="font-display text-base font-bold text-slate-800 mb-1">
              Tidak ada anggota yang sesuai filter
            </p>
            <p className="text-xs text-slate-500 mb-4">
              Coba ubah pilihan divisi, jenis kelamin, atau kata kunci pencarian.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedDivisi('all');
                setSelectedGender('all');
                setSearchTerm('');
              }}
              className="rounded-full bg-[#0066FF] px-5 py-2 text-xs font-semibold text-white"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredAnggota.map((member, idx) => {
              const divObj = divisiList.find((d) => Number(d.id) === Number(member.divisi_id));
              return (
                <FadeUp key={member.id} delay={(idx % 4) * 60}>
                  <div
                    onClick={() => onSelectMember(member)}
                    className="group cursor-pointer rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white overflow-hidden hover:border-[#0066FF]/40 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 flex flex-col h-full"
                  >
                    <div className="relative aspect-[4/3.6] sm:aspect-[4/4.2] bg-[#EEF2F6] overflow-hidden">
                      <SmartImage
                        src={member.foto}
                        alt={member.nama}
                        fallbackText={member.nama}
                        className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-2xs ${
                            member.jenis_kelamin === 'ikhwan'
                              ? 'bg-[#0066FF] text-white'
                              : 'bg-white/95 text-slate-800'
                          }`}
                        >
                          {member.jenis_kelamin === 'ikhwan' ? 'Ikhwan' : 'Akhwat'}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-semibold text-[#0066FF] mb-1">
                          {divObj ? divObj.nama_divisi : 'Divisi'}
                        </p>
                        <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-[#0066FF] transition mb-2.5">
                          {member.nama}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                          {member.visi_misi}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-[#0066FF] transition">
                        <span>Detail Visi &amp; Misi</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </FadeUp>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Member Detail Modal
 */
const MemberDetailModal = ({ member, divisiList, onClose }) => {
  if (!member) return null;
  const divObj = divisiList.find((d) => Number(d.id) === Number(member.divisi_id));

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative w-full max-w-2xl rounded-3xl sm:rounded-[2rem] bg-white shadow-2xl overflow-hidden my-4 sm:my-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm hover:bg-slate-100 transition"
        >
          <X className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-[#EEF2F6] aspect-[4/3] max-h-60 sm:max-h-72 md:max-h-none md:aspect-auto">
            <SmartImage
              src={member.foto}
              alt={member.nama}
              fallbackText={member.nama}
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="md:col-span-7 p-5 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2.5 sm:mb-3">
                <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] sm:text-xs font-semibold text-[#0066FF]">
                  {divObj ? divObj.nama_divisi : 'Divisi'}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] sm:text-xs font-semibold capitalize text-slate-700">
                  {member.jenis_kelamin === 'ikhwan' ? 'Ikhwan' : 'Akhwat'}
                </span>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 mb-3 sm:mb-4">
                {member.nama}
              </h2>

              <div className="rounded-2xl bg-[#F8FAFC] p-3.5 sm:p-4 border border-slate-100">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 sm:mb-2">
                  Visi &amp; Misi Kepengurusan
                </p>
                <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {member.visi_misi}
                </p>
              </div>
            </div>

            <div className="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>Terdaftar: {formatTanggalID(member.created_at)}</span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-slate-900 px-4 sm:px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
              >
                Tutup Profil
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 8. PUBLIC PAGE D: BERITA (DATE SORTED, PAGINATION & FULL ARTICLE DETAIL)
 * ============================================================================
 */
const BeritaView = ({ beritaList, onSelectNews }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 4;

  const sortedBerita = useMemo(
    () => [...beritaList].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal)),
    [beritaList]
  );

  const totalPages = Math.max(1, Math.ceil(sortedBerita.length / perPage));
  const paginatedBerita = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return sortedBerita.slice(start, start + perPage);
  }, [sortedBerita, currentPage]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [currentPage, totalPages]);

  return (
    <div className="animate-page-enter bg-white py-8 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3.5 py-1 text-xs font-semibold text-[#0066FF] mb-3">
            <Newspaper className="h-3.5 w-3.5" />
            <span>Warta &amp; Artikel</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-2.5 sm:mb-3">
            Berita &amp; Informasi Terkini
          </h1>
          <p className="text-xs sm:text-base text-slate-500 leading-relaxed">
            Ikuti perkembangan kegiatan, rilis kajian, dan laporan program pengabdian masyarakat
            yang diurutkan berdasarkan tanggal publikasi terbaru.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7">
          {paginatedBerita.map((article, idx) => (
            <FadeUp key={article.id} delay={idx * 75}>
              <article
                onClick={() => onSelectNews(article)}
                className="group cursor-pointer rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white overflow-hidden hover:border-[#0066FF]/40 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 flex flex-col h-full"
              >
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                  <SmartImage
                    src={article.gambar}
                    alt={article.judul}
                    fallbackText="Berita"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400 mb-2.5 sm:mb-3">
                      <Calendar className="h-3.5 w-3.5 text-[#0066FF]" />
                      <span>{formatTanggalID(article.tanggal)}</span>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 group-hover:text-[#0066FF] transition leading-snug mb-2.5 sm:mb-3">
                      {article.judul}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 line-clamp-3 leading-relaxed">
                      {article.isi}
                    </p>
                  </div>

                  <div className="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#0066FF] group-hover:underline">
                      Baca Selengkapnya
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0066FF] group-hover:bg-[#0066FF] group-hover:text-white transition">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </article>
            </FadeUp>
          ))}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100 text-center sm:text-left">
            <p className="text-xs text-slate-500">
              Menampilkan halaman <span className="font-semibold text-slate-900">{currentPage}</span>{' '}
              dari <span className="font-semibold text-slate-900">{totalPages}</span> (Total{' '}
              {sortedBerita.length} artikel)
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:border-[#0066FF] hover:text-[#0066FF] transition"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Sebelumnya</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`h-9 w-9 rounded-full text-xs font-bold transition ${
                    currentPage === page
                      ? 'bg-[#0066FF] text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 disabled:opacity-40 hover:border-[#0066FF] hover:text-[#0066FF] transition"
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Full Article Reading Page
 */
const BeritaDetailView = ({ article, allBerita, onBack, onSelectNews }) => {
  if (!article) return null;

  const relatedNews = useMemo(
    () => allBerita.filter((b) => b.id !== article.id).slice(0, 2),
    [allBerita, article.id]
  );

  return (
    <div className="animate-page-enter bg-white py-10 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full bg-[#F4F6F9] px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#EFF6FF] hover:text-[#0066FF] transition mb-8"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Kembali ke Daftar Berita</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#0066FF] mb-3">
          <Calendar className="h-4 w-4" />
          <span>Dipublikasikan pada {formatTanggalID(article.tanggal)}</span>
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight mb-6">
          {article.judul}
        </h1>

        <div className="overflow-hidden rounded-[2rem] bg-slate-100 aspect-[16/9] mb-8 shadow-sm">
          <SmartImage
            src={article.gambar}
            alt={article.judul}
            fallbackText={article.judul}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="prose prose-slate max-w-none space-y-5 text-sm sm:text-base leading-relaxed text-slate-700">
          {article.isi.split('\n').map((paragraph, index) =>
            paragraph.trim() ? <p key={index}>{paragraph}</p> : null
          )}
        </div>

        {relatedNews.length > 0 && (
          <div className="mt-14 pt-10 border-t border-slate-100">
            <h3 className="font-display text-lg font-bold text-slate-900 mb-5">
              Artikel Lainnya
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {relatedNews.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => onSelectNews(rel)}
                  className="group cursor-pointer rounded-2xl border border-slate-200/80 p-4 hover:border-[#0066FF]/40 transition flex items-center gap-4"
                >
                  <SmartImage
                    src={rel.gambar}
                    alt={rel.judul}
                    fallbackText="Berita"
                    className="h-16 w-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400 mb-1">
                      {formatTanggalID(rel.tanggal)}
                    </p>
                    <h4 className="font-display text-sm font-bold text-slate-900 line-clamp-2 group-hover:text-[#0066FF] transition">
                      {rel.judul}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 9. PUBLIC PAGE E: GALERI (RESPONSIVE GRID + LIGHTBOX PREVIEW)
 * ============================================================================
 */
const GaleriView = ({ galeriList, onOpenLightbox }) => {
  return (
    <div className="animate-page-enter bg-white py-8 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3.5 py-1 text-xs font-semibold text-[#0066FF] mb-3">
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Arsip Visual</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-2.5 sm:mb-3">
            Galeri Dokumentasi Kegiatan
          </h1>
          <p className="text-xs sm:text-base text-slate-500 leading-relaxed">
            Kumpulan momen kebersamaan, forum intelektual, dan aksi sosial organisasi. Klik pada
            foto mana pun untuk membuka pratinjau layar penuh (Lightbox).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {galeriList.map((item, idx) => (
            <FadeUp key={item.id} delay={(idx % 3) * 75}>
              <div
                onClick={() => onOpenLightbox(item)}
                className="group cursor-pointer rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white overflow-hidden hover:border-[#0066FF]/40 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <SmartImage
                    src={item.foto}
                    alt={item.judul}
                    fallbackText={item.judul}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-800 opacity-0 group-hover:opacity-100 transition shadow-sm">
                    <Maximize2 className="h-4 w-4" />
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-[#0066FF] transition mb-1.5">
                    {item.judul}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {item.keterangan}
                  </p>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * Fullscreen Lightbox Modal
 */
const GaleriLightboxModal = ({ activePhoto, galeriList, onClose, onSelectPhoto }) => {
  if (!activePhoto) return null;

  const currentIndex = galeriList.findIndex((g) => g.id === activePhoto.id);
  const handlePrev = () => {
    const prevIndex = (currentIndex - 1 + galeriList.length) % galeriList.length;
    onSelectPhoto(galeriList[prevIndex]);
  };
  const handleNext = () => {
    const nextIndex = (currentIndex + 1) % galeriList.length;
    onSelectPhoto(galeriList[nextIndex]);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative w-full max-w-4xl rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 text-white">
          <span className="text-xs font-medium text-slate-400">
            Foto {currentIndex + 1} dari {galeriList.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative bg-black flex items-center justify-center max-h-[58vh] sm:max-h-[68vh] overflow-hidden">
          <SmartImage
            src={activePhoto.foto}
            alt={activePhoto.judul}
            fallbackText={activePhoto.judul}
            className="max-h-[58vh] sm:max-h-[68vh] w-auto object-contain"
          />

          {galeriList.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Sebelumnya"
                className="absolute left-2.5 sm:left-4 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white transition"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Berikutnya"
                className="absolute right-2.5 sm:right-4 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white transition"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        <div className="p-4 sm:p-6 text-white bg-slate-900">
          <h3 className="font-display text-base sm:text-lg font-bold mb-1">{activePhoto.judul}</h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {activePhoto.keterangan}
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 10. SLEEK DARK FOOTER
 * ============================================================================
 */
const PublicFooter = ({ onNavigate, isAuthenticated }) => (
  <footer className="bg-[#11151C] text-slate-300">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-8 sm:pb-10">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-12 gap-7 sm:gap-10 pb-10 sm:pb-12 border-b border-slate-800/80">
        <div className="col-span-1 md:col-span-3 space-y-2.5 sm:space-y-3">
          <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
            Navigasi Utama
          </p>
          <ul className="space-y-2 sm:space-y-2.5 text-xs text-slate-400">
            <li>
              <button
                onClick={() => onNavigate('beranda')}
                className="hover:text-white transition text-left"
              >
                Beranda Organisasi
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('divisi')}
                className="hover:text-white transition text-left"
              >
                Struktur Divisi
              </button>
            </li>
            <li>
              <span className="text-slate-500 block">SMP Baitul Quran Yogyakarta</span>
            </li>
          </ul>
        </div>

        <div className="col-span-1 md:col-span-3 space-y-2.5 sm:space-y-3">
          <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
            Publikasi &amp; Media
          </p>
          <ul className="space-y-2 sm:space-y-2.5 text-xs text-slate-400">
            <li>
              <button
                onClick={() => onNavigate('berita')}
                className="hover:text-white transition text-left"
              >
                Berita &amp; Artikel
              </button>
            </li>
            <li>
              <button
                onClick={() => onNavigate('galeri')}
                className="hover:text-white transition text-left"
              >
                Galeri Dokumentasi
              </button>
            </li>
          </ul>
        </div>

        <div className="col-span-1 md:col-span-3 space-y-2.5 sm:space-y-3">
          <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
            Sistem Informasi
          </p>
          <ul className="space-y-2 sm:space-y-2.5 text-xs text-slate-400">
            <li>
              <button
                onClick={() => onNavigate(isAuthenticated ? 'admin-dashboard' : 'admin-login')}
                className="hover:text-white transition text-left"
              >
                {isAuthenticated ? 'Masuk Dashboard Admin' : 'Login Administrator'}
              </button>
            </li>
            <li>
              <span className="text-slate-500 block">Yogyakarta, Indonesia</span>
            </li>
          </ul>
        </div>

        <div className="col-span-1 sm:col-span-3 md:col-span-3 flex flex-col md:items-end justify-between">
          <div className="space-y-2.5 sm:space-y-3 md:text-right">
            <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
              Terhubung
            </p>
            <div className="flex flex-wrap items-center md:justify-end gap-2">
              <button
                type="button"
                onClick={() => onNavigate('beranda')}
                aria-label="Beranda"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800/90 text-slate-300 hover:bg-[#0066FF] hover:text-white transition"
              >
                <Sparkles className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('anggota')}
                aria-label="Anggota"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 hover:bg-[#0066FF] hover:text-white transition"
              >
                <Users className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('berita')}
                aria-label="Berita"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800/90 text-slate-300 hover:bg-[#0066FF] hover:text-white transition"
              >
                <Newspaper className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('galeri')}
                aria-label="Galeri"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800/90 text-slate-300 hover:bg-[#0066FF] hover:text-white transition"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
        <p>
          &copy; {new Date().getFullYear()} OSIS SMP Baitul Quran Yogyakarta. Hak Cipta
          Dilindungi.
        </p>
        <p>Sistem Profil Organisasi &amp; Manajemen Konten</p>
      </div>
    </div>
  </footer>
);

/**
 * ============================================================================
 * 11. ADMIN LOGIN PAGE
 * ============================================================================
 */
const AdminLoginView = ({ onLogin, onBackPublic }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const success = onLogin(username.trim(), password);
    if (!success) {
      setError('Username atau password tidak valid. Periksa kembali kredensial admin Anda.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 animate-page-enter">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <BrandMark />
        </div>

        <div className="rounded-[2rem] bg-white p-8 sm:p-10 shadow-xl shadow-slate-200/60 border border-slate-100">
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-semibold text-[#0066FF] mb-3">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Autentikasi Administrator</span>
            </span>
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              Masuk ke Dashboard Admin
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Kelola data divisi, anggota, berita, galeri, serta foto beranda OSIS SMP Baitul Quran
              Yogyakarta.
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-red-50 p-3.5 text-xs text-red-700 border border-red-100">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Username Admin
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none transition"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#0066FF] py-3.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-[#0052CC] transition-all mt-2"
            >
              Masuk Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={onBackPublic}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0066FF] transition"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Website Publik</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 12. CUSTOM CONFIRMATION MODAL
 * ============================================================================
 */
const ConfirmModal = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Ya, Lanjutkan',
  onConfirm,
  onCancel
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="animate-modal-in w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100">
        <div className="flex items-center gap-3 text-red-600 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
            <AlertCircle className="h-5 w-5" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900">{title}</h3>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">{message}</p>
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-700 transition"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 13. ADMIN DASHBOARD (CRUD FOR FOTO BERANDA, DIVISI, ANGGOTA, BERITA, GALERI)
 * ============================================================================
 */
const AdminDashboardView = ({
  currentAdmin,
  divisiList,
  anggotaList,
  beritaList,
  galeriList,
  berandaMedia,
  pilarList,
  danaOsisList = [],
  onSaveDivisi,
  onDeleteDivisi,
  onSaveAnggota,
  onDeleteAnggota,
  onSaveBerita,
  onDeleteBerita,
  onSaveGaleri,
  onDeleteGaleri,
  onSaveBerandaMediaItem,
  onDeleteBerandaMediaItem,
  onApplyBerandaFoto,
  onSavePilar,
  onDeletePilar,
  onSaveDanaOsis,
  onDeleteDanaOsis,
  onResetSeedData,
  onLogout,
  onGoPublic,
  showToast
}) => {
  const [activeTab, setActiveTab] = useState('ringkasan');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [erdModalOpen, setErdModalOpen] = useState(false);

  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null
  });

  const [divisiModal, setDivisiModal] = useState({ open: false, item: null });
  const [anggotaModal, setAnggotaModal] = useState({ open: false, item: null });
  const [beritaModal, setBeritaModal] = useState({ open: false, item: null });
  const [galeriModal, setGaleriModal] = useState({ open: false, item: null });
  const [pilarModal, setPilarModal] = useState({ open: false, item: null });
  const [danaOsisModal, setDanaOsisModal] = useState({ open: false, item: null });
  const [danaFilterJenis, setDanaFilterJenis] = useState('all');
  const [danaSearch, setDanaSearch] = useState('');
  const [berandaMediaModal, setBerandaMediaModal] = useState({
    open: false,
    item: null,
    defaultPosisi: 'hero'
  });

  const sortedDivisi = useMemo(
    () => [...divisiList].sort((a, b) => Number(a.urutan) - Number(b.urutan)),
    [divisiList]
  );

  const sortedPilar = useMemo(
    () => [...(pilarList || [])].sort((a, b) => Number(a.urutan) - Number(b.urutan)),
    [pilarList]
  );

  const sortedBerita = useMemo(
    () => [...beritaList].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal)),
    [beritaList]
  );

  const keuanganSummary = useMemo(() => {
    const totalPemasukan = danaOsisList
      .filter((item) => item.jenis === 'pemasukan')
      .reduce((acc, item) => acc + (Number(item.nominal) || 0), 0);
    const totalPengeluaran = danaOsisList
      .filter((item) => item.jenis === 'pengeluaran')
      .reduce((acc, item) => acc + (Number(item.nominal) || 0), 0);
    return {
      totalPemasukan,
      totalPengeluaran,
      saldoAkhir: totalPemasukan - totalPengeluaran
    };
  }, [danaOsisList]);

  const filteredDanaOsis = useMemo(() => {
    const q = danaSearch.trim().toLowerCase();
    return [...danaOsisList]
      .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
      .filter((item) => {
        const matchJenis = danaFilterJenis === 'all' || item.jenis === danaFilterJenis;
        const matchQuery =
          !q ||
          item.keterangan.toLowerCase().includes(q) ||
          item.kategori.toLowerCase().includes(q);
        return matchJenis && matchQuery;
      });
  }, [danaOsisList, danaFilterJenis, danaSearch]);

  const menuTabs = [
    { id: 'ringkasan', label: 'Ringkasan Dashboard', icon: LayoutDashboard },
    {
      id: 'dana-osis',
      label: 'Dana & Keuangan OSIS',
      icon: Wallet,
      count: danaOsisList.length
    },
    {
      id: 'beranda-media',
      label: 'Foto Beranda',
      icon: Camera,
      count: berandaMedia?.items?.length || 2
    },
    {
      id: 'pilar',
      label: 'Pilar Organisasi',
      icon: Sparkles,
      count: sortedPilar.length
    },
    { id: 'divisi', label: 'Pengelolaan Divisi', icon: Layers, count: divisiList.length },
    { id: 'anggota', label: 'Pengelolaan Anggota', icon: Users, count: anggotaList.length },
    { id: 'berita', label: 'Pengelolaan Berita', icon: Newspaper, count: beritaList.length },
    { id: 'galeri', label: 'Pengelolaan Galeri', icon: ImageIcon, count: galeriList.length }
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between bg-white px-4 py-3.5 border-b border-slate-200 sticky top-0 z-30">
        <BrandMark />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onGoPublic}
            className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            Lihat Web
          </button>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="rounded-full p-2 text-slate-700 hover:bg-slate-100"
          >
            {mobileSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileSidebarOpen ? 'fixed inset-0 z-40 block' : 'hidden'
        } lg:block lg:w-72 lg:shrink-0 bg-white border-r border-slate-200/80 lg:fixed lg:inset-y-0 lg:left-0`}
      >
        <div className="flex h-full flex-col justify-between p-6 overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-8">
              <BrandMark />
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="lg:hidden rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 px-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Manajemen Konten ERD
              </p>
            </div>

            <nav className="space-y-1.5">
              {menuTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-[#0066FF] text-white shadow-sm shadow-blue-600/20'
                        : 'text-slate-600 hover:bg-[#F4F6F9] hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{tab.label}</span>
                    </span>
                    {typeof tab.count === 'number' && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setErdModalOpen(true)}
              className="flex w-full items-center gap-2.5 rounded-2xl bg-[#EFF6FF] px-4 py-2.5 text-xs font-semibold text-[#0066FF] hover:bg-blue-100/70 transition"
            >
              <Database className="h-4 w-4" />
              <span>Skema ERD &amp; Laravel API</span>
            </button>

            <button
              type="button"
              onClick={onGoPublic}
              className="flex w-full items-center gap-2.5 rounded-2xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <Eye className="h-4 w-4" />
              <span>Buka Website Publik</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar ({currentAdmin?.username || 'Osisbalqisaja'})</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-72">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div>
              <p className="text-xs font-semibold text-[#0066FF]">
                Panel Administrator &bull; Login sebagai @{currentAdmin?.username || 'Osisbalqisaja'}
              </p>
              <h1 className="font-display text-xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
                {menuTabs.find((t) => t.id === activeTab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() =>
                  setDeleteDialog({
                    isOpen: true,
                    title: 'Reset ke Data Awal?',
                    message:
                      'Tindakan ini akan mengembalikan seluruh data Divisi, Anggota, Berita, Galeri, dan Foto Beranda ke data awal.',
                    confirmLabel: 'Reset Data',
                    onConfirm: () => {
                      onResetSeedData();
                      setDeleteDialog({ isOpen: false });
                    }
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reset Demo</span>
              </button>
            </div>
          </div>

          {/* TAB 1: RINGKASAN DASHBOARD */}
          {activeTab === 'ringkasan' && (
            <div className="space-y-8 animate-page-enter">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  {
                    label: 'Jumlah Seluruh Divisi',
                    value: divisiList.length,
                    desc: 'Terurut berdasarkan kolom urutan',
                    icon: Layers,
                    tab: 'divisi'
                  },
                  {
                    label: 'Jumlah Seluruh Anggota',
                    value: anggotaList.length,
                    desc: `${anggotaList.filter((a) => a.jenis_kelamin === 'ikhwan').length} Ikhwan • ${
                      anggotaList.filter((a) => a.jenis_kelamin === 'akhwat').length
                    } Akhwat`,
                    icon: Users,
                    tab: 'anggota'
                  },
                  {
                    label: 'Jumlah Seluruh Berita',
                    value: beritaList.length,
                    desc: 'Artikel & publikasi kegiatan',
                    icon: Newspaper,
                    tab: 'berita'
                  },
                  {
                    label: 'Jumlah Seluruh Foto Galeri',
                    value: galeriList.length,
                    desc: 'Dokumentasi visual kegiatan',
                    icon: ImageIcon,
                    tab: 'galeri'
                  }
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      onClick={() => setActiveTab(stat.tab)}
                      className="cursor-pointer rounded-3xl bg-white p-6 border border-slate-200/70 hover:border-[#0066FF]/40 hover:shadow-md transition-all"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#0066FF]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-slate-400" />
                      </div>
                      <p className="font-display text-3xl font-extrabold text-slate-900">
                        {stat.value}
                      </p>
                      <p className="text-xs font-bold text-slate-800 mt-1">{stat.label}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{stat.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Quick Actions & ERD Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-3xl bg-white p-6 border border-slate-200/70">
                  <h2 className="font-display text-base font-bold text-slate-900 mb-4">
                    Aksi Cepat Pengelolaan Konten
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('divisi');
                        setDivisiModal({ open: true, item: null });
                      }}
                      className="flex items-center gap-2.5 rounded-2xl border border-slate-200 p-3.5 text-left text-xs font-semibold text-slate-800 hover:border-[#0066FF] hover:text-[#0066FF] transition"
                    >
                      <Plus className="h-4 w-4 text-[#0066FF]" />
                      <span>Tambah Divisi Baru</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('anggota');
                        setAnggotaModal({ open: true, item: null });
                      }}
                      className="flex items-center gap-2.5 rounded-2xl border border-slate-200 p-3.5 text-left text-xs font-semibold text-slate-800 hover:border-[#0066FF] hover:text-[#0066FF] transition"
                    >
                      <Plus className="h-4 w-4 text-[#0066FF]" />
                      <span>Tambah Anggota Baru</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('berita');
                        setBeritaModal({ open: true, item: null });
                      }}
                      className="flex items-center gap-2.5 rounded-2xl border border-slate-200 p-3.5 text-left text-xs font-semibold text-slate-800 hover:border-[#0066FF] hover:text-[#0066FF] transition"
                    >
                      <Plus className="h-4 w-4 text-[#0066FF]" />
                      <span>Publikasikan Berita</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('galeri');
                        setGaleriModal({ open: true, item: null });
                      }}
                      className="flex items-center gap-2.5 rounded-2xl border border-slate-200 p-3.5 text-left text-xs font-semibold text-slate-800 hover:border-[#0066FF] hover:text-[#0066FF] transition"
                    >
                      <Plus className="h-4 w-4 text-[#0066FF]" />
                      <span>Unggah Galeri</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('beranda-media')}
                      className="sm:col-span-2 flex items-center justify-between rounded-2xl bg-[#EFF6FF] border border-blue-200/70 p-3.5 text-left text-xs font-semibold text-[#0066FF] hover:bg-blue-100/70 transition"
                    >
                      <span className="flex items-center gap-2.5">
                        <Camera className="h-4 w-4" />
                        <span>Ganti Foto Hero &amp; Banner Beranda</span>
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-3xl bg-[#0F172A] p-6 text-white flex flex-col justify-between">
                  <div>
                    <span className="inline-block rounded-full bg-blue-500/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-blue-300 mb-3">
                      Arsitektur Database ERD
                    </span>
                    <h3 className="font-display text-lg font-bold mb-2">
                      5 Entitas Terintegrasi Penuh
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      ADMINS, DIVISI, ANGGOTA (relasi 1:N ke DIVISI), BERITA, dan GALERI terhubung
                      secara dinamis dengan penyimpanan lokal &amp; siap integrasi Laravel Sanctum
                      REST API.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErdModalOpen(true)}
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 hover:bg-[#EFF6FF] hover:text-[#0066FF] transition"
                  >
                    <Code2 className="h-4 w-4" />
                    <span>Lihat Migrasi &amp; Endpoint Laravel</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1B: PENGELOLAAN FOTO BERANDA (HERO & BANNER) */}
          {activeTab === 'beranda-media' && (
            <div className="animate-page-enter space-y-6">
              {/* Active Preview Cards for Both Photos */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
                {/* Slot 1: Foto Utama Hero */}
                <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0066FF] mb-1">
                          Slot Foto 1 &bull; Bagian Atas
                        </span>
                        <h2 className="font-display text-base font-bold text-slate-900">
                          Foto Utama Hero Beranda
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setBerandaMediaModal({
                            open: true,
                            item: null,
                            defaultPosisi: 'hero'
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0066FF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-2xs shrink-0"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Ganti Foto</span>
                      </button>
                    </div>

                    <div className="p-5">
                      <div className="overflow-hidden rounded-2xl bg-[#EEF2F6] aspect-[16/10] border border-slate-100">
                        <SmartImage
                          src={berandaMedia.heroFoto}
                          alt="Preview Foto Hero Beranda"
                          fallbackText="Hero"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                        Ditampilkan di sisi kanan bagian pembuka halaman Beranda (&ldquo;Generasi
                        Qur&apos;ani, Cerdas &amp; Berakhlak Mulia Berkarya&rdquo;).
                      </p>
                    </div>
                  </div>
                </div>

                {/* Slot 2: Foto Banner Pengenalan */}
                <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white mb-1">
                          Slot Foto 2 &bull; Banner Gelap
                        </span>
                        <h2 className="font-display text-base font-bold text-slate-900">
                          Foto Banner Pengenalan OSIS
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setBerandaMediaModal({
                            open: true,
                            item: null,
                            defaultPosisi: 'banner'
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0066FF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-2xs shrink-0"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Ganti Foto</span>
                      </button>
                    </div>

                    <div className="p-5">
                      <div className="overflow-hidden rounded-2xl bg-[#0F172A] aspect-[16/10] border border-slate-100">
                        <SmartImage
                          src={berandaMedia.bannerFoto}
                          alt="Preview Foto Banner Pengenalan"
                          fallbackText="Banner"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                        Ditampilkan di sisi kanan kartu pengenalan gelap (&ldquo;Mari bertumbuh dan
                        berprestasi bersama!&rdquo;).
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* CRUD Koleksi Foto Beranda */}
              <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-5 sm:p-6 border-b border-slate-100">
                  <div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                      Koleksi &amp; Riwayat Foto Beranda
                    </h3>
                    <p className="text-xs text-slate-500">
                      Tambah koleksi foto baru, terapkan ke Hero atau Banner kapan saja, ubah, atau
                      hapus foto yang tidak digunakan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBerandaMediaModal({
                        open: true,
                        item: null,
                        defaultPosisi: 'hero'
                      })
                    }
                    className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-sm"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Foto Baru</span>
                  </button>
                </div>

                <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {(berandaMedia.items || []).map((item) => {
                    const isActiveHero = berandaMedia.heroFoto === item.foto;
                    const isActiveBanner = berandaMedia.bannerFoto === item.foto;
                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative aspect-[16/10] bg-slate-200 overflow-hidden">
                            <SmartImage
                              src={item.foto}
                              alt={item.judul}
                              fallbackText={item.judul}
                              className="h-full w-full object-cover object-top"
                            />
                            <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                              {isActiveHero && (
                                <span className="rounded-full bg-[#0066FF] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                                  Aktif di Hero
                                </span>
                              )}
                              {isActiveBanner && (
                                <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                                  Aktif di Banner
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="p-4">
                            <p className="font-display text-sm font-bold text-slate-900 line-clamp-1">
                              {item.judul}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Rekomendasi:{' '}
                              {item.posisi === 'banner' ? 'Banner Pengenalan' : 'Hero Utama'}
                            </p>

                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => onApplyBerandaFoto('hero', item.foto)}
                                className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                                  isActiveHero
                                    ? 'bg-[#EFF6FF] text-[#0066FF] border border-blue-200'
                                    : 'bg-white text-slate-700 border border-slate-200 hover:border-[#0066FF] hover:text-[#0066FF]'
                                }`}
                              >
                                {isActiveHero ? '✓ Dipakai Hero' : 'Pasang ke Hero'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onApplyBerandaFoto('banner', item.foto)}
                                className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
                                  isActiveBanner
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-900'
                                }`}
                              >
                                {isActiveBanner ? '✓ Dipakai Banner' : 'Pasang ke Banner'}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="px-4 py-3 bg-white border-t border-slate-100 flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setBerandaMediaModal({
                                open: true,
                                item,
                                defaultPosisi: item.posisi || 'hero'
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF] transition"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Ubah</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteDialog({
                                isOpen: true,
                                title: `Hapus "${item.judul}"?`,
                                message:
                                  'Foto ini akan dihapus dari koleksi foto beranda. Jika sedang dipakai, foto akan otomatis kembali ke bawaan.',
                                onConfirm: () => {
                                  onDeleteBerandaMediaItem(item.id);
                                  setDeleteDialog({ isOpen: false });
                                }
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 1C: PENGELOLAAN PILAR ORGANISASI */}
          {activeTab === 'pilar' && (
            <div className="animate-page-enter space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 rounded-2xl sm:rounded-3xl bg-white p-5 sm:p-6 border border-slate-200/70">
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                    Daftar Pilar Utama Organisasi
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kelola foto profil/ikon, judul, deskripsi, serta urutan pilar nilai yang tampil
                    di halaman Beranda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPilarModal({ open: true, item: null })}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Pilar</span>
                </button>
              </div>

              {sortedPilar.length === 0 ? (
                <div className="rounded-3xl bg-white border border-dashed border-slate-200 p-12 text-center">
                  <p className="text-xs sm:text-sm text-slate-500">
                    Belum ada data pilar organisasi. Klik &ldquo;Tambah Pilar&rdquo; untuk
                    menambahkan.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                  {sortedPilar.map((pilar) => (
                    <div
                      key={pilar.id}
                      className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-5 flex flex-col justify-between hover:border-[#0066FF]/40 transition"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <span className="inline-flex items-center justify-center rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-bold text-[#0066FF]">
                            Urutan #{pilar.urutan}
                          </span>
                        </div>

                        <div className="flex items-center gap-3.5 mb-3">
                          <SmartImage
                            src={pilar.avatar}
                            alt={pilar.title}
                            fallbackText={pilar.title}
                            className="h-12 w-12 shrink-0 rounded-full object-cover object-top ring-2 ring-[#EFF6FF]"
                          />
                          <h3 className="font-display text-base font-bold text-slate-900 leading-snug">
                            {pilar.title}
                          </h3>
                        </div>

                        <p className="text-xs text-slate-500 leading-relaxed">{pilar.desc}</p>
                      </div>

                      <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPilarModal({ open: true, item: pilar })}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF] transition"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Ubah</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteDialog({
                              isOpen: true,
                              title: `Hapus Pilar "${pilar.title}"?`,
                              message:
                                'Pilar organisasi ini akan dihapus dari halaman Beranda publik.',
                              onConfirm: () => {
                                onDeletePilar(pilar.id);
                                setDeleteDialog({ isOpen: false });
                              }
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PENGELOLAAN DIVISI */}
          {activeTab === 'divisi' && (
            <div className="animate-page-enter rounded-2xl sm:rounded-3xl bg-white border border-slate-200/70 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 p-5 sm:p-6 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                    Daftar Divisi Organisasi
                  </h2>
                  <p className="text-xs text-slate-500">
                    Atur nama divisi dan urutan tampilannya pada halaman publik.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDivisiModal({ open: true, item: null })}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Divisi</span>
                </button>
              </div>

              {/* Mobile Card View for Divisi */}
              <div className="md:hidden divide-y divide-slate-100">
                {sortedDivisi.map((div) => {
                  const count = anggotaList.filter(
                    (a) => Number(a.divisi_id) === Number(div.id)
                  ).length;
                  return (
                    <div
                      key={`m-div-card-${div.id}`}
                      className="p-4 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] font-display text-xs font-bold text-[#0066FF]">
                          #{div.urutan}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-slate-900 truncate">
                            {div.nama_divisi}
                          </p>
                          <p className="text-xs text-slate-500">{count} Anggota tergabung</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDivisiModal({ open: true, item: div })}
                          className="rounded-full p-2 text-slate-600 hover:bg-[#EFF6FF] hover:text-[#0066FF]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteDialog({
                              isOpen: true,
                              title: `Hapus Divisi "${div.nama_divisi}"?`,
                              message:
                                count > 0
                                  ? `Divisi ini masih memiliki ${count} anggota. Menghapus divisi akan turut menghapus data anggota terkait.`
                                  : 'Data divisi yang dihapus tidak dapat dikembalikan.',
                              onConfirm: () => {
                                onDeleteDivisi(div.id);
                                setDeleteDialog({ isOpen: false });
                              }
                            })
                          }
                          className="rounded-full p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View for Divisi */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3.5 px-6">Urutan</th>
                      <th className="py-3.5 px-6">Nama Divisi</th>
                      <th className="py-3.5 px-6">Jumlah Anggota</th>
                      <th className="py-3.5 px-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {sortedDivisi.map((div) => {
                      const count = anggotaList.filter(
                        (a) => Number(a.divisi_id) === Number(div.id)
                      ).length;
                      return (
                        <tr key={div.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-4 px-6">
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] font-display font-bold text-[#0066FF]">
                              {div.urutan}
                            </span>
                          </td>
                          <td className="py-4 px-6 font-semibold text-slate-900">
                            {div.nama_divisi}
                          </td>
                          <td className="py-4 px-6 text-slate-500">{count} Anggota</td>
                          <td className="py-4 px-6 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setDivisiModal({ open: true, item: div })}
                                className="rounded-full p-2 text-slate-500 hover:bg-[#EFF6FF] hover:text-[#0066FF] transition"
                                title="Ubah Divisi"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteDialog({
                                    isOpen: true,
                                    title: `Hapus Divisi "${div.nama_divisi}"?`,
                                    message:
                                      count > 0
                                        ? `Divisi ini masih memiliki ${count} anggota. Menghapus divisi akan turut menghapus data anggota terkait.`
                                        : 'Data divisi yang dihapus tidak dapat dikembalikan.',
                                    onConfirm: () => {
                                      onDeleteDivisi(div.id);
                                      setDeleteDialog({ isOpen: false });
                                    }
                                  })
                                }
                                className="rounded-full p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
                                title="Hapus Divisi"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: PENGELOLAAN ANGGOTA */}
          {activeTab === 'anggota' && (
            <div className="animate-page-enter rounded-2xl sm:rounded-3xl bg-white border border-slate-200/70 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 p-5 sm:p-6 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                    Daftar Anggota Organisasi
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kelola foto profil, penempatan divisi, kategori Ikhwan/Akhwat, serta visi &amp;
                    misi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAnggotaModal({ open: true, item: null })}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Anggota</span>
                </button>
              </div>

              {/* Mobile Card View for Anggota */}
              <div className="md:hidden divide-y divide-slate-100">
                {anggotaList.map((member) => {
                  const divObj = divisiList.find(
                    (d) => Number(d.id) === Number(member.divisi_id)
                  );
                  return (
                    <div key={`m-ang-card-${member.id}`} className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <SmartImage
                            src={member.foto}
                            alt={member.nama}
                            fallbackText={member.nama}
                            className="h-11 w-11 rounded-2xl object-cover object-top shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-slate-900 truncate">
                              {member.nama}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#0066FF] truncate max-w-[160px]">
                                {divObj ? divObj.nama_divisi : '-'}
                              </span>
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                                {member.jenis_kelamin === 'ikhwan' ? 'Ikhwan' : 'Akhwat'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setAnggotaModal({ open: true, item: member })}
                            className="rounded-full p-2 text-slate-600 hover:bg-[#EFF6FF] hover:text-[#0066FF]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteDialog({
                                isOpen: true,
                                title: `Hapus Anggota "${member.nama}"?`,
                                message: 'Data profil anggota akan dihapus secara permanen.',
                                onConfirm: () => {
                                  onDeleteAnggota(member.id);
                                  setDeleteDialog({ isOpen: false });
                                }
                              })
                            }
                            className="rounded-full p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 line-clamp-2">{member.visi_misi}</p>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View for Anggota */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3.5 px-6">Anggota</th>
                      <th className="py-3.5 px-6">Divisi</th>
                      <th className="py-3.5 px-6">Kategori</th>
                      <th className="py-3.5 px-6">Visi &amp; Misi</th>
                      <th className="py-3.5 px-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {anggotaList.map((member) => {
                      const divObj = divisiList.find(
                        (d) => Number(d.id) === Number(member.divisi_id)
                      );
                      return (
                        <tr key={member.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <SmartImage
                                src={member.foto}
                                alt={member.nama}
                                fallbackText={member.nama}
                                className="h-10 w-10 rounded-xl object-cover object-top shrink-0"
                              />
                              <span className="font-semibold text-slate-900">{member.nama}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-[11px] font-semibold text-[#0066FF]">
                              {divObj ? divObj.nama_divisi : '-'}
                            </span>
                          </td>
                          <td className="py-4 px-6 capitalize font-medium text-slate-700">
                            {member.jenis_kelamin === 'ikhwan' ? 'Ikhwan' : 'Akhwat'}
                          </td>
                          <td className="py-4 px-6 text-slate-500 max-w-xs truncate">
                            {member.visi_misi}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setAnggotaModal({ open: true, item: member })}
                                className="rounded-full p-2 text-slate-500 hover:bg-[#EFF6FF] hover:text-[#0066FF] transition"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteDialog({
                                    isOpen: true,
                                    title: `Hapus Anggota "${member.nama}"?`,
                                    message: 'Data profil anggota akan dihapus secara permanen.',
                                    onConfirm: () => {
                                      onDeleteAnggota(member.id);
                                      setDeleteDialog({ isOpen: false });
                                    }
                                  })
                                }
                                className="rounded-full p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: PENGELOLAAN BERITA */}
          {activeTab === 'berita' && (
            <div className="animate-page-enter rounded-2xl sm:rounded-3xl bg-white border border-slate-200/70 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 p-5 sm:p-6 border-b border-slate-100">
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                    Daftar Berita &amp; Artikel
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kelola publikasi berita, gambar sampul, dan tanggal penerbitan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBeritaModal({ open: true, item: null })}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah Berita</span>
                </button>
              </div>

              {/* Mobile Card View for Berita */}
              <div className="md:hidden divide-y divide-slate-100">
                {sortedBerita.map((news) => (
                  <div key={`m-news-card-${news.id}`} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <SmartImage
                          src={news.gambar}
                          alt={news.judul}
                          fallbackText="News"
                          className="h-14 w-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#0066FF]">
                            {formatTanggalID(news.tanggal)}
                          </p>
                          <p className="font-semibold text-sm text-slate-900 line-clamp-2 mt-0.5">
                            {news.judul}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setBeritaModal({ open: true, item: news })}
                          className="rounded-full p-2 text-slate-600 hover:bg-[#EFF6FF] hover:text-[#0066FF]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteDialog({
                              isOpen: true,
                              title: 'Hapus Artikel Berita?',
                              message: `Artikel "${news.judul}" akan dihapus permanen dari website publik.`,
                              onConfirm: () => {
                                onDeleteBerita(news.id);
                                setDeleteDialog({ isOpen: false });
                              }
                            })
                          }
                          className="rounded-full p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">{news.isi}</p>
                  </div>
                ))}
              </div>

              {/* Desktop Table View for Berita */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-3.5 px-6">Gambar &amp; Judul</th>
                      <th className="py-3.5 px-6">Tanggal Publikasi</th>
                      <th className="py-3.5 px-6">Ringkasan Isi</th>
                      <th className="py-3.5 px-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {sortedBerita.map((news) => (
                      <tr key={news.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3.5 max-w-sm">
                            <SmartImage
                              src={news.gambar}
                              alt={news.judul}
                              fallbackText="News"
                              className="h-12 w-16 rounded-xl object-cover shrink-0"
                            />
                            <span className="font-semibold text-slate-900 line-clamp-2">
                              {news.judul}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-slate-500 whitespace-nowrap">
                          {formatTanggalID(news.tanggal)}
                        </td>
                        <td className="py-4 px-6 text-slate-500 max-w-xs truncate">{news.isi}</td>
                        <td className="py-4 px-6 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setBeritaModal({ open: true, item: news })}
                              className="rounded-full p-2 text-slate-500 hover:bg-[#EFF6FF] hover:text-[#0066FF] transition"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteDialog({
                                  isOpen: true,
                                  title: 'Hapus Artikel Berita?',
                                  message: `Artikel "${news.judul}" akan dihapus permanen dari website publik.`,
                                  onConfirm: () => {
                                    onDeleteBerita(news.id);
                                    setDeleteDialog({ isOpen: false });
                                  }
                                })
                              }
                              className="rounded-full p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: PENGELOLAAN GALERI */}
          {activeTab === 'galeri' && (
            <div className="animate-page-enter space-y-5 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 rounded-2xl sm:rounded-3xl bg-white p-5 sm:p-6 border border-slate-200/70">
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                    Manajemen Galeri Foto
                  </h2>
                  <p className="text-xs text-slate-500">
                    Unggah dokumentasi foto kegiatan beserta judul dan keterangan deskriptif.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGaleriModal({ open: true, item: null })}
                  className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  <span>Unggah Foto Galeri</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {galeriList.map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-3xl bg-white border border-slate-200/80 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                        <SmartImage
                          src={photo.foto}
                          alt={photo.judul}
                          fallbackText={photo.judul}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-5">
                        <h3 className="font-display text-sm font-bold text-slate-900 mb-1">
                          {photo.judul}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {photo.keterangan}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setGaleriModal({ open: true, item: photo })}
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF] transition"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Ubah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteDialog({
                            isOpen: true,
                            title: 'Hapus Foto Galeri?',
                            message: `Foto "${photo.judul}" akan dihapus dari galeri publik.`,
                            onConfirm: () => {
                              onDeleteGaleri(photo.id);
                              setDeleteDialog({ isOpen: false });
                            }
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: PENGELOLAAN PENGELUARAN & PEMASUKAN DANA OSIS (KHUSUS ADMIN) */}
          {activeTab === 'dana-osis' && (
            <div className="animate-page-enter space-y-5 sm:space-y-6">
              {/* Ringkasan Saldo, Pemasukan, Pengeluaran */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                <div className="rounded-2xl sm:rounded-3xl bg-white p-5 sm:p-6 border border-slate-200/70">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500">Total Pemasukan</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <TrendingUp className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-emerald-600">
                    {formatRupiah(keuanganSummary.totalPemasukan)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {danaOsisList.filter((d) => d.jenis === 'pemasukan').length} transaksi masuk
                  </p>
                </div>

                <div className="rounded-2xl sm:rounded-3xl bg-white p-5 sm:p-6 border border-slate-200/70">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500">Total Pengeluaran</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                      <TrendingDown className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-rose-600">
                    {formatRupiah(keuanganSummary.totalPengeluaran)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {danaOsisList.filter((d) => d.jenis === 'pengeluaran').length} transaksi keluar
                  </p>
                </div>

                <div className="rounded-2xl sm:rounded-3xl bg-[#0F172A] p-5 sm:p-6 text-white">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-300">
                      Saldo Kas OSIS Saat Ini
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0066FF] text-white">
                      <Wallet className="h-4 w-4" />
                    </div>
                  </div>
                  <p
                    className={`font-display text-xl sm:text-2xl font-extrabold ${
                      keuanganSummary.saldoAkhir < 0 ? 'text-rose-400' : 'text-white'
                    }`}
                  >
                    {formatRupiah(keuanganSummary.saldoAkhir)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Arsip internal bendahara &amp; administrator
                  </p>
                </div>
              </div>

              {/* Tabel & Kartu CRUD Transaksi Dana OSIS */}
              <div className="rounded-2xl sm:rounded-3xl bg-white border border-slate-200/70 overflow-hidden">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 p-5 sm:p-6 border-b border-slate-100">
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                      Catatan Pemasukan &amp; Pengeluaran Dana OSIS
                    </h2>
                    <p className="text-xs text-slate-500">
                      Kelola seluruh arus kas masuk dan keluar OSIS (hanya tampil di panel admin).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDanaOsisModal({ open: true, item: null })}
                    className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-full bg-[#0066FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC] transition shadow-sm shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Catat Transaksi</span>
                  </button>
                </div>

                {/* Filter & Pencarian Transaksi */}
                <div className="px-5 sm:px-6 py-3.5 bg-[#F8FAFC] border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {[
                      { id: 'all', label: `Semua (${danaOsisList.length})` },
                      {
                        id: 'pemasukan',
                        label: `Pemasukan (${
                          danaOsisList.filter((d) => d.jenis === 'pemasukan').length
                        })`
                      },
                      {
                        id: 'pengeluaran',
                        label: `Pengeluaran (${
                          danaOsisList.filter((d) => d.jenis === 'pengeluaran').length
                        })`
                      }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setDanaFilterJenis(tab.id)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          danaFilterJenis === tab.id
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-600 border border-slate-200/80 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={danaSearch}
                      onChange={(e) => setDanaSearch(e.target.value)}
                      placeholder="Cari keterangan atau kategori..."
                      className="w-full rounded-full border border-slate-200 bg-white pl-8 pr-3.5 py-1.5 text-xs text-slate-800 focus:border-[#0066FF] focus:outline-none"
                    />
                  </div>
                </div>

                {filteredDanaOsis.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-xs sm:text-sm text-slate-500">
                      Belum ada catatan transaksi yang sesuai filter.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Card View */}
                    <div className="md:hidden divide-y divide-slate-100">
                      {filteredDanaOsis.map((trx) => {
                        const isMasuk = trx.jenis === 'pemasukan';
                        return (
                          <div key={`m-dana-${trx.id}`} className="p-4 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                      isMasuk
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-rose-50 text-rose-700'
                                    }`}
                                  >
                                    {isMasuk ? 'Pemasukan' : 'Pengeluaran'}
                                  </span>
                                  <span className="text-[11px] text-slate-400">
                                    {formatTanggalID(trx.tanggal)}
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-slate-900">{trx.kategori}</p>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setDanaOsisModal({ open: true, item: trx })}
                                  className="rounded-full p-2 text-slate-600 hover:bg-[#EFF6FF] hover:text-[#0066FF]"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDeleteDialog({
                                      isOpen: true,
                                      title: 'Hapus Catatan Transaksi?',
                                      message: `Catatan "${trx.keterangan}" sebesar ${formatRupiah(
                                        trx.nominal
                                      )} akan dihapus permanen.`,
                                      onConfirm: () => {
                                        onDeleteDanaOsis(trx.id);
                                        setDeleteDialog({ isOpen: false });
                                      }
                                    })
                                  }
                                  className="rounded-full p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <p className="text-xs text-slate-600 leading-relaxed">
                              {trx.keterangan}
                            </p>

                            <p
                              className={`font-display text-sm font-extrabold ${
                                isMasuk ? 'text-emerald-600' : 'text-rose-600'
                              }`}
                            >
                              {isMasuk ? '+ ' : '- '}
                              {formatRupiah(trx.nominal)}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            <th className="py-3.5 px-6">Tanggal</th>
                            <th className="py-3.5 px-6">Jenis</th>
                            <th className="py-3.5 px-6">Kategori</th>
                            <th className="py-3.5 px-6">Keterangan</th>
                            <th className="py-3.5 px-6 text-right">Nominal</th>
                            <th className="py-3.5 px-6 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {filteredDanaOsis.map((trx) => {
                            const isMasuk = trx.jenis === 'pemasukan';
                            return (
                              <tr key={trx.id} className="hover:bg-slate-50/70 transition">
                                <td className="py-4 px-6 text-slate-500 whitespace-nowrap">
                                  {formatTanggalID(trx.tanggal)}
                                </td>
                                <td className="py-4 px-6 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold ${
                                      isMasuk
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-rose-50 text-rose-700'
                                    }`}
                                  >
                                    {isMasuk ? 'Pemasukan' : 'Pengeluaran'}
                                  </span>
                                </td>
                                <td className="py-4 px-6 font-semibold text-slate-800 whitespace-nowrap">
                                  {trx.kategori}
                                </td>
                                <td className="py-4 px-6 text-slate-600 max-w-sm">
                                  {trx.keterangan}
                                </td>
                                <td
                                  className={`py-4 px-6 text-right font-display font-bold whitespace-nowrap ${
                                    isMasuk ? 'text-emerald-600' : 'text-rose-600'
                                  }`}
                                >
                                  {isMasuk ? '+ ' : '- '}
                                  {formatRupiah(trx.nominal)}
                                </td>
                                <td className="py-4 px-6 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setDanaOsisModal({ open: true, item: trx })}
                                      className="rounded-full p-2 text-slate-500 hover:bg-[#EFF6FF] hover:text-[#0066FF] transition"
                                      title="Ubah Transaksi"
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDeleteDialog({
                                          isOpen: true,
                                          title: 'Hapus Catatan Transaksi?',
                                          message: `Catatan "${trx.keterangan}" sebesar ${formatRupiah(
                                            trx.nominal
                                          )} akan dihapus permanen.`,
                                          onConfirm: () => {
                                            onDeleteDanaOsis(trx.id);
                                            setDeleteDialog({ isOpen: false });
                                          }
                                        })
                                      }
                                      className="rounded-full p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 transition"
                                      title="Hapus Transaksi"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* CRUD Modals */}
      <DivisiFormModal
        isOpen={divisiModal.open}
        initialData={divisiModal.item}
        nextUrutan={sortedDivisi.length + 1}
        onClose={() => setDivisiModal({ open: false, item: null })}
        onSubmit={(payload) => {
          onSaveDivisi(payload, divisiModal.item?.id);
          setDivisiModal({ open: false, item: null });
        }}
      />

      <AnggotaFormModal
        isOpen={anggotaModal.open}
        initialData={anggotaModal.item}
        divisiList={sortedDivisi}
        showToast={showToast}
        onClose={() => setAnggotaModal({ open: false, item: null })}
        onSubmit={(payload) => {
          onSaveAnggota(payload, anggotaModal.item?.id);
          setAnggotaModal({ open: false, item: null });
        }}
      />

      <BeritaFormModal
        isOpen={beritaModal.open}
        initialData={beritaModal.item}
        showToast={showToast}
        onClose={() => setBeritaModal({ open: false, item: null })}
        onSubmit={(payload) => {
          onSaveBerita(payload, beritaModal.item?.id);
          setBeritaModal({ open: false, item: null });
        }}
      />

      <GaleriFormModal
        isOpen={galeriModal.open}
        initialData={galeriModal.item}
        showToast={showToast}
        onClose={() => setGaleriModal({ open: false, item: null })}
        onSubmit={(payload) => {
          onSaveGaleri(payload, galeriModal.item?.id);
          setGaleriModal({ open: false, item: null });
        }}
      />

      <BerandaMediaFormModal
        isOpen={berandaMediaModal.open}
        initialData={berandaMediaModal.item}
        defaultPosisi={berandaMediaModal.defaultPosisi}
        galeriList={galeriList}
        showToast={showToast}
        onClose={() =>
          setBerandaMediaModal({ open: false, item: null, defaultPosisi: 'hero' })
        }
        onSubmit={(payload) => {
          onSaveBerandaMediaItem(payload, berandaMediaModal.item?.id);
          setBerandaMediaModal({ open: false, item: null, defaultPosisi: 'hero' });
        }}
      />

      <PilarFormModal
        isOpen={pilarModal.open}
        initialData={pilarModal.item}
        nextUrutan={sortedPilar.length + 1}
        anggotaList={anggotaList}
        showToast={showToast}
        onClose={() => setPilarModal({ open: false, item: null })}
        onSubmit={(payload) => {
          onSavePilar(payload, pilarModal.item?.id);
          setPilarModal({ open: false, item: null });
        }}
      />

      <DanaOsisFormModal
        isOpen={danaOsisModal.open}
        initialData={danaOsisModal.item}
        onClose={() => setDanaOsisModal({ open: false, item: null })}
        onSubmit={(payload) => {
          onSaveDanaOsis(payload, danaOsisModal.item?.id);
          setDanaOsisModal({ open: false, item: null });
        }}
      />

      <ConfirmModal
        isOpen={deleteDialog.isOpen}
        title={deleteDialog.title}
        message={deleteDialog.message}
        confirmLabel={deleteDialog.confirmLabel || 'Hapus Data'}
        onConfirm={deleteDialog.onConfirm}
        onCancel={() => setDeleteDialog({ isOpen: false })}
      />

      <ErdBlueprintModal isOpen={erdModalOpen} onClose={() => setErdModalOpen(false)} />
    </div>
  );
};

/**
 * ============================================================================
 * 14. CRUD FORM MODALS (PILAR, FOTO BERANDA, DIVISI, ANGGOTA, BERITA, GALERI)
 * ============================================================================
 */
const PilarFormModal = ({
  isOpen,
  initialData,
  nextUrutan,
  anggotaList = [],
  onClose,
  onSubmit,
  showToast
}) => {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [avatar, setAvatar] = useState('');
  const [urutan, setUrutan] = useState(1);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTitle(initialData ? initialData.title : '');
      setDesc(initialData ? initialData.desc : '');
      setAvatar(initialData ? initialData.avatar : '');
      setUrutan(initialData ? initialData.urutan : nextUrutan);
    }
  }, [isOpen, initialData, nextUrutan]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 400, 0.85);
      setAvatar(dataUrl);
      showToast('Foto ikon pilar berhasil dimuat', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal mengunggah foto', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;
    onSubmit({
      title: title.trim(),
      desc: desc.trim(),
      avatar:
        avatar.trim() ||
        `https://placehold.co/200x200/EFF6FF/0066FF?text=${encodeURIComponent(title.trim())}`,
      urutan: Number(urutan) || 1
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="animate-modal-in w-full max-w-lg rounded-3xl bg-white p-5 sm:p-7 shadow-2xl my-6 sm:my-8">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {initialData ? 'Ubah Pilar Organisasi' : 'Tambah Pilar Organisasi'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-4">
            <SmartImage
              src={avatar}
              alt="Preview Ikon Pilar"
              fallbackText="Pilar"
              className="h-14 w-14 rounded-full object-cover object-top bg-slate-100 ring-2 ring-[#EFF6FF] shrink-0"
            />
            <div className="flex-1">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#EFF6FF] px-4 py-2 text-xs font-semibold text-[#0066FF] hover:bg-blue-100 transition">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'Memproses...' : 'Unggah Foto / Ikon'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="Atau tempel URL foto..."
                className="mt-2 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {anggotaList.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-1.5">
                Atau pilih foto dari Pengurus terdaftar:
              </p>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {anggotaList.map((ang) => (
                  <button
                    key={`pick-ang-${ang.id}`}
                    type="button"
                    onClick={() => setAvatar(ang.foto)}
                    className={`relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 transition ${
                      avatar === ang.foto
                        ? 'border-[#0066FF] scale-105'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                    title={ang.nama}
                  >
                    <SmartImage
                      src={ang.foto}
                      alt={ang.nama}
                      fallbackText={ang.nama}
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Judul Pilar
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Karakter Qur’ani & Adab"
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Urutan
              </label>
              <input
                type="number"
                min="1"
                required
                value={urutan}
                onChange={(e) => setUrutan(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Deskripsi Pilar
            </label>
            <textarea
              rows="3"
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Tuliskan penjelasan singkat nilai pilar..."
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC]"
            >
              Simpan Pilar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const BerandaMediaFormModal = ({
  isOpen,
  initialData,
  defaultPosisi = 'hero',
  galeriList = [],
  onClose,
  onSubmit,
  showToast
}) => {
  const [judul, setJudul] = useState('');
  const [posisi, setPosisi] = useState('hero');
  const [foto, setFoto] = useState('');
  const [applyNow, setApplyNow] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setJudul(initialData ? initialData.judul : '');
      setPosisi(initialData ? initialData.posisi : defaultPosisi);
      setFoto(initialData ? initialData.foto : '');
      setApplyNow(true);
    }
  }, [isOpen, initialData, defaultPosisi]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 1200, 0.85);
      setFoto(dataUrl);
      if (!judul.trim()) {
        setJudul(file.name.replace(/\.[^/.]+$/, ''));
      }
      showToast('Foto berhasil dimuat', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal memproses foto', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!foto.trim()) {
      showToast('Silakan unggah foto atau masukkan URL gambar terlebih dahulu.', 'error');
      return;
    }
    onSubmit({
      judul:
        judul.trim() ||
        (posisi === 'banner' ? 'Foto Banner Pengenalan' : 'Foto Hero Beranda'),
      posisi,
      foto: foto.trim(),
      applyNow
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="animate-modal-in w-full max-w-lg rounded-3xl bg-white p-5 sm:p-7 shadow-2xl my-6 sm:my-8">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {initialData ? 'Ubah Foto Beranda' : 'Tambah / Ganti Foto Beranda'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {foto && (
            <div className="overflow-hidden rounded-2xl bg-slate-100 aspect-[16/9] border border-slate-200/70">
              <SmartImage
                src={foto}
                alt="Preview Foto Beranda"
                fallbackText="Preview"
                className="h-full w-full object-cover object-top"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Unggah dari Perangkat atau Tempel URL Foto
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] px-4 py-3 text-xs font-semibold text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF] transition">
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'Memproses Foto...' : 'Pilih File Foto Baru'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={foto}
              onChange={(e) => setFoto(e.target.value)}
              placeholder="Atau tempel link gambar (https://...)"
              className="mt-2 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          {galeriList.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-1.5">
                Atau pilih cepat dari Foto Galeri yang ada:
              </p>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {galeriList.map((g) => (
                  <button
                    key={`pick-gal-${g.id}`}
                    type="button"
                    onClick={() => {
                      setFoto(g.foto);
                      if (!judul.trim()) setJudul(g.judul);
                    }}
                    className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      foto === g.foto
                        ? 'border-[#0066FF] scale-105'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                    title={g.judul}
                  >
                    <SmartImage
                      src={g.foto}
                      alt={g.judul}
                      fallbackText={g.judul}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Judul / Label Foto
              </label>
              <input
                type="text"
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Pengurus OSIS 2026"
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Posisi Foto
              </label>
              <select
                value={posisi}
                onChange={(e) => setPosisi(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
              >
                <option value="hero">Foto Utama Hero (Atas)</option>
                <option value="banner">Foto Banner Pengenalan (Gelap)</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 rounded-2xl bg-[#EFF6FF] px-4 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={applyNow}
              onChange={(e) => setApplyNow(e.target.checked)}
              className="h-4 w-4 rounded text-[#0066FF] focus:ring-[#0066FF]"
            />
            <span className="text-xs font-semibold text-slate-800">
              Langsung pasang ke halaman Beranda setelah disimpan
            </span>
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC]"
            >
              Simpan Foto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DivisiFormModal = ({ isOpen, initialData, nextUrutan, onClose, onSubmit }) => {
  const [namaDivisi, setNamaDivisi] = useState('');
  const [urutan, setUrutan] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setNamaDivisi(initialData ? initialData.nama_divisi : '');
      setUrutan(initialData ? initialData.urutan : nextUrutan);
    }
  }, [isOpen, initialData, nextUrutan]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!namaDivisi.trim()) return;
    onSubmit({ nama_divisi: namaDivisi.trim(), urutan: Number(urutan) || 1 });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="animate-modal-in w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {initialData ? 'Ubah Data Divisi' : 'Tambah Divisi Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nama Divisi</label>
            <input
              type="text"
              required
              value={namaDivisi}
              onChange={(e) => setNamaDivisi(e.target.value)}
              placeholder="Contoh: Divisi Keagamaan & Tahfidz"
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Urutan Tampilan
            </label>
            <input
              type="number"
              min="1"
              required
              value={urutan}
              onChange={(e) => setUrutan(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC]"
            >
              Simpan Divisi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AnggotaFormModal = ({
  isOpen,
  initialData,
  divisiList,
  onClose,
  onSubmit,
  showToast
}) => {
  const [nama, setNama] = useState('');
  const [divisiId, setDivisiId] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState('ikhwan');
  const [foto, setFoto] = useState('');
  const [visiMisi, setVisiMisi] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNama(initialData ? initialData.nama : '');
      setDivisiId(
        initialData ? String(initialData.divisi_id) : String(divisiList[0]?.id || '')
      );
      setJenisKelamin(initialData ? initialData.jenis_kelamin : 'ikhwan');
      setFoto(initialData ? initialData.foto : '');
      setVisiMisi(initialData ? initialData.visi_misi : '');
    }
  }, [isOpen, initialData, divisiList]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 700, 0.8);
      setFoto(dataUrl);
      showToast('Foto anggota berhasil dimuat', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal mengunggah foto', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nama.trim() || !divisiId) return;
    onSubmit({
      nama: nama.trim(),
      divisi_id: Number(divisiId),
      jenis_kelamin: jenisKelamin,
      foto:
        foto.trim() ||
        `https://placehold.co/600x700/EFF6FF/0066FF?text=${encodeURIComponent(nama.trim())}`,
      visi_misi: visiMisi.trim()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="animate-modal-in w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl my-8">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {initialData ? 'Ubah Profil Anggota' : 'Tambah Anggota Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-4">
            <SmartImage
              src={foto}
              alt="Preview"
              fallbackText="Foto"
              className="h-16 w-16 rounded-2xl object-cover object-top bg-slate-100 shrink-0"
            />
            <div className="flex-1">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#EFF6FF] px-4 py-2 text-xs font-semibold text-[#0066FF] hover:bg-blue-100 transition">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'Memproses...' : 'Unggah Foto Anggota'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={foto}
                onChange={(e) => setFoto(e.target.value)}
                placeholder="Atau tempel URL foto..."
                className="mt-2 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama lengkap anggota"
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Divisi</label>
              <select
                required
                value={divisiId}
                onChange={(e) => setDivisiId(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
              >
                {divisiList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nama_divisi}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Jenis Kelamin
              </label>
              <select
                value={jenisKelamin}
                onChange={(e) => setJenisKelamin(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
              >
                <option value="ikhwan">Ikhwan</option>
                <option value="akhwat">Akhwat</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Visi &amp; Misi
            </label>
            <textarea
              rows="4"
              required
              value={visiMisi}
              onChange={(e) => setVisiMisi(e.target.value)}
              placeholder="Tuliskan visi dan misi anggota..."
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC]"
            >
              Simpan Anggota
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const BeritaFormModal = ({ isOpen, initialData, onClose, onSubmit, showToast }) => {
  const [judul, setJudul] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [gambar, setGambar] = useState('');
  const [isi, setIsi] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setJudul(initialData ? initialData.judul : '');
      setTanggal(initialData ? initialData.tanggal : new Date().toISOString().split('T')[0]);
      setGambar(initialData ? initialData.gambar : '');
      setIsi(initialData ? initialData.isi : '');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 1000, 0.8);
      setGambar(dataUrl);
      showToast('Gambar berita berhasil dimuat', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal mengunggah gambar', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!judul.trim() || !isi.trim()) return;
    onSubmit({
      judul: judul.trim(),
      tanggal,
      gambar:
        gambar.trim() ||
        'https://placehold.co/1000x600/EFF6FF/0066FF?text=Berita+Organisasi',
      isi: isi.trim()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="animate-modal-in w-full max-w-xl rounded-3xl bg-white p-7 shadow-2xl my-8">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {initialData ? 'Ubah Artikel Berita' : 'Tambah Berita Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Judul Berita
            </label>
            <input
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Masukkan judul artikel..."
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Publikasi
              </label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Gambar Sampul
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF] transition">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'Memproses...' : 'Unggah Gambar'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <input
            type="text"
            value={gambar}
            onChange={(e) => setGambar(e.target.value)}
            placeholder="Atau masukkan URL gambar..."
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs focus:border-[#0066FF] focus:bg-white focus:outline-none"
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Isi Artikel Lengkap
            </label>
            <textarea
              rows="6"
              required
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              placeholder="Tuliskan isi berita lengkap..."
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC]"
            >
              Simpan Berita
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const GaleriFormModal = ({ isOpen, initialData, onClose, onSubmit, showToast }) => {
  const [judul, setJudul] = useState('');
  const [foto, setFoto] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setJudul(initialData ? initialData.judul : '');
      setFoto(initialData ? initialData.foto : '');
      setKeterangan(initialData ? initialData.keterangan : '');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 1000, 0.8);
      setFoto(dataUrl);
      showToast('Foto galeri berhasil dimuat', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal mengunggah foto', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!judul.trim()) return;
    onSubmit({
      judul: judul.trim(),
      foto:
        foto.trim() ||
        'https://placehold.co/1000x750/EFF6FF/0066FF?text=Galeri+Kegiatan',
      keterangan: keterangan.trim()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="animate-modal-in w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl my-8">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {initialData ? 'Ubah Item Galeri' : 'Unggah Foto Galeri'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {foto && (
            <div className="overflow-hidden rounded-2xl bg-slate-100 aspect-[16/9]">
              <SmartImage
                src={foto}
                alt="Preview"
                fallbackText="Preview"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Unggah File Foto
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] px-4 py-3 text-xs font-semibold text-slate-700 hover:border-[#0066FF] hover:text-[#0066FF] transition">
              <Upload className="h-4 w-4" />
              <span>{uploading ? 'Memproses...' : 'Pilih Foto dari Perangkat'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={foto}
              onChange={(e) => setFoto(e.target.value)}
              placeholder="Atau tempel URL foto..."
              className="mt-2 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Judul Foto</label>
            <input
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Judul dokumentasi..."
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Keterangan Foto
            </label>
            <textarea
              rows="3"
              required
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Deskripsi singkat mengenai momen dalam foto..."
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC]"
            >
              Simpan Galeri
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DanaOsisFormModal = ({ isOpen, initialData, onClose, onSubmit }) => {
  const [jenis, setJenis] = useState('pemasukan');
  const [tanggal, setTanggal] = useState('');
  const [kategori, setKategori] = useState('Dana Bantuan Sekolah');
  const [nominal, setNominal] = useState('');
  const [keterangan, setKeterangan] = useState('');

  const kategoriOptions = useMemo(
    () =>
      jenis === 'pemasukan'
        ? [
            'Dana Bantuan Sekolah',
            'Infaq & Kas Siswa',
            'Sponsorship & Donatur',
            'Sisa Anggaran Kegiatan',
            'Pemasukan Lainnya'
          ]
        : [
            'Program Kerja & Kegiatan',
            'Perlengkapan & Kesekretariatan',
            'Konsumsi Rapat & Acara',
            'Bakti Sosial',
            'Publikasi & Dokumentasi',
            'Pengeluaran Lainnya'
          ],
    [jenis]
  );

  useEffect(() => {
    if (isOpen) {
      const defaultJenis = initialData ? initialData.jenis : 'pemasukan';
      setJenis(defaultJenis);
      setTanggal(initialData ? initialData.tanggal : new Date().toISOString().split('T')[0]);
      setKategori(
        initialData
          ? initialData.kategori
          : defaultJenis === 'pemasukan'
          ? 'Dana Bantuan Sekolah'
          : 'Program Kerja & Kegiatan'
      );
      setNominal(initialData ? String(initialData.nominal) : '');
      setKeterangan(initialData ? initialData.keterangan : '');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleJenisChange = (nextJenis) => {
    setJenis(nextJenis);
    setKategori(
      nextJenis === 'pemasukan' ? 'Dana Bantuan Sekolah' : 'Program Kerja & Kegiatan'
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const parsedNominal = Number(nominal);
    if (!keterangan.trim() || parsedNominal <= 0) return;
    onSubmit({
      jenis,
      tanggal,
      kategori: kategori.trim() || 'Umum',
      nominal: parsedNominal,
      keterangan: keterangan.trim()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="animate-modal-in w-full max-w-lg rounded-3xl bg-white p-5 sm:p-7 shadow-2xl my-6 sm:my-8">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {initialData ? 'Ubah Transaksi Dana OSIS' : 'Catat Pemasukan / Pengeluaran OSIS'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Pilihan Jenis Transaksi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jenis Transaksi
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleJenisChange('pemasukan')}
                className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-semibold border transition ${
                  jenis === 'pemasukan'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <TrendingUp className="h-4 w-4" />
                <span>Pemasukan Dana</span>
              </button>
              <button
                type="button"
                onClick={() => handleJenisChange('pengeluaran')}
                className={`flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-semibold border transition ${
                  jenis === 'pengeluaran'
                    ? 'bg-rose-600 text-white border-rose-600 shadow-2xs'
                    : 'bg-[#F8FAFC] text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <TrendingDown className="h-4 w-4" />
                <span>Pengeluaran Dana</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Transaksi
              </label>
              <input
                type="date"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kategori
              </label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
              >
                {kategoriOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nominal (Rupiah)
            </label>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={nominal}
              onChange={(e) => setNominal(e.target.value)}
              placeholder="Contoh: 500000"
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
            {Number(nominal) > 0 && (
              <p className="text-[11px] font-medium text-[#0066FF] mt-1">
                Terbaca: {formatRupiah(nominal)}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Keterangan / Rincian Penggunaan atau Sumber Dana
            </label>
            <textarea
              rows="3"
              required
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Tuliskan rincian pemasukan atau pengeluaran dana..."
              className="w-full rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm focus:border-[#0066FF] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#0066FF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0052CC]"
            >
              Simpan Transaksi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 15. LARAVEL SANCTUM REST API & MYSQL ERD BLUEPRINT MODAL
 * ============================================================================
 */
const ErdBlueprintModal = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const laravelSnippet = `// routes/api.php (Laravel Sanctum REST API - 5 Entitas ERD)
Route::post('/admin/login', [AuthController::class, 'login']);

// Public Endpoints
Route::get('/divisi', [PublicController::class, 'divisi']);   // orderBy('urutan', 'asc')
Route::get('/anggota', [PublicController::class, 'anggota']); // filter divisi_id & jenis_kelamin
Route::get('/berita', [PublicController::class, 'berita']);   // orderBy('tanggal', 'desc')->paginate(4)
Route::get('/galeri', [PublicController::class, 'galeri']);

// Protected Admin CRUD Endpoints (auth:sanctum)
Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::apiResource('divisi', DivisiController::class);
    Route::apiResource('anggota', AnggotaController::class);
    Route::apiResource('berita', BeritaController::class);
    Route::apiResource('galeri', GaleriController::class);
});`;

  const handleCopy = () => {
    const textarea = document.createElement('textarea');
    textarea.value = laravelSnippet;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in w-full max-w-3xl rounded-3xl bg-white p-7 shadow-2xl my-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0066FF]">
              Spesifikasi Teknis Backend
            </span>
            <h3 className="font-display text-xl font-extrabold text-slate-900">
              Struktur Tabel MySQL ERD &amp; Rute Laravel Sanctum
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs">
          <div className="rounded-2xl bg-[#F8FAFC] p-3.5 border border-slate-200/70">
            <p className="font-bold text-slate-900">1. ADMINS</p>
            <p className="text-slate-500 font-mono text-[11px] mt-1">
              id, username, password, created_at, updated_at
            </p>
          </div>
          <div className="rounded-2xl bg-[#F8FAFC] p-3.5 border border-slate-200/70">
            <p className="font-bold text-slate-900">2. DIVISI (1 : N ANGGOTA)</p>
            <p className="text-slate-500 font-mono text-[11px] mt-1">id, nama_divisi, urutan</p>
          </div>
          <div className="rounded-2xl bg-[#F8FAFC] p-3.5 border border-slate-200/70">
            <p className="font-bold text-slate-900">3. ANGGOTA (FK: divisi_id)</p>
            <p className="text-slate-500 font-mono text-[11px] mt-1">
              id, divisi_id, nama, jenis_kelamin (ikhwan/akhwat), foto, visi_misi, created_at,
              updated_at
            </p>
          </div>
          <div className="rounded-2xl bg-[#F8FAFC] p-3.5 border border-slate-200/70">
            <p className="font-bold text-slate-900">4. BERITA &amp; 5. GALERI</p>
            <p className="text-slate-500 font-mono text-[11px] mt-1">
              BERITA(id, judul, isi, gambar, tanggal...) | GALERI(id, judul, foto, keterangan...)
            </p>
          </div>
        </div>

        <div className="relative rounded-2xl bg-slate-950 p-4 text-xs text-slate-200 font-mono overflow-x-auto">
          <button
            type="button"
            onClick={handleCopy}
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3 py-1 text-[11px] font-sans font-semibold text-white hover:bg-[#0066FF] transition"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Code2 className="h-3.5 w-3.5" />}
            <span>{copied ? 'Tersalin' : 'Salin Rute API'}</span>
          </button>
          <pre className="leading-relaxed pt-2">{laravelSnippet}</pre>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 16. MAIN APPLICATION CONTROLLER
 * ============================================================================
 */
export default function App() {
  const [adminsList, setAdminsList] = useState(() =>
    loadTable(STORAGE_KEYS.ADMINS, INITIAL_SEED.admins)
  );
  const [divisiList, setDivisiList] = useState(() =>
    loadTable(STORAGE_KEYS.DIVISI, INITIAL_SEED.divisi)
  );
  const [anggotaList, setAnggotaList] = useState(() =>
    loadTable(STORAGE_KEYS.ANGGOTA, INITIAL_SEED.anggota)
  );
  const [beritaList, setBeritaList] = useState(() =>
    loadTable(STORAGE_KEYS.BERITA, INITIAL_SEED.berita)
  );
  const [galeriList, setGaleriList] = useState(() =>
    loadTable(STORAGE_KEYS.GALERI, INITIAL_SEED.galeri)
  );
  const [berandaMedia, setBerandaMedia] = useState(() =>
    loadTable(STORAGE_KEYS.BERANDA_MEDIA, INITIAL_BERANDA_MEDIA)
  );
  const [pilarList, setPilarList] = useState(() =>
    loadTable(STORAGE_KEYS.PILAR, INITIAL_PILAR)
  );
  const [danaOsisList, setDanaOsisList] = useState(() =>
    loadTable(STORAGE_KEYS.DANA_OSIS, INITIAL_DANA_OSIS)
  );

  const [authSession, setAuthSession] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SANCTUM_TOKEN);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState('beranda');
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedNews, setSelectedNews] = useState(null);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (username, password) => {
    const found = adminsList.find(
      (adm) => adm.username === username && adm.password === password
    );
    if (!found) return false;
    const sessionData = {
      token: `sanctum_token_${Date.now()}`,
      admin: { id: found.id, username: found.username }
    };
    localStorage.setItem(STORAGE_KEYS.SANCTUM_TOKEN, JSON.stringify(sessionData));
    setAuthSession(sessionData);
    navigateTo('admin-dashboard');
    showToast(`Selamat datang kembali, ${found.username}!`);
    return true;
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.SANCTUM_TOKEN);
    setAuthSession(null);
    navigateTo('beranda');
    showToast('Anda telah keluar dari sesi administrator.');
  };

  const handleSaveDivisi = (payload, editId) => {
    try {
      let updated;
      if (editId) {
        updated = divisiList.map((d) => (d.id === editId ? { ...d, ...payload } : d));
        showToast('Data divisi berhasil diperbarui.');
      } else {
        const nextId = divisiList.reduce((max, d) => Math.max(max, Number(d.id)), 0) + 1;
        updated = [...divisiList, { id: nextId, ...payload }];
        showToast('Divisi baru berhasil ditambahkan.');
      }
      saveTable(STORAGE_KEYS.DIVISI, updated);
      setDivisiList(updated);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteDivisi = (id) => {
    const updatedDivisi = divisiList.filter((d) => d.id !== id);
    const updatedAnggota = anggotaList.filter((a) => Number(a.divisi_id) !== Number(id));
    saveTable(STORAGE_KEYS.DIVISI, updatedDivisi);
    saveTable(STORAGE_KEYS.ANGGOTA, updatedAnggota);
    setDivisiList(updatedDivisi);
    setAnggotaList(updatedAnggota);
    showToast('Divisi berhasil dihapus.');
  };

  const handleSaveAnggota = (payload, editId) => {
    try {
      const now = new Date().toISOString();
      let updated;
      if (editId) {
        updated = anggotaList.map((a) =>
          a.id === editId ? { ...a, ...payload, updated_at: now } : a
        );
        showToast('Profil anggota berhasil diperbarui.');
      } else {
        const nextId = anggotaList.reduce((max, a) => Math.max(max, Number(a.id)), 0) + 1;
        updated = [
          ...anggotaList,
          { id: nextId, ...payload, created_at: now, updated_at: now }
        ];
        showToast('Anggota baru berhasil ditambahkan.');
      }
      saveTable(STORAGE_KEYS.ANGGOTA, updated);
      setAnggotaList(updated);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAnggota = (id) => {
    const updated = anggotaList.filter((a) => a.id !== id);
    saveTable(STORAGE_KEYS.ANGGOTA, updated);
    setAnggotaList(updated);
    showToast('Anggota berhasil dihapus.');
  };

  const handleSaveBerita = (payload, editId) => {
    try {
      const now = new Date().toISOString();
      let updated;
      if (editId) {
        updated = beritaList.map((b) =>
          b.id === editId ? { ...b, ...payload, updated_at: now } : b
        );
        showToast('Artikel berita berhasil diperbarui.');
      } else {
        const nextId = beritaList.reduce((max, b) => Math.max(max, Number(b.id)), 0) + 1;
        updated = [
          ...beritaList,
          { id: nextId, ...payload, created_at: now, updated_at: now }
        ];
        showToast('Berita baru berhasil dipublikasikan.');
      }
      saveTable(STORAGE_KEYS.BERITA, updated);
      setBeritaList(updated);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteBerita = (id) => {
    const updated = beritaList.filter((b) => b.id !== id);
    saveTable(STORAGE_KEYS.BERITA, updated);
    setBeritaList(updated);
    showToast('Berita berhasil dihapus.');
  };

  const handleSaveGaleri = (payload, editId) => {
    try {
      const now = new Date().toISOString();
      let updated;
      if (editId) {
        updated = galeriList.map((g) =>
          g.id === editId ? { ...g, ...payload, updated_at: now } : g
        );
        showToast('Item galeri berhasil diperbarui.');
      } else {
        const nextId = galeriList.reduce((max, g) => Math.max(max, Number(g.id)), 0) + 1;
        updated = [
          { id: nextId, ...payload, created_at: now, updated_at: now },
          ...galeriList
        ];
        showToast('Foto galeri baru berhasil diunggah.');
      }
      saveTable(STORAGE_KEYS.GALERI, updated);
      setGaleriList(updated);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteGaleri = (id) => {
    const updated = galeriList.filter((g) => g.id !== id);
    saveTable(STORAGE_KEYS.GALERI, updated);
    setGaleriList(updated);
    showToast('Foto galeri berhasil dihapus.');
  };

  const handleApplyBerandaFoto = (posisi, fotoUrl) => {
    try {
      const updated = {
        ...berandaMedia,
        heroFoto: posisi === 'hero' ? fotoUrl : berandaMedia.heroFoto,
        bannerFoto: posisi === 'banner' ? fotoUrl : berandaMedia.bannerFoto
      };
      saveTable(STORAGE_KEYS.BERANDA_MEDIA, updated);
      setBerandaMedia(updated);
      showToast(
        posisi === 'hero'
          ? 'Foto Utama Hero Beranda berhasil diganti!'
          : 'Foto Banner Pengenalan berhasil diganti!'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveBerandaMediaItem = (payload, editId) => {
    try {
      const now = new Date().toISOString();
      const existingItems = berandaMedia.items || [];
      let updatedItems;
      if (editId) {
        updatedItems = existingItems.map((it) =>
          it.id === editId
            ? {
                ...it,
                judul: payload.judul,
                posisi: payload.posisi,
                foto: payload.foto,
                updated_at: now
              }
            : it
        );
      } else {
        const nextId = existingItems.reduce((max, it) => Math.max(max, Number(it.id)), 0) + 1;
        updatedItems = [
          {
            id: nextId,
            judul: payload.judul,
            posisi: payload.posisi,
            foto: payload.foto,
            updated_at: now
          },
          ...existingItems
        ];
      }

      const updatedMedia = {
        ...berandaMedia,
        heroFoto:
          payload.applyNow && payload.posisi === 'hero' ? payload.foto : berandaMedia.heroFoto,
        bannerFoto:
          payload.applyNow && payload.posisi === 'banner'
            ? payload.foto
            : berandaMedia.bannerFoto,
        items: updatedItems
      };

      saveTable(STORAGE_KEYS.BERANDA_MEDIA, updatedMedia);
      setBerandaMedia(updatedMedia);
      showToast(
        payload.applyNow
          ? 'Foto Beranda berhasil disimpan dan langsung diterapkan!'
          : 'Foto berhasil disimpan ke koleksi Beranda.'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteBerandaMediaItem = (id) => {
    const existingItems = berandaMedia.items || [];
    const target = existingItems.find((it) => it.id === id);
    const remaining = existingItems.filter((it) => it.id !== id);
    const updatedMedia = {
      ...berandaMedia,
      heroFoto:
        target && berandaMedia.heroFoto === target.foto
          ? INITIAL_BERANDA_MEDIA.heroFoto
          : berandaMedia.heroFoto,
      bannerFoto:
        target && berandaMedia.bannerFoto === target.foto
          ? INITIAL_BERANDA_MEDIA.bannerFoto
          : berandaMedia.bannerFoto,
      items: remaining
    };
    saveTable(STORAGE_KEYS.BERANDA_MEDIA, updatedMedia);
    setBerandaMedia(updatedMedia);
    showToast('Item foto beranda berhasil dihapus.');
  };

  const handleSavePilar = (payload, editId) => {
    try {
      let updated;
      if (editId) {
        updated = pilarList.map((p) => (p.id === editId ? { ...p, ...payload } : p));
        showToast('Pilar organisasi berhasil diperbarui.');
      } else {
        const nextId = pilarList.reduce((max, p) => Math.max(max, Number(p.id)), 0) + 1;
        updated = [...pilarList, { id: nextId, ...payload }];
        showToast('Pilar organisasi baru berhasil ditambahkan.');
      }
      saveTable(STORAGE_KEYS.PILAR, updated);
      setPilarList(updated);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeletePilar = (id) => {
    const updated = pilarList.filter((p) => p.id !== id);
    saveTable(STORAGE_KEYS.PILAR, updated);
    setPilarList(updated);
    showToast('Pilar organisasi berhasil dihapus.');
  };

  const handleSaveDanaOsis = (payload, editId) => {
    try {
      const now = new Date().toISOString();
      let updated;
      if (editId) {
        updated = danaOsisList.map((item) =>
          item.id === editId ? { ...item, ...payload, updated_at: now } : item
        );
        showToast('Catatan transaksi dana OSIS berhasil diperbarui.');
      } else {
        const nextId =
          danaOsisList.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
        updated = [
          { id: nextId, ...payload, created_at: now, updated_at: now },
          ...danaOsisList
        ];
        showToast('Transaksi dana OSIS baru berhasil dicatat.');
      }
      saveTable(STORAGE_KEYS.DANA_OSIS, updated);
      setDanaOsisList(updated);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteDanaOsis = (id) => {
    const updated = danaOsisList.filter((item) => item.id !== id);
    saveTable(STORAGE_KEYS.DANA_OSIS, updated);
    setDanaOsisList(updated);
    showToast('Catatan transaksi dana OSIS berhasil dihapus.');
  };

  const handleResetSeedData = () => {
    saveTable(STORAGE_KEYS.ADMINS, INITIAL_SEED.admins);
    saveTable(STORAGE_KEYS.DIVISI, INITIAL_SEED.divisi);
    saveTable(STORAGE_KEYS.ANGGOTA, INITIAL_SEED.anggota);
    saveTable(STORAGE_KEYS.BERITA, INITIAL_SEED.berita);
    saveTable(STORAGE_KEYS.GALERI, INITIAL_SEED.galeri);
    saveTable(STORAGE_KEYS.BERANDA_MEDIA, INITIAL_BERANDA_MEDIA);
    saveTable(STORAGE_KEYS.PILAR, INITIAL_PILAR);
    saveTable(STORAGE_KEYS.DANA_OSIS, INITIAL_DANA_OSIS);
    setAdminsList(INITIAL_SEED.admins);
    setDivisiList(INITIAL_SEED.divisi);
    setAnggotaList(INITIAL_SEED.anggota);
    setBeritaList(INITIAL_SEED.berita);
    setGaleriList(INITIAL_SEED.galeri);
    setBerandaMedia(INITIAL_BERANDA_MEDIA);
    setPilarList(INITIAL_PILAR);
    setDanaOsisList(INITIAL_DANA_OSIS);
    showToast('Seluruh data berhasil dikembalikan ke kondisi awal.');
  };

  const renderCurrentView = () => {
    if (activePage === 'admin-login') {
      if (authSession) {
        setActivePage('admin-dashboard');
        return null;
      }
      return <AdminLoginView onLogin={handleLogin} onBackPublic={() => navigateTo('beranda')} />;
    }

    if (activePage === 'admin-dashboard') {
      if (!authSession) {
        return <AdminLoginView onLogin={handleLogin} onBackPublic={() => navigateTo('beranda')} />;
      }
      return (
        <AdminDashboardView
          currentAdmin={authSession.admin}
          divisiList={divisiList}
          anggotaList={anggotaList}
          beritaList={beritaList}
          galeriList={galeriList}
          berandaMedia={berandaMedia}
          pilarList={pilarList}
          danaOsisList={danaOsisList}
          onSaveDivisi={handleSaveDivisi}
          onDeleteDivisi={handleDeleteDivisi}
          onSaveAnggota={handleSaveAnggota}
          onDeleteAnggota={handleDeleteAnggota}
          onSaveBerita={handleSaveBerita}
          onDeleteBerita={handleDeleteBerita}
          onSaveGaleri={handleSaveGaleri}
          onDeleteGaleri={handleDeleteGaleri}
          onSaveBerandaMediaItem={handleSaveBerandaMediaItem}
          onDeleteBerandaMediaItem={handleDeleteBerandaMediaItem}
          onApplyBerandaFoto={handleApplyBerandaFoto}
          onSavePilar={handleSavePilar}
          onDeletePilar={handleDeletePilar}
          onSaveDanaOsis={handleSaveDanaOsis}
          onDeleteDanaOsis={handleDeleteDanaOsis}
          onResetSeedData={handleResetSeedData}
          onLogout={handleLogout}
          onGoPublic={() => navigateTo('beranda')}
          showToast={showToast}
        />
      );
    }

    return (
      <div className="min-h-screen flex flex-col bg-white">
        <PublicNavbar
          activePage={activePage}
          onNavigate={navigateTo}
          isAuthenticated={Boolean(authSession)}
          divisiList={divisiList}
          anggotaList={anggotaList}
          beritaList={beritaList}
          onSelectMember={(m) => setSelectedMember(m)}
          onSelectNews={(article) => {
            setSelectedNews(article);
            navigateTo('berita-detail');
          }}
        />

        <main className="flex-1">
          {activePage === 'beranda' && (
            <BerandaView
              divisiList={divisiList}
              anggotaList={anggotaList}
              beritaList={beritaList}
              galeriList={galeriList}
              berandaMedia={berandaMedia}
              pilarList={pilarList}
              onNavigate={navigateTo}
              onSelectMember={(m) => setSelectedMember(m)}
              onSelectNews={(article) => {
                setSelectedNews(article);
                navigateTo('berita-detail');
              }}
              onOpenLightbox={(photo) => setLightboxPhoto(photo)}
            />
          )}

          {activePage === 'divisi' && (
            <DivisiView
              divisiList={divisiList}
              anggotaList={anggotaList}
              onSelectMember={(m) => setSelectedMember(m)}
            />
          )}

          {activePage === 'anggota' && (
            <AnggotaView
              divisiList={divisiList}
              anggotaList={anggotaList}
              onSelectMember={(m) => setSelectedMember(m)}
            />
          )}

          {activePage === 'berita' && (
            <BeritaView
              beritaList={beritaList}
              onSelectNews={(article) => {
                setSelectedNews(article);
                navigateTo('berita-detail');
              }}
            />
          )}

          {activePage === 'berita-detail' && (
            <BeritaDetailView
              article={selectedNews || beritaList[0]}
              allBerita={beritaList}
              onBack={() => navigateTo('berita')}
              onSelectNews={(article) => {
                setSelectedNews(article);
                navigateTo('berita-detail');
              }}
            />
          )}

          {activePage === 'galeri' && (
            <GaleriView
              galeriList={galeriList}
              onOpenLightbox={(photo) => setLightboxPhoto(photo)}
            />
          )}
        </main>

        <PublicFooter onNavigate={navigateTo} isAuthenticated={Boolean(authSession)} />
      </div>
    );
  };

  return (
    <>
      <GlobalStyles />
      {renderCurrentView()}

      <MemberDetailModal
        member={selectedMember}
        divisiList={divisiList}
        onClose={() => setSelectedMember(null)}
      />

      <GaleriLightboxModal
        activePhoto={lightboxPhoto}
        galeriList={galeriList}
        onClose={() => setLightboxPhoto(null)}
        onSelectPhoto={(p) => setLightboxPhoto(p)}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-modal-in">
          <div
            className={`flex items-center gap-2.5 rounded-full px-5 py-3 text-xs font-semibold text-white shadow-xl ${
              toast.type === 'error' ? 'bg-red-600' : 'bg-slate-900'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-200" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#0066FF]" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </>
  );
}