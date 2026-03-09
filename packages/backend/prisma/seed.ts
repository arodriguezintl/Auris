import { PrismaClient, PlanType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Start seeding...');

    // 1. Create a Default Tenant (Pro Plan)
    const tenant = await prisma.tenant.upsert({
        where: { subdomain: 'auris-demo' },
        update: {},
        create: {
            name: 'Auris Pro Demo Clinic',
            subdomain: 'auris-demo',
            plan: PlanType.PRO,
        },
    });
    console.log(`Tenant created: ${tenant.name}`);

    // 2. Create Roles
    const adminRole = await prisma.role.upsert({
        where: { name_tenantId: { name: 'ADMIN', tenantId: tenant.id } },
        update: {},
        create: {
            name: 'ADMIN',
            description: 'Administrator role with full access',
            tenantId: tenant.id
        },
    });

    const doctorRole = await prisma.role.upsert({
        where: { name_tenantId: { name: 'DOCTOR', tenantId: tenant.id } },
        update: {},
        create: {
            name: 'DOCTOR',
            description: 'Medical professional with clinical access',
            tenantId: tenant.id
        },
    });
    console.log('Roles created');

    // 3. Create Users
    const passwordHash = await bcrypt.hash('Medisync', 10);

    // Clean up old user if it exists
    try {
        const oldUser = await prisma.user.findFirst({ where: { email: 'doctor@medisync.com' } });
        if (oldUser) await prisma.user.delete({ where: { id: oldUser.id } });
    } catch (_) { }

    // Main admin user
    let mainUser = await prisma.user.findUnique({
        where: { email_tenantId: { email: 'testadmin@auris.com', tenantId: tenant.id } }
    });
    if (!mainUser) {
        mainUser = await prisma.user.create({
            data: {
                email: 'testadmin@auris.com',
                password: passwordHash,
                firstName: 'Julian',
                lastName: 'Ramírez',
                isActive: true,
                tenantId: tenant.id,
                roles: { create: [{ roleId: adminRole.id }, { roleId: doctorRole.id }] }
            }
        });
        console.log(`User created: ${mainUser.email}`);
    } else {
        mainUser = await prisma.user.update({
            where: { id: mainUser.id },
            data: { password: passwordHash, firstName: 'Julian', lastName: 'Ramírez' }
        });
        console.log(`User testadmin@auris.com already exists.`);
    }

    // Second doctor
    let secondDoctor = await prisma.user.findUnique({
        where: { email_tenantId: { email: 'dra.sofia@auris.com', tenantId: tenant.id } }
    });
    if (!secondDoctor) {
        secondDoctor = await prisma.user.create({
            data: {
                email: 'dra.sofia@auris.com',
                password: passwordHash,
                firstName: 'Sofía',
                lastName: 'Mendoza',
                isActive: true,
                tenantId: tenant.id,
                roles: { create: [{ roleId: doctorRole.id }] }
            }
        });
        console.log(`User created: ${secondDoctor.email}`);
    }

    // 4. Seed Patients
    const patientsData = [
        { firstName: 'Alejandro', lastName: 'Torres Vega', email: 'alejandro.torres@email.com', phone: '664-123-4567', dateOfBirth: new Date('1985-03-12'), gender: 'Masculino', address: 'Av. Revolución 1420, Tijuana', bloodType: 'O+', allergies: ['Penicilina'], conditions: ['Hipertensión', 'Diabetes Tipo 2'] },
        { firstName: 'María', lastName: 'González López', email: 'maria.gonzalez@email.com', phone: '664-234-5678', dateOfBirth: new Date('1992-07-25'), gender: 'Femenino', address: 'Calle Quinta 890, Tijuana', bloodType: 'A+', allergies: [], conditions: ['Ansiedad'] },
        { firstName: 'Roberto', lastName: 'Hernández Díaz', email: 'roberto.hd@email.com', phone: '664-345-6789', dateOfBirth: new Date('1978-11-08'), gender: 'Masculino', address: 'Blvd. Agua Caliente 3560, Tijuana', bloodType: 'B-', allergies: ['Ibuprofeno', 'Sulfas'], conditions: ['Asma', 'Rinitis alérgica'] },
        { firstName: 'Gabriela', lastName: 'Martínez Ruiz', email: 'gabi.mtz@email.com', phone: '664-456-7890', dateOfBirth: new Date('1995-02-14'), gender: 'Femenino', address: 'Rio Nilo 234, Tijuana', bloodType: 'AB+', allergies: ['Látex'], conditions: [] },
        { firstName: 'Carlos', lastName: 'Sánchez Mora', email: 'carlos.sanchez@email.com', phone: '664-567-8901', dateOfBirth: new Date('1968-09-30'), gender: 'Masculino', address: 'Paseo de los Héroes 9855, Tijuana', bloodType: 'O-', allergies: [], conditions: ['Hipotiroidismo', 'Artritis'] },
        { firstName: 'Laura', lastName: 'López Fuentes', email: 'laura.lf@email.com', phone: '664-678-9012', dateOfBirth: new Date('1990-05-18'), gender: 'Femenino', address: 'Calle 2da 1234, Tijuana', bloodType: 'A-', allergies: ['Aspirina'], conditions: ['Migraña crónica'] },
        { firstName: 'Jorge', lastName: 'Ramírez Castillo', email: 'jorge.ramirez@email.com', phone: '664-789-0123', dateOfBirth: new Date('2001-12-03'), gender: 'Masculino', address: 'Blvd. Díaz Ordaz 567, Tijuana', bloodType: 'B+', allergies: [], conditions: [] },
        { firstName: 'Ana', lastName: 'Flores Medina', email: 'ana.flores@email.com', phone: '664-890-1234', dateOfBirth: new Date('1988-04-22'), gender: 'Femenino', address: 'Av. Insurgentes 789, Tijuana', bloodType: 'O+', allergies: ['Amoxicilina'], conditions: ['Lupus'] },
        { firstName: 'Miguel', lastName: 'Jiménez Ortega', email: 'miguel.jo@email.com', phone: '664-901-2345', dateOfBirth: new Date('1975-08-17'), gender: 'Masculino', address: 'Calzada Cetys 45, Tijuana', bloodType: 'A+', allergies: [], conditions: ['Diabetes Tipo 1', 'Retinopatía diabética'] },
        { firstName: 'Patricia', lastName: 'Reyes Vargas', email: 'paty.reyes@email.com', phone: '664-012-3456', dateOfBirth: new Date('1983-01-09'), gender: 'Femenino', address: 'Calle Madero 321, Tijuana', bloodType: 'AB-', allergies: ['Mariscos'], conditions: ['EPOC'] },
        { firstName: 'Fernando', lastName: 'Cruz Aguilar', email: 'fer.cruz@email.com', phone: '664-111-2222', dateOfBirth: new Date('1997-06-28'), gender: 'Masculino', address: 'Blvd. Fundadores 1100, Tijuana', bloodType: 'O+', allergies: [], conditions: [] },
        { firstName: 'Valeria', lastName: 'Morales Ríos', email: 'vale.morales@email.com', phone: '664-333-4444', dateOfBirth: new Date('2003-10-05'), gender: 'Femenino', address: 'Av. Universidad 560, Tijuana', bloodType: 'A+', allergies: ['Polen'], conditions: ['Asma leve'] },
    ];

    const patients: any[] = [];
    for (const p of patientsData) {
        const existing = await prisma.patient.findFirst({ where: { email: p.email, tenantId: tenant.id } });
        if (existing) {
            patients.push(existing);
        } else {
            const created = await prisma.patient.create({ data: { ...p, tenantId: tenant.id } });
            patients.push(created);
        }
    }
    console.log(`${patients.length} patients seeded`);

    // 5. Seed Appointments
    const now = new Date();
    const d = (daysOffset: number, hour: number, min = 0) => {
        const date = new Date(now);
        date.setDate(date.getDate() + daysOffset);
        date.setHours(hour, min, 0, 0);
        return date;
    };

    const appointmentsData = [
        { patient: patients[0], doctor: mainUser, date: d(0, 9, 0), type: 'Consulta General', status: 'Confirmed', notes: 'Revisión de presión arterial y glucosa.' },
        { patient: patients[1], doctor: mainUser, date: d(0, 10, 30), type: 'Seguimiento', status: 'Scheduled', notes: 'Control de ansiedad, segunda consulta.' },
        { patient: patients[2], doctor: secondDoctor, date: d(0, 11, 0), type: 'Audiología', status: 'Confirmed', notes: 'Evaluación audiométrica inicial.' },
        { patient: patients[4], doctor: mainUser, date: d(0, 16, 0), type: 'Consulta General', status: 'Scheduled', notes: 'Dolor articular en rodilla derecha.' },
        { patient: patients[3], doctor: mainUser, date: d(1, 9, 30), type: 'Primera Consulta', status: 'Scheduled', notes: 'Paciente nueva, síntomas de dermatitis.' },
        { patient: patients[5], doctor: secondDoctor, date: d(1, 10, 0), type: 'Audiología', status: 'Confirmed', notes: 'Seguimiento de hipoacusia bilateral.' },
        { patient: patients[6], doctor: mainUser, date: d(1, 12, 0), type: 'Seguimiento', status: 'Scheduled' },
        { patient: patients[7], doctor: mainUser, date: d(1, 15, 0), type: 'Consulta General', status: 'Scheduled', notes: 'Revisión de resultados de laboratorio.' },
        { patient: patients[8], doctor: mainUser, date: d(2, 9, 0), type: 'Seguimiento', status: 'Scheduled', notes: 'Control glucémico mensual.' },
        { patient: patients[9], doctor: secondDoctor, date: d(2, 10, 30), type: 'Audiología', status: 'Confirmed', notes: 'Adaptación de audífonos.' },
        { patient: patients[10], doctor: mainUser, date: d(2, 11, 30), type: 'Consulta General', status: 'Scheduled' },
        { patient: patients[11], doctor: mainUser, date: d(7, 9, 0), type: 'Primera Consulta', status: 'Scheduled', notes: 'Evaluación inicial – asma leve.' },
        { patient: patients[0], doctor: secondDoctor, date: d(7, 10, 0), type: 'Audiología', status: 'Scheduled', notes: 'Seguimiento mensual.' },
        { patient: patients[1], doctor: mainUser, date: d(8, 11, 0), type: 'Seguimiento', status: 'Scheduled' },
        { patient: patients[0], doctor: mainUser, date: d(-7, 9, 0), type: 'Consulta General', status: 'Completed', notes: 'Presión normal. Ajuste de medicamento.' },
        { patient: patients[2], doctor: mainUser, date: d(-5, 10, 0), type: 'Seguimiento', status: 'Completed', notes: 'Mejoría notable. Alta temporal.' },
        { patient: patients[4], doctor: mainUser, date: d(-3, 11, 0), type: 'Consulta General', status: 'Completed', notes: 'Rayos X solicitados.' },
        { patient: patients[5], doctor: secondDoctor, date: d(-3, 15, 0), type: 'Audiología', status: 'Completed', notes: 'Umbral auditivo dentro de rango normal.' },
        { patient: patients[8], doctor: mainUser, date: d(-1, 9, 30), type: 'Seguimiento', status: 'Completed', notes: 'Hemoglobina glucosilada 6.8%' },
        { patient: patients[9], doctor: secondDoctor, date: d(-10, 14, 0), type: 'Audiología', status: 'Completed', notes: 'Audiograma tonal completado.' },
        { patient: patients[1], doctor: mainUser, date: d(-6, 14, 0), type: 'Consulta General', status: 'Cancelled', notes: 'Paciente no se presentó.' },
        { patient: patients[3], doctor: secondDoctor, date: d(-2, 10, 0), type: 'Primera Consulta', status: 'Cancelled', notes: 'Cancelado por el paciente.' },
    ];

    let createdCount = 0;
    for (const a of appointmentsData) {
        const exists = await prisma.appointment.findFirst({
            where: { patientId: a.patient.id, doctorId: a.doctor.id, date: a.date }
        });
        if (!exists) {
            await prisma.appointment.create({
                data: {
                    tenantId: tenant.id,
                    patientId: a.patient.id,
                    doctorId: a.doctor.id,
                    date: a.date,
                    type: a.type,
                    status: a.status,
                    notes: a.notes,
                }
            });
            createdCount++;
        }
    }
    console.log(`${createdCount} appointments seeded`);

    // 6. Seed Messages
    const messagesData = [
        {
            sender: mainUser, receiver: secondDoctor,
            subject: 'Referido: Roberto Hernández',
            body: 'Sofía, te refiero al paciente Roberto Hernández (asma + rinitis alérgica) para evaluación audiológica. Parece tener alguna pérdida auditiva conductiva relacionada con sus cuadros de rinitis. Adjunto sus últimos resultados de espirometría.',
            isRead: true,
        },
        {
            sender: secondDoctor, receiver: mainUser,
            subject: 'Re: Referido: Roberto Hernández',
            body: 'Gracias Julian. Lo agendé para el miércoles a las 11am. Después de la evaluación te comparto el audiograma. ¿Tiene alguna alergia a contrastes o medicamentos? Quiero tener el historial completo.',
            isRead: true,
        },
        {
            sender: mainUser, receiver: secondDoctor,
            subject: 'Resultados Lab - Patricia Reyes',
            body: 'Te comparto que Patricia Reyes (EPOC) tuvo una espirometría con FEV1/FVC del 62%. Requiere ajuste de broncodilatador. Voy a modificar su tratamiento y me gustaría tu opinión antes de la próxima cita.',
            isRead: true,
        },
        {
            sender: secondDoctor, receiver: mainUser,
            subject: 'Re: Resultados Lab - Patricia Reyes',
            body: 'Revisé el reporte. Concuerdo con ajustar a tiotropio 18mcg una vez al día. También evaluaría rehabilitación pulmonar. ¿Tienes disponibilidad el jueves para una revisión conjunta?',
            isRead: false,
        },
        {
            sender: mainUser, receiver: secondDoctor,
            subject: 'Auditoría de expedientes - semana próxima',
            body: 'Sofía, el equipo administrativo hará una revisión de expedientes el lunes 10. Por favor asegúrate de que todos tus registros del último mes estén completos y firmados digitalmente.',
            isRead: true,
        },
        {
            sender: secondDoctor, receiver: mainUser,
            subject: 'Solicitud de guardia - 15 de marzo',
            body: 'Hola Julian, ¿podrías cubrirme la guardia del sábado 15? Tengo una urgencia familiar. Si puedes, te cambio la del 22. Avísame lo antes posible.',
            isRead: false,
        },
        {
            sender: mainUser, receiver: secondDoctor,
            subject: 'Nueva paciente: Valeria Morales',
            body: 'Valeria Morales, 22 años, asma leve diagnosticada en otra clínica. Viene con historial incompleto. Se la mando para una audiometría basal — quiero descartar que el uso prolongado de corticoides haya afectado su audición.',
            isRead: true,
        },
        {
            sender: secondDoctor, receiver: mainUser,
            subject: 'Re: Nueva paciente: Valeria Morales',
            body: 'Listo, la agendé para el viernes 9am. Sus audiogramas anteriores no aparecen en el sistema, ¿puedes pedirle que traiga los que tenga en físico?',
            isRead: true,
        },
        {
            sender: mainUser, receiver: secondDoctor,
            subject: 'Protocolo COVID - actualización',
            body: 'Te informo que desde el 1 de abril volvemos al protocolo normal de citas. Ya no es necesaria la prueba previa para consultas de rutina. Queda pendiente el uso de cubrebocas en áreas de procedimientos.',
            isRead: true,
        },
        {
            sender: secondDoctor, receiver: mainUser,
            subject: 'Caso urgente: Ana Flores',
            body: 'Julian, Ana Flores llegó hoy con brote de Lupus. La mandé a urgencias del hospital. Te dejo la nota de referencia en su expediente. ¿Tienes acceso para ver las actualizaciones en tiempo real?',
            isRead: false,
        },
        {
            sender: mainUser, receiver: secondDoctor,
            subject: 'Re: Caso urgente: Ana Flores',
            body: 'Sí, ya vi la nota. Gracias por actuar rápido. Coordiné con el reumatólogo del ISSTE para que la vea mañana. La familia ya fue notificada. Seguimos en contacto.',
            isRead: true,
        },
        {
            sender: secondDoctor, receiver: mainUser,
            subject: 'Informe mensual audiología - Febrero',
            body: 'Adjunto el resumen de procedimientos de audiología de febrero: 18 audiometrías, 4 adaptaciones de audífonos, 2 potenciales evocados. Destaca el caso de Miguel Jiménez con pérdida severa bilateral. Solicito equipo adicional para el área.',
            isRead: false,
        },
    ];

    let msgCount = 0;
    for (const m of messagesData) {
        const exists = await prisma.message.findFirst({
            where: { senderId: m.sender.id, receiverId: m.receiver.id, subject: m.subject }
        });
        if (!exists) {
            await prisma.message.create({
                data: {
                    tenantId: tenant.id,
                    senderId: m.sender.id,
                    receiverId: m.receiver.id,
                    subject: m.subject,
                    body: m.body,
                    isRead: m.isRead,
                }
            });
            msgCount++;
        }
    }
    console.log(`${msgCount} messages seeded`);

    // 7. Seed Medical Records
    const recordsData = [
        {
            patient: patients[0], doctor: mainUser,
            title: 'Consulta de Control — Hipertensión',
            type: 'Consulta',
            description: 'Paciente masculino de 40 años con antecedente de hipertensión arterial y diabetes tipo 2 en control farmacológico.',
            findings: 'PA: 138/88 mmHg. FC: 76 lpm. Glucosa capilar: 142 mg/dL. Sin edema en extremidades.',
            diagnosis: 'Hipertensión arterial sistémica moderada. Diabetes tipo 2 con control regular.',
            treatment: 'Continuar losartán 50mg c/24h. Ajustar metformina a 1000mg c/12h. Dieta hipocalórica. Control en 4 semanas.',
        },
        {
            patient: patients[0], doctor: mainUser,
            title: 'Laboratorios — Panel Metabólico',
            type: 'Laboratorio',
            description: 'Química sanguínea completa y HbA1c solicitados en consulta previa.',
            findings: 'HbA1c: 7.2%. Creatinina: 0.9 mg/dL. Colesterol total: 198 mg/dL. Triglicéridos: 178 mg/dL. Microalbuminuria negativa.',
            diagnosis: 'Control glucémico subóptimo. Perfil lipídico en límite superior.',
            treatment: 'Agregar atorvastatina 20mg c/24h. Referir a nutriología.',
        },
        {
            patient: patients[1], doctor: mainUser,
            title: 'Primera Consulta — Trastorno de Ansiedad',
            type: 'Consulta',
            description: 'Paciente femenina de 33 años con cuadro de 6 meses de evolución de ansiedad generalizada. Refiere palpitaciones, insomnio y tensión muscular constante.',
            findings: 'Escala GAD-7: 14 puntos (ansiedad moderada-severa). Tiroides sin alteraciones. TA normal.',
            diagnosis: 'Trastorno de ansiedad generalizada (F41.1).',
            treatment: 'Iniciar sertralina 50mg c/24h por 4 semanas con ajuste gradual. Referir a psicología cognitivo-conductual. Técnicas de respiración.',
        },
        {
            patient: patients[2], doctor: secondDoctor,
            title: 'Audiometría Tonal — Evaluación Inicial',
            type: 'Laboratorio',
            description: 'Evaluación audiométrica solicitada por el Dr. Ramírez ante sospecha de hipoacusia conductiva relacionada con cuadros recurrentes de rinitis.',
            findings: 'Audiograma: umbral auditivo promedio OD 25dB, OI 28dB. Logoaudiometría 88% de discriminación. Timpanograma tipo B bilateral.',
            diagnosis: 'Hipoacusia conductiva leve bilateral sugestiva de disfunción tubárica por rinitis crónica.',
            treatment: 'Tratamiento de rinitis alérgica. Control audiométrico en 3 meses. Considerar tubos de ventilación si no hay mejoría.',
        },
        {
            patient: patients[2], doctor: mainUser,
            title: 'Control Asma — Espirometría',
            type: 'Laboratorio',
            description: 'Espirometría de seguimiento en paciente con asma mixta.',
            findings: 'FEV1: 78% del predicho. FVC: 84%. FEV1/FVC: 0.72. Prueba broncodilatadora positiva (mejoría del 14%).',
            diagnosis: 'Asma persistente moderada con componente reversible.',
            treatment: 'Continuar fluticasona/salmeterol 250/25mcg inhalado. Salbutamol de rescate. Evitar alérgenos.',
        },
        {
            patient: patients[3], doctor: mainUser,
            title: 'Primera Consulta — Dermatitis',
            type: 'Consulta',
            description: 'Paciente de 31 años sin antecedentes de relevancia. Consulta por lesiones eritematosas pruriginosas en pliegues.',
            findings: 'Lesiones eritematosas, descamativas, simétricas en pliegues antecubitales y poplíteos. Sin fiebre. IgE elevada (340 UI/mL). Prueba de parche pendiente.',
            diagnosis: 'Dermatitis atópica moderada. Posible alergia de contacto a látex (anamnesis positiva).',
            treatment: 'Tacrolimus 0.1% tópico c/12h. Antipruriginoso sistémico (loratadina 10mg). Evitar látex. Hidratante intensivo. Referir a dermatología.',
        },
        {
            patient: patients[4], doctor: mainUser,
            title: 'Control Hipotiroidismo',
            type: 'Consulta',
            description: 'Paciente de 57 años en tratamiento con levotiroxina. Viene por control semestral.',
            findings: 'TSH: 3.2 μUI/mL (normal). T4 libre: 1.1 ng/dL. Sin síntomas de hipotiroidismo activo. Peso estable.',
            diagnosis: 'Hipotiroidismo primario en control farmacológico adecuado.',
            treatment: 'Continuar levotiroxina 100mcg en ayuno. Próximo control en 6 meses con TSH.',
        },
        {
            patient: patients[4], doctor: mainUser,
            title: 'Artritis — Evaluación Rodilla Derecha',
            type: 'Consulta',
            description: 'Paciente refiere aumento de dolor en rodilla derecha de 3 semanas, con rigidez matutina menor de 30 minutos.',
            findings: 'Goniometría: flexión 95°, extensión -5°. Edema leve periarticular. Rx: pinzamiento femorotibial medial grado II.',
            diagnosis: 'Osteoartritis de rodilla derecha grado II (Kellgren-Lawrence).',
            treatment: 'Meloxicam 15mg c/24h por 10 días. Fisioterapia 2x semana. Referir a traumatología para valoración de infiltración.',
        },
        {
            patient: patients[5], doctor: mainUser,
            title: 'Control Migraña Crónica',
            type: 'Consulta',
            description: 'Paciente de 35 años con más de 15 días de cefalea por mes en los últimos 3 meses. Alérgica a aspirina.',
            findings: 'MIDAS score: 21 (discapacidad severa). Sin déficit neurológico focal. Fondo de ojo normal.',
            diagnosis: 'Migraña crónica con sobreuso de analgésicos.',
            treatment: 'Suspender analgésicos de rescate. Iniciar topiramato 25mg c/12h con escalada gradual. Amitriptilina 10mg/noche. Llevar diario de cefalea.',
        },
        {
            patient: patients[6], doctor: mainUser,
            title: 'Chequeo Anual — Adulto Joven',
            type: 'Consulta',
            description: 'Paciente masculino de 24 años sin antecedentes. Acude a chequeo preventivo anual.',
            findings: 'TA: 118/74 mmHg. IMC: 23.4. Glucosa: 94 mg/dL. Colesterol: 162 mg/dL. Examen físico sin hallazgos patológicos.',
            diagnosis: 'Paciente sano. Sin hallazgos patológicos.',
            treatment: 'Sin tratamiento farmacológico. Reforzar hábitos saludables. Próximo chequeo en 1 año. Vacuna Td al día.',
        },
        {
            patient: patients[7], doctor: mainUser,
            title: 'Brote de Lupus — Nota de Urgencia',
            type: 'Nota',
            description: 'Paciente de 37 años con Lupus Eritematoso Sistémico presenta exacerbación aguda con artritis y erupción malar.',
            findings: 'ANA positivo 1:320. Anti-dsDNA elevado (185 UI/mL). Complemento C3 y C4 bajos. PCR: 18 mg/L. Erupción malar activa. Artritis en muñecas y metacarpofalángicas bilaterales.',
            diagnosis: 'Brote activo de Lupus Eritematoso Sistémico. SLEDAI: 14 (actividad moderada).',
            treatment: 'Referida a urgencias. Prednisona 1mg/kg/día x 4 semanas con reducción gradual. Coordinación con reumatología del ISSTE. Vigilar función renal.',
        },
        {
            patient: patients[8], doctor: mainUser,
            title: 'Control Glucémico Mensual',
            type: 'Consulta',
            description: 'Paciente de 50 años con DM tipo 1 e insulina prandial. Monitoreo continuo de glucosa activo.',
            findings: 'HbA1c: 6.8%. TIR (tiempo en rango): 72%. Episodios de hipoglucemia: 3 en el último mes. Sin cetosis. Pie diabético: sin lesiones.',
            diagnosis: 'Diabetes Mellitus Tipo 1 con control glucémico en mejoría.',
            treatment: 'Ajustar insulina basal a 18U. Revisar ratio carbohidrato:insulina. Próxima revisión oftalmológica en 2 meses.',
        },
        {
            patient: patients[8], doctor: mainUser,
            title: 'Retinopatía Diabética — Seguimiento',
            type: 'Nota',
            description: 'Nota clínica de seguimiento adjunta al reporte de oftalmología.',
            findings: 'Reporte oftalmológico: retinopatía diabética no proliferativa leve en ojo derecho. BCVA 20/25 OD, 20/20 OI. Microaneurismas sin exudados.',
            diagnosis: 'Retinopatía diabética no proliferativa leve (E11.319).',
            treatment: 'Control glucémico estricto. Fotocoagulación no indicada aún. Revisión en 6 meses con foto de fondo.',
        },
        {
            patient: patients[9], doctor: secondDoctor,
            title: 'Adaptación de Audífonos',
            type: 'Consulta',
            description: 'Segunda sesión de adaptación de audífonos en paciente con hipoacusia neurosensorial bilateral.',
            findings: 'Audiograma post-adaptación: mejoría de 35dB en OD y 40dB en OI. Paciente tolera bien los audífonos. Sin retroalimentación acústica.',
            diagnosis: 'Adaptación exitosa de audífonos ITE bilaterales.',
            treatment: 'Uso de audífonos mínimo 8h/día. Control en 1 mes para ajuste fino de ganancia. Audioterapia de rehabilitación.',
        },
        {
            patient: patients[9], doctor: mainUser,
            title: 'Control EPOC — Espirometría',
            type: 'Laboratorio',
            description: 'Espirometría de control trimestral en paciente con EPOC grado II.',
            findings: 'FEV1: 58% del predicho. FVC: 74%. FEV1/FVC: 0.62. Sin cambio significativo vs. control previo.',
            diagnosis: 'EPOC moderado (GOLD 2) estable.',
            treatment: 'Continuar tiotropio 18mcg/día. Evaluar rehabilitación pulmonar. Vacunación influenza y neumococo al día.',
        },
        {
            patient: patients[10], doctor: mainUser,
            title: 'Chequeo Anual — Adulto Joven',
            type: 'Consulta',
            description: 'Paciente masculino de 28 años acude a chequeo de rutina.',
            findings: 'TA: 122/80 mmHg. IMC: 24.1. Glucosa en ayunas: 88 mg/dL. Sin antecedentes heredo-familiares de relevancia.',
            diagnosis: 'Adulto joven sano. Chequeo preventivo sin observaciones.',
            treatment: 'Continuar dieta balanceada y actividad física regular. Suplemento vitamina D 1000 UI/día. Próximo control en 12 meses.',
        },
        {
            patient: patients[11], doctor: secondDoctor,
            title: 'Audiometría Basal Inicial',
            type: 'Laboratorio',
            description: 'Evaluación audiométrica de primera vez en paciente con uso crónico de corticoides inhalados para asma.',
            findings: 'Audiograma: umbrales dentro de límites normales bilateralmente. Timpanograma tipo A. Reflejos estapediales presentes.',
            diagnosis: 'Audición dentro de límites normales. Sin secuelas auditivas por corticoterapia.',
            treatment: 'Control anual. Continuar tratamiento para asma según indicación del médico tratante.',
        },
        {
            patient: patients[11], doctor: mainUser,
            title: 'Evaluación Inicial — Asma Leve',
            type: 'Consulta',
            description: 'Primera consulta. Paciente de 22 años con diagnóstico previo de asma leve intermitente, sin hospitalización previa.',
            findings: 'FEV1: 92% del predicho. Saturación O2: 98%. Eosinófilos en sangre: 420 cél/μL. IgE total: 210 UI/mL.',
            diagnosis: 'Asma leve intermitente. Componente atópico probable.',
            treatment: 'Salbutamol de rescate PRN. Iniciar budesonida 200mcg c/12h si frecuencia de síntomas aumenta. Evitar desencadenantes. Educación sobre uso de inhalador.',
        },
    ];

    let recCount = 0;
    for (const r of recordsData) {
        const exists = await prisma.medicalRecord.findFirst({
            where: { patientId: r.patient.id, doctorId: r.doctor.id, title: r.title }
        });
        if (!exists) {
            await prisma.medicalRecord.create({
                data: {
                    tenantId: tenant.id,
                    patientId: r.patient.id,
                    doctorId: r.doctor.id,
                    title: r.title,
                    type: r.type,
                    description: r.description,
                    findings: r.findings,
                    diagnosis: r.diagnosis,
                    treatment: r.treatment,
                }
            });
            recCount++;
        }
    }
    console.log(`${recCount} medical records seeded`);
    console.log('✅ Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
