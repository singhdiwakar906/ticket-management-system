import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clean up
  await prisma.comment.deleteMany({});
  await prisma.ticket.deleteMany({});
  await prisma.user.deleteMany({});

  // Seed Users
  const alice = await prisma.user.create({
    data: {
      name: 'Alice Smith',
      email: 'alice@example.com',
      role: 'ADMIN',
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: 'Bob Johnson',
      email: 'bob@example.com',
      role: 'AGENT',
    },
  });

  const charlie = await prisma.user.create({
    data: {
      name: 'Charlie Brown',
      email: 'charlie@example.com',
      role: 'CUSTOMER',
    },
  });

  const dave = await prisma.user.create({
    data: {
      name: 'Dave Wilson',
      email: 'dave@example.com',
      role: 'AGENT',
    },
  });

  console.log('Seeded Users successfully.');

  // Seed Tickets
  const ticket1 = await prisma.ticket.create({
    data: {
      title: 'Login button broken on login page',
      description: 'The submit button on the login page does not respond to clicks in Safari.',
      priority: 'HIGH',
      status: 'OPEN',
      createdById: charlie.id,
      assignedToId: bob.id,
    },
  });

  const ticket2 = await prisma.ticket.create({
    data: {
      title: 'Database latency is high',
      description: 'We are experiencing elevated latency spikes when querying the database.',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      createdById: alice.id,
      assignedToId: dave.id,
    },
  });

  const ticket3 = await prisma.ticket.create({
    data: {
      title: 'Cannot login with OAuth option',
      description: 'Getting a 500 error when clicking the Sign in with Google button.',
      priority: 'MEDIUM',
      status: 'OPEN',
      createdById: charlie.id,
    },
  });

  console.log('Seeded Tickets successfully.');

  // Seed Comments
  await prisma.comment.create({
    data: {
      ticketId: ticket1.id,
      message: 'I have reproduced this issue on Safari 16. Checking developer console logs.',
      createdById: bob.id,
    },
  });

  await prisma.comment.create({
    data: {
      ticketId: ticket1.id,
      message: 'Thanks for the quick response! This is blocking our staging launch.',
      createdById: charlie.id,
    },
  });

  console.log('Seeded Comments successfully.');
  console.log('Database seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
