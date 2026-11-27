import type { Metadata } from "next";
import { HelpCircle, MessageSquare, ChevronDown, Sparkles, Calendar, Wallet, Lock } from "lucide-react";
import { MarketingNav } from "@/components/marketing-nav";
import { SiteFooter } from "@/components/site-footer";
import { pageMetadata } from "@/lib/seo";
import { NoiseFilter } from "@/components/noise-filter";
import { buttonClass } from "@/lib/ui";
import { ACCESS_LINK_TTL_HOURS, clinicWhatsappUrl } from "@/lib/clinic";

export const metadata: Metadata = pageMetadata({
  title: "Dúvidas frequentes sobre estética em BH | Luh Moura",
  description: "Tire suas dúvidas sobre procedimentos, agendamento, Portal de Evolução e privacidade na clínica da Dra. Luh Moura, em Belo Horizonte.",
  path: "/duvidas-frequentes",
});

const faqGroups = [
  {
    title: "Procedimentos & Cuidados",
    icon: <Sparkles className="h-5 w-5 text-primary-ink" />,
    items: [
      {
        q: "Os procedimentos doem?",
        a: "Depende do procedimento e da sensibilidade de cada pessoa. Nos injetáveis e no microagulhamento, é comum sentir o desconforto da agulha, e a avaliação define como deixar a sessão mais confortável para você. Na criolipólise, é comum sentir frio intenso e algum desconforto nos primeiros minutos, que tendem a diminuir à medida que a região fica menos sensível. No ultrassom microfocado, é comum sentir calor, pontadas ou desconforto durante os disparos, com intensidade que varia de pessoa para pessoa. Na avaliação, explicamos o que esperar de cada técnica, e durante a sessão você pode avisar a profissional a qualquer momento."
      },
      {
        q: "Quantas sessões são necessárias e quanto tempo duram os resultados?",
        a: "Depende de cada pessoa. O número de sessões e o intervalo entre elas levam em conta a técnica, a região tratada e as suas características, e são definidos na avaliação, quando explicamos o que esperar no seu caso. A duração dos resultados também é influenciada por hábitos como alimentação, atividade física e mudanças de peso."
      },
      {
        q: "Quais cuidados devo ter após a sessão?",
        a: "As orientações variam conforme a técnica e a região tratada. Ao final de cada sessão, você recebe as recomendações para o seu caso e pode falar com a equipe pelo WhatsApp se tiver dúvidas ou notar alguma reação diferente do esperado."
      },
      {
        q: "Existem contraindicações?",
        a: "Sim. Gestação, amamentação, algumas condições de saúde e alterações na pele da região a ser tratada podem impedir ou adiar um procedimento. Por isso, todo atendimento começa com uma avaliação individual e presencial, com anamnese, para verificar se a técnica é indicada para você."
      },
    ]
  },
  {
    title: "Agendamento & Portal",
    icon: <Calendar className="h-5 w-5 text-primary-ink" />,
    items: [
      {
        q: "Como faço para agendar uma avaliação?",
        a: "Basta entrar em contato pelo nosso WhatsApp, na página de Contato. Nossa equipe vai entender sua necessidade e encontrar o melhor horário para sua avaliação."
      },
      {
        q: "Como funciona o acesso ao Portal de Evolução?",
        a: `Não é preciso criar senha. O acesso é individual: a clínica envia pelo WhatsApp um link só seu, que vale por ${ACCESS_LINK_TTL_HOURS} horas e funciona uma única vez. Quando precisar de um novo, é só pedir à clínica pelo WhatsApp, inclusive pelo botão da tela de login.`
      },
      {
        q: "Recebi um link de acesso por WhatsApp, e agora?",
        a: `É só tocar no link para entrar no seu portal, sem senha. Ele vale por ${ACCESS_LINK_TTL_HOURS} horas e funciona uma única vez; se expirar ou já tiver sido usado, peça um novo à clínica pelo WhatsApp (o link novo cancela os anteriores). Por segurança, não compartilhe o link: quem o tiver consegue entrar no seu portal.`
      },
      {
        q: "O que eu encontro no Portal de Evolução?",
        a: "No portal você acompanha os seus planos de tratamento: as sessões já realizadas, o total previsto e a situação de cada pagamento. As fotos clínicas ficam no seu prontuário, e você pode pedir à clínica para vê-las."
      },
    ]
  },
  {
    title: "Pagamentos",
    icon: <Wallet className="h-5 w-5 text-primary-ink" />,
    items: [
      {
        q: "Como funciona o pagamento?",
        a: "As condições de pagamento são explicadas na avaliação, junto com o plano."
      },
    ]
  },
  {
    title: "Privacidade & LGPD",
    icon: <Lock className="h-5 w-5 text-primary-ink" />,
    items: [
      {
        q: "Como meus dados são protegidos?",
        a: "Anamnese, prontuário e fotos clínicas são dados pessoais sensíveis pela Lei Geral de Proteção de Dados (LGPD). Usamos esses dados para o seu atendimento e para cumprir obrigações legais, e a sua imagem só é usada em divulgação com a sua autorização por escrito. O acesso ao portal é individual, por um link de uso único enviado pela clínica. As fotos clínicas não aparecem no site nem no portal, e cada visualização feita pela equipe no sistema fica registrada."
      },
      {
        q: "Quem tem acesso ao meu prontuário e às minhas fotos?",
        a: "A equipe da clínica, apenas para o seu atendimento. As empresas que hospedam o sistema e guardam os arquivos, e quem faz a manutenção técnica, também têm acesso técnico a esses dados, a serviço da clínica. Alguns desses serviços ficam fora do Brasil. As fotos são feitas para acompanhar o seu tratamento, com a sua autorização. Você também pode pedir à clínica para ver o seu prontuário ou receber uma cópia dele."
      },
      {
        q: "Posso pedir para apagar meus dados ou retirar uma autorização?",
        a: "O prontuário, com anamnese, registros dos atendimentos e fotos clínicas, é guardado por no mínimo 20 anos após o último registro, como determina a lei, e por isso não pode ser apagado a pedido. Já a autorização para usar a sua imagem em divulgação pode ser revogada a qualquer momento: basta avisar a clínica pelo WhatsApp."
      },
    ]
  },
];

