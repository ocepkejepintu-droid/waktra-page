import { useSyncExternalStore } from 'react'
import { useMessage } from './message'

// The message last handed to WhatsApp. It lives outside React so the form and the floating pill read one value.
let last = ''
const subs = new Set<() => void>()
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => {
    subs.delete(f)
  }
}

export const markSent = (text: string) => {
  last = text
  subs.forEach((f) => f())
}

/** True while the message on screen is the one that was sent. Any change to it, a new language included, makes it false again. */
export const useSent = () => useSyncExternalStore(subscribe, () => last) === useMessage().text
