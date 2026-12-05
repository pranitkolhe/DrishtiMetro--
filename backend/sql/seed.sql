-- DrishtiMetro — seed data (same data as backend/src/data/stations.json)
-- Run: psql drishtimetro < backend/sql/seed.sql

INSERT INTO stations (id, code, name_en, name_mr, name_hi, city, lines, has_indoor_map) VALUES
('civil-court','CIVIL','Civil Court','सिव्हिल कोर्ट','सिविल कोर्ट','Pune',ARRAY['Purple','Aqua'],TRUE),
('shivaji-nagar','SHIVAJI','Shivaji Nagar','शिवाजी नगर','शिवाजी नगर','Pune',ARRAY['Purple'],TRUE),
('swargate','SWARGATE','Swargate','स्वारगेट','स्वारगेट','Pune',ARRAY['Purple'],TRUE),
('andheri','ANDHERI','Andheri','अंधेरी','अंधेरी','Mumbai',ARRAY['Line 1','Line 7'],TRUE),
('ghatkopar','GHATKOPAR','Ghatkopar','घाटकोपर','घाटकोपर','Mumbai',ARRAY['Line 1'],TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO floors (id, station_id, code, name_en, level) VALUES
('civil-court-street','civil-court','street','Street',0),('civil-court-concourse','civil-court','concourse','Concourse',1),('civil-court-platform','civil-court','platform','Platform',2),
('shivaji-nagar-street','shivaji-nagar','street','Street',0),('shivaji-nagar-concourse','shivaji-nagar','concourse','Concourse',1),('shivaji-nagar-platform','shivaji-nagar','platform','Platform',2),
('swargate-street','swargate','street','Street',0),('swargate-concourse','swargate','concourse','Concourse',1),('swargate-platform','swargate','platform','Platform',2),
('andheri-street','andheri','street','Street',0),('andheri-concourse','andheri','concourse','Concourse',1),('andheri-platform','andheri','platform','Platform',2),
('ghatkopar-street','ghatkopar','street','Street',0),('ghatkopar-concourse','ghatkopar','concourse','Concourse',1),('ghatkopar-platform','ghatkopar','platform','Platform',2)
ON CONFLICT (id) DO NOTHING;

-- Nodes: id is <station>-<code> so it is unique across stations.
INSERT INTO nodes (id, station_id, floor_id, code, type, name_en, x, y) VALUES
('civil-court-entry-1','civil-court','civil-court-street','entry-1','entry_gate','Entry Gate 1',25,82),
('civil-court-entry-2','civil-court','civil-court-street','entry-2','exit_gate','Exit Gate 2',75,82),
('civil-court-ticket-1','civil-court','civil-court-concourse','ticket-1','ticket_counter','Ticket Counter',50,55),
('civil-court-lift-1','civil-court','civil-court-concourse','lift-1','lift','Lift',30,40),
('civil-court-escalator-1','civil-court','civil-court-concourse','escalator-1','escalator','Escalator',70,40),
('civil-court-stairs-1','civil-court','civil-court-concourse','stairs-1','stairs','Stairs',88,55),
('civil-court-help-1','civil-court','civil-court-concourse','help-1','help_desk','Help Desk',15,55),
('civil-court-toilet-1','civil-court','civil-court-concourse','toilet-1','toilet','Accessible Toilet',50,75),
('civil-court-platform-1','civil-court','civil-court-platform','platform-1','platform','Platform 1 - Purple to PCMC',25,35),
('civil-court-platform-2','civil-court','civil-court-platform','platform-2','platform','Platform 2 - Purple to Swargate',75,35),
('civil-court-platform-a1','civil-court','civil-court-platform','platform-a1','platform','Platform 3 - Aqua to Ramwadi',50,65)
ON CONFLICT (id) DO NOTHING;

-- The other four stations share the same 10-node layout (see stations.json for names).
INSERT INTO nodes (id, station_id, floor_id, code, type, name_en, x, y)
SELECT s.id || '-' || n.code, s.id, s.id || '-' || n.floor, n.code, n.type,
  CASE WHEN n.code='platform-1' THEN p1 WHEN n.code='platform-2' THEN p2 ELSE n.name END, n.x, n.y
FROM (VALUES ('shivaji-nagar','Platform 1 - to PCMC','Platform 2 - to Swargate'),('swargate','Platform 1 - to PCMC','Platform 2 - terminus'),('andheri','Platform 1 - Line 1 to Ghatkopar','Platform 2 - Line 1 to Versova'),('ghatkopar','Platform 1 - to Versova','Platform 2 - terminus')) AS s(id,p1,p2)
CROSS JOIN (VALUES
  ('entry-1','street','entry_gate','Entry Gate 1',25,82),('entry-2','street','exit_gate','Exit Gate 2',75,82),
  ('ticket-1','concourse','ticket_counter','Ticket Counter',50,55),('lift-1','concourse','lift','Lift',30,40),
  ('escalator-1','concourse','escalator','Escalator',70,40),('stairs-1','concourse','stairs','Stairs',88,55),
  ('help-1','concourse','help_desk','Help Desk',15,55),('toilet-1','concourse','toilet','Accessible Toilet',50,75),
  ('platform-1','platform','platform','Platform 1',25,35),('platform-2','platform','platform','Platform 2',75,35)
) AS n(code,floor,type,name,x,y)
ON CONFLICT (id) DO NOTHING;

-- Edges (steps, accessible). Civil Court has 2 extra edges to the Aqua platform.
INSERT INTO edges (station_id, from_node_id, to_node_id, steps, accessible)
SELECT s.id, s.id || '-' || e.from_code, s.id || '-' || e.to_code, e.steps, e.accessible
FROM (VALUES ('civil-court'),('shivaji-nagar'),('swargate'),('andheri'),('ghatkopar')) AS s(id)
CROSS JOIN (VALUES
  ('entry-1','ticket-1',20,TRUE),('entry-2','ticket-1',25,TRUE),('ticket-1','lift-1',15,TRUE),
  ('ticket-1','escalator-1',15,FALSE),('ticket-1','stairs-1',18,FALSE),('ticket-1','help-1',10,TRUE),
  ('ticket-1','toilet-1',20,TRUE),('lift-1','platform-1',20,TRUE),('lift-1','platform-2',20,TRUE),
  ('escalator-1','platform-1',20,FALSE),('escalator-1','platform-2',20,FALSE),('stairs-1','platform-2',22,FALSE),
  ('platform-1','platform-2',30,TRUE)
) AS e(from_code,to_code,steps,accessible)
ON CONFLICT (station_id, from_node_id, to_node_id) DO NOTHING;

INSERT INTO edges (station_id, from_node_id, to_node_id, steps, accessible) VALUES
('civil-court','civil-court-lift-1','civil-court-platform-a1',25,TRUE),
('civil-court','civil-court-platform-2','civil-court-platform-a1',35,TRUE)
ON CONFLICT (station_id, from_node_id, to_node_id) DO NOTHING;

INSERT INTO facilities (station_id, node_id, kind, name_en)
SELECT s.id, s.id || '-lift-1', 'lift', 'Lift' FROM (VALUES ('civil-court'),('shivaji-nagar'),('swargate'),('andheri'),('ghatkopar')) AS s(id)
UNION ALL SELECT s.id, s.id || '-toilet-1', 'accessible_toilet', 'Accessible Toilet' FROM (VALUES ('civil-court'),('shivaji-nagar'),('swargate'),('andheri'),('ghatkopar')) AS s(id)
UNION ALL SELECT s.id, s.id || '-help-1', 'help_desk', 'Help Desk' FROM (VALUES ('civil-court'),('shivaji-nagar'),('swargate'),('andheri'),('ghatkopar')) AS s(id);

INSERT INTO signboards (station_id, node_id, text_en, hint_en) VALUES
('civil-court','civil-court-platform-1','Platform 1 Purple Line towards PCMC','platform board'),
('civil-court','civil-court-platform-2','Platform 2 Purple Line towards Swargate','platform board'),
('civil-court','civil-court-platform-a1','Platform 3 Aqua Line towards Ramwadi','platform board'),
('civil-court','civil-court-entry-2','Exit Gate 2','exit board'),
('shivaji-nagar','shivaji-nagar-platform-1','Platform 1 towards PCMC','platform board'),
('shivaji-nagar','shivaji-nagar-platform-2','Platform 2 towards Swargate','platform board'),
('swargate','swargate-platform-1','Platform 1 towards PCMC','platform board'),
('andheri','andheri-platform-1','Platform 1 Line 1 towards Ghatkopar','platform board'),
('andheri','andheri-platform-2','Platform 2 Line 1 towards Versova','platform board'),
('ghatkopar','ghatkopar-platform-1','Platform 1 towards Versova','platform board');
