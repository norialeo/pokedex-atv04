# Atlas de Kanto: frontend (React + Vite)

Frontend da Pokédex. Começou na **Atividade 03** e, na **Atividade 04**, passou a consumir a API REST do [`backend/`](../backend) (Spring Boot + MongoDB) no lugar do `pokedex-data.json`. Veja o [README da raiz](../README.md) para rodar o projeto inteiro.

Exibe, pesquisa, explora, cadastra, edita e exclui os Pokémon, com a cara de um **guia de campo** (papel pontilhado, tipografia serifada e tinta verde-azulada).

- **Dados:** API REST em `VITE_API_URL` (padrão `http://localhost:8080/api`): `/pokemons`, `/types` e `/trainers`, guardados no MongoDB.
- **Imagens dos Pokémon:** repositório público [PokeAPI/sprites](https://github.com/PokeAPI/sprites).
- **Imagens dos treinadores:** [Pokémon Showdown](https://play.pokemonshowdown.com/sprites/trainers/).
- **Favoritos:** PostgreSQL do Supabase (tabela `favorites`), acessado pelo `@supabase/supabase-js` com a chave publicável. A tabela é fechada por RLS e só pode ser usada por duas funções SQL.

Nenhuma imagem é usada na interface: o emblema (um mostrador com 151 traços), os ícones e o gráfico de radar são SVG feitos à mão.

## Design

- **Capa:** título "Atlas de Kanto" com o emblema girando devagar; "Abrir o atlas" leva ao catálogo.
- **Cabeçalho:** marca, seções (Espécies, Favoritos, Treinadores) sublinhadas e ações (sincronização, aleatório, edição noturna, fechar o atlas).
- **Índice (coluna esquerda):** pesquisa, ordenação e o índice de tipos, com losangos na cor de cada tipo e as quantidades.
- **Catálogo:** fichas com número `Nº 025`, retrato sobre papel pontilhado, nome em serifa, etiquetas de tipo, minigráfico de colunas com os seis atributos e o total.
- **Prancha (detalhes):** ilustração com legenda ("Fig. 25"), radar dos seis atributos, réguas com marcas a cada 50 pontos, ponto forte em âmbar, treinadores e "Outros do tipo".
- **Treinadores:** um registro em linhas: retrato em selo, insígnias em losangos e o time.
- **Edição diurna / noturna:** papel creme e tinta escura, ou fundo azul-noite e tinta clara.
- **Fontes:** Fraunces (títulos), Instrument Sans (interface) e IBM Plex Mono (números e rótulos), pelo Google Fonts.

## Funcionalidades

| Funcionalidade | Como funciona |
| --- | --- |
| Catálogo | Uma ficha por Pokémon do MongoDB, com número, nome, tipos, minigráfico dos seis atributos e total |
| Cadastro | Botão "Novo Pokémon" (seção Espécies) abre um formulário: número (vazio = próximo livre), nome, até dois tipos e os seis atributos (1 a 255). Envia `POST /api/pokemons` e abre a prancha do novo Pokémon |
| Edição | Botão "Editar" na prancha: mesmo formulário, com `PUT /api/pokemons/{id}` |
| Exclusão | Botão "Excluir" na prancha pede confirmação e envia `DELETE /api/pokemons/{id}` (a API também o tira dos times dos treinadores) |
| Erros da API | Erros de validação aparecem embaixo de cada campo; sem backend, o catálogo mostra "Não foi possível carregar a Pokédex" com "Tentar de novo" |
| Pesquisa | Por nome ou número, a cada tecla. `bulba`, `BULBA`, `25`, `025` e `#025` funcionam; acentos e pontuação são ignorados (`mr mime`, `farfetchd`). Esc limpa |
| Filtro por tipo | Índice com um item por tipo usado pelos Pokémon (nome em pt-BR, cor e quantidade). Clicar de novo tira o filtro. Os filtros ativos aparecem como etiquetas removíveis acima do catálogo |
| Ordenação | Número, nome, cada atributo ou total, crescente ou decrescente (empates pelo número) |
| Prancha (detalhes) | Arte oficial, tipos, radar e réguas animadas dos atributos, total, treinadores que têm o Pokémon. Anterior/Próximo seguem a lista da tela (ou o time do treinador) |
| Ponto forte | O maior atributo do Pokémon e a posição dele entre todos os Pokémon, destacado em âmbar no radar e nas réguas |
| Outros do mesmo tipo | Até 8 Pokémon do tipo principal + botão "Ver os N do tipo X na Pokédex", que aplica o filtro |
| Prancha sem rolagem | Em notebooks/desktops a prancha fica em 4 colunas (ilustração, perfil, atributos, notas) usando container queries de largura e altura. A rolagem só liga quando o conteúdo não cabe (medido com `ResizeObserver`), como no celular |
| Capa | Abre o atlas com uma transição; "Fechar o atlas" volta para a capa sem perder seção, filtros nem o Pokémon aberto |
| Aleatório | Abre um Pokémon ao acaso (o dado gira) |
| Treinadores | Os 12 treinadores com imagem, insígnias e time. Cada Pokémon abre a prancha; na prancha, cada treinador leva à linha dele. Sem imagem, aparecem as iniciais |
| Favoritos | O marcador grava/apaga no Supabase; a seção Favoritos usa a mesma pesquisa, filtro e ordenação. Cada navegador tem os seus |
| Sincronização | Indicador no cabeçalho: "Sincronizado" (com a quantidade), "Salvando…", "Erro" (com "Tentar de novo") ou "Offline" (sem Supabase) |
| Edição noturna | Segue o sistema na primeira visita e salva a escolha. Aplicada antes do React carregar (sem "piscar") |
| Responsivo | No celular o índice vira uma faixa acima do catálogo (tipos com rolagem lateral), as ações viram ícones e a prancha fica em uma coluna |
| Acessibilidade | Seções com setas/Home/End, Esc fecha a prancha, setas navegam entre Pokémon e o foco volta para a ficha que abriu a prancha |
| Estados vazios | "Nenhum Pokémon encontrado", "Você ainda não tem favoritos", "Favoritos desativados", sempre com um botão para o próximo passo |
| Sem Supabase / sem internet | Sem `.env.local` o atlas funciona e os marcadores ficam desativados. Se uma imagem não carregar, aparece `sem-imagem.svg` |

## Como rodar

Pré-requisitos: **Node.js 20.19+ ou 22.12+** (exigido pelo Vite 8) e o **backend rodando** (veja o README da raiz).

```bash
npm install
cp .env.example .env.local   # opcional: VITE_API_URL e favoritos (Supabase)
npm run dev
```

Acesse http://localhost:5173.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Testa o build em http://localhost:4173 |
| `npm run lint` | Lint com o oxlint |

## Supabase (favoritos)

1. Crie uma conta em [supabase.com](https://supabase.com) e um projeto (**New project**). Guarde a senha do banco; ela **não** vai para o `.env`. No Brasil, escolha a região *South America (São Paulo)*.
2. No **SQL Editor**, cole o conteúdo de [`supabase_favorites.sql`](supabase_favorites.sql) e clique em **Run** (pode rodar de novo sem problema). Ele cria:
   - a tabela `favorites (owner_token uuid, pokemon_id smallint, created_at timestamptz)` com chave primária `(owner_token, pokemon_id)` e `check` de 1 a 151 (para favoritar Pokémon cadastrados com número acima de 151, rode `alter table public.favorites drop constraint favorites_pokemon_id_range, add constraint favorites_pokemon_id_range check (pokemon_id > 0);`);
   - RLS ligado e `revoke all` na tabela para `anon` e `authenticated`;
   - as funções `list_my_favorites(p_owner_token)` e `toggle_favorite(p_owner_token, p_pokemon_id)` (`security definer`, `search_path` fixo);
   - `grant execute` só nessas duas funções e `notify pgrst, 'reload schema'`.
3. Copie a **Project URL** (Project Settings → Data API) e a **Publishable key** `sb_publishable_...` (Project Settings → API Keys).
4. Preencha o `.env.local`:

   ```env
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

   `VITE_SUPABASE_ANON_KEY` (chave legada) também é aceita. Reinicie o `npm run dev` depois de mudar o arquivo.
5. Verifique: o indicador do cabeçalho mostra "Sincronizado", o marcador de uma ficha grava ("Salvando…" enquanto responde) e a linha aparece em **Table Editor → favorites**.

> ⛔ Nunca use a *secret key* (`sb_secret_...`) nem a `service_role`: elas ignoram o RLS, e tudo que começa com `VITE_` vai para o navegador.

> 💤 No plano gratuito, projetos parados por cerca de uma semana são pausados. Se o indicador mostrar "Erro", use **Restore project** no dashboard.

### Por que a chave pode ficar no navegador?

A chave publicável só identifica o projeto. Quem decide o que o visitante (`anon`) pode fazer é o banco:

| Tentativa | Resultado |
| --- | --- |
| `select`/`insert`/`delete` direto na tabela | ❌ `permission denied` |
| Favoritar o Pokémon 999 | ❌ violação do `check` |
| Listar/alternar os próprios favoritos pelas funções | ✅ |

**owner_token:** não há login. Na primeira visita o navegador gera um UUID aleatório (`crypto.randomUUID()`) e guarda em `localStorage` (`pokedex:owner-token`). Outro navegador tem outro token (e outros favoritos); limpar os dados do site gera um token novo.

## Como funciona

```
Navegador (React) ─┬─ fetch ────────▶ Spring Boot (VITE_API_URL) ──▶ MongoDB
                   ├─ <img> ────────▶ raw.githubusercontent.com/PokeAPI/sprites      (Pokémon)
                   ├─ <img> ────────▶ play.pokemonshowdown.com/sprites/trainers      (treinadores)
                   └─ supabase-js ──▶ <project-ref>.supabase.co/rest/v1/rpc/list_my_favorites
                                                                  /rpc/toggle_favorite
```

1. `usePokedex` busca `/types`, `/pokemons` e `/trainers` (via `repository/pokedexRepository.js`) e `createCatalog` (em `pokedexService`) transforma as respostas uma vez (`createPokemon`, `createTrainer`): número `#025`, total, nome normalizado e URLs das imagens. Depois de cadastrar, editar ou excluir, os dados são buscados de novo.
2. `useFavoritos` busca todos os favoritos numa chamada só.
3. `usePokedexFilters` guarda só pesquisa, tipo e ordem; a lista exibida é derivada com `useMemo`.
4. O marcador chama `toggle_favorite`, que apaga ou insere e devolve o novo estado.

Particularidades dos dados tratadas: o Mew vem da API com `types: []` e recebe "Sem tipo" (Typeless); o tipo Dark não é usado por nenhum Pokémon e não aparece no índice; times repetem Pokémon (Koga, Lance), então a chave da lista usa a posição; o radar e as réguas usam a escala 255.

## Estrutura

```
pokedex/
├── public/                     favicon.svg
├── src/
│   ├── assets/images/          sem-imagem.svg
│   ├── config/                 appConfig.js (constantes e URLs), supabaseClient.js
│   ├── model/                  Pokemon.js, PokemonType.js, Trainer.js
│   ├── repository/             pokedexRepository.js (fetch da API REST), favoriteRepository.js (rpc do Supabase)
│   ├── services/               pokedexService.js, favoriteService.js
│   ├── hooks/                  usePokedex.js (dados da API), useFavoritos.js, usePokedexFilters.js, useTheme.js
│   ├── utils/                  storage.js, text.js
│   ├── components/             IntroCover (capa), AppHeader, ScreenTabs, SyncIndicator, Emblem,
│   │                           FilterPanel (SearchBar, SortControl, TypeFilter), PokemonList,
│   │                           PokemonCard, PokemonDetails (prancha), StatRadar, StatBar,
│   │                           TrainerList (+ TrainerCard), TrainerAvatar, TypeBadge,
│   │                           FavoriteButton, PokemonImage, EmptyState, Icon,
│   │                           Modal, PokemonForm (cadastro/edição), ConfirmDelete
│   ├── App.jsx / App.css       estrutura: cabeçalho, índice, catálogo e prancha
│   ├── index.css               cores de papel e tinta (diurna/noturna), reset e botões
│   └── main.jsx
├── supabase_favorites.sql
├── .env.example
├── index.html                  favicon, fontes e script do tema
└── vite.config.js              base "./"
```

## Deploy na Vercel

1. Suba o projeto para o GitHub e importe em [vercel.com/new](https://vercel.com/new) (preset Vite).
2. Em **Environment Variables**, cadastre `VITE_API_URL` (endereço público do backend), `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. No backend, inclua a URL da Vercel em `CORS_ALLOWED_ORIGINS`.
3. **Deploy**. As variáveis `VITE_*` entram no build: se mudar alguma, faça *Redeploy*.

Não há rotas (as seções são abas), então não precisa de `vercel.json`. Com `base: "./"`, o `dist/` também funciona no GitHub Pages.

## Problemas comuns

| Sintoma | Solução |
| --- | --- |
| "Não foi possível carregar a Pokédex" | Subir o backend (`backend/`) e conferir o `VITE_API_URL` |
| Erro de CORS no console | Incluir a origem do frontend em `CORS_ALLOWED_ORIGINS` no backend |
| Indicador "Offline" / "Favoritos desativados" | Criar o `.env.local` e reiniciar o `npm run dev` |
| `Invalid API key` | Copiar de novo a chave publicável do projeto certo |
| `Could not find the function public.list_my_favorites` | Rodar o `supabase_favorites.sql` inteiro |
| `permission denied for function toggle_favorite` | Rodar o SQL inteiro (faltou o `grant execute`) |
| Indicador "Erro" com "sem resposta do Supabase" | Projeto pausado ou URL errada |
| Imagens com ponto de interrogação | Sem internet; o atlas continua funcionando |
| Treinador só com iniciais | Ajustar o nome do arquivo em `TRAINER_SPRITES` (`appConfig.js`) |

## Créditos

Pokémon, Pokédex, treinadores e suas imagens são marcas da Nintendo, Game Freak e The Pokémon Company. Sprites de treinadores: Pokémon Showdown. Projeto acadêmico, sem fins comerciais.

## Licença

MIT.
