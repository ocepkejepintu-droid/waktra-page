// Isi halaman Swararaba, dalam bahasa Indonesia dan Inggris.
//
// Aturan isi (dari Ibu Wahyu):
// - Urutan alat (Ibu, Dec 12): buku audio dulu, dipakai bersamaan dengan buku raba; lalu papan peraga logam, keping notasi 3D.
// - Jadwal pelatihan tidak disebutkan (Ibu, Dec 12): pelatihan rutin sesuai kebutuhan dan permintaan, waktunya belum ditetapkan.
// - Papan disebut "papan peraga logam", bukan papan magnetik; yang bermagnet adalah keping 3D.
// - Guru musik tunanetra adalah guru Sanggar Sunar Sanggita (didirikan Pak Wiguna), bukan di bawah Lima Nada;
//   kolaborasinya untuk pelatihan.
// - Swararaba adalah satu alternatif akses notasi balok bagi tunanetra, menghargai cara sebelumnya
//   (Braille, audio). Jangan membandingkan atau merendahkan lembaga lain.
// - Jangan menambah tanggal, angka, kutipan, atau kesaksian yang belum dipastikan Ibu.
//
// Foto: taruh berkas di folder ini, import di bawah, lalu isi `src` pada blok foto (id dan en).
import type { ProgramCopy } from './types'
// Logo hijau-emas (pilihan Ibu Wahyu, Dec 12), dari berkas Logo Swararaba hijau-emas di kanal swararaba. Hijaunya gelap, jadi logo diletakkan di atas panel terang.
import logo from './logo-swararaba-hijau-emas.webp'

