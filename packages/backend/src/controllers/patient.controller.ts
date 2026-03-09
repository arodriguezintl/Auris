import { Request, Response } from 'express';
import prisma from '../utils/prisma';

// Get all patients for the current tenant
export const getPatients = async (req: Request, res: Response) => {
    try {
        const tenantId = req.tenantId;
        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        const patients = await prisma.patient.findMany({
            where: { tenantId, isActive: true },
            orderBy: { lastName: 'asc' },
        });

        res.json(patients);
    } catch (error) {
        console.error('Error fetching patients:', error);
        res.status(500).json({ message: 'Internal server error while fetching patients' });
    }
};

// Get a single patient by ID for the current tenant
export const getPatientById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const tenantId = req.tenantId;
        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        const patient = await prisma.patient.findFirst({
            where: { id, tenantId },
            include: {
                appointments: {
                    orderBy: { date: 'desc' },
                },
                medicalRecords: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!patient) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        res.json(patient);
    } catch (error) {
        console.error('Error fetching patient:', error);
        res.status(500).json({ message: 'Internal server error while fetching patient' });
    }
};

// Create a new patient
export const createPatient = async (req: Request, res: Response) => {
    try {
        const tenantId = req.tenantId;
        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        const { firstName, lastName, email, phone, dateOfBirth, gender, address, bloodType, allergies, conditions } = req.body;

        const newPatient = await prisma.patient.create({
            data: {
                tenantId,
                firstName,
                lastName,
                email,
                phone,
                dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
                gender,
                address,
                bloodType,
                allergies: allergies || [],
                conditions: conditions || [],
            }
        });

        res.status(201).json(newPatient);
    } catch (error) {
        console.error('Error creating patient:', error);
        res.status(500).json({ message: 'Internal server error while creating patient' });
    }
};

// Update an existing patient
export const updatePatient = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const tenantId = req.tenantId;
        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        const updateData = { ...req.body };
        // Prevent tenant escalation
        delete updateData.tenantId;
        if (updateData.dateOfBirth) {
            updateData.dateOfBirth = new Date(updateData.dateOfBirth);
        }

        // RLS will also safeguard this if Prisma is wired perfectly, but explicit where is safer
        const patient = await prisma.patient.updateMany({
            where: { id, tenantId },
            data: updateData
        });

        if (patient.count === 0) {
            return res.status(404).json({ message: 'Patient not found or unauthorized' });
        }

        const updatedPatient = await prisma.patient.findUnique({ where: { id } });
        res.json(updatedPatient);
    } catch (error) {
        console.error('Error updating patient:', error);
        res.status(500).json({ message: 'Internal server error while updating patient' });
    }
};

// Delete (archive) a patient
export const deletePatient = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const tenantId = req.tenantId;
        if (!tenantId) return res.status(401).json({ message: 'Tenant context lost' });

        const patient = await prisma.patient.updateMany({
            where: { id, tenantId },
            data: { isActive: false }
        });

        if (patient.count === 0) {
            return res.status(404).json({ message: 'Patient not found or unauthorized' });
        }

        res.json({ message: 'Patient archived successfully' });
    } catch (error) {
        console.error('Error deleting patient:', error);
        res.status(500).json({ message: 'Internal server error while deleting patient' });
    }
};
