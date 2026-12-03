import { parseStudioId } from './draft'

export const MAX_STUDIO_SENDER_LENGTH = 100
export const MAX_STUDIO_MESSAGE_LENGTH = 1200

export function studioMailAddress(value: unknown) {
  if (typeof value !== 'string') return null
  const address = value.trim()
  return address.length <= 254 &&
    /^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(
      address,
    )
    ? address
    : null
}

function mimeBase64(text: string) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192))
  }
  return (
    btoa(binary)
      .match(/.{1,76}/g)
      ?.join('\r\n') ?? ''
  )
}

export function createStudioMailDraft({
  recipient,
  sender,
  message,
  title,
  file,
}: {
  recipient: string
  sender: string
  message: string
  title: string
  file: { filename: string; source: string }
}) {
  const address = studioMailAddress(recipient)
  const id = file.filename.endsWith('.tsx')
    ? parseStudioId(file.filename.slice(0, -4))
    : null
  const name = sender.trim()
  const note = message.trim()
  if (
    !address ||
    id === null ||
    !name ||
    /[\r\n]/.test(name) ||
    name.length > MAX_STUDIO_SENDER_LENGTH ||
    !note ||
    note.length > MAX_STUDIO_MESSAGE_LENGTH
  ) {
    throw new Error('Der E-Mail-Entwurf enthält ungültige Angaben.')
  }
  const subject = `Gisela-Aufgabenstudio: Aufgabe ${id}`
  const body = [
    `Eingereicht von: ${name}`,
    `Aufgabe ${id}: ${title}`,
    '',
    note,
  ].join('\n')
  const unique = crypto.randomUUID()
  const boundary = `gisela-${unique}`
  const source = [
    'X-Unsent: 1',
    `To: ${address}`,
    `Subject: ${subject}`,
    `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
    `Message-ID: <${unique}@aufgabenstudio.invalid>`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    mimeBase64(body.replace(/\r\n?|\n/g, '\r\n')),
    `--${boundary}`,
    `Content-Type: application/octet-stream; name="${file.filename}"`,
    'Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; filename="${file.filename}"`,
    '',
    mimeBase64(file.source),
    `--${boundary}--`,
    '',
  ].join('\r\n')
  const to = encodeURIComponent(address).replace('%40', '@')
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    `${body}\n\nAnhang: ${file.filename}`.replace(/\r\n?|\n/g, '\r\n'),
  )}`
  return {
    filename: `Aufgabe-${id}.eml`,
    source,
    mailto: `mailto:${to}?${query}`,
  }
}
