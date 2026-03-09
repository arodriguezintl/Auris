import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// Get all medical records for the current tenant and doctor
export const getRecords = async (req: Request, res: Response) => {
    try {
        const tenantId = req.tenantId;
        const doctorId = (req as any).user.id;

        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        const records = await prisma.medicalRecord.findMany({
            where: { tenantId, doctorId },
            include: {
                patient: {
                    select: { firstName: true, lastName: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json(records);
    } catch (error) {
        console.error('Error fetching records:', error);
        res.status(500).json({ message: 'Internal server error while fetching records' });
    }
};
