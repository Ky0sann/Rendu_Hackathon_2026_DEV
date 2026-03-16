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

INSERT INTO materials (id, name, units, created_at, updated_at) VALUES
                                                                    (1,'Concrete','kg',NOW(),NOW()),
                                                                    (2,'Steel','kg',NOW(),NOW()),
                                                                    (3,'Glass','m2',NOW(),NOW()),
                                                                    (4,'Wood','kg',NOW(),NOW()),
                                                                    (5,'Aluminum','kg',NOW(),NOW()),
                                                                    (6,'Plastic','kg',NOW(),NOW()),
                                                                    (7,'Copper','kg',NOW(),NOW()),
                                                                    (8,'Brick','unit',NOW(),NOW()),
                                                                    (9,'Cement','kg',NOW(),NOW()),
                                                                    (10,'Insulation','m2',NOW(),NOW()),
                                                                    (11,'Stone','kg',NOW(),NOW()),
                                                                    (12,'Ceramic','m2',NOW(),NOW()),
                                                                    (13,'Gypsum','kg',NOW(),NOW()),
                                                                    (14,'Sand','kg',NOW(),NOW()),
                                                                    (15,'Gravel','kg',NOW(),NOW()),
                                                                    (16,'PVC','kg',NOW(),NOW()),
                                                                    (17,'Fiberglass','m2',NOW(),NOW()),
                                                                    (18,'Carbon Fiber','kg',NOW(),NOW()),
                                                                    (19,'Rubber','kg',NOW(),NOW()),
                                                                    (20,'Paint','L',NOW(),NOW())
    ON CONFLICT (id) DO NOTHING;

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
