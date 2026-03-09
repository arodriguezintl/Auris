import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';
import { PlanType } from '@prisma/client';

/**
 * Middleware para validar si el tenant actual tiene acceso a la funcionalidad según su plan.
 */
export const requirePlan = (requiredPlan: PlanType) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        const tenantId = req.tenantId;

        if (!tenantId) {
            return res.status(400).json({ success: false, message: 'Tenant context missing.' });
        }

        try {
            const tenant = await prisma.tenant.findUnique({
                where: { id: tenantId },
                select: { plan: true },
            });

            if (!tenant) {
                return res.status(404).json({ success: false, message: 'Tenant not found.' });
            }

            // Lógica simple de jerarquía de planes:
            const planHierarchy = {
                BASIC: 1,
                PRO: 2,
                PLUS: 3,
            };

            const userPlanLevel = planHierarchy[tenant.plan];
            const requiredPlanLevel = planHierarchy[requiredPlan];

            if (userPlanLevel < requiredPlanLevel) {
                return res.status(403).json({
                    success: false,
                    message: `Esta funcionalidad requiere el plan ${requiredPlan}. Tu plan actual es ${tenant.plan}. Por favor escala tu suscripción.`,
                });
            }

            next();
        } catch (error) {
            console.error('Error in feature flag middleware:', error);
            res.status(500).json({ success: false, message: 'Internal server error.' });
        }
    };
};
