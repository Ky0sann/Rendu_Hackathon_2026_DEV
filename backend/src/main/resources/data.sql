-- Désactiver temporairement les contraintes FK
SET session_replication_role = 'replica';

--------------------------------------------------
-- USERS (1 -> 100)
--------------------------------------------------

WITH RECURSIVE seq AS (
    SELECT 1 AS n
    UNION ALL
    SELECT n + 1 FROM seq WHERE n < 100
)
INSERT INTO users (id, email, password, created_at, updated_at)
SELECT
    n,
    'user' || n || '@mail.com',
    'password',
    NOW(),
    NOW()
FROM seq
    ON CONFLICT (id) DO NOTHING;

--------------------------------------------------
-- MATERIALS (1 -> 20)
--------------------------------------------------

INSERT INTO materials (id, name, units, carbon_cost_kgco2e_m2, created_at, updated_at) VALUES
                                                                                           (1,'Mur béton blocs','m2',18.37,NOW(),NOW()),
                                                                                           (2,'Monomur terre cuite','m2',54.01,NOW(),NOW()),
                                                                                           (3,'Carreaux de plâtre','m2',16.39,NOW(),NOW()),
                                                                                           (4,'Bardage acier simple peau','m2',8.51,NOW(),NOW()),
                                                                                           (5,'Tuile béton','m2',10.49,NOW(),NOW()),
                                                                                           (6,'Doublage isolant thermique','m2',6.01,NOW(),NOW()),
                                                                                           (7,'Revêtement sol PVC','m2',6.60,NOW(),NOW()),
                                                                                           (8,'Panneau plafond suspendu','m2',4.29,NOW(),NOW()),
                                                                                           (9,'Isolation laine minérale','m2',4.68,NOW(),NOW()),
                                                                                           (10,'Menuiserie bois','m2',18.00,NOW(),NOW())    ON CONFLICT (id) DO UPDATE
SET carbon_cost_kgco2e_m2 = EXCLUDED.carbon_cost_kgco2e_m2,
    updated_at = NOW();

--------------------------------------------------
-- SITES (1 -> 100)
--------------------------------------------------

WITH RECURSIVE seq AS (
    SELECT 1 AS n
    UNION ALL
    SELECT n + 1 FROM seq WHERE n < 100
)
INSERT INTO sites
(id, name, location, surface, parking_place, employee_count, energy_consumption, user_id, created_at, updated_at)
SELECT
    n,
    'Site ' || n,
    'City ' || ((n-1)%20+1),
    500 + RANDOM()*4500,
    FLOOR(5 + RANDOM()*200),
    FLOOR(10 + RANDOM()*400),
    FLOOR(5000 + RANDOM()*200000),
    ((n-1)%100)+1,
    NOW(),
    NOW()
FROM seq
ON CONFLICT (id) DO NOTHING;

--------------------------------------------------
-- SITE_MATERIALS (1 -> 500)
--------------------------------------------------

WITH RECURSIVE seq AS (
    SELECT 1 AS n
    UNION ALL
    SELECT n + 1 FROM seq WHERE n < 500
)
INSERT INTO site_materials
(id, site_id, materials_id, quantity, created_at, updated_at)
SELECT
    n,
    ((n-1)%100)+1,
    ((n-1)%20)+1,
    FLOOR(5 + RANDOM()*200),
    NOW(),
    NOW()
FROM seq
ON CONFLICT (id) DO NOTHING;

--------------------------------------------------
-- CARBON_HISTORY (1 -> 1000)
--------------------------------------------------

WITH RECURSIVE seq AS (
    SELECT 1 AS n
    UNION ALL
    SELECT n + 1 FROM seq WHERE n < 1000
)
INSERT INTO carbon_history
(id, site_id, construction_co2, operation_co2, total_co2, calculated_at)
SELECT
    n,
    ((n-1)%100)+1,
    ROUND((10000 + RANDOM()*90000)::numeric, 2),
    ROUND((5000 + RANDOM()*50000)::numeric, 2),
    ROUND((15000 + RANDOM()*120000)::numeric, 2),
    NOW()
FROM seq
ON CONFLICT (id) DO NOTHING;

-- Réactiver les contraintes FK
SET session_replication_role = 'origin';


SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('sites', 'id'), (SELECT MAX(id) FROM sites));
SELECT setval(pg_get_serial_sequence('materials', 'id'), (SELECT MAX(id) FROM materials));
SELECT setval(pg_get_serial_sequence('site_materials', 'id'), (SELECT MAX(id) FROM site_materials));
SELECT setval(pg_get_serial_sequence('carbon_history', 'id'), (SELECT MAX(id) FROM carbon_history));
