# Sirkular - Knowledge Engine for Hospital Ecosystem

## Overview

AI-powered knowledge assistant untuk ekosistem rumah sakit Indonesia. Platform ini membantu profesional kesehatan mengakses informasi regulasi, SOP, dan kebijakan BPJS secara instan menggunakan AI (Google Gemini).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui
- **AI**: Google Gemini 1.5 Flash
- **Payment**: Midtrans Snap (QRIS/E-Wallet/VA)

## Features

- **Landing Page** - Hero section, feature comparison (Tamu vs Supporter), donation pitch
- **Chat Hub** - AI chat dengan filter faskes (RS, Klinik, Puskesmas, Semua), kuota 10x untuk tamu
- **Dashboard** - Profil & Status akun, Private Vault (dokumen internal), Quick Access links
- **Sistem Donasi** - Midtrans QRIS + webhook untuk otomatis aktivasi akun Supporter
- **Session Management** - UUID-based session tracking (localStorage)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   │   └── src/routes/
│   │       ├── session.ts  # Session create/get
│   │       ├── chat.ts     # AI chat via Gemini
│   │       ├── payment.ts  # Midtrans Snap + webhook
│   │       └── documents.ts # Private vault (upload/list/delete)
│   └── sirkular/           # React + Vite frontend
│       └── src/
│           ├── pages/
│           │   ├── Home.tsx      # Landing page
│           │   ├── Chat.tsx      # AI Chat Hub
│           │   └── Dashboard.tsx # User dashboard
│           ├── components/
│           │   ├── layout/Navbar.tsx
│           │   └── payment/DonationModal.tsx
│           └── lib/session.ts    # Session ID management
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/
│       └── src/schema/
│           ├── users.ts    # sessions table
│           ├── chats.ts    # chat history
│           ├── payments.ts # payment records
│           └── documents.ts # private vault documents
```

## Environment Variables Required

- `GEMINI_API_KEY` - Google AI Studio API key
- `MIDTRANS_SERVER_KEY` - Midtrans Server Key (SB-Mid-server-... for sandbox)
- `MIDTRANS_CLIENT_KEY` - Midtrans Client Key (SB-Mid-client-... for sandbox)
- `DATABASE_URL` - PostgreSQL connection string (auto-provisioned by Replit)

## API Routes

- `POST /api/session` - Create/get session
- `GET /api/session/:sessionId` - Get session info
- `POST /api/chat` - Send message to AI (enforces quota)
- `GET /api/chat/history/:sessionId` - Get chat history
- `POST /api/payment/create` - Create Midtrans Snap transaction
- `POST /api/payment/webhook` - Midtrans webhook (auto-activates supporter)
- `GET /api/payment/status/:sessionId` - Check supporter status
- `POST /api/documents` - Upload document (supporter only)
- `GET /api/documents?sessionId=` - List documents
- `DELETE /api/documents/:id` - Delete document

## Monetization Flow

1. Tamu mendapat 10x pencarian gratis (berbasis session)
2. Saat kuota habis, muncul Midtrans Snap widget (QRIS/E-Wallet/VA)
3. Setelah donasi sukses, Midtrans kirim webhook ke `/api/payment/webhook`
4. Backend verifikasi signature, update `is_supporter = true` di DB
5. Frontend polling `/api/payment/status` setiap 3 detik untuk deteksi perubahan
6. Supporter mendapat unlimited search + akses Private Vault

## Midtrans Webhook URL

Untuk production: `https://[your-domain]/api/payment/webhook`
Set di Midtrans Dashboard > Settings > Configuration > Payment Notification URL

## DB Schema

- `sessions` - session tracking (sessionId, isSupporter, searchCount, searchLimit)
- `chats` - riwayat chat (sessionId, role, content, faskes)
- `payments` - riwayat donasi (orderId, sessionId, amount, status)
- `documents` - private vault (sessionId, fileName, fileSize, mimeType)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client & Zod from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes
