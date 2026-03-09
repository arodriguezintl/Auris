const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
    const msgs = await prisma.message.count();
    const recs = await prisma.medicalRecord.count();
    console.log(`Mensajes: ${msgs}, Expedientes: ${recs}`);
}
main().finally(() => prisma.$disconnect());
