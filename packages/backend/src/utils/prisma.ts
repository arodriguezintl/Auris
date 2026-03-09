import { PrismaClient } from '@prisma/client';

const prismaClientSingleton = () => {
    return new PrismaClient();
};

declare global {
    var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

// Helper para crear un cliente atado a una transacción y que inyecta RLS
export function getTenantPrisma(tenantId: string) {
    return prisma.$extends({
        query: {
            $allModels: {
                async $allOperations({ args, query }) {
                    const [, result] = await prisma.$transaction([
                        prisma.$executeRaw`SELECT set_config('app.current_tenant_id', ${tenantId}, TRUE)`,
                        query(args),
                    ]);
                    return result;
                },
            },
        },
    });
}

export default prisma;

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma;
