import { Request, Response, NextFunction } from 'express';

// Extend Express Request to hold the tenant info
declare global {
    namespace Express {
        interface Request {
            tenantId?: string;
        }
    }
}

/**
 * Middleware para extraer el tenant (Clínica) de los headers o del token de usuario.
 * Para este ejemplo, simplificamos asumiendo que el Frontend lo manda en el header x-tenant-id
 * O idealmente se extraería del payload del JWT verificado.
 */
export const tenantMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const tenantId = req.headers['x-tenant-id'] as string;

    if (!tenantId) {
        return res.status(400).json({
            success: false,
            message: 'Falta configurar el tenant en la petición (x-tenant-id header required)',
        });
    }

    // Set the tenant ID in the request context
    req.tenantId = tenantId;
    next();
};
