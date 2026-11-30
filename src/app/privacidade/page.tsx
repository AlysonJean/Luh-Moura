import type { Metadata } from "next";
import { MarketingNav } from "@/components/marketing-nav";
import { SiteFooter } from "@/components/site-footer";
import { CLINIC, CLINIC_ADDRESS_LINE, clinicWhatsappUrl } from "@/lib/clinic";
import { pageMetadata } from "@/lib/seo";
import { buttonClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Política de privacidade | Luh Moura Estética Avançada",
  description: "Como a Luh Moura Estética Avançada trata os dados pessoais de visitantes, pacientes e equipe, conforme a LGPD.",
  path: "/privacidade",
});

/*
 * Política de privacidade (LGPD, arts. 6º, 9º, 18 e 41). Descreve o que o sistema faz de fato: ao mudar o tratamento
 * (dado novo, fornecedor novo, finalidade nova), atualize esta página e a VERSAO.
 * Versão 1.0 escrita pelo desenvolvedor a partir do código; precisa da revisão do advogado da clínica.
 */
const VERSAO = "Versão 1.0, de 30 de novembro de 2026";

const PRIVACIDADE_URL = clinicWhatsappUrl("Olá! Quero falar sobre os meus dados pessoais (privacidade).");

type Bloco = { titulo: string; paragrafos?: string[]; itens?: string[] };

const SECOES: Bloco[] = [
  {
    titulo: "Quem cuida dos seus dados",
    paragrafos: [
      `A controladora dos dados é ${CLINIC.legalName}, que atua como ${CLINIC.name}, CNPJ ${CLINIC.cnpj}, com endereço em ${CLINIC_ADDRESS_LINE}.`,
      `A encarregada pelo tratamento de dados pessoais é ${CLINIC.legalName}. Fale com ela pelo WhatsApp ${CLINIC.phoneDisplay} ou no endereço da clínica.`,
    ],
  },
  {
    titulo: "Quem visita o site",
    itens: [
      "O site não usa cookies de publicidade nem de rastreamento. As páginas públicas não gravam nenhum cookie.",
      "Medimos a audiência com o Vercel Web Analytics, que não usa cookies e conta visitas de forma agregada, sem identificar quem você é. Contamos também os cliques nos botões de WhatsApp, sem guardar a mensagem.",
      "A hospedagem (Vercel) registra dados técnicos de cada acesso, como endereço IP, navegador e página visitada, por segurança e para manter o site no ar. Esses registros ficam pouco tempo, conforme a política da Vercel.",
      "A escolha de tema claro ou escuro fica guardada só no seu navegador e não é enviada para nós.",
      "O selo do desenvolvedor, no rodapé, é carregado do jsDelivr. Ao baixar o arquivo, o jsDelivr recebe o seu endereço IP e o seu navegador, mas não o endereço da página.",
      "Os botões de WhatsApp e de mapa abrem o WhatsApp e o Google Maps. A partir daí valem as políticas dessas empresas. O site não envia dados seus para elas; só abre a conversa com uma mensagem pronta, que você pode mudar antes de enviar.",
    ],
  },
  {
    titulo: "Pacientes",
    paragrafos: ["Para o seu atendimento, guardamos no sistema da clínica:"],
    itens: [
      "Cadastro: nome, WhatsApp e, quando você informa, e-mail, CPF e data de nascimento.",
      "Prontuário: anamnese, procedimentos, anotações, fotos clínicas da evolução e produtos usados, com o lote.",
      "Plano de tratamento: sessões feitas e previstas, valor e situação do pagamento.",
      "Consentimento: a versão do termo que você aceitou, a data, o endereço IP e o navegador usado no aceite.",
      "Acesso ao portal: o registro de uso do link de acesso, que vale por 24 horas e funciona uma única vez.",
    ],
  },
  {
    titulo: "Para que usamos e com que base legal",
    itens: [
      "Atender você, manter o prontuário e acompanhar a sua evolução: tutela da saúde, em procedimento feito por profissional de saúde, e cumprimento de obrigação legal e regulatória (LGPD, art. 11, II, \"a\" e \"f\"; Lei 13.787/2018).",
      "Registrar o lote dos produtos usados em você: rastreabilidade exigida pelas normas sanitárias (LGPD, art. 11, II, \"a\").",
      "Registrar o seu aceite do termo de consentimento: comprovar o aceite e exercer direitos (LGPD, art. 7º, VI, e art. 11, II, \"d\").",
      "Responder ao seu contato e agendar a avaliação: procedimentos preliminares ao atendimento que você pediu (LGPD, art. 7º, V).",
      "Proteger o sistema, os logins e os seus dados: prevenção à fraude e segurança nos processos de identificação e autenticação (LGPD, art. 11, II, \"g\").",
      "Medir a audiência do site, de forma agregada e sem identificar ninguém: legítimo interesse (LGPD, art. 7º, IX).",
    ],
    paragrafos: [
      "As fotos clínicas servem só ao seu prontuário. Imagem sua só aparece em divulgação com a sua autorização expressa e por escrito, dentro das regras do Conselho Federal de Biomedicina. Nunca usamos seus dados para publicidade de terceiros, e não vendemos dados.",
    ],
  },
  {
    titulo: "Com quem os dados são compartilhados",
    paragrafos: [
      "Usamos fornecedores que guardam e processam os dados em nosso nome, sob contrato e apenas para as finalidades acima:",
    ],
    itens: [
      "Vercel: hospedagem do site e do sistema. O processamento roda em São Paulo.",
      "Neon: banco de dados do sistema, na região de São Paulo.",
      "Cloudinary: armazenamento privado das fotos clínicas. As fotos não ficam públicas; cada visualização passa pelo nosso servidor, que confere quem pode ver.",
    ],
  },
  {
    titulo: "Transferência para fora do Brasil",
    paragrafos: [
      "Esses fornecedores são empresas estrangeiras, e parte do tratamento pode acontecer fora do Brasil, como o armazenamento das fotos e as cópias de segurança. Essa transferência se apoia nas garantias contratuais de proteção de dados dos fornecedores (LGPD, art. 33).",
    ],
  },
  {
    titulo: "Por quanto tempo guardamos",
    itens: [
      "Prontuário, fotos clínicas, consentimentos e o registro de quem acessou esses dados: no mínimo 20 anos depois do último registro, como exige a Lei 13.787/2018. Nesse prazo, o prontuário não pode ser apagado; ao fim dele, pode ser eliminado ou anonimizado.",
      "Contagem de tentativas de login: 15 minutos. Ela guarda só um código embaralhado (hash), nunca o seu IP ou e-mail.",
      "Conversas de quem só entrou em contato pelo WhatsApp e não virou paciente: até 2 anos depois do último contato.",
    ],
  },
  {
    titulo: "Como protegemos",
    itens: [
      "Conexão sempre criptografada (HTTPS).",
      "Servidores do sistema e banco de dados em São Paulo.",
      "Fotos clínicas privadas, liberadas só para a equipe e para a própria paciente.",
      "Senhas guardadas com hash e verificação em duas etapas obrigatória para a equipe.",
      "Registro de cada acesso da equipe aos dados de pacientes.",
      "Links de acesso ao portal de uso único e limite de tentativas de login.",
    ],
    paragrafos: [
      "Se acontecer um incidente de segurança que possa causar risco ou dano relevante, comunicamos a Autoridade Nacional de Proteção de Dados (ANPD) e as pessoas afetadas, como manda o art. 48 da LGPD.",
    ],
  },
  {
    titulo: "Cookies",
    paragrafos: [
      "As páginas públicas não usam cookies. O portal da paciente e a área da equipe usam só cookies necessários para manter o login, que vencem em até 12 horas. Por serem estritamente necessários, eles não dependem de consentimento.",
    ],
  },
  {
    titulo: "Seus direitos",
    paragrafos: ["Pela LGPD (art. 18), você pode pedir a qualquer momento:"],
    itens: [
      "Confirmação de que tratamos dados seus e acesso a eles.",
      "Correção de dados incompletos, errados ou desatualizados.",
      "Anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desacordo com a lei.",
      "Portabilidade dos dados a outro profissional ou serviço.",
      "Informação sobre com quem compartilhamos os seus dados.",
      "Revogação de um consentimento que você tenha dado.",
    ],
  },
];

