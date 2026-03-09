import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// Get all appointments for the current tenant
export const getAppointments = async (req: Request, res: Response) => {
    try {
        const tenantId = req.tenantId;
        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        const appointments = await prisma.appointment.findMany({
            where: { tenantId },
            include: {
                patient: {
                    select: { id: true, firstName: true, lastName: true, email: true, phone: true }
                },
                doctor: {
                    select: { firstName: true, lastName: true }
                }
            },
            orderBy: { date: 'asc' },
        });

        res.json(appointments);
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({ message: 'Internal server error while fetching appointments' });
    }
};

// Create a new appointment
export const createAppointment = async (req: Request, res: Response) => {
    try {
        const tenantId = req.tenantId;
        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        const { patientId, doctorId, date, type, status, notes } = req.body;

        const newAppointment = await prisma.appointment.create({
            data: {
                tenantId,
                patientId,
                doctorId,
                date: new Date(date),
                type,
                status: status || 'Scheduled',
                notes,
            }
        });

        res.status(201).json(newAppointment);
    } catch (error) {
        console.error('Error creating appointment:', error);
        res.status(500).json({ message: 'Internal server error while creating appointment' });
    }
};

// Update an existing appointment
export const updateAppointment = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const tenantId = req.tenantId;
        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        const updateData = { ...req.body };
        // Prevent tenant scaling
        delete updateData.tenantId;
        delete updateData.patientId;
        delete updateData.doctorId;
        if (updateData.date) {
            updateData.date = new Date(updateData.date);
        }

        const appointment = await prisma.appointment.updateMany({
            where: { id, tenantId },
            data: updateData
        });

        if (appointment.count === 0) {
            return res.status(404).json({ message: 'Appointment not found or unauthorized' });
        }

        const updatedAppointment = await prisma.appointment.findUnique({ where: { id } });
        res.json(updatedAppointment);
    } catch (error) {
        console.error('Error updating appointment:', error);
        res.status(500).json({ message: 'Internal server error while updating appointment' });
    }
};

// Delete an appointment
export const deleteAppointment = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const tenantId = req.tenantId;
        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        // Update to cancelled instead of hard delete
        const appointment = await prisma.appointment.updateMany({
            where: { id, tenantId },
            data: { status: 'Cancelled' }
        });

        if (appointment.count === 0) {
            return res.status(404).json({ message: 'Appointment not found or unauthorized' });
        }

        res.json({ message: 'Appointment cancelled successfully' });
    } catch (error) {
        console.error('Error deleting appointment:', error);
        res.status(500).json({ message: 'Internal server error while deleting appointment' });
    }
};
