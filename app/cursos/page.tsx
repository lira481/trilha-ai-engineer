import type { Metadata } from "next";
import { PageTitle } from "@/components/page";
import pages from "@/content/pages.json";

export const metadata: Metadata = { title: "Cursos e certificados" };

export default function Page() {
  return (
    <main id="conteudo" className="mx-auto max-w-[1000px] px-4 pb-32 sm:px-6">
      <PageTitle title={pages.courses.title} intro={pages.courses.intro} />
      <div className="card prose px-2 py-2 sm:px-6">
        <table>
          <thead><tr><th>Curso</th><th>Onde</th><th>Quando usar</th><th>Comprovante</th></tr></thead>
          <tbody>
            {pages.courses.rows.map(([name, where, when, proof, url]) => (
              <tr key={url}>
                <td data-l="Curso"><a href={url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center">{name}</a></td>
                <td data-l="Onde">{where}</td>
                <td data-l="Quando usar">{when}</td>
                <td data-l="Comprovante">{proof}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