export default function DuvidasFrequentes() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqGroups.flatMap((group) =>
      group.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      }))
    ),
  };

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/20 mesh-bg">
      <NoiseFilter />

      <MarketingNav label="Central de Ajuda" ctaHref="/contato" ctaLabel="Agendar" />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="container mx-auto px-6 pb-24 pt-28 sm:pt-36 md:pt-48">
        <div className="max-w-4xl mx-auto space-y-24">

          <header className="max-w-2xl mx-auto text-center space-y-8 sda-reveal">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.4em] text-primary-ink">
              <HelpCircle className="h-4 w-4" />
              Central de Ajuda
            </div>
            <h1 className="font-serif text-[length:var(--font-size-section)] font-light leading-[1.05] text-foreground">
              Dúvidas <br />
              <span className="text-gradient-rose italic">Frequentes.</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted font-light leading-relaxed">
              Reunimos as perguntas mais comuns sobre procedimentos, agendamento, pagamentos e privacidade. Não encontrou o que procurava? Fale com a gente.
            </p>
          </header>

          {faqGroups.map((group, i) => (
            <section key={i} className="space-y-8 sda-reveal">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-card flex items-center justify-center shadow-lg shadow-primary/5 bg-texture">
                  {group.icon}
                </div>
                <h2 className="font-serif text-2xl font-light">{group.title}</h2>
              </div>

              <div className="space-y-4">
                {group.items.map((item, j) => (
                  <details key={j} className="group glass-card rounded-[2rem] border-primary/5 open:border-primary/20 transition-colors">
                    <summary className="flex items-center justify-between gap-6 cursor-pointer list-none px-8 py-6 text-sm md:text-base font-medium tracking-tight">
                      {item.q}
                      <ChevronDown className="h-5 w-5 text-primary-ink shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="px-8 pb-8 text-sm text-muted font-light leading-relaxed">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ))}

          {/* CTA */}
          <section className="glass-card rounded-[4rem] p-8 sm:p-12 md:p-20 text-center space-y-8 sda-reveal">
            <h3 className="font-serif text-4xl font-medium">Ainda com dúvidas?</h3>
            <p className="text-muted font-light leading-relaxed max-w-md mx-auto">Nossa equipe está pronta para te ajudar pelo WhatsApp.</p>
            <a
              href={clinicWhatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ size: "lg", block: true })}
            >
              <MessageSquare className="h-5 w-5" />
              Falar no WhatsApp
            </a>
          </section>

        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
