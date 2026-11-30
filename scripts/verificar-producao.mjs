// Conferência só de leitura da produção: nada de login, segredo ou escrita no banco.
// Uso: npm run verificar:producao  (ou BASE_URL=https://... para outro endereço público)
// Roda sozinha depois de cada deploy de produção e de hora em hora (.github/workflows/producao.yml).
const B = (process.env.BASE_URL || "https://luhmouraestetica.com.br").replace(/\/$/, "")
const MARCAS = ["Monitoramento de Estoque", "Mapeamento do Paciente", "Portal de Evolução</h1"]
const casos = []
const caso = (nome, esperado, obtido, ok) => casos.push({ nome, esperado, obtido, ok })
async function req(p, opts = {}) {
  const r = await fetch(B + p, { redirect: "manual", ...opts })
  const txt = opts.method === "HEAD" ? "" : await r.text()
  return { s: r.status, loc: r.headers.get("location") || "", h: r.headers, txt, vaza: MARCAS.some((m) => txt.includes(m)) }
}
for (const p of ["/", "/procedimentos", "/quem-somos", "/contato", "/duvidas-frequentes", "/criolipolise-em-casa", "/metodologia", "/tecnologia", "/privacidade", "/login", "/sitemap.xml", "/robots.txt"]) {
  const r = await req(p); caso(`GET ${p}`, "200, sem Set-Cookie", `${r.s}, ${r.h.getSetCookie().length} cookie(s)`, r.s === 200 && r.h.getSetCookie().length === 0)
}
for (const p of ["/admin", "/admin/evolution", "/portal", "/portal/consent"]) {
  const r = await req(p); caso(`sem sessão ${p}`, "307 → /login", `${r.s} ${r.loc.replace(/\?.*/, "").replace(B, "")}`, r.s === 307 && r.loc.includes("/login"))
}
for (const p of ["/%61dmin", "/ADMIN", "/Admin", "//admin", "/admin%2Fevolution", "/%70ortal", "/admin.rsc", "/admin?_rsc=1", "/%2e/admin", "/admin;x"]) {
  const r = await req(p); caso(`variação ${p}`, "nunca conteúdo protegido", `${r.s}${r.vaza ? " VAZOU" : ""}`, !(r.s === 200 && r.vaza))
}
{ const r = await req("/admin", { headers: { RSC: "1" } }); caso("RSC /admin sem sessão", "sem conteúdo", `${r.s}`, !r.vaza && !r.txt.includes("Monitoramento")) }
{ const r = await req("/api/auth/session"); const id = r.h.get("x-vercel-id") || ""; caso("/api/auth/session", "null", r.txt.trim(), r.txt.trim() === "null"); caso("região da função (x-vercel-id)", "…::gru1::…", id.split("::").slice(0, 2).join("::"), /::gru1::/.test(id)) }
{ const r = await req("/api/medical-records/x/photo"); caso("foto clínica sem sessão", "401", String(r.s), r.s === 401) }
{ const r = await req("/api/medical-records", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }); caso("POST prontuário sem sessão", "403", String(r.s), r.s === 403) }
{
  const r = await req("/"); const csp = r.h.get("content-security-policy") || ""
  const img = csp.split(";").map((s) => s.trim()).find((s) => s.startsWith("img-src"))
  caso("CSP img-src", "img-src 'self' data:", img, img === "img-src 'self' data:")
  caso("HSTS", "presente", r.h.get("strict-transport-security") ? "presente" : "ausente", !!r.h.get("strict-transport-security"))
  caso("home com as duas peças", "/hero/35 e /hero/corpo/35", ["/hero/claro/35.webp", "/hero/corpo/claro/35.webp"].map((x) => r.txt.includes(x)).join(","), r.txt.includes("/hero/claro/35.webp") && r.txt.includes("/hero/corpo/claro/35.webp"))
}
for (const p of ["/hero/corpo/claro/35.webp", "/hero/corpo/escuro/00.webp", "/hero/claro/00.webp"]) { const r = await req(p, { method: "HEAD" }); caso(`HEAD ${p}`, "200 image/webp", `${r.s} ${r.h.get("content-type")}`, r.s === 200 && r.h.get("content-type") === "image/webp") }
{ const r = await req("/_next/image?url=" + encodeURIComponent("https://res.cloudinary.com/demo/image/upload/sample.jpg") + "&w=640&q=75"); caso("otimizador recusa Cloudinary", "400", String(r.s), r.s === 400) }
if (B === "https://luhmouraestetica.com.br") {
  { const r = await fetch("https://www.luhmouraestetica.com.br/", { redirect: "manual" }); caso("www → sem www", "308", `${r.status} ${r.headers.get("location")}`, r.status === 308) }
  { const r = await fetch("https://luh-moura.vercel.app/procedimentos", { redirect: "manual" }); caso("endereço antigo da Vercel → domínio", "308", `${r.status} ${r.headers.get("location")}`, r.status === 308 && (r.headers.get("location") || "").startsWith(B)) }
}
const falhas = casos.filter((c) => !c.ok)
for (const c of casos) console.log(`${c.ok ? "OK   " : "FALHA"} ${c.nome.padEnd(40)} esperado: ${c.esperado} | obtido: ${c.obtido}`)
console.log(`\n${casos.length} casos, ${falhas.length} falha(s)`)
if (falhas.length) process.exit(1)
