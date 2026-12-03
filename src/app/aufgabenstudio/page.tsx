import type { Metadata } from 'next'
import 'katex/dist/katex.min.css'
import { studioCatalog } from '@/studio/catalog'
import { studioMailAddress } from '@/studio/mail-draft'
import { studioAccessCode, studioSettings } from '@/studio/server'
import { StudioWorkspace } from './StudioWorkspace'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Aufgabenstudio | Gisela',
  robots: { index: false, follow: false },
}

export default function StudioPage() {
  return (
    <StudioWorkspace
      schools={studioCatalog}
      configured={!!studioSettings()}
      mailConfigured={
        !!(
          studioAccessCode() &&
          studioMailAddress(process.env.GISELA_STUDIO_MAIL_TO)
        )
      }
    />
  )
}
