ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON memberships USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON channels USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE bots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON bots USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE knowledge_sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON knowledge_sources USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE kb_gaps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON kb_gaps USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON contacts USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON conversations USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON leads USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON automations USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE comment_bank ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON comment_bank USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE usage_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON usage_ledger USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE wa_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON wa_templates USING (workspace_id = current_setting('app.workspace_id', true)::uuid);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_isolation" ON audit_log USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
