import { studioMailAddress } from '@/studio/mail-draft'
import { matchesAccessCode, studioAccessCode } from '@/studio/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const json = (
  body: { error: string } | { recipient: string },
  status: number,
) =>
  Response.json(body, {
    status,
    headers: { 'cache-control': 'private, no-store' },
  })

export function GET(request: Request) {
  const accessCode = studioAccessCode()
  const recipient = studioMailAddress(process.env.GISELA_STUDIO_MAIL_TO)
  if (!accessCode || !recipient)
    return json(
      { error: 'Der Outlook-Entwurf ist noch nicht eingerichtet.' },
      503,
    )
  if (
    !matchesAccessCode(
      request.headers.get('x-gisela-studio-access') ?? '',
      accessCode,
    )
  )
    return json({ error: 'Der Studio-Zugangscode fehlt oder ist falsch.' }, 401)
  return json({ recipient }, 200)
}
