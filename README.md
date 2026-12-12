# Firebase Auth Service

## Sobre o projeto

API para administrar usuários do Firebase Authentication. Ela permite criar, listar, consultar, atualizar e remover contas de usuário, e só aceita requisições de administradores autenticados.

Login, logout, refresh token e recuperação de senha ficam com o Firebase Client SDK, no aplicativo cliente. Esta API valida os ID tokens e cuida da parte administrativa das contas.

## Arquitetura

O projeto é organizado em módulos:

- **Entrada (`src/server.ts`, `src/app.ts`)**: inicia o Fastify, registra as rotas e centraliza o tratamento de erros.
- **Configuração (`src/config`)**: lê e valida as variáveis de ambiente.
- **Infraestrutura (`src/infra/firebase`)**: inicializa o Firebase Admin SDK com a conta de serviço.
- **Autenticação (`src/modules/auth`)**: middleware que valida o ID token e exige o custom claim `admin: true`.
- **Usuários (`src/modules/users`)**: rotas, validação dos dados com Zod e serviço que chama o Firebase Auth.
- **Compartilhado (`src/shared`)**: classes de erro padronizadas.

## Diagrama

![Diagrama de arquitetura do firebase-auth-service](docs/arquitetura.svg)

## Linguagens e tecnologias

<table>
  <tr>
    <td align="center"><b>Linguagens</b></td>
    <td>
      <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript">
    </td>
  </tr>
  <tr>
    <td align="center"><b>Back-end</b></td>
    <td>
      <img src="https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white" alt="Node.js">
      <img src="https://img.shields.io/badge/Fastify-000000?style=flat&logo=fastify&logoColor=white" alt="Fastify">
      <img src="https://img.shields.io/badge/Zod-3E67B1?style=flat&logo=zod&logoColor=white" alt="Zod">
      dotenv
    </td>
  </tr>
  <tr>
    <td align="center"><b>Cloud</b></td>
    <td>
      <img src="https://img.shields.io/badge/Firebase-FFCA28?style=flat&logo=firebase&logoColor=white" alt="Firebase">
      Firebase Admin SDK
    </td>
  </tr>
  <tr>
    <td align="center"><b>Testes</b></td>
    <td>
      <img src="https://img.shields.io/badge/Vitest-6E9F18?style=flat&logo=vitest&logoColor=white" alt="Vitest">
    </td>
  </tr>
  <tr>
    <td align="center"><b>Ferramentas</b></td>
    <td>
      <img src="https://img.shields.io/badge/tsx-3178C6?style=flat" alt="tsx">
      tsc
    </td>
  </tr>
</table>

## Como executar

Pré-requisitos: Node.js 20 ou superior, um projeto no Firebase com Authentication habilitado e uma conta de serviço do Firebase Admin SDK.

1. Copie `.env.example` para `.env`.
2. Configure `FIREBASE_PROJECT_ID`.
3. Escolha uma forma de credencial: `GOOGLE_APPLICATION_CREDENTIALS` apontando para o JSON da conta de serviço, ou `FIREBASE_CLIENT_EMAIL` e `FIREBASE_PRIVATE_KEY`.

```bash
npm install
npm run dev
```

A API sobe em `http://127.0.0.1:3333`. Para validar e gerar o build:

```bash
npm run typecheck
npm test
npm run build
npm start
```

Nunca versione o arquivo `.env` nem o JSON da conta de serviço.

## Estrutura de pastas

```text
.
├── src/
│   ├── config/            # variáveis de ambiente
│   ├── infra/firebase/    # inicialização do Firebase Admin
│   ├── modules/
│   │   ├── auth/          # middleware de autenticação
│   │   └── users/         # rotas, schemas e serviço de usuários
│   ├── shared/            # erros padronizados
│   ├── app.ts             # montagem da aplicação
│   └── server.ts          # ponto de entrada
├── test/                  # testes com Vitest
└── .env.example           # modelo de configuração
```

## Detalhes do projeto

### Autorização

Todas as rotas `/users` exigem um ID token no header:

```text
Authorization: Bearer <firebase-id-token>
```

O usuário do token também precisa ter o custom claim `admin: true`, definido por um ambiente confiável com o Firebase Admin SDK.

### Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/health` | Verifica se a API está disponível |
| `POST` | `/users` | Cria um usuário |
| `GET` | `/users` | Lista usuários com `pageToken` e `maxResults` |
| `GET` | `/users/:uid` | Consulta um usuário |
| `PATCH` | `/users/:uid` | Atualiza um usuário |
| `DELETE` | `/users/:uid` | Remove um usuário |

Exemplo:

```bash
curl -X POST http://127.0.0.1:3333/users \
  -H "Authorization: Bearer <firebase-id-token>" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret123","displayName":"Novo usuário"}'
```

### Segurança

O projeto não inclui rate limiting, CORS nem banco de perfis. Antes de expor a API publicamente, adicione essas políticas e coloque o serviço atrás de HTTPS. Se uma credencial for publicada por engano, revogue-a no Google Cloud ou no Firebase e gere outra, porque apagar o arquivo não remove o segredo do histórico do Git.
