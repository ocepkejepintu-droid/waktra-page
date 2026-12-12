// Isi halaman Komunitas (pilar Komunitas Peduli), dalam bahasa Indonesia dan Inggris.
// Semua isi di sini berasal dari profil yayasan dan dari src/content.ts. Jangan menambah nama komunitas,
// orang, atau acara yang belum dipastikan Ibu Wahyu.
//
// Foto: taruh berkas di folder ini, import di bawah, lalu isi `src` pada blok foto (id dan en).
import { COPY } from '@/content'
import type { ProgramCopy } from './types'

export const KOMUNITAS: ProgramCopy = {
  id: {
    title: 'Komunitas · Lima Nada',
    back: 'Halaman utama Lima Nada',
    hero: {
      label: 'Pilar Komunitas Peduli · Yayasan Pendidikan Musik Lima Nada',
      title: 'Musik yang menyatukan komunitas.',
      lead: 'Lewat paduan suara, relawan, beasiswa, dan pendampingan orang tua, Lima Nada membangun komunitas yang mendukung penyandang disabilitas untuk bermusik.',
    },
    blocks: [
      {
        kind: 'cards', ground: 'day', label: 'Komunitas Peduli', title: 'Empat cara kami membangun komunitas.',
        items: [
          { t: 'Bali Choir', p: 'Paduan suara inklusif, yang juga mementaskan drama musikal.' },
          { t: 'Pendampingan orang tua', p: 'Edukasi dan pendampingan bagi orang tua anak berkebutuhan khusus, bersama FORKESI Bali dan pakar internasional.' },
          { t: 'Beasiswa musik', p: 'Beasiswa kursus musik bagi 15 anak disabilitas berbakat dari keluarga kurang mampu.' },
          { t: 'Relawan pembina musik', p: 'Relawan mendampingi pembelajaran vokal, paduan suara, dan musik di 8 instansi dan komunitas.' },
        ],
      },
      { kind: 'names', ground: 'day', label: COPY.id.proof.groupsTitle, title: 'Instansi dan komunitas yang kami dampingi.', items: COPY.id.proof.groups },
      {
        kind: 'photos', ground: 'day', label: 'Dokumentasi', empty: 'Ruang foto',
        items: [
          { alt: '', caption: 'Foto 1 menyusul' },
          { alt: '', caption: 'Foto 2 menyusul' },
        ],
      },
    ],
    support: {
      label: 'Dukung Lima Nada',
      title: 'Bantu komunitas ini terus tumbuh.',
      lead: 'Dukungan tanpa tujuan khusus dipakai untuk kebutuhan yayasan yang paling mendesak, dan dicatat atas nama Yayasan Pendidikan Musik Lima Nada.',
      cta: 'Dukung Lima Nada',
      wa: 'Tanya tentang komunitas Lima Nada lewat WhatsApp',
      waMsg: 'Halo Lima Nada, saya ingin bertanya tentang komunitas Lima Nada.',
      purpose: 'umum',
    },
  },
  en: {
    title: 'Community · Lima Nada',
    back: 'Lima Nada home page',
    hero: {
      label: 'Caring Community pillar · Yayasan Pendidikan Musik Lima Nada',
      title: 'Music that brings a community together.',
      lead: 'Through choir, volunteers, scholarships and support for parents, Lima Nada builds a community that helps people with disabilities make music.',
    },
    blocks: [
      {
        kind: 'cards', ground: 'day', label: 'Caring Community', title: 'Four ways we build community.',
        items: [
          { t: 'Bali Choir', p: 'An inclusive choir that also stages musical drama.' },
          { t: 'Support for parents', p: 'Education and support for parents of children with special needs, together with FORKESI Bali and international experts.' },
          { t: 'Music scholarships', p: 'Music lesson scholarships for 15 talented children with disabilities from low-income families.' },
          { t: 'Volunteer music coaches', p: 'Volunteers coach voice, choir and music at 8 institutions and communities.' },
        ],
      },
      { kind: 'names', ground: 'day', label: COPY.en.proof.groupsTitle, title: 'Institutions and communities we coach.', items: COPY.en.proof.groups },
      {
        kind: 'photos', ground: 'day', label: 'Documentation', empty: 'Photo space',
        items: [
          { alt: '', caption: 'Photo 1 coming soon' },
          { alt: '', caption: 'Photo 2 coming soon' },
        ],
      },
    ],
    support: {
      label: 'Support Lima Nada',
      title: 'Help this community keep growing.',
      lead: "Support without a set purpose goes to the foundation's most urgent needs, and is recorded under Yayasan Pendidikan Musik Lima Nada.",
      cta: 'Support Lima Nada',
      wa: 'Ask about the Lima Nada community on WhatsApp',
      waMsg: 'Hello Lima Nada, I would like to ask about the Lima Nada community.',
      purpose: 'umum',
    },
  },
}
