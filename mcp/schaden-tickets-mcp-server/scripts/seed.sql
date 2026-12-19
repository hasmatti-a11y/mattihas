-- Testdaten für den Selbsttest. Zwei Organisationen, um die Trennung zu prüfen.
insert into organizations (id, name, slug, auto_dispatch_limit_chf, emergency_phone) values
  ('a0000000-0000-4000-8000-000000000001', 'Muster Immobilien AG', 'muster', 500, '0440000000'),
  ('b0000000-0000-4000-8000-000000000001', 'Andere Verwaltung AG', 'andere', 0, null);
insert into staff_users (id, org_id, name, email) values
  ('a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'Petra Test', 'petra@example.com');
insert into properties (id, org_id, street, zip, city, caretaker_id) values
  ('a0000000-0000-4000-8000-000000000010', 'a0000000-0000-4000-8000-000000000001', 'Birkenweg 12', '8400', 'Winterthur', 'a0000000-0000-4000-8000-000000000002'),
  ('b0000000-0000-4000-8000-000000000010', 'b0000000-0000-4000-8000-000000000001', 'Fremdweg 1', '8000', 'Zürich', null);
insert into units (id, org_id, property_id, label) values
  ('a0000000-0000-4000-8000-000000000011', 'a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000010', '3. OG links');
insert into tenants (id, org_id, unit_id, name, phone, email, preferred_language) values
  ('a0000000-0000-4000-8000-000000000012', 'a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000011', 'M. Pereira', '0791234567', 'pereira@example.com', 'pt');
insert into contractors (id, org_id, company, phone, email, trades, preferred_channel) values
  ('a0000000-0000-4000-8000-000000000020', 'a0000000-0000-4000-8000-000000000001', 'Sanitär Muster GmbH', '0797654321', 'sanitaer@example.com', '{sanitaer}', 'whatsapp'),
  ('a0000000-0000-4000-8000-000000000021', 'a0000000-0000-4000-8000-000000000001', 'Fremder Sanitär AG', null, 'fremd@example.com', '{sanitaer}', 'email');
insert into property_contractors (property_id, contractor_id, trade, priority, has_contract) values
  ('a0000000-0000-4000-8000-000000000010', 'a0000000-0000-4000-8000-000000000020', 'sanitaer', 1, true);
insert into lifespan_reference (org_id, component, years, source) values
  ('a0000000-0000-4000-8000-000000000001', 'Geschirrspüler', 15, 'Testwert');
insert into tickets (id, org_id, number, property_id, unit_id, tenant_id, reporter_name, reporter_phone, channel, source_language, original_text, german_text, title) values
  ('a0000000-0000-4000-8000-000000000100', 'a0000000-0000-4000-8000-000000000001', '', 'a0000000-0000-4000-8000-000000000010', 'a0000000-0000-4000-8000-000000000011', 'a0000000-0000-4000-8000-000000000012', 'M. Pereira', '0791234567', 'widget', 'pt', 'A torneira da cozinha está a pingar.', 'Der Wasserhahn in der Küche tropft.', 'Wasserhahn tropft'),
  ('a0000000-0000-4000-8000-000000000101', 'a0000000-0000-4000-8000-000000000001', '', 'a0000000-0000-4000-8000-000000000010', 'a0000000-0000-4000-8000-000000000011', 'a0000000-0000-4000-8000-000000000012', 'M. Pereira', '0791234567', 'qr', 'pt', 'O autoclismo não para de correr.', 'Die WC-Spülung läuft ständig.', 'WC-Spülung läuft'),
  ('b0000000-0000-4000-8000-000000000100', 'b0000000-0000-4000-8000-000000000001', '', 'b0000000-0000-4000-8000-000000000010', null, null, 'Fremd', '0780000000', 'widget', 'de', 'Fremdes Ticket', 'Fremdes Ticket', 'Fremdes Ticket');
