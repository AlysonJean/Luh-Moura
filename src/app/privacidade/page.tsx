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
 * Política de privacidade. Descreve o que o sistema faz de fato: ao mudar o tratamento (dado novo, fornecedor novo,
 * finalidade nova), atualize esta página, a VERSAO e o HISTORICO.
 *
 * Versão 1.1 revisada em 30/11/2026 contra o texto das normas, sem advogado: LGPD (arts. 7º, 9º, 11, 14, 16, 18, 19,
 * 33, 41, 46 e 48), Lei 13.787/2018 (art. 6º), Resoluções CD/ANPD 2/2022, 15/2024, 18/2024 e 19/2024 (art. 17, § 2º,
 * para a parte de transferência internacional), Enunciado CD/ANPD 1/2023, guia de cookies da ANPD (2022), Código de
 * Ética da Biomedicina (Res. CFBM 330/2020) e CTN (arts. 173, 174 e 195). As fontes e a análise estão no "Kit LGPD"
 * da clínica (Claude Docs).
 */
const VERSAO = "Versão 1.2, de 2 de dezembro de 2026";

const HISTORICO = [
  "1.2, 02/12/2026: responsável legal de paciente menor de idade; agenda; pagamentos registrados por plano.",
  "1.1, 30/11/2026: fotos clínicas passam a ficar no Brasil; prazos de guarda, de incidentes e de resposta; todos os direitos do art. 18; menores de idade; equipe; WhatsApp; cookies em detalhe; dados que podem sair do Brasil.",
  "1.0, 30/11/2026: primeira versão.",
];

const PRIVACIDADE_URL = clinicWhatsappUrl("Olá! Quero falar sobre os meus dados pessoais (privacidade).");

type Bloco = { titulo: string; paragrafos?: string[]; itens?: string[] };

