# Trilha AI Engineer

Meu roadmap de estudos para AI Engineer em forma de árvore: 7 meses, 29 semanas e 197 dias, do Python ao primeiro agente.

Feito com Next.js, Tailwind CSS, Motion e Supabase, com deploy na Vercel. Qualquer pessoa vê a árvore e o progresso; só o dono, com login do GitHub, marca os dias, escreve anotações e vê as páginas privadas.

```bash
cp .env.example .env.local   # endereço e chave pública do Supabase
npm install
npm run dev                  # http://localhost:3000
npm test                     # confere que o conteúdo é o original
```

- `content/`: o conteúdo público, extraído do painel original pelos scripts em `scripts/`.
- `supabase/migrations/`: as tabelas e as regras de acesso (RLS).
- `supabase/tests.sql`: prova o que visitante, outra conta e dono podem fazer, e desfaz tudo no fim.
