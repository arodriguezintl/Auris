-- Enable RLS on the new tables
ALTER TABLE "patients" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "appointments" ENABLE ROW LEVEL SECURITY;

-- Patients Policies
CREATE POLICY "Tenant isolation for patients" ON "patients"
    AS PERMISSIVE FOR ALL
    TO public
    USING (
        "tenantId" = current_setting('app.current_tenant_id', true)
    )
    WITH CHECK (
        "tenantId" = current_setting('app.current_tenant_id', true)
    );

-- Appointments Policies
CREATE POLICY "Tenant isolation for appointments" ON "appointments"
    AS PERMISSIVE FOR ALL
    TO public
    USING (
        "tenantId" = current_setting('app.current_tenant_id', true)
    )
    WITH CHECK (
        "tenantId" = current_setting('app.current_tenant_id', true)
    );