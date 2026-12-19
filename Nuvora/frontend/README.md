# Nuvora Frontend

E-commerce premium (React 19 + Vite 8 + TypeScript + Firebase Auth).

## Pré-requisitos

- Node.js 20+
- Conta Firebase (Authentication + Firestore)

## Setup

```bash
cd Nuvora/Nuvora/frontend
cp .env.example .env
# Preencha VITE_FIREBASE_* com os valores do Console Firebase

npm install
npm run dev
```

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção → `dist/` |
| `npm run preview` | Preview do build |
| `npm run lint` | oxlint |

## Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com)
2. Ative **Authentication → Google**
3. Adicione domínios autorizados: `localhost`, seu domínio de produção
4. Crie um app Web e copie as credenciais para `.env`
5. Ative Firestore e publique `firestore.rules`

### Capacitor / WebView

Login Google via popup **não funciona** em WebViews nativos.
Solução recomendada: `@capacitor-firebase/authentication` (fluxo nativo).
A versão web continua intacta com popup/redirect.

## Arquitetura

```
src/
  app/           App, router, providers, layout
  components/ui/ Logo, Icons, Skeleton, Toast, ErrorBoundary
  features/      auth, catalog, product, cart, favorites, checkout, account, home, toast
  hooks/         useMediaQuery, useDebounce, useLocalStorage, useBodyScrollLock, useOnClickOutside
  lib/           firebase, format, cep, validators
  data/          products
  styles/        tokens, base
  types/
```

## Rotas

| Rota | Protegida |
|------|-----------|
| `/` | Não |
| `/produtos` | Não |
| `/produto/:id` | Não |
| `/checkout` | Sim |
| `/entrar` | Não |
| `/minha-conta/*` | Sim |

## Capacitor

`webDir` em `capacitor.config.json` aponta para `Nuvora/frontend/dist`.
Após `npm run build`:

```bash
npx cap sync android
```
