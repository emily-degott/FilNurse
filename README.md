# FilNurse

Siehe [CLAUDE.md](CLAUDE.md) für den fachlichen/technischen Projektüberblick und lokale
Entwicklung. Diese Datei deckt nur das Deployment ab.

## Deployment (Backend → Railway, Frontend → Vercel)

### 1. Backend auf Railway

1. Neues Railway-Projekt aus diesem Repo anlegen, **Root Directory** auf `apps/api` setzen
   (Railway liest dann automatisch [apps/api/railway.json](apps/api/railway.json) für Build-
   und Start-Befehl, inkl. `prisma migrate deploy` vor jedem Start).
2. PostgreSQL-Plugin im selben Railway-Projekt hinzufügen — `DATABASE_URL` wird automatisch
   als Env-Var injiziert.
3. Folgende Env-Vars in den Service-Settings setzen (siehe
   [apps/api/.env.example](apps/api/.env.example) für alle Namen):
   - `JWT_SECRET` — zufälliger String, z.B. `openssl rand -hex 32`.
   - `JWT_EXPIRES_IN=15m`, `REFRESH_TOKEN_TTL_DAYS=30`, `PASSWORD_RESET_TTL_MINUTES=60`.
   - `FRONTEND_URL` — die Vercel-Produktions-URL aus Schritt 2 (für CORS + Links in
     Verifikations-/Passwort-Reset-E-Mails). Kommagetrennt, falls zusätzlich eine
     Vercel-Preview-Domain erlaubt werden soll.
   - `RESEND_API_KEY`, `MAIL_FROM` — aus dem Resend-Dashboard.
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL`
     — aus dem Cloudflare-R2-Dashboard (R2_BUCKET muss vorher angelegt und öffentlich
     erreichbar gemacht werden, R2_PUBLIC_URL ist die zugehörige `r2.dev`- oder Custom-Domain).
4. Deploy auslösen. Danach einmalig per Railway-Shell den initialen Operator-Account anlegen:
   ```
   npx prisma db seed
   ```
   Legt `admin@filnurse.com` / `FilNurse2024!` an (idempotent, siehe
   [apps/api/README.md](apps/api/README.md#datenbank-seed)).

### 2. Frontend auf Vercel

1. Neues Vercel-Projekt aus diesem Repo anlegen, **Root Directory** auf `apps/web` setzen
   (Vercel liest dann [apps/web/vercel.json](apps/web/vercel.json) für Build-Output und die
   SPA-Rewrites, die Client-Routing bei direktem Aufruf einer Unterseite ermöglichen).
2. Env-Var `VITE_API_URL` auf die Railway-Backend-URL aus Schritt 1 setzen (Build-Time-Var,
   bei Änderung neu deployen).
3. Deploy auslösen, die resultierende Vercel-URL danach in Railway als `FRONTEND_URL`
   nachtragen (Schritt 1.3) und das Backend neu deployen, damit CORS greift.

### Danach

Die App ist live. Eine Klinik kann sich unter `/register` selbst registrieren, ihre E-Mail
bestätigen und ein Profil anlegen. Agentur-Accounts legt ausschließlich der Operator-Account
an (`POST /agency`, RA-8042-Leitplanke — siehe [CLAUDE.md](CLAUDE.md#ra-8042-compliance)).
