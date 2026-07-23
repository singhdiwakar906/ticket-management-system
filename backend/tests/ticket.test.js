import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import app from '../src/app.js';

const prisma = new PrismaClient();

describe('Ticket API and State Machine Integration Tests', () => {
  let adminUser;
  let customerUser;
  let sampleTicket;

  beforeAll(async () => {
    // Clean database tables before tests
    await prisma.comment.deleteMany({});
    await prisma.ticket.deleteMany({});
    await prisma.user.deleteMany({});

    // Create seed users for test validation
    adminUser = await prisma.user.create({
      data: {
        name: 'Test Admin',
        email: 'testadmin@example.com',
        role: 'ADMIN',
      },
    });

    customerUser = await prisma.user.create({
      data: {
        name: 'Test Customer',
        email: 'testcustomer@example.com',
        role: 'CUSTOMER',
      },
    });
  });

  it('should validate missing title and description when creating ticket', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({
        title: '',
        description: '',
        priority: 'MEDIUM',
        createdById: customerUser.id,
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details).toContain('Title missing');
    expect(res.body.details).toContain('Description missing');
  });

  it('should successfully create a ticket with default OPEN status', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({
        title: 'Need help with login',
        description: 'Unable to login via the login button',
        priority: 'HIGH',
        createdById: customerUser.id,
      });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Need help with login');
    expect(res.body.status).toBe('OPEN');
    sampleTicket = res.body;
  });

  it('should transition status from OPEN to IN_PROGRESS successfully', async () => {
    const res = await request(app)
      .patch(`/api/tickets/${sampleTicket.id}/status`)
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('IN_PROGRESS');
  });

  it('should reject invalid transition from IN_PROGRESS to CLOSED directly', async () => {
    const res = await request(app)
      .patch(`/api/tickets/${sampleTicket.id}/status`)
      .send({ status: 'CLOSED' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid state transition');
  });

  it('should transition from IN_PROGRESS to RESOLVED successfully', async () => {
    const res = await request(app)
      .patch(`/api/tickets/${sampleTicket.id}/status`)
      .send({ status: 'RESOLVED' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('RESOLVED');
  });

  it('should reject transition from RESOLVED back to OPEN', async () => {
    const res = await request(app)
      .patch(`/api/tickets/${sampleTicket.id}/status`)
      .send({ status: 'OPEN' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid state transition');
  });

  it('should transition from RESOLVED to CLOSED successfully', async () => {
    const res = await request(app)
      .patch(`/api/tickets/${sampleTicket.id}/status`)
      .send({ status: 'CLOSED' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('CLOSED');
  });

  it('should reject transition from CLOSED back to OPEN', async () => {
    const res = await request(app)
      .patch(`/api/tickets/${sampleTicket.id}/status`)
      .send({ status: 'OPEN' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid state transition');
  });

  it('should filter tickets based on search text', async () => {
    // Create another ticket
    await request(app)
      .post('/api/tickets')
      .send({
        title: 'Billing issue',
        description: 'Overcharged by ten dollars',
        priority: 'LOW',
        createdById: customerUser.id,
      });

    // Search for "login"
    const searchRes = await request(app)
      .get('/api/tickets?search=login');

    expect(searchRes.status).toBe(200);
    expect(searchRes.body.length).toBe(1);
    expect(searchRes.body[0].title).toBe('Need help with login');

    // Search for "Billing"
    const billingRes = await request(app)
      .get('/api/tickets?search=Billing');
    expect(billingRes.status).toBe(200);
    expect(billingRes.body.length).toBe(1);
    expect(billingRes.body[0].title).toBe('Billing issue');
  });
});
