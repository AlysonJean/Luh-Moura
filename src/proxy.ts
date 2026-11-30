import NextAuth from "next-auth"
import { authConfig } from "./lib/auth.config"

export const proxy = NextAuth(authConfig).auth
export default proxy

/*
 * O proxy roda só nas áreas com login; "/admin/:path*" cobre /admin, /admin/ e todas as subrotas.
 * Fora delas não há o que barrar: as páginas públicas (inclusive /login) não leem a sessão e cada rota de API
 * chama auth() sozinha. Assim ninguém recebe cookie do Auth.js só por visitar o site.
 * Ele é a primeira barreira, não a única: as páginas do /admin conferem o papel de novo (src/lib/staff-guard.ts).
 * Rota protegida nova fora de /admin e /portal precisa entrar nesta lista e conferir a sessão na própria página.
 */
export const config = {
  matcher: ["/admin/:path*", "/portal/:path*"],
}
