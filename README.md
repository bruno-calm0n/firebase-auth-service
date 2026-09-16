# Firebase Auth Service

API Node.js com TypeScript e Fastify para gerenciamento administrativo de usuários do Firebase Authentication.

## Pré-requisitos

- Node.js 20 ou superior
- Um projeto no Firebase com Authentication habilitado
- Uma conta de serviço do Firebase Admin SDK

O login, logout, refresh token e recuperação de senha devem ser feitos pelo Firebase Client SDK. Esta API valida ID tokens e administra contas de usuário.

## Configuração

1. Copie `.env.example` para `.env`.
2. Configure `FIREBASE_PROJECT_ID`.
3. Escolha uma forma de credencial:
   - defina `GOOGLE_APPLICATION_CREDENTIALS` apontando para um JSON local da conta de serviço; ou
   - defina `FIREBASE_CLIENT_EMAIL` e `FIREBASE_PRIVATE_KEY`.
4. Nunca versione o JSON da conta de serviço ou o arquivo `.env`.

O arquivo `.env.example` contém apenas nomes de variáveis e placeholders. Em produção, injete os valores pelo gerenciador de secrets da hospedagem. Não coloque credenciais, tokens, chaves privadas ou arquivos de conta de serviço no código, no README ou no Git.

Para executar localmente:

```bash
npm install
npm run dev
```

Para validar e gerar o build:

```bash
npm run typecheck
npm test
npm run build
npm start
```

## Autorização administrativa

Todas as rotas `/users` exigem um ID token no header:

```text
Authorization: Bearer <firebase-id-token>
```

Além disso, o usuário do token precisa ter o custom claim `admin: true`. Esse claim deve ser definido por um ambiente confiável usando o Firebase Admin SDK, nunca recebido diretamente do cliente.

## Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/health` | Verifica se a API está disponível |
| POST | `/users` | Cria um usuário |
| GET | `/users` | Lista usuários com `pageToken` e `maxResults` |
| GET | `/users/:uid` | Consulta um usuário |
| PATCH | `/users/:uid` | Atualiza um usuário |
| DELETE | `/users/:uid` | Remove um usuário |

Exemplo de criação:

```bash
curl -X POST http://127.0.0.1:3333/users \
  -H "Authorization: Bearer <firebase-id-token>" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret123","displayName":"Novo usuário"}'
```

## Segurança

Este projeto não inclui rate limiting, CORS ou banco de perfis. Antes de expor a API publicamente, adicione essas políticas conforme o ambiente e coloque o serviço atrás de HTTPS e uma camada de controle de tráfego.

Antes do primeiro push para um repositório público:

```bash
git diff -- . 
git status --short --ignored
```

Confirme que apenas `.env.example` está presente como exemplo e que `.env`, arquivos de conta de serviço, chaves privadas e `dist/` estão ignorados. Se uma credencial já tiver sido publicada, revogue-a no Google Cloud/Firebase e gere outra; apenas apagar o arquivo não remove o segredo do histórico Git.