export const SWARARABA: ProgramCopy = {
  id: {
    title: 'Swararaba · Lima Nada',
    back: 'Halaman utama Lima Nada',
    hero: {
      label: 'Program Yayasan Pendidikan Musik Lima Nada',
      title: 'Membaca notasi balok lewat rabaan dan pendengaran.',
      lead: 'Swararaba adalah sistem literasi musik yang disusun oleh R. Wahyu Panca Wati melalui Lima Nada, agar guru musik tunanetra bisa membaca notasi balok dan mengajarkannya kembali kepada murid awas (murid yang dapat melihat).',
      logo: { panel: true, src: logo, alt: 'Logo Swararaba: not musik yang tersusun dari titik-titik raba, dengan tulisan Swararaba, Sistem Literasi Musik.' },
    },
    blocks: [
      {
        kind: 'text', ground: 'day', label: 'Tentang Swararaba', title: 'Satu jalan lain menuju notasi yang sama.',
        paras: [
          'Sudah ada cara lain bagi tunanetra untuk mengakses musik, seperti notasi musik Braille dan pembelajaran lewat audio. Tujuannya sama. Swararaba hadir sebagai satu alternatif, lahir dari waktu, gagasan, dan kebutuhan yang berbeda.',
          'Di Swararaba, bentuk notasi balok dapat diraba dan bunyinya dapat didengar, sehingga guru tunanetra mengenal notasi yang sama dengan yang dibaca murid-muridnya.',
        ],
      },
      {
        kind: 'cards', ground: 'day', label: 'Alat peraga', title: 'Empat alat peraga, dipakai bersama sebagai satu sistem.',
        lead: 'Keempatnya lahir dari riset dan uji coba. Dalam pelatihan, keempatnya tidak dipakai terpisah, melainkan saling melengkapi.',
        items: [
          { t: 'Buku audio', p: 'Penjelasan lewat suara yang menuntun setiap langkah belajar. Buku audio dipakai bersamaan dengan buku raba.' },
          { t: 'Buku raba', p: 'Simbol notasi balok yang timbul dan dapat dikenali lewat ujung jari, sambil mendengarkan buku audio.' },
          { t: 'Papan peraga logam', p: 'Papan logam bergaris paranada, tempat notasi disusun selama belajar.' },
          { t: 'Keping notasi 3D', p: 'Simbol notasi hasil cetak 3D dengan magnet di dalamnya, sehingga menempel di papan peraga logam dan dapat dipindah-pindah.' },
        ],
      },
      {
        kind: 'note', ground: 'day', label: 'Notasi angka', title: 'Kini juga sedang disiapkan untuk notasi angka.',
        p: 'Sistem yang sama sedang dikembangkan untuk notasi angka: buku raba, papan peraga logam, dan keping angka 3D, beserta naskah penjelasannya.',
      },
      {
        kind: 'text', ground: 'night', label: 'Awal mula dan kolaborasi', title: 'Berawal dari permintaan para guru.',
        paras: [
          'Pak Wiguna, pendiri Sanggar Sunar Sanggita, meminta Ibu Wahyu mengajarkan notasi balok kepada dirinya dan para guru di sanggarnya. Para guru tunanetra itu mengajar murid-murid yang dapat melihat, sehingga mereka perlu membaca notasi yang sama.',
          'Para guru musik tunanetra tersebut adalah guru di Sanggar Sunar Sanggita. Lima Nada bekerja sama dengan sanggar ini untuk pelatihan Swararaba.',
        ],
      },
      {
        kind: 'text', ground: 'night', label: 'Pelatihan', title: 'Pelatihan sesuai kebutuhan.',
        paras: [
          'Pelatihan Swararaba dilakukan secara rutin, sesuai kebutuhan dan permintaan, sehingga waktunya belum ditetapkan.',
          'Pelatihan membaca notasi balok dan notasi angka diberikan kepada guru musik tunanetra Sanggar Sunar Sanggita. Ke depan, pelatihan juga akan terbuka untuk umum secara daring, dan tidak hanya bagi tunanetra. Makin banyak orang yang memahami Swararaba, makin banyak yang bisa mendampingi pelajar tunanetra.',
          'Swararaba juga menjadi bagian dari riset doktoral di Institut Seni Indonesia (ISI) Bali.',
        ],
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
      label: 'Dukung Swararaba',
      title: 'Bantu alat peraga dan pelatihan Swararaba menjangkau lebih banyak guru.',
      lead: 'Dukungan Anda diarahkan ke program Swararaba dan dicatat atas nama Yayasan Pendidikan Musik Lima Nada.',
      cta: 'Dukung Swararaba',
      wa: 'Tanya tentang Swararaba lewat WhatsApp',
      waMsg: 'Halo Lima Nada, saya ingin bertanya tentang Swararaba.',
      purpose: 'swararaba',
    },
  },
  en: {
    title: 'Swararaba · Lima Nada',
    back: 'Lima Nada home page',
    hero: {
      label: 'A programme of Yayasan Pendidikan Musik Lima Nada',
      title: 'Reading staff notation through touch and hearing.',
      lead: 'Swararaba is a music literacy system developed by R. Wahyu Panca Wati through Lima Nada, so that blind music teachers can read staff notation and teach it to sighted students.',
      logo: { panel: true, src: logo, alt: 'Swararaba logo: a musical note made of tactile dots, with the words Swararaba, Sistem Literasi Musik.' },
    },
    blocks: [
      {
        kind: 'text', ground: 'day', label: 'About Swararaba', title: 'Another path to the same notation.',
        paras: [
          'Blind musicians already have other ways into music, such as Braille music notation and learning by ear. The aim is the same. Swararaba is one more alternative, shaped by a different time, different ideas and different needs.',
          'In Swararaba, the shapes of staff notation can be felt and their sounds can be heard, so blind teachers come to know the same notation their students read.',
        ],
      },
      {
        kind: 'cards', ground: 'day', label: 'Teaching tools', title: 'Four teaching tools, used together as one system.',
        lead: 'All four came out of research and trial. In training they are not used on their own; each one completes the others.',
        items: [
          { t: 'Audio book', p: 'Spoken explanation that guides each step of learning. The audio book is used together with the tactile book.' },
          { t: 'Tactile book', p: 'Raised staff notation symbols that can be recognised with the fingertips, while listening to the audio book.' },
          { t: 'Metal display board', p: 'A metal board with staff lines, where notation is laid out while learning.' },
          { t: '3D notation pieces', p: '3D-printed notation symbols with magnets inside, so they hold to the metal board and can be moved around.' },
        ],
      },
      {
        kind: 'note', ground: 'day', label: 'Number notation', title: 'Now also being prepared for number notation.',
        p: 'The same system is being developed for number notation (notasi angka): a tactile book, a metal display board and 3D number pieces, with their explanation script.',
      },
      {
        kind: 'text', ground: 'night', label: 'Beginnings and collaboration', title: 'It began with a request from teachers.',
        paras: [
          'Pak Wiguna, founder of Sanggar Sunar Sanggita, asked Ibu Wahyu to teach staff notation to him and to the teachers at his studio. These blind teachers teach sighted students, so they need to read the same notation.',
          'The blind music teachers are teachers at Sanggar Sunar Sanggita. Lima Nada works with the studio on Swararaba training.',
        ],
      },
      {
        kind: 'text', ground: 'night', label: 'Training', title: 'Training when it is needed.',
        paras: [
          'Swararaba training is held regularly, according to need and request, so no dates are set yet.',
          'Training in reading staff notation and number notation is given to the blind music teachers of Sanggar Sunar Sanggita. Later, training will also be open to the public online, and not only for blind people. The more people understand Swararaba, the more people can support blind learners.',
          'Swararaba is also part of doctoral research at the Indonesian Institute of the Arts (ISI) Bali.',
        ],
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
      label: 'Support Swararaba',
      title: 'Help Swararaba teaching tools and training reach more teachers.',
      lead: 'Your support goes to the Swararaba programme and is recorded under Yayasan Pendidikan Musik Lima Nada.',
      cta: 'Support Swararaba',
      wa: 'Ask about Swararaba on WhatsApp',
      waMsg: 'Hello Lima Nada, I would like to ask about Swararaba.',
      purpose: 'swararaba',
    },
  },
}
