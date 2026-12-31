'use client'

import { publicLinks } from '@/data/navigation'
import PublicNavbar from './PublicNavbar'

export default function Navbar({ lightAtTop = false }: { lightAtTop?: boolean }) {
  return (
    <PublicNavbar
      cta={publicLinks.contact}
      lightAtTop={lightAtTop}
    />
  )
}
