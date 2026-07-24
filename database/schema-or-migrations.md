# Database Schema

The schema and migrations for this project are handled by Prisma.

You can find the Prisma schema file here:
[schema.prisma](../../backend/prisma/schema.prisma)

Since this project uses SQLite for local development, we sync the schema using `npx prisma db push` rather than traditional migration files.
