import type { Metadata } from "next";
import { requireStaff } from "@/lib/staff-guard";
import { AdminTopo } from "@/components/admin/admin-topo";
import { ProdutoForm } from "@/components/admin/estoque-forms";
import { salvarProduto } from "@/app/admin/estoque/actions";

export const metadata: Metadata = { title: "Novo produto | Luh Moura Estética", robots: { index: false, follow: false } };

export default async function NovoProdutoPage() {
  await requireStaff();
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-xl space-y-6 p-4 pb-28 sm:p-8">
        <AdminTopo voltar="/admin/estoque" titulo="Novo produto" subtitulo="Depois de criar, registre a entrada de cada lote." />
        <ProdutoForm acao={salvarProduto.bind(null, null)} rotuloBotao="Criar produto" />
      </main>
    </div>
  );
}
