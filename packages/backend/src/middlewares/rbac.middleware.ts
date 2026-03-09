import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';

export const checkPermission = (action: string, resource: string) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        const user = req.user;

        if (!user) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        // Check if user has permission through their roles
        // This is a simplified check. You would query UserRole -> Role -> RolePermission -> Permission
        const hasPermission = await prisma.userRole.findFirst({
            where: {
                userId: user.id,
                role: {
                    permissions: {
                        some: {
                            permission: {
                                action,
                                resource,
                            },
                        },
                    },
                },
            },
        });

        if (!hasPermission) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        next();
    };
};
