# CONTEXTO DEL PROYECTO - Auris Pro

## 📋 RESUMEN EJECUTIVO

**Auris Pro** es un SaaS Factory para profesionales de la salud que permite gestionar citas, pacientes e historiales clínicos de manera eficiente. El sistema está diseñado para funcionar en **múltiples plataformas** (Web Desktop, iOS, Android) con **sincronización bidireccional** con calendarios externos (Google Calendar, Outlook, Apple Calendar).

---

## 🎯 OBJETIVO DEL PROYECTO

Desarrollar un sistema completo de gestión de citas médicas que:
- Funcione nativamente en **web, iOS y Android**
- Se sincronice automáticamente con calendarios externos (Google, Outlook, Apple)
- Administre perfiles completos de pacientes con historial clínico
- Envíe recordatorios automatizados vía **Email y WhatsApp**
- Gestione pagos, facturación y cuentas por cobrar
- Implemente un sistema robusto de **RBAC** (Control de Acceso Basado en Roles)

---

## 👥 USUARIOS OBJETIVO

### Caso 1: Profesional Independiente
- **Perfil**: Psicólogo, dentista, nutriólogo, etc. trabajando solo
- **Necesidad**: Gestionar sus propias citas, pacientes y pagos
- **Uso**: App móvil personal + web para administración

### Caso 2: Clínica Multiservicio
- **Perfil**: Oficina compartida con múltiples profesionales independientes
- **Necesidad**: Recepcionista centralizada gestiona citas para todos los profesionales
- **Uso**: Sistema web centralizado + apps móviles para cada profesional

---

## 🏗️ ARQUITECTURA TECNOLÓGICA

### Stack Principal

