import { WA_NUMBER } from '@/content'
import { useLang } from '@/shared/i18n'
import { fmt, useGive } from '@/shared/give'

const FOUNDATION = 'Yayasan Pendidikan Musik Lima Nada'

/** The WhatsApp message this page writes for the donor, and the link that opens it. */
export function useMessage() {
  const { t, lang } = useLang()
  const g = useGive()
  const p = t.purposeMsg[g.purpose]
  const kakak = g.purpose === 'kakakasuh'
  const name = g.name.trim()
  // Step 3 asks for the amount before a "transferred" message can be sent; until then the sentence leaves it out.
  const amt = g.amount ? 'Rp ' + fmt(g.amount, lang) : ''

  let text: string
  if (lang === 'en') {
    const want = kakak ? 'I would like to become a Kakak Asuh for one student' : 'I would like to support ' + p
    text = 'Hello Lima Nada. '
    if (g.paid) text += `I have transferred ${amt && amt + ' '}to the Bank Mandiri account of ${FOUNDATION} as my ${g.monthly ? 'monthly' : 'one-time'} support for ${p}. Proof of transfer is attached. Could you please send the official receipt? Thank you.`
    else text += (amt ? `${want}, giving ${amt} ${g.monthly ? 'each month' : 'as a one-time gift'}.` : `${want}${kakak ? '' : g.monthly ? ' every month' : ' with a one-time gift'} and would like to discuss the amount first.`) + ' Could you tell me the next steps? Thank you.'
  } else {
    // The Kakak Asuh purpose already starts with a verb ("menjadi Kakak Asuh ...").
    const want = kakak ? 'Saya ingin ' + p : 'Saya ingin mendukung ' + p
    text = 'Halo Lima Nada. '
    if (g.paid) text += `Saya sudah transfer ${amt && amt + ' '}ke rekening Mandiri ${FOUNDATION} sebagai dukungan ${g.monthly ? 'bulanan' : 'satu kali'} untuk ${p}. Bukti transfer saya lampirkan. Mohon dikirimkan tanda terimanya. Terima kasih.`
    else text += (amt ? `${want}, dengan dukungan ${amt} ${g.monthly ? 'setiap bulan' : 'satu kali'}.` : `${want}${kakak ? '' : g.monthly ? ' setiap bulan' : ' satu kali'} dan ingin berdiskusi dulu soal nominalnya.`) + ' Mohon info langkah selanjutnya. Terima kasih.'
  }
  // The name signs the message, the way a person would write it.
  if (name) text += '\n\n' + name
  return { text, href: 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text) }
}
