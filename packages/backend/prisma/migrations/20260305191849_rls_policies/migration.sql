-- Habilitar Row Level Security (RLS) en tablas multi-tenant
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "roles" ENABLE ROW LEVEL SECURITY;

-- (Opcional) Forzar RLS incluso para dueños de la tabla
ALTER TABLE "users" FORCE ROW LEVEL SECURITY;
ALTER TABLE "roles" FORCE ROW LEVEL SECURITY;

-- Crear políticas para aislar los datos por tenantId usando la variable de configuración local
CREATE POLICY "Tenant isolation for users" ON "users" 
AS PERMISSIVE FOR ALL 
TO public
USING ("tenantId" = current_setting('app.current_tenant_id', true));

CREATE POLICY "Tenant isolation for roles" ON "roles" 
AS PERMISSIVE FOR ALL 
TO public
USING ("tenantId" = current_setting('app.current_tenant_id', true));