const SECOES: Bloco[] = [
  {
    titulo: "Quem cuida dos seus dados",
    paragrafos: [
      `A controladora dos dados é ${CLINIC.legalName}, empresária individual que atua como ${CLINIC.name}, CNPJ ${CLINIC.cnpj}, com endereço em ${CLINIC_ADDRESS_LINE}.`,
      `A encarregada pelo tratamento de dados pessoais é ${CLINIC.legalName}. Para falar com ela, ou para comunicações da Agência Nacional de Proteção de Dados (ANPD), use o WhatsApp ${CLINIC.phoneDisplay} ou envie correspondência ao endereço acima.`,
    ],
  },
  {
    titulo: "Quem visita o site",
    itens: [
      "O site não usa cookies de publicidade nem de rastreamento. As páginas públicas não gravam nenhum cookie.",
      "Medimos a audiência com o Vercel Web Analytics, que não usa cookies e conta as visitas de forma agregada e anonimizada, sem identificar quem você é. Contamos também os cliques nos botões de WhatsApp, só com a página de origem, sem guardar a mensagem.",
      "A hospedagem (Vercel) registra dados técnicos de cada acesso, como endereço IP, navegador e página visitada, por segurança e para manter o site no ar. Esses registros são apagados em cerca de 1 dia.",
      "A escolha de tema claro ou escuro fica guardada só no seu navegador e não é enviada para nós.",
      "O selo do desenvolvedor, no rodapé, é carregado do jsDelivr. Ao baixar o arquivo, o jsDelivr recebe o seu endereço IP e o seu navegador, mas não o endereço da página.",
      "Os botões de WhatsApp e de mapa abrem o WhatsApp e o Google Maps. A partir daí valem as políticas dessas empresas. O site não envia dados seus para elas; só abre a conversa com uma mensagem pronta, que você pode mudar antes de enviar.",
    ],
  },
  {
    titulo: "Pacientes",
    paragrafos: ["Para o seu atendimento, guardamos no sistema da clínica:"],
    itens: [
      "Cadastro: nome, WhatsApp e, quando você informa, e-mail, CPF e data de nascimento. Para menor de idade, também o nome e, se informado, o CPF do responsável legal.",
      "Prontuário: anamnese, procedimentos, anotações, fotos clínicas da evolução e produtos usados, com o lote.",
      "Plano de tratamento: sessões feitas e previstas, valor, pagamentos recebidos (valor, data e forma) e situação do pagamento.",
      "Agenda: data, hora, duração, serviço e local (na clínica ou em casa) dos seus horários.",
      "Termos de consentimento, quando assinados pelo portal: a versão do termo, a data, o endereço IP e o navegador usado no aceite.",
      "Acesso ao portal: o registro de uso do link de acesso, que vale por 24 horas e funciona uma única vez.",
      "Conversas pelo WhatsApp da clínica, para agendar e tirar dúvidas.",
    ],
  },
  {
    titulo: "Pacientes menores de 18 anos",
    paragrafos: [
      "Quando houver atendimento de menor de idade, os dados são tratados sempre no melhor interesse da criança ou do adolescente (LGPD, art. 14, e Enunciado CD/ANPD nº 1/2023).",
      "O cadastro, os termos e as autorizações são assinados por pai, mãe ou responsável legal, que representa o menor de 16 anos e assiste quem tem de 16 a 18 anos (Código Civil, art. 1.634, VII). Imagem de menor de idade nunca é usada em divulgação.",
    ],
  },
  {
    titulo: "Equipe da clínica",
    paragrafos: [
      "De quem trabalha no sistema, guardamos nome, e-mail, a senha em forma de hash (nunca a senha em si), o segredo da verificação em duas etapas, cifrado, e o registro de logins e de acessos a dados de pacientes. Base legal: execução do contrato de trabalho ou de prestação de serviço (LGPD, art. 7º, V) e segurança (art. 11, II, \"g\", e art. 46).",
    ],
  },
  {
    titulo: "Para que usamos e com que base legal",
    itens: [
      "Atender você, manter o prontuário (com as fotos clínicas) e acompanhar a sua evolução: tutela da saúde, em procedimento realizado por profissional de saúde (LGPD, art. 11, II, \"f\"); obrigação legal de guardar o prontuário (art. 11, II, \"a\", e Lei 13.787/2018); e defesa em eventual processo (art. 11, II, \"d\").",
      "Registrar o lote dos produtos usados em você: rastreabilidade exigida pelas normas sanitárias (art. 11, II, \"a\").",
      "Registrar o termo de consentimento livre e esclarecido de cada procedimento: dever de informação e prova do esclarecimento (art. 11, II, \"a\" e \"d\").",
      "Responder ao seu contato, agendar e combinar valores: procedimentos preliminares e execução do contrato que você pediu (art. 7º, V).",
      "Emitir recibos e cumprir obrigações fiscais: obrigação legal (art. 7º, II). Como um recibo pode revelar o procedimento, também art. 11, II, \"a\".",
      "Proteger o sistema e os logins, e registrar quem acessa o prontuário: segurança na identificação e na autenticação (art. 11, II, \"g\") e dever de segurança da LGPD (arts. 46 e 11, II, \"a\").",
      "Medir a audiência do site, de forma agregada e sem identificar ninguém: legítimo interesse (art. 7º, IX).",
      "Usar a sua imagem em divulgação, como um antes e depois: só com o seu consentimento específico e por escrito, que você pode retirar quando quiser para os usos futuros (art. 11, I, e Código de Ética da Biomedicina, Res. CFBM 330/2020, art. 10).",
    ],
    paragrafos: [
      "O prontuário não depende do seu consentimento: a lei manda guardá-lo por no mínimo 20 anos. Por isso ele não é apagado a pedido nesse período, mas você pode pedir uma cópia a qualquer momento.",
      "Os dados de saúde também são protegidos pelo sigilo profissional (Código de Ética da Biomedicina, art. 4º, IV). Não vendemos dados e não compartilhamos dados de saúde para obter vantagem econômica (LGPD, art. 11, § 4º).",
    ],
  },
  {
    titulo: "Com quem os dados são compartilhados",
    paragrafos: [
      "Os dados passam por estes fornecedores, que tratam os dados em nosso nome, seguindo as nossas instruções e os termos de proteção de dados de cada um:",
      "Também podemos fornecer dados quando a lei mandar: por ordem judicial, ou a pedido da ANPD, da vigilância sanitária ou do conselho profissional.",
    ],
    itens: [
      "Vercel Inc. (EUA): hospedagem do site e do sistema, com as funções rodando em São Paulo, e medição de audiência.",
      "Neon, empresa do grupo Databricks (EUA): banco de dados do sistema, com os dados guardados em São Paulo, inclusive as fotos clínicas.",
      "WhatsApp (Meta): canal de conversa que você escolhe usar, com as regras do próprio WhatsApp. Pedimos que fotos e informações de saúde sejam mostradas na consulta, e não enviadas pelo WhatsApp.",
      "jsDelivr: entrega do selo do desenvolvedor, no rodapé.",
    ],
  },
  {
    titulo: "Dados que podem sair do Brasil",
    paragrafos: [
      "Os dados de saúde (prontuário, anamnese e fotos clínicas) ficam guardados no Brasil, no banco de dados em São Paulo. Alguns dados podem ser tratados no exterior, principalmente nos Estados Unidos:",
      "Para quê: manter o site e o sistema no ar e seguros, e permitir o contato que você pediu. Base para a transferência: ela é necessária para prestar o serviço e os procedimentos que você pediu (LGPD, art. 33, IX, com o art. 7º, V). Os seus direitos, descritos abaixo, valem também para esses dados, inclusive o de reclamar à ANPD. O contato da controladora está no início desta página.",
    ],
    itens: [
      "Dados técnicos de navegação (endereço IP, navegador e página visitada) e a medição agregada de audiência, pela Vercel. As funções do sistema rodam em São Paulo, mas a Vercel informa que as suas instalações principais ficam nos EUA. Duração: cerca de 1 dia para os registros técnicos.",
      "Acesso técnico da equipe de suporte da Neon ao banco de dados, quando necessário para manter o serviço. Os dados continuam guardados em São Paulo.",
      "Mensagens de WhatsApp, que passam pelos servidores da Meta com criptografia de ponta a ponta.",
      "O endereço IP de quem carrega o selo do desenvolvedor no rodapé, pelo jsDelivr, rede com servidores em vários países.",
    ],
  },
  {
    titulo: "Por quanto tempo guardamos",
    itens: [
      "Prontuário (anamnese, procedimentos, anotações, fotos clínicas, produtos e lotes), plano de tratamento, termos de consentimento e o registro de quem acessou esses dados: no mínimo 20 anos depois do último registro (Lei 13.787/2018, art. 6º). Nesse prazo o prontuário não pode ser apagado; depois, pode ser eliminado, anonimizado ou devolvido a você.",
      "Documentos fiscais e comprovantes de pagamento: pelo menos 5 anos, o prazo das obrigações fiscais (Código Tributário Nacional, arts. 173, 174 e 195).",
      "Conversas pelo WhatsApp: o que importa para o atendimento vai para o prontuário. As conversas são apagadas do aparelho da clínica em até 6 meses depois da última mensagem, para quem não virou paciente, ou do último atendimento, para pacientes. Ficam mais tempo só a conversa ligada a uma reclamação em andamento, enquanto ela durar, e a de quem pediu para receber novidades, até pedir para parar.",
      "Dados da equipe: enquanto durar o vínculo. O registro de acessos a dados de pacientes segue o prazo do prontuário.",
      "Registros técnicos da hospedagem: cerca de 1 dia, apagados automaticamente pela Vercel.",
      "Medição de audiência: só números agregados, sem identificar ninguém, mostrados por até 12 meses.",
      "Link de acesso ao portal: vale por 24 horas e uma única vez. Guardamos só um código embaralhado (hash) dele, junto com o histórico de acesso.",
      "Contagem de tentativas de login: 15 minutos, só com um código embaralhado, nunca o seu IP ou e-mail.",
    ],
  },
  {
    titulo: "Como protegemos",
    itens: [
      "Conexão sempre criptografada (HTTPS).",
      "Sistema e banco de dados em São Paulo; as fotos clínicas ficam no próprio banco, nunca em link público.",
      "A foto é reduzida no aparelho antes do envio e perde os dados de localização gravados pela câmera.",
      "Fotos e prontuário liberados só para a equipe e para a própria paciente.",
      "Senhas guardadas com hash e verificação em duas etapas obrigatória para a equipe.",
      "Registro de cada acesso da equipe aos dados de pacientes.",
      "Links de acesso ao portal de uso único, que não ficam nos registros do servidor, e limite de tentativas de login.",
      "Cópias de segurança cifradas.",
    ],
    paragrafos: [
      "Se acontecer um incidente de segurança que possa trazer risco ou dano relevante, comunicamos a ANPD e as pessoas afetadas em até 3 dias úteis depois de sabermos dele (LGPD, art. 48, e Resolução CD/ANPD nº 15/2024). Todo incidente, comunicado ou não, fica registrado por pelo menos 5 anos.",
    ],
  },
  {
    titulo: "Cookies e armazenamento no navegador",
    paragrafos: [
      "As páginas públicas não gravam cookies, e a medição de audiência não usa cookies.",
      "Você pode apagar ou bloquear cookies e o armazenamento local nas configurações do navegador. Se bloquear os cookies de login, não vai conseguir entrar no portal.",
    ],
    itens: [
      "Login do portal e da área da equipe: cookies do próprio site (nomes que começam com \"authjs\" ou \"__Secure-authjs\"), que guardam a sessão e uma proteção contra ataques de falsificação de pedido. São estritamente necessários, vencem em até 12 horas ou quando você sai e não são compartilhados. Por isso não pedem consentimento: a base é o legítimo interesse, como orienta o guia de cookies da ANPD.",
      "Tema claro ou escuro: a escolha fica no armazenamento local do seu navegador (chave \"theme\") e não é enviada para nós.",
    ],
  },
  {
    titulo: "Seus direitos",
    paragrafos: [
      "Pela LGPD (art. 18), você pode pedir, de graça e a qualquer momento:",
      "Alguns pedidos têm limites na própria lei: o prontuário não pode ser apagado antes de 20 anos (art. 16, I, e Lei 13.787/2018). Quando não pudermos atender um pedido, explicamos o motivo.",
    ],
    itens: [
      "Confirmação de que tratamos dados seus.",
      "Acesso aos seus dados, inclusive uma cópia do prontuário.",
      "Correção de dados incompletos, errados ou desatualizados.",
      "Anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desacordo com a lei.",
      "Portabilidade dos dados a outro profissional ou serviço.",
      "Eliminação dos dados tratados com o seu consentimento, salvo os que a lei manda guardar.",
      "Informação sobre com quem compartilhamos os seus dados.",
      "Informação sobre a possibilidade de não dar consentimento e o que acontece se você não der.",
      "Revogação de um consentimento que você tenha dado.",
      "Revisão de decisões tomadas só por meios automatizados (art. 20). Hoje não tomamos decisões automatizadas sobre ninguém.",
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
              Fale com a encarregada pelo WhatsApp ou por correspondência ao endereço da clínica. Para proteger os seus dados, confirmamos que o pedido é seu antes de
              responder. A confirmação e o acesso simplificado saem na hora, e a resposta completa em até 15 dias (LGPD, art. 19). Se não ficar satisfeita, você pode
              reclamar à{" "}
              <a href="https://www.gov.br/anpd" target="_blank" rel="noopener noreferrer" className="text-primary-ink underline">
                Agência Nacional de Proteção de Dados (ANPD)<span className="sr-only"> (abre em nova aba)</span>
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
            <ul className="list-disc space-y-2 pl-5 text-sm font-light leading-relaxed text-muted marker:text-primary">
              {HISTORICO.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
