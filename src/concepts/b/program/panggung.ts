// Isi halaman Panggung Pertunjukan (pilar Panggung Ekspresi), dalam bahasa Indonesia dan Inggris.
// Semua acara dan tempat di sini berasal dari profil yayasan dan dari src/content.ts. Jangan menambah
// acara, tanggal, atau nama yang belum dipastikan Ibu Wahyu.
//
// Foto: taruh berkas di folder ini, import di bawah, lalu isi `src` pada blok foto (id dan en).
import type { ProgramCopy } from './types'

const OWN_EVENTS = ['Waktra Single Release Program', 'Lomba Menyanyi & Paduan Suara Inklusi', 'World Autism Awareness', 'Waktra Serenade', 'Pentas Seni Disabilitas Berani Tampil']

export const PANGGUNG: ProgramCopy = {
  id: {
    title: 'Panggung Pertunjukan · Lima Nada',
    back: 'Halaman utama Lima Nada',
    hero: {
      label: 'Pilar Panggung Ekspresi · Yayasan Pendidikan Musik Lima Nada',
      title: 'Panggung tempat murid kami tampil bersama.',
      lead: 'Di Lima Nada, penyandang disabilitas dan non-disabilitas tidak hanya belajar musik bersama. Mereka juga tampil bersama di atas panggung, di depan penonton.',
    },
    blocks: [
      {
        kind: 'text', ground: 'day', label: 'Panggung Ekspresi', title: 'Tim acara kami sendiri.',
        paras: [
          'Lima Nada punya tim penyelenggara acara sendiri. Kami mengadakan acara mandiri, dan murid kami juga tampil mengisi berbagai hari peringatan.',
          'Murid kami sudah tampil di Living World Denpasar dan Trans Studio Mall Bali.',
        ],
      },
      { kind: 'names', ground: 'day', label: 'Acara mandiri', title: 'Acara yang kami selenggarakan.', items: OWN_EVENTS },
      {
        kind: 'names', ground: 'day', label: 'Hari peringatan', title: 'Murid kami tampil mengisi peringatan.',
        items: ['Hari Disabilitas Nasional', 'Hari Disabilitas Internasional', 'Hari Autis Internasional', 'Hari Anak Nasional', 'HUT Kota Denpasar'],
      },
      {
        kind: 'photos', ground: 'day', label: 'Dokumentasi', empty: 'Ruang foto',
        items: [
          { alt: '', caption: 'Foto 1 menyusul' },
          { alt: '', caption: 'Foto 2 menyusul' },
        ],
      },
    ],
    support: {
      label: 'Dukung Panggung & Rekaman',
      title: 'Bantu lebih banyak murid naik panggung.',
      lead: 'Dukungan Anda dipakai untuk pentas inklusi dan rekaman lagu karya murid, dan dicatat atas nama Yayasan Pendidikan Musik Lima Nada.',
      cta: 'Dukung Panggung & Rekaman',
      wa: 'Tanya tentang pentas Lima Nada lewat WhatsApp',
      waMsg: 'Halo Lima Nada, saya ingin bertanya tentang pentas dan panggung Lima Nada.',
      purpose: 'panggung',
    },
  },
  en: {
    title: 'Performance Stage · Lima Nada',
    back: 'Lima Nada home page',
    hero: {
      label: 'Expressive Stage pillar · Yayasan Pendidikan Musik Lima Nada',
      title: 'A stage where our students perform together.',
      lead: 'At Lima Nada, people with and without disabilities do not only learn music together. They also perform together on stage, in front of an audience.',
    },
    blocks: [
      {
        kind: 'text', ground: 'day', label: 'Expressive Stage', title: 'Our own events team.',
        paras: [
          'Lima Nada has its own events team. We hold our own events, and our students also perform at commemorative days.',
          'Our students have performed at Living World Denpasar and Trans Studio Mall Bali.',
        ],
      },
      { kind: 'names', ground: 'day', label: 'Our own events', title: 'Events we organise.', items: OWN_EVENTS },
      {
        kind: 'names', ground: 'day', label: 'Commemorative days', title: 'Our students perform at commemorations.',
        items: ['National Day of Persons with Disabilities', 'International Day of Persons with Disabilities', 'World Autism Day', 'National Children’s Day', 'Denpasar City Anniversary'],
      },
      {
        kind: 'photos', ground: 'day', label: 'Documentation', empty: 'Photo space',
        items: [
          { alt: '', caption: 'Photo 1 coming soon' },
          { alt: '', caption: 'Photo 2 coming soon' },
        ],
      },
    ],
    support: {
      label: 'Support Stage & Recording',
      title: 'Help more students step on stage.',
      lead: 'Your support goes to inclusive performances and recordings of songs written by students, and is recorded under Yayasan Pendidikan Musik Lima Nada.',
      cta: 'Support Stage & Recording',
      wa: 'Ask about Lima Nada performances on WhatsApp',
      waMsg: 'Hello Lima Nada, I would like to ask about Lima Nada performances.',
      purpose: 'panggung',
    },
  },
}
