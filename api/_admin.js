// Autenticação do painel. Arquivos que começam com "_" não viram rota na Vercel.
// A senha vem só pelo header x-admin-secret (nunca pela URL, que fica em logs)
// e é comparada com ADMIN_SECRET. Sem ADMIN_SECRET configurado, nada passa.
import { timingSafeEqual } from 'node:crypto'

export function isAdmin(req) {
  const expected = process.env.ADMIN_SECRET
  const got = req.headers['x-admin-secret']
  if (!expected || typeof got !== 'string' || !got) return false
  const a = Buffer.from(got)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}
