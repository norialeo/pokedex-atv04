# Pokédex Full Stack: React + Spring Boot + MongoDB

**Atividade 04.** A Pokédex da Atividade 03 (React + Vite) deixou de ler o `pokedex-data.json`: agora os dados vêm de uma **API REST em Spring Boot**, guardados no **MongoDB**, e foram carregados a partir do `Script_Pokedex.sql`.

```
Script_Pokedex.sql ──(carga inicial)──▶ MongoDB ◀── Spring Boot REST API ◀── React + Vite
```

## Estrutura

```
pokedex/
├── frontend/              React + Vite (interface da Atividade 03 + cadastro, edição e exclusão)
├── backend/               Spring Boot 4 + Spring Data MongoDB (API REST)
├── Script_Pokedex.sql     fonte dos dados (lida pelo backend na primeira execução)
└── README.md
```

## Pré-requisitos

| Ferramenta | Versão |
| --- | --- |
| Java (JDK) | 17 ou mais recente |
| Node.js | 20.19+ ou 22.12+ |
| MongoDB | Cluster no [MongoDB Atlas](https://www.mongodb.com/atlas) (gratuito) **ou** MongoDB local na porta 27017 |

O Maven não precisa estar instalado: o projeto usa o Maven Wrapper (`mvnw` / `mvnw.cmd`).

## 1. Configurar o MongoDB Atlas

1. Crie uma conta no MongoDB Atlas e um cluster **M0 (Free)**.
2. **Database Access** → *Add New Database User*: crie um usuário e senha (permissão *Read and write to any database*).
3. **Network Access** → *Add IP Address*: adicione o seu IP (ou `0.0.0.0/0` para testes).
4. **Database** → *Connect* → *Drivers*: copie a string de conexão, algo como
   `mongodb+srv://<usuario>:<senha>@<cluster>.mongodb.net/?retryWrites=true&w=majority`.
5. No backend, copie o exemplo e cole a string no `.env`:

   ```bash
   cd backend
   cp .env.example .env        # no Windows (PowerShell): Copy-Item .env.example .env
   ```

   ```env
   MONGODB_URI=mongodb+srv://<usuario>:<senha>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DATABASE=pokedex
   ```

> 🔐 **As credenciais não vão para o GitHub.** O `backend/.env` está no `.gitignore`; só o `.env.example` (sem senha) é versionado. Também dá para usar variáveis de ambiente do sistema (`MONGODB_URI`, `MONGODB_DATABASE`) em vez do arquivo.

Sem `MONGODB_URI`, o backend tenta um MongoDB local em `mongodb://localhost:27017`.

## 2. Rodar o backend

```bash
cd backend
./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run
```

A API sobe em **http://localhost:8080**. Na primeira execução, o log mostra a carga:

```
Coleção types: 18 documentos inseridos.
Coleção pokemons: 151 documentos inseridos.
Coleção trainers: 12 documentos inseridos.
```

Cada coleção só é carregada se estiver vazia, então o que for cadastrado, editado ou excluído pela API continua lá depois de reiniciar. Para voltar aos dados originais do script, rode uma vez com `SEED_RESET=true` (no `.env` ou como variável de ambiente).

Testes automáticos (não precisam de MongoDB): `./mvnw test`.

## 3. Rodar o frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Acesse **http://localhost:5173**. O frontend chama `http://localhost:8080/api`; para outro endereço, crie `frontend/.env.local` com `VITE_API_URL=...` (veja `frontend/.env.example`). Os favoritos continuam opcionais, no Supabase, como na Atividade 03 (detalhes em [`frontend/README.md`](frontend/README.md)).

## Modelagem: do SQL para documentos

O `Script_Pokedex.sql` tem 5 tabelas. No MongoDB, as tabelas de relacionamento viraram arrays dentro dos documentos:

| Tabelas no SQL | Coleção | Documento |
| --- | --- | --- |
| `Pokemon` + `Rel_Pokemon_Type` | `pokemons` | `{ "_id": 25, "name": "Pikachu", "hp": 35, "attack": 55, "defense": 30, "specialAttack": 50, "specialDefense": 40, "speed": 90, "types": ["Electric"] }` |
| `Types` | `types` | `{ "_id": 5, "name": "Electric" }` |
| `Trainers` + `Rel_Trainer_Pokemon` | `trainers` | `{ "_id": 6, "name": "Koga", "badges": 5, "pokemonIds": [48, 48, 48, 49] }` |

- Os tipos ficam embutidos no Pokémon pelo nome, na ordem do script (o primeiro é o principal). Quem não tem tipo no script (o Mew) fica com `types: []` e aparece como "Sem tipo" (Typeless).
- O time do treinador guarda os IDs na ordem do script e **com repetições** (o Koga tem três Venonat).
- A carga é feita pelo `DatabaseSeeder` com um leitor de `INSERT INTO` próprio (`SqlScriptParser`), sem MySQL nem outro banco relacional. O script fica só na raiz; o `pom.xml` o coloca no classpath.

## API REST

Base: `http://localhost:8080/api`

### Pokémon (obrigatórios)

| Método | Endpoint | Descrição | Respostas |
| --- | --- | --- | --- |
| GET | `/pokemons` | Lista todos (por número) | 200 |
| GET | `/pokemons/{id}` | Busca pelo ID | 200, 404 |
| POST | `/pokemons` | Cadastra | 201 (+ `Location`), 400, 409 |
| PUT | `/pokemons/{id}` | Atualiza | 200, 400, 404, 409 |
| DELETE | `/pokemons/{id}` | Remove (e tira dos times dos treinadores) | 204, 404 |

### Extras (desafio opcional)

| Método | Endpoint | Descrição |
| --- | --- | --- |
| GET | `/pokemons?name=chu` | Busca por nome (contém, sem diferenciar maiúsculas) |
| GET | `/pokemons?type=fire` | Pokémon de um tipo (pode combinar com `name`) |
| GET | `/types` | Tipos |
| GET | `/types/{nome}/pokemons` | Pokémon de um tipo |
| GET | `/trainers` | Treinadores com o time (`pokemonIds`) |
| GET | `/trainers/{id}` | Um treinador |
| GET | `/pokemons/{id}/trainers` | Treinadores que têm o Pokémon no time |

### Corpo do POST / PUT

```json
{
  "id": 152,
  "name": "Chikorita",
  "hp": 45,
  "attack": 49,
  "defense": 65,
  "specialAttack": 49,
  "specialDefense": 65,
  "speed": 45,
  "types": ["Grass"]
}
```

- `id` é opcional no POST (sem ele, a API usa o maior número + 1) e ignorado no PUT.
- `name` é obrigatório (até 30 caracteres) e não pode repetir outro Pokémon.
- Os seis atributos são obrigatórios, de 1 a 255.
- `types`: de 0 a 2 nomes existentes em `/types`, sem diferenciar maiúsculas (`"fire"` vira `"Fire"`).

Erros seguem um formato único:

```json
{
  "timestamp": "2026-11-26T21:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Dados inválidos.",
  "path": "/api/pokemons",
  "fields": { "hp": "deve ser no máximo 255" }
}
```

### Testando com Postman / Insomnia / Thunder Client / curl

```bash
curl http://localhost:8080/api/pokemons/25
curl "http://localhost:8080/api/pokemons?type=dragon"
curl -X POST http://localhost:8080/api/pokemons -H "Content-Type: application/json" \
     -d '{"name":"Chikorita","hp":45,"attack":49,"defense":65,"specialAttack":49,"specialDefense":65,"speed":45,"types":["Grass"]}'
curl -X PUT http://localhost:8080/api/pokemons/152 -H "Content-Type: application/json" \
     -d '{"name":"Chikorita","hp":50,"attack":49,"defense":65,"specialAttack":49,"specialDefense":65,"speed":45,"types":["Grass"]}'
curl -X DELETE http://localhost:8080/api/pokemons/152
```

## Backend: camadas

```
backend/src/main/java/br/com/pokedex/api/
├── controller/   PokemonController, PokemonTypeController, TrainerController   (rotas REST)
├── service/      PokemonService, PokemonTypeService, TrainerService            (regras de negócio)
├── repository/   PokemonRepository, PokemonTypeRepository, TrainerRepository   (Spring Data MongoDB)
├── model/        Pokemon, PokemonType, Trainer                                 (@Document)
├── dto/          PokemonRequest (validação), ErrorResponse
├── exception/    ApiException, GlobalExceptionHandler                          (erros em JSON)
├── config/       CorsConfig                                                    (libera o frontend)
└── seed/         DatabaseSeeder, SqlScriptParser                               (carga do Script_Pokedex.sql)
```

## Frontend: o que mudou da Atividade 03

- `src/data/pokedex-data.json` foi removido. `repository/pokedexRepository.js` faz as chamadas `fetch` à API e `hooks/usePokedex.js` carrega `/types`, `/pokemons` e `/trainers`.
- A interface continua a mesma: pesquisa, filtro por tipo, ordenação, detalhes com atributos, treinadores e favoritos.
- Novo: botão **Novo Pokémon** na seção Espécies e botões **Editar** e **Excluir** nos detalhes. Todos persistem no MongoDB pela API.
- Sem backend, a tela mostra "Não foi possível carregar a Pokédex" com o botão "Tentar de novo".

## Variáveis de ambiente

| Onde | Variável | Padrão | Para quê |
| --- | --- | --- | --- |
| backend | `MONGODB_URI` | `mongodb://localhost:27017` | Conexão com o MongoDB (Atlas ou local) |
| backend | `MONGODB_DATABASE` | `pokedex` | Nome do banco |
| backend | `PORT` | `8080` | Porta da API |
| backend | `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,...` | Origens do frontend liberadas |
| backend | `SEED_RESET` | `false` | `true` apaga e recarrega as coleções a partir do script |
| frontend | `VITE_API_URL` | `http://localhost:8080/api` | Endereço da API |

## Problemas comuns

| Sintoma | Solução |
| --- | --- |
| Backend demora ~30 s e falha com `MongoTimeoutException` | `MONGODB_URI` errada, IP fora do *Network Access* do Atlas ou MongoDB local parado |
| `bad auth : authentication failed` | Usuário/senha do Atlas errados (caracteres especiais na senha precisam de *URL encoding*) |
| Frontend: "Não foi possível carregar a Pokédex" | Backend não está rodando ou `VITE_API_URL` errado |
| Erro de CORS no console | Incluir a origem do frontend em `CORS_ALLOWED_ORIGINS` |
| Quero os dados originais de volta | Rodar o backend uma vez com `SEED_RESET=true` |
