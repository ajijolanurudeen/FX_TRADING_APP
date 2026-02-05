# FX Trading App - Backend API

Production-ready FX trading platform with NestJS, PostgreSQL, and TypeORM. Multi-currency wallets with real-time conversions.

##  Quick Start

```bash
# Install dependencies
npm install

# Setup database
psql -U postgres -c "CREATE DATABASE fx_trading_db;"
psql -U fx_user -d fx_trading_db -f database-setup.sql

# Configure .env and run
npm run start:dev
```
# Postman documentation
https://documenter.getpostman.com/view/25345387/2sBXc7MkKr

API Docs: `http://localhost:3000/api/docs`

## 🔑 Key Assumptions

- **Multi-Currency**: Separate balances per currency (NGN, USD, EUR, GBP, JPY, CAD) - no base currency conversions
- **Email Verification**: OTP required before trading (6-digit, 10-min expiry)
- **Exchange Rates**: Fetched from external API, cached 15 minutes with expired fallback on API failure
- **Atomic Transactions**: All wallet operations use database transactions with automatic rollback
- **Balance Constraints**: Database-level checks prevent negative balances and overdrafts

## 🏛 Architectural Decisions

1. **Separate Balance Per Currency**: Eliminates conversion complexity, improves auditability and scalability
2. **Pessimistic Locking**: Database locks prevent race conditions in concurrent wallet operations
3. **Database-Backed Caching**: PostgreSQL caching for FX rates (no Redis dependency)
4. **Manual Schema Management**: SQL scripts instead of TypeORM auto-sync for production safety
5. **Unique Transaction References**: `{TYPE}-{TIMESTAMP}-{RANDOM}` format ensures idempotency
6. **JSONB Metadata**: Flexible transaction context without schema migrations

## 📚 Core Endpoints

- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login (JWT)
- `POST /api/v1/wallet/fund` - Add funds
- `POST /api/v1/wallet/convert` - Convert currency
- `GET /api/v1/transactions` - History

**Tech Stack**: NestJS • PostgreSQL • TypeORM • JWT • Passport