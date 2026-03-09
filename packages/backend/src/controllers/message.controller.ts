import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// Get all messages received by the current logged-in user within the tenant
export const getMessages = async (req: Request, res: Response) => {
    try {
        const tenantId = req.tenantId;
        const userId = req.user?.id;
        if (!tenantId || !userId) return res.status(401).json({ message: 'Auth context lost' });

        const messages = await prisma.message.findMany({
            where: { tenantId, receiverId: userId },
            include: {
                sender: {
                    select: { id: true, firstName: true, lastName: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json(messages);
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ message: 'Internal server error while fetching messages' });
    }
};

// Get a single message and mark it as read
export const getMessageById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const tenantId = req.tenantId;
        const userId = req.user?.id;
        if (!tenantId || !userId) return res.status(401).json({ message: 'Auth context lost' });

        const message = await prisma.message.findFirst({
            where: { id, tenantId, receiverId: userId },
            include: {
                sender: {
                    select: { id: true, firstName: true, lastName: true, email: true }
                }
            }
        });

        if (!message) return res.status(404).json({ message: 'Message not found' });

        if (!message.isRead) {
            await prisma.message.update({ where: { id }, data: { isRead: true } });
        }

        res.json({ ...message, isRead: true });
    } catch (error) {
        console.error('Error fetching message:', error);
        res.status(500).json({ message: 'Internal server error while fetching message' });
    }
};

// Send a message
export const sendMessage = async (req: Request, res: Response) => {
    try {
        const tenantId = req.tenantId;
        const senderId = req.user?.id;
        if (!tenantId || !senderId) return res.status(401).json({ message: 'Auth context lost' });

        const { receiverId, subject, body } = req.body;
        if (!receiverId || !subject || !body) {
            return res.status(400).json({ message: 'receiverId, subject and body are required' });
        }

        const newMessage = await prisma.message.create({
            data: { tenantId, senderId, receiverId, subject, body }
        });

        res.status(201).json(newMessage);
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ message: 'Internal server error while sending message' });
    }
};

// Mark a message as read
export const markAsRead = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const tenantId = req.tenantId;
        const userId = req.user?.id;
        if (!tenantId || !userId) return res.status(401).json({ message: 'Auth context lost' });

        await prisma.message.updateMany({
            where: { id, tenantId, receiverId: userId },
            data: { isRead: true }
        });

        res.json({ message: 'Marked as read' });
    } catch (error) {
        console.error('Error marking message as read:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