export default function Privacidade() {
  return (
    <div className="relative min-h-screen bg-background">
      <MarketingNav label="Privacidade" ctaHref="/contato" ctaLabel="Agendar" />

      <main className="mx-auto max-w-3xl px-5 pb-20 pt-28 sm:px-8 sm:pt-36">
        <header className="space-y-4">
          <p className="eyebrow">LGPD</p>
          <h1 className="font-serif text-[length:var(--font-size-section)] font-light leading-tight">
            Política de <span className="italic">privacidade</span>
          </h1>
          <p className="text-sm text-muted">{VERSAO}</p>
          <p className="text-base font-light leading-relaxed text-muted sm:text-lg">
            Esta página explica, em linguagem direta, quais dados pessoais a clínica trata, para quê, com quem compartilha, por quanto tempo guarda e como você
            exerce os seus direitos, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).
          </p>
        </header>

        <div className="mt-12 space-y-12">
          {SECOES.map((s) => (
            <section key={s.titulo} className="space-y-4">
              <h2 className="font-serif text-2xl font-medium leading-tight sm:text-3xl">{s.titulo}</h2>
              {s.paragrafos && !s.itens && s.paragrafos.map((p) => <p key={p} className="text-base font-light leading-relaxed">{p}</p>)}
              {s.itens && (
                <>
                  {s.paragrafos?.slice(0, 1).map((p) => <p key={p} className="text-base font-light leading-relaxed">{p}</p>)}
                  <ul className="list-disc space-y-2 pl-5 text-base font-light leading-relaxed marker:text-primary">
                    {s.itens.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                  {s.paragrafos?.slice(1).map((p) => <p key={p} className="text-base font-light leading-relaxed">{p}</p>)}
                </>
              )}
            </section>
          ))}

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium leading-tight sm:text-3xl">Como fazer um pedido</h2>
            <p className="text-base font-light leading-relaxed">
              Fale com a encarregada pelo WhatsApp ou no endereço da clínica. Respondemos a confirmação e o acesso simplificado na hora, e o pedido completo em até 15
              dias (LGPD, art. 19). Se não ficar satisfeita, você pode reclamar à{" "}
              <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer" className="text-primary-ink underline">
                Autoridade Nacional de Proteção de Dados<span className="sr-only"> (abre em nova aba)</span>
              </a>
              .
            </p>
            <a
              href={PRIVACIDADE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ variant: "outline", size: "lg", block: true })}
            >
              Falar sobre meus dados<span className="sr-only"> (abre o WhatsApp em nova aba)</span>
            </a>
          </section>

          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium leading-tight sm:text-3xl">Mudanças nesta política</h2>
            <p className="text-base font-light leading-relaxed">
              Quando o tratamento de dados mudar, esta página muda junto, com nova versão e data no topo.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
