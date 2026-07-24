# Database Setup Notes

The database is built using Prisma ORM with SQLite.
The primary files are located in `backend/prisma/`.

## Schema & Migrations
- Prisma schema is defined in `backend/prisma/schema.prisma`.
- Instead of traditional migration files, the SQLite database (`dev.db`) is synced using `npx prisma db push` or `npx prisma migrate dev`.

## Seed Data
- The seeding script is located at `backend/prisma/seed.js`.
- It populates the database with default Users and Tickets to enable immediate testing.

## Local Setup
1. Navigate to the `backend` directory.
2. Run `npm install` to install dependencies.
3. Run `npx prisma generate` to generate the Prisma client.
4. Run `npx prisma db push` to initialize the SQLite database schema.
5. Run `npx prisma db seed` to populate seed data.