```
┌─────────────────────────────────────────────────────────────┐
│                     CAPA DE FRONTEND                         │
├─────────────────────────────────────────────────────────────┤
│ Web (Desktop/Tablet)    │ Next.js 14 + React + TypeScript  │
│                         │ Tailwind CSS                      │
│                         │ PWA (Progressive Web App)         │
├─────────────────────────────────────────────────────────────┤
│ iOS                     │ React Native + Expo              │
│ Android                 │ React Native + Expo              │
├─────────────────────────────────────────────────────────────┤
│                     CAPA DE API                              │
├─────────────────────────────────────────────────────────────┤
│ API REST                │ Node.js + Express + TypeScript   │
│ GraphQL (Opcional)      │ Apollo Server                    │
│ WebSockets              │ Socket.io (real-time sync)       │
├─────────────────────────────────────────────────────────────┤
│                  CAPA DE INTEGRACIONES                       │
├─────────────────────────────────────────────────────────────┤
│ Google Calendar         │ Google Calendar API v3           │
│ Microsoft Outlook       │ Microsoft Graph API              │
│ Apple Calendar          │ CalDAV Protocol                  │
│ WhatsApp                │ Twilio WhatsApp Business API     │
│ Email                   │ SendGrid / AWS SES               │
│ Pagos                   │ Stripe                           │
│ Push Notifications      │ Firebase Cloud Messaging (FCM)   │
├─────────────────────────────────────────────────────────────┤
│                   CAPA DE SERVICIOS                          │
├─────────────────────────────────────────────────────────────┤
│ Base de Datos           │ Supabase (PostgreSQL 15+)        │
│ Cache                   │ Redis (Optional / Supabase)      │
│ Queue/Jobs              │ BullMQ                           │
│ Storage                 │ Supabase Storage                 │
│ Realtime                │ Supabase Realtime                │
│ Search                  │ Supabase pg_search / Elasticsearch│
├─────────────────────────────────────────────────────────────┤
│                   INFRAESTRUCTURA                            │
├─────────────────────────────────────────────────────────────┤
│ Backend Platform        │ Supabase                         │
│ Hosting Frontend        │ Vercel / Netlify                 │
│ CI/CD                   │ GitHub Actions                   │
│ Monitoring              │ Sentry + Supabase Dashboard      │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 FUNCIONALIDADES CORE

### 1. Sistema de Autenticación y RBAC

**Roles del Sistema:**
- **Super Admin**: Propietario del SaaS, acceso total
- **Admin de Organización**: Dueño de clínica, gestiona su organización
- **Recepcionista**: Gestiona citas y pacientes, sin acceso a configuración
- **Profesional de Salud**: Gestiona sus citas, pacientes y expedientes
- **Paciente**: Portal limitado para ver sus citas e historial

**Permisos Granulares:**
- Por módulo (citas, pacientes, pagos, reportes)
- Por acción (crear, leer, actualizar, eliminar)
- Por alcance (solo sus datos vs toda la organización)

---

### 2. Calendario Visual Multiplataforma

**Características:**
- Vistas: Diaria, Semanal, Mensual
- Drag & Drop para reagendar (web)
- Códigos de color por servicio/estado
- Sincronización bidireccional con calendarios externos
- Sincronización en tiempo real (WebSockets)
- Modo offline con sincronización diferida

**Estados de Citas:**
- Pendiente
- Confirmada
- En proceso
- Completada
- Cancelada
- No Show (inasistencia)

---

### 3. Gestión de Pacientes

**Datos Básicos:**
- Información personal (nombre, edad, contacto, dirección)
- Datos de seguro médico
- Contactos de emergencia
- Alergias y condiciones preexistentes

**Historial Clínico:**
- Notas de consulta (formato SOAP)
- Diagnósticos
- Tratamientos activos
- Estudios y resultados de laboratorio
- Recetas médicas
- Documentos adjuntos (PDFs, imágenes)

**Historial de Citas:**
- Todas las citas pasadas con notas
- Evolución del paciente
- Gráficas de progreso (peso, presión, etc.)

---

### 4. Sistema de Recordatorios Automatizados

**Canales:**
- Email
- WhatsApp

**Configuración:**
- Múltiples recordatorios por cita (1 semana, 24h, 4h antes)
- Templates personalizables
- Confirmación vía WhatsApp (respuesta con Sí/No)
- Actualización automática del estado de la cita

**Motor de Envío:**
- Cola de trabajos (BullMQ + Redis)
- Reintentos automáticos en caso de fallo
- Log de mensajes enviados

---

### 5. Sistema de Pagos y Facturación

**Métodos de Pago:**
- Efectivo
- Tarjeta (Stripe)
- Transferencia bancaria
- Cheque

**Funcionalidades:**
- Registro de pagos por cita
- Pagos parciales
- Planes de pago
- Generación automática de facturas/recibos (PDF)
- Dashboard de cuentas por cobrar
- Recordatorios de pagos pendientes
- Integración con facturación electrónica (SAT México, etc.)

---

### 6. Lista de Espera Inteligente

**Características:**
- Agregar pacientes con preferencias de horario
- Notificación automática cuando se libera un espacio
- Sistema de prioridad (urgente, alta, normal, baja)
- Respuesta vía WhatsApp para aceptar/rechazar
- Creación automática de cita al confirmar

---

### 7. Sincronización de Calendarios Externos

**Proveedores Soportados:**
- Google Calendar (OAuth 2.0)
- Microsoft Outlook/365 (Microsoft Graph API)
- Apple Calendar (CalDAV)

**Tipos de Sincronización:**
- Bidireccional: Cambios en ambos sentidos
- Solo exportar: Auris → Calendario externo
- Solo importar: Calendario externo → Auris

**Resolución de Conflictos:**
- Detección automática de conflictos
- Log de conflictos para resolución manual
- Estrategias: Local gana, Externo gana, Manual

---

### 8. Sistema de No-Shows y Penalizaciones

**Tracking:**
- Registro de inasistencias por paciente
- Tasa de no-show por paciente
- Análisis predictivo (ML opcional)

**Políticas Configurables:**
- Sistema de "strikes" (3 faltas = requiere anticipo)
- Cobro de penalización
- Política de cancelación (24h, 48h antes)
- Bloqueo temporal de pacientes problemáticos

---

### 9. Sistema de Referidos

**Funcionalidades:**
- Directorio interno de especialistas
- Enviar referencias con resumen clínico
- Tracking de referencias enviadas/recibidas
- Sistema de contra-referencia
- Comisiones por referidos (opcional)

---

### 10. Expediente Clínico Electrónico Estructurado

**Plantillas por Especialidad:**
- Nota SOAP (Subjetivo, Objetivo, Análisis, Plan)
- Historia clínica inicial
- Nota de evolución
- Nota de interconsulta

**Funcionalidades:**
- Signos vitales con gráficas de evolución
- Prescripción médica digital con firma electrónica
- Órdenes de laboratorio/estudios
- Diagramas anatómicos especializados (odontograma, podograma)
- Consentimientos informados digitales
- Exportación completa del expediente (PDF)

---

## 🔒 SEGURIDAD Y CUMPLIMIENTO NORMATIVO

### Seguridad de Datos
- Encriptación end-to-end para datos sensibles (AES-256)
- HTTPS obligatorio (TLS 1.3)
- Autenticación de dos factores (2FA)
- Tokens JWT con refresh tokens
- Logs de auditoría inmutables
- Backup automático diario cifrado

### Cumplimiento Normativo
- **HIPAA** (Estados Unidos): Privacidad de información médica
- **GDPR** (Europa): Protección de datos personales
- **NOM-004-SSA3-2012** (México): Expediente clínico
- Derecho al olvido (eliminación completa de datos)
- Consentimientos informados digitales
- Exportación completa de datos del paciente

---

## 📱 EXPERIENCIA MULTIPLATAFORMA

### Web (Desktop/Tablet)
- Interfaz responsive adaptable
- PWA para instalación como app
- Atajos de teclado para productividad
- Drag & drop en calendario
- Múltiples pestañas/ventanas

### iOS
- Integración nativa con calendario de iOS
- Face ID / Touch ID para autenticación
- Notificaciones push nativas
- Widgets para próximas citas
- Handoff entre dispositivos Apple

### Android
- Integración con Google Calendar nativo
- Biometría (huella, reconocimiento facial)
- Notificaciones push con acciones rápidas
- Widgets personalizables
- Modo oscuro adaptativo

### Características Compartidas
- Sincronización en tiempo real
- Modo offline con sincronización diferida
- Notificaciones push
- Cámara para capturar documentos
- Firma digital con stylus/dedo

---

## 📊 MODELO DE NEGOCIO

### Planes Propuestos

**Plan Gratuito (Freemium)**
- 1 usuario profesional
- Hasta 50 pacientes
- 100 citas/mes
- Recordatorios email (sin WhatsApp)
- Sin sincronización de calendarios externos

**Plan Profesional ($49/mes)**
- 1 usuario profesional
- Pacientes ilimitados
- Citas ilimitadas
- Recordatorios email + WhatsApp
- Sincronización de calendarios (Google, Outlook, Apple)
- Pagos y facturación
- Expediente clínico estructurado
- Soporte prioritario

**Plan Clínica ($149/mes)**
- Hasta 5 profesionales
- 1 recepcionista
- Todas las funcionalidades del Plan Profesional
- Multi-sede
- Inventario de insumos
- Reportes avanzados
- Gestión de personal

**Plan Empresarial (Personalizado)**
- Profesionales ilimitados
- White-label (marca personalizada)
- Integraciones personalizadas
- Soporte dedicado 24/7
- SLA garantizado
- Capacitación personalizada

---

## 🎨 DISEÑO Y EXPERIENCIA DE USUARIO

### Principios de Diseño
- **Simplicidad**: Interfaz limpia, sin elementos innecesarios
- **Eficiencia**: Acciones comunes en máximo 3 clics
- **Consistencia**: Patrones de diseño unificados entre plataformas
- **Accesibilidad**: WCAG 2.1 AA compliance
- **Personalización**: Temas, colores de marca, logos personalizables

### Sistema de Diseño
- Paleta de colores profesional y cálida
- Tipografía legible (Inter, SF Pro, Roboto)
- Iconografía consistente (Lucide/Heroicons)
- Componentes reutilizables
- Modo oscuro completo

---

## 🔄 SINCRONIZACIÓN Y CONFLICTOS

### Estrategia de Sincronización
- **Polling**: Cada 15 minutos (configurable)
- **Webhooks**: Sincronización instantánea cuando disponible
- **WebSockets**: Sincronización en tiempo real entre dispositivos del mismo usuario

### Resolución de Conflictos
1. **Detección**: Hash del contenido para identificar cambios
2. **Priorización**: 
   - Última modificación gana (Last-Write-Wins)
   - Local gana (si configurado)
   - Externo gana (si configurado)
3. **Conflictos manuales**: Log para revisión del usuario
4. **Campos independientes**: Merge inteligente cuando es posible

---

## 📈 MÉTRICAS Y ANALÍTICAS

### Dashboards
- **Profesional**: Citas del día, tasa de ocupación, ingresos
- **Admin**: Métricas por profesional, comparativa de servicios
- **Reportes**: Ingresos, asistencia, servicios más solicitados

### KPIs Clave
- Tasa de ocupación de agenda
- Tasa de no-show
- Ingresos por servicio/profesional
- Tiempo promedio de espera del paciente
- Satisfacción del paciente (NPS)

---

## 🚀 ESCALABILIDAD

### Arquitectura Escalable
- **Base de datos**: Sharding por organización
- **Cache**: Redis con invalidación inteligente
- **CDN**: Assets estáticos en CloudFront/Cloudflare
- **Load Balancer**: Distribución de carga con health checks
- **Microservicios**: Separación de servicios críticos (opcional fase 2)

### Optimizaciones
- Lazy loading de componentes pesados
- Paginación infinita en listas largas
- Compresión de imágenes automática
- Queries optimizadas con índices
- Connection pooling en base de datos

---

## 🛠️ MANTENIMIENTO Y SOPORTE

### Monitoreo
- Sentry para errores en producción
- DataDog para métricas de infraestructura
- LogRocket para sesiones de usuario (opcional)
- Uptime monitoring (UptimeRobot, Pingdom)

### Soporte
- Base de conocimientos (Help Center)
- Chat en vivo (Intercom, Crisp)
- Sistema de tickets
- Videos tutoriales por rol
- Onboarding guiado para nuevos usuarios

---

## 📝 DOCUMENTACIÓN

### Para Desarrolladores
- API REST documentation (OpenAPI/Swagger)
- Guía de arquitectura
- Setup de entorno de desarrollo
- Contribución y code style

### Para Usuarios
- Manual de usuario por rol
- Videos tutoriales
- FAQ por módulo
- Casos de uso comunes

---

## ⚠️ RIESGOS Y MITIGACIÓN

### Riesgos Técnicos
- **Pérdida de sincronización**: Implementar reconciliación periódica
- **Conflictos de calendario**: Sistema robusto de resolución
- **Caída de servicios externos**: Modo offline + cola de reintentos
- **Pérdida de datos**: Backups automáticos + replicación

### Riesgos de Negocio
- **Adopción lenta**: Onboarding simplificado + plan gratuito generoso
- **Competencia**: Diferenciación por sincronización multiplataforma
- **Regulaciones**: Asesoría legal continua + actualizaciones de cumplimiento

---

## 🌍 INTERNACIONALIZACIÓN

### Idiomas Soportados (Fase 1)
- Español (México, España, América Latina)
- Inglés (Estados Unidos, Reino Unido)

### Localización
- Formatos de fecha/hora por región
- Monedas locales
- Zonas horarias automáticas
- Requisitos de facturación por país

---

## 🎓 CAPACITACIÓN Y ADOPCIÓN

### Estrategia de Onboarding
1. **Wizard inicial**: Configuración guiada en 5 pasos
2. **Tour interactivo**: Tooltips contextuales
3. **Tareas sugeridas**: "Crea tu primera cita", "Agrega un paciente"
4. **Webinars**: Capacitación grupal mensual
5. **Certificación**: Programa de usuarios expertos

---

Este contexto proporciona una visión completa del proyecto Auris Pro y servirá como base para todas las decisiones técnicas y de producto.