import express from 'express';
import { PrismaClient } from '@prisma/client';
import { isValidTransition, TicketStatus } from './stateMachine.js';

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/users - Fetch all users (for seed and switcher)
router.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Server error retrieving users' });
  }
});

// GET /api/tickets - Fetch all tickets with status filtering and searching
router.get('/tickets', async (req, res) => {
  try {
    const { status, search } = req.query;

    const where = {};

    // 1. Status Filter
    if (status) {
      where.status = status.toUpperCase();
    }

    // 2. Search query (title or description)
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const tickets = await prisma.ticket.findMany({
      where,
      include: {
        createdBy: true,
        assignedTo: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    res.json(tickets);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ error: 'Server error retrieving tickets' });
  }
});

// GET /api/tickets/:id - Fetch single ticket with relations and comments
router.get('/tickets/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        createdBy: true,
        assignedTo: true,
        comments: {
          include: {
            createdBy: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(ticket);
  } catch (error) {
    console.error('Error fetching ticket details:', error);
    res.status(500).json({ error: 'Server error retrieving ticket details' });
  }
});

// POST /api/tickets - Create a new ticket
router.post('/tickets', async (req, res) => {
  try {
    const { title, description, priority, createdById, assignedToId } = req.body;

    const errors = [];

    // Validation
    if (!title || typeof title !== 'string' || title.trim() === '') {
      errors.push('Title missing');
    }
    if (!description || typeof description !== 'string' || description.trim() === '') {
      errors.push('Description missing');
    }

    const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];
    if (!priority || !validPriorities.includes(priority.toUpperCase())) {
      errors.push('Invalid priority');
    }

    if (!createdById) {
      errors.push('CreatedBy user ID is required');
    } else {
      // Check if user exists
      const creator = await prisma.user.findUnique({ where: { id: createdById } });
      if (!creator) {
        errors.push('Creator user not found');
      }
    }

    if (assignedToId) {
      const assignee = await prisma.user.findUnique({ where: { id: assignedToId } });
      if (!assignee) {
        errors.push('Assigned user not found');
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const ticket = await prisma.ticket.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        priority: priority.toUpperCase(),
        status: TicketStatus.OPEN, // default
        createdById,
        assignedToId: assignedToId || null,
      },
      include: {
        createdBy: true,
        assignedTo: true,
      },
    });

    res.status(201).json(ticket);
  } catch (error) {
    console.error('Error creating ticket:', error);
    res.status(500).json({ error: 'Server error creating ticket' });
  }
});

// PUT /api/tickets/:id - Edit ticket details
router.put('/tickets/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, assignedToId } = req.body;

    // Check if ticket exists
    const existingTicket = await prisma.ticket.findUnique({ where: { id } });
    if (!existingTicket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const errors = [];
    if (!title || typeof title !== 'string' || title.trim() === '') {
      errors.push('Title missing');
    }
    if (!description || typeof description !== 'string' || description.trim() === '') {
      errors.push('Description missing');
    }

    const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];
    if (!priority || !validPriorities.includes(priority.toUpperCase())) {
      errors.push('Invalid priority');
    }

    if (assignedToId) {
      const assignee = await prisma.user.findUnique({ where: { id: assignedToId } });
      if (!assignee) {
        errors.push('Assigned user not found');
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: {
        title: title.trim(),
        description: description.trim(),
        priority: priority.toUpperCase(),
        assignedToId: assignedToId || null,
      },
      include: {
        createdBy: true,
        assignedTo: true,
      },
    });

    res.json(updatedTicket);
  } catch (error) {
    console.error('Error editing ticket:', error);
    res.status(500).json({ error: 'Server error editing ticket' });
  }
});

// PATCH /api/tickets/:id/status - Change status with State Machine Validation
router.patch('/tickets/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const upperStatus = status.toUpperCase();
    if (!Object.values(TicketStatus).includes(upperStatus)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Fetch the ticket to inspect current status
    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Evaluate against the State Machine
    if (!isValidTransition(ticket.status, upperStatus)) {
      return res.status(400).json({ error: 'Invalid state transition' });
    }

    // Update status
    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: {
        status: upperStatus,
      },
      include: {
        createdBy: true,
        assignedTo: true,
      },
    });

    res.json(updatedTicket);
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Server error updating status' });
  }
});

// POST /api/tickets/:id/comments - Add comment to a ticket
router.post('/tickets/:id/comments', async (req, res) => {
  try {
    const { id } = req.params;
    const { message, createdById } = req.body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ error: 'Message is required' });
    }

    if (!createdById) {
      return res.status(400).json({ error: 'CreatedBy user ID is required' });
    }

    // Check ticket exists
    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Check user exists
    const user = await prisma.user.findUnique({ where: { id: createdById } });
    if (!user) {
      return res.status(400).json({ error: 'User not found' });
    }

    const comment = await prisma.comment.create({
      data: {
        message: message.trim(),
        ticketId: id,
        createdById,
      },
      include: {
        createdBy: true,
      },
    });

    res.status(201).json(comment);
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: 'Server error creating comment' });
  }
});

export default router;
