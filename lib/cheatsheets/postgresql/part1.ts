import type { CheatSection } from "@/lib/cheatsheets/types";

export const pgSectionsPart1: CheatSection[] = [
  {
    id: "install-connect",
    title: "Install & Connect",
    groups: [
      {
        title: "Install",
        snippets: [
          {
            title: "Docker: a server in one command",
            lang: "bash",
            desc: "The official image runs initdb on the first start only, using POSTGRES_USER, POSTGRES_PASSWORD and POSTGRES_DB; later starts ignore them because the data directory already exists. Pin the major version tag (postgres:18) so a pull never moves you to a new major release, which needs pg_upgrade or a dump and restore. From the 18 image on, the volume is mounted at /var/lib/postgresql rather than /var/lib/postgresql/data.",
            code: `docker run -d --name pg -p 5432:5432 \\
  -e POSTGRES_PASSWORD=change-me -e POSTGRES_USER=app -e POSTGRES_DB=shop \\
  -v pgdata:/var/lib/postgresql postgres:18

docker exec -it pg psql -U app -d shop        # psql inside the container
docker logs pg                                # first start runs initdb and the init scripts`,
            output: `$ docker ps
CONTAINER ID   IMAGE         STATUS         PORTS                    NAMES
9c1e0b7d4f2a   postgres:18   Up 6 seconds   0.0.0.0:5432->5432/tcp   pg`,
          },
          {
            title: "Docker Compose with a health check",
            lang: "yaml",
            desc: "depends_on with service_healthy makes the application wait until PostgreSQL accepts connections, not merely until the container started. Files in docker-entrypoint-initdb.d, .sql or .sh, run once on the first start with an empty volume. From the 18 image on, PGDATA is /var/lib/postgresql/18/docker, so the volume mounts one level higher than in older images.",
            code: `services:
  db:
    image: postgres:18
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: change-me
      POSTGRES_DB: shop
    ports: ["5432:5432"]
    volumes:
      - pgdata:/var/lib/postgresql        # 18+: the parent directory, not .../data
      - ./initdb:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d shop"]
      interval: 5s
      retries: 10
  api:
    depends_on:
      db: { condition: service_healthy }
volumes:
  pgdata:`,
          },
          {
            title: "Linux, macOS and Windows",
            lang: "bash",
            desc: "Distribution repositories often ship one older major version. The PostgreSQL Global Development Group (PGDG) repositories carry every supported release with the same packaging, so the version on your laptop can match production.",
            code: `# Debian / Ubuntu: the PGDG repository has every supported major version
sudo apt install -y postgresql-common && sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh
sudo apt install -y postgresql-18
# RHEL / Rocky / Alma: dnf install from download.postgresql.org, then
sudo /usr/pgsql-18/bin/postgresql-18-setup initdb && sudo systemctl enable --now postgresql-18
# macOS
brew install postgresql@18 && brew services start postgresql@18
# Windows: the EDB installer from postgresql.org, or winget install PostgreSQL.PostgreSQL.18`,
          },
          {
            title: "Service control and where things live",
            lang: "bash",
            code: `sudo systemctl status postgresql          # Debian names the unit postgresql@18-main
sudo pg_lsclusters                        # Debian: clusters, ports, data directories
sudo -u postgres psql -c 'SHOW data_directory;'
sudo -u postgres psql -c 'SHOW config_file;'
pg_ctl -D /var/lib/postgresql/18/main status     # the low level tool behind the service
pg_ctl -D "$PGDATA" reload                   # re-read postgresql.conf and pg_hba.conf`,
            output: `       data_directory
-----------------------------
 /var/lib/postgresql/18/main
(1 row)`,
          },
        ],
      },
      {
        title: "Connect",
        snippets: [
          {
            title: "psql connections, from simplest to explicit",
            lang: "bash",
            desc: "Without -h, psql connects through the local Unix socket, where pg_hba.conf usually allows peer authentication: the database role must match the operating system user, which is why sudo -u postgres works without a password. With -h it goes over TCP and the password or certificate rules apply. ON_ERROR_STOP and --single-transaction make a script stop at the first error and roll everything back instead of carrying on half applied.",
            code: `sudo -u postgres psql                         # peer authentication as the postgres OS user
psql -h db.internal -p 5432 -U app -d shop
psql "postgresql://app@db.internal:5432/shop?sslmode=verify-full"
psql -h db.internal -U app -d shop -c 'SELECT version();'
psql -d shop -f migration.sql -v ON_ERROR_STOP=1 --single-transaction`,
            output: `                           version
-------------------------------------------------------------
 PostgreSQL 18.6 on x86_64-pc-linux-gnu, compiled by gcc ...
(1 row)`,
          },
          {
            title: "Stop typing the password: .pgpass and service files",
            lang: "ini",
            desc: "libpq, and so psql, pg_dump and most drivers built on it, looks up the password in ~/.pgpass (or %APPDATA%\\postgresql\\pgpass.conf on Windows) and ignores the file if other users can read it. That keeps passwords out of shell history and the process list, where PGPASSWORD and command line URLs can leak.",
            code: `# ~/.pgpass, chmod 600, one line per server: host:port:database:user:password
db.internal:5432:shop:app:s3cret
*:5432:*:postgres:another-secret

# ~/.pg_service.conf, then: psql service=shop-prod
[shop-prod]
host=db.internal
port=5432
dbname=shop
user=app
sslmode=verify-full

export PGHOST=db.internal PGUSER=app PGDATABASE=shop     # libpq reads these too`,
          },
          {
            title: "Allow remote connections: listen_addresses and pg_hba.conf",
            lang: "ini",
            desc: "A connection is refused unless the server listens on that interface and a pg_hba.conf line matches the connection type, database, role and client address. The file is read top to bottom and the first match decides, so specific rules go first. pg_hba_file_rules shows the file as the server parsed it, including syntax errors, before you reload.",
            code: `# postgresql.conf
listen_addresses = '*'                  # default 'localhost'; restart after changing

# pg_hba.conf, first matching line wins: type  database  user  address  method
local   all       postgres                    peer
host    shop      app       10.0.0.0/16       scram-sha-256
hostssl all       all       0.0.0.0/0         scram-sha-256
host    all       all       0.0.0.0/0         reject

SELECT pg_reload_conf();                        -- pg_hba.conf changes only need a reload
SELECT line_number, type, database, user_name, address, auth_method, error FROM pg_hba_file_rules;`,
            output: ` line_number |  type   | database | user_name  | address  |  auth_method  | error
-------------+---------+----------+------------+----------+---------------+-------
           1 | local   | {all}    | {postgres} |          | peer          |
           2 | host    | {shop}   | {app}      | 10.0.0.0 | scram-sha-256 |
           3 | hostssl | {all}    | {all}      | 0.0.0.0  | scram-sha-256 |
           4 | host    | {all}    | {all}      | 0.0.0.0  | reject        |
(4 rows)`,
          },
          {
            title: "Create a cluster by hand",
            lang: "bash",
            selfHosted: true,
            desc: "A cluster is one data directory served by one postmaster, holding many databases. Choosing the encoding and locale provider at initdb time matters because they become the defaults for every database; the ICU provider gives the same collation results on every operating system, which libc locales do not.",
            code: `initdb -D /data/pg18 --encoding=UTF8 --locale-provider=icu --icu-locale=en-US --auth-local=peer --auth-host=scram-sha-256
pg_ctl -D /data/pg18 -l /data/pg18/server.log start
initdb -D /data/pg18 --no-data-checksums     # 18 enables checksums by default; opt out only to match an old cluster for pg_upgrade`,
          },
        ],
      },
    ],
  },
  {
    id: "psql",
    title: "psql Commands",
    groups: [
      {
        title: "Find Your Way Around",
        snippets: [
          {
            title: "List and describe objects",
            lang: "sql",
            desc: "Every \\d command is a query against the system catalogs that psql writes for you. Start psql with -E (or run \\set ECHO_HIDDEN on) to print those queries, which is the quickest way to learn pg_catalog and to copy a catalog query into a monitoring script.",
            code: `\\l                       -- databases
\\c shop                  -- connect to another database
\\conninfo                -- who and where you are connected
\\dn                      -- schemas
\\dt                      -- tables in the search_path
\\dt billing.*            -- tables in one schema
\\d orders                -- columns, indexes, constraints, triggers
\\d+ orders               -- plus storage, size, description
\\di+ orders*             -- indexes with sizes
\\dv  \\dm  \\ds  \\df       -- views, materialized views, sequences, functions
\\du                      -- roles
\\dx                      -- installed extensions
\\dp orders               -- privileges on a table`,
            output: `                                     Table "public.orders"
   Column    |           Type           | Collation | Nullable |           Default
-------------+--------------------------+-----------+----------+------------------------------
 id          | bigint                   |           | not null | generated always as identity
 customer_id | bigint                   |           | not null |
 status      | text                     |           | not null | 'new'::text
 total       | numeric(12,2)            |           | not null |
 created_at  | timestamp with time zone |           | not null | now()
Indexes:
    "orders_pkey" PRIMARY KEY, btree (id)
    "orders_customer_id_created_at_idx" btree (customer_id, created_at)
Foreign-key constraints:
    "orders_customer_id_fkey" FOREIGN KEY (customer_id) REFERENCES customers(id)`,
          },
          {
            title: "Help and leaving",
            lang: "sql",
            code: `\\?                  -- every meta-command
\\h CREATE INDEX     -- SQL syntax for a statement
\\h                  -- list of SQL commands
\\q                  -- quit (Ctrl+D also works; exit and quit work since PostgreSQL 11)`,
          },
        ],
      },
      {
        title: "Output and Timing",
        snippets: [
          {
            title: "Expanded rows, timing, null display",
            lang: "sql",
            code: `\\x auto              -- one column per line when the row is too wide
\\timing on           -- print how long each statement took
\\pset null '(null)'  -- make NULL visible
\\pset linestyle unicode
\\pset border 2
SELECT * FROM pg_stat_activity WHERE pid = pg_backend_pid() \\gx     -- \\gx: expanded for one query`,
            output: `-[ RECORD 1 ]----+-------------------------------
datname          | shop
pid              | 48213
usename          | app
application_name | psql
state            | active
query            | SELECT * FROM pg_stat_activity ...`,
          },
          {
            title: "Output to CSV, a file or a pager",
            lang: "sql",
            code: `\\pset format csv
SELECT id, email FROM customers LIMIT 3;
\\pset format aligned

\\o /tmp/report.txt       -- send output to a file
SELECT count(*) FROM orders;
\\o                       -- back to the screen

psql -d shop --csv -c 'SELECT * FROM orders' > orders.csv     -- from the shell
psql -d shop -At -c 'SELECT count(*) FROM orders'             -- unaligned, tuples only: easy to script`,
            output: `id,email
1,ana@example.com
2,radu@example.com
3,ioana@example.com`,
          },
        ],
      },
      {
        title: "Scripting and Debugging in psql",
        snippets: [
          {
            title: "Conditionals in psql scripts",
            lang: "sql",
            desc: "\\if, \\elif, \\else and \\endif branch on a boolean psql variable, which \\gset can fill from a query, so one deploy script can adapt to the database it runs against without a separate shell script.",
            code: `SELECT count(*) > 0 AS has_orders FROM orders \\gset
\\if :has_orders
  \\echo 'orders exist, skipping seed'
\\else
  \\i seed_orders.sql
\\endif
psql -v ON_ERROR_STOP=1 -v env=staging -f deploy.sql     -- pass variables from the shell`,
          },
          {
            title: "Why did that fail: \\errverbose and \\gdesc",
            lang: "sql",
            code: `SELECT * FROM ordrs;
\\errverbose                              -- the last error with SQLSTATE and source location
SELECT id, total * 1.21 AS gross, created_at::date FROM orders \\gdesc`,
            output: `   Column   |  Type
------------+---------
 id         | bigint
 gross      | numeric
 created_at | date
(3 rows)`,
          },
          {
            title: "\\bind: extended protocol and parameters from psql",
            lang: "sql",
            since: 16,
            desc: "\\bind sends the query with the extended query protocol, the way drivers do, so you can test parameterized statements, prepared statement plans and pooler behaviour from psql exactly as your application runs them.",
            code: `SELECT * FROM orders WHERE customer_id = $1 AND status = $2 \\bind 12 'paid' \\g`,
          },
          {
            title: "Pivot a result with \\crosstabview",
            lang: "sql",
            code: `SELECT country, date_trunc('month', created_at)::date AS month, sum(total)
FROM orders JOIN customers c ON c.id = orders.customer_id
GROUP BY 1, 2 ORDER BY 1, 2 \\crosstabview`,
            output: ` country | 2026-07-01 | 2026-08-01 | 2026-09-01
---------+------------+------------+------------
 DE      |    4120.00 |    4880.50 |    5120.00
 RO      |   84290.00 |   86394.80 |  114165.60
(2 rows)`,
          },
        ],
      },
      {
        title: "Editing, Scripts and Variables",
        snippets: [
          {
            title: "Edit, repeat, include",
            lang: "sql",
            code: `\\e                    -- open the last query in $EDITOR, run it on save
\\ef my_function       -- edit a function definition
\\sf my_function       -- show a function definition
\\i setup.sql          -- run a file
\\ir ../common.sql     -- relative to the current script
\\s                    -- history
\\watch 2              -- re-run the last query every 2 seconds`,
          },
          {
            title: "Variables, \\gset and \\gexec",
            lang: "sql",
            desc: "psql substitutes :name before sending the query, :'name' as a properly quoted literal and :\"name\" as a quoted identifier, so values from \\set or \\gset never need manual escaping. \\gexec runs every cell of the result as a statement, which turns a catalog query into a batch of maintenance commands.",
            code: `\\set customer_id 42
SELECT * FROM orders WHERE customer_id = :customer_id;
\\set email 'ana@example.com'
SELECT * FROM customers WHERE email = :'email';          -- :'x' quotes as a literal
SELECT count(*) AS n FROM orders \\gset
\\echo :n orders

SELECT format('VACUUM (ANALYZE) %I.%I;', schemaname, relname)
FROM pg_stat_user_tables WHERE n_dead_tup > 100000 \\gexec`,
            output: `1284 orders`,
          },
          {
            title: "A sensible ~/.psqlrc",
            lang: "sql",
            desc: "ON_ERROR_ROLLBACK interactive puts an implicit savepoint before each statement typed by hand, so a typo inside a long transaction does not abort everything you did before it, while scripts still fail normally.",
            code: `\\set QUIET 1
\\pset null '(null)'
\\x auto
\\timing on
\\set HISTSIZE 10000
\\set HISTFILE ~/.psql_history- :DBNAME
\\set ON_ERROR_ROLLBACK interactive
\\set PROMPT1 '%n@%M/%/%R%# '
\\unset QUIET`,
          },
          {
            title: "\\copy: load and export files from the client machine",
            lang: "sql",
            desc: "\\copy reads and writes files on the machine running psql and streams them through the connection, so it works on managed services and needs no special privileges. The SQL COPY command reads files on the database server itself, which needs superuser or the pg_read_server_files role.",
            code: `\\copy products (sku, name, price) FROM 'products.csv' WITH (FORMAT csv, HEADER true)
\\copy (SELECT * FROM orders WHERE created_at >= '2026-09-01') TO 'september.csv' WITH (FORMAT csv, HEADER true)`,
            output: `COPY 48213`,
          },
        ],
      },
    ],
  },
  {
    id: "databases-schemas",
    title: "Databases & Schemas",
    groups: [
      {
        title: "Databases",
        snippets: [
          {
            title: "Create, rename, drop",
            lang: "sql",
            desc: "CREATE DATABASE copies a template, template1 by default, so anything installed there (extensions, functions) appears in every new database. template0 is the pristine copy and the only template that lets you choose a different encoding or locale. You cannot run CREATE or DROP DATABASE inside a transaction block.",
            code: `CREATE DATABASE shop OWNER app ENCODING 'UTF8' TEMPLATE template0;
CREATE DATABASE shop_test TEMPLATE shop;               -- fast copy; nobody may be connected to shop
ALTER DATABASE shop RENAME TO shop_old;
DROP DATABASE IF EXISTS shop_test;
DROP DATABASE shop_old WITH (FORCE);                  -- 13+: terminates its connections first`,
            output: `CREATE DATABASE`,
          },
          {
            title: "ICU collation for a new database",
            lang: "sql",
            since: 15,
            desc: "Indexes on text are sorted by the collation, so if the operating system's collation library changes its rules during an OS upgrade, those indexes can silently return wrong results. PostgreSQL records the collation version and warns on a mismatch; the fix is REINDEX followed by REFRESH COLLATION VERSION.",
            code: `CREATE DATABASE shop_ro TEMPLATE template0 LOCALE_PROVIDER icu ICU_LOCALE 'ro-RO' ENCODING 'UTF8';
SELECT datname, datlocprovider, datcollate, datcollversion FROM pg_database;
ALTER DATABASE shop REFRESH COLLATION VERSION;         -- after reindexing, when the library changed`,
            output: ` datname  | datlocprovider | datcollate  | datcollversion
----------+----------------+-------------+----------------
 postgres | c              | en_US.UTF-8 |           2.36
 shop     | c              | en_US.UTF-8 |           2.36
 shop_ro  | i              | en_US.UTF-8 |        153.120
(3 rows)`,
          },
          {
            title: "Case and accent insensitive collations",
            lang: "sql",
            desc: "A nondeterministic ICU collation compares strings by the rules you choose, here ignoring case (level2; level1 also ignores accents), so uniqueness and equality work the way users expect without lower() everywhere. LIKE on such columns works from 18; before that it raises an error, and pattern matching still uses the index less well than a plain collation.",
            code: `CREATE COLLATION ci (provider = icu, locale = 'und-u-ks-level2', deterministic = false);
CREATE TABLE members (email text COLLATE ci UNIQUE);
INSERT INTO members VALUES ('Ana@Example.com');
INSERT INTO members VALUES ('ana@example.com');          -- rejected: equal under ci
SELECT * FROM members WHERE email = 'ANA@EXAMPLE.COM';    -- found`,
            output: `ERROR:  duplicate key value violates unique constraint "members_email_key"
DETAIL:  Key (email)=(ana@example.com) already exists.`,
          },
          {
            title: "Per database settings and connection limits",
            lang: "sql",
            code: `ALTER DATABASE shop SET timezone = 'UTC';
ALTER DATABASE shop SET statement_timeout = '30s';
ALTER DATABASE shop CONNECTION LIMIT 200;
ALTER DATABASE shop_archive ALLOW_CONNECTIONS false;     -- keep it, but nobody can connect
SELECT d.datname, s.setconfig FROM pg_db_role_setting s JOIN pg_database d ON d.oid = s.setdatabase;`,
            output: ` datname |              setconfig
---------+--------------------------------------
 shop    | {timezone=UTC,statement_timeout=30s}
(1 row)`,
          },
          {
            title: "Tablespaces: put data on another disk",
            lang: "sql",
            added: true,
            selfHosted: true,
            desc: "A tablespace is a directory on the server where PostgreSQL stores the files of the objects you assign to it, for example hot tables on fast NVMe and archives on cheaper disks. The directory must exist, be empty and be owned by the postgres OS user. Tablespaces are not a backup or quota mechanism: losing that disk loses those tables, and the cluster cannot start without them.",
            code: `CREATE TABLESPACE fast_ssd LOCATION '/mnt/nvme/pg_tblspc';
CREATE TABLE events_hot (id bigint, payload jsonb) TABLESPACE fast_ssd;
CREATE INDEX ON orders (created_at) TABLESPACE fast_ssd;
ALTER TABLE events SET TABLESPACE fast_ssd;      -- rewrites the table under ACCESS EXCLUSIVE
SELECT spcname, pg_size_pretty(pg_tablespace_size(spcname)) FROM pg_tablespace;
\\db+                                             -- psql: list tablespaces`,
          },
        ],
      },
      {
        title: "Schemas and search_path",
        snippets: [
          {
            title: "Namespaces inside a database",
            lang: "sql",
            desc: "Unqualified names are looked up along search_path, starting with a schema named after the current role if one exists. Since PostgreSQL 15 ordinary users can no longer create objects in the public schema by default, which is why a fresh application role often fails with permission denied for schema public until it gets its own schema or a GRANT CREATE.",
            warn: "DROP SCHEMA ... CASCADE silently drops every table, view and function inside the schema.",
            code: `CREATE SCHEMA billing AUTHORIZATION app;
CREATE TABLE billing.invoices (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, total numeric(12,2));
SHOW search_path;
SET search_path TO billing, public;                     -- this session
ALTER ROLE app SET search_path = billing, public;       -- every new session of app
ALTER SCHEMA billing RENAME TO finance;
DROP SCHEMA finance CASCADE;                            -- and everything in it`,
            output: `   search_path
-----------------
 "$user", public
(1 row)`,
          },
          {
            title: "Sizes of databases, schemas and tables",
            lang: "sql",
            code: `SELECT datname, pg_size_pretty(pg_database_size(datname)) AS size FROM pg_database ORDER BY pg_database_size(datname) DESC;

SELECT relname AS table,
       pg_size_pretty(pg_total_relation_size(relid)) AS total,
       pg_size_pretty(pg_relation_size(relid)) AS heap,
       pg_size_pretty(pg_indexes_size(relid)) AS indexes
FROM pg_catalog.pg_statio_user_tables
ORDER BY pg_total_relation_size(relid) DESC LIMIT 5;`,
            output: `    table    |  total  |  heap   | indexes
-------------+---------+---------+---------
 order_items | 1804 MB | 1210 MB | 590 MB
 orders      | 912 MB  | 604 MB  | 306 MB
 events      | 377 MB  | 330 MB  | 46 MB
(3 rows)`,
          },
          {
            title: "What is in this database",
            lang: "sql",
            desc: "information_schema is the SQL standard view of the catalog and is portable across databases; pg_catalog is PostgreSQL's own and shows everything, including partitioned tables (relkind p), materialized views and storage details. Most \\d commands in psql read pg_catalog.",
            code: `SELECT table_schema, table_name, table_type FROM information_schema.tables
WHERE table_schema NOT IN ('pg_catalog', 'information_schema') ORDER BY 1, 2;

SELECT n.nspname AS schema, count(*) AS tables
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE c.relkind IN ('r', 'p') AND n.nspname NOT LIKE 'pg\\_%' AND n.nspname <> 'information_schema'
GROUP BY 1 ORDER BY 2 DESC;`,
          },
        ],
      },
    ],
  },
  {
    id: "data-types",
    title: "Data Types",
    groups: [
      {
        title: "Numbers and Text",
        tables: [
          {
            title: "Pick the smallest type that is certainly big enough",
            columns: ["Type", "Range or size", "Use it for"],
            rows: [
              ["smallint", "-32768 to 32767", "small counters, years"],
              ["integer", "about 2.1 billion", "most counts"],
              ["bigint", "about 9.2 quintillion", "primary keys, anything that grows"],
              ["numeric(12,2)", "exact decimal", "money, quantities that must add up"],
              ["double precision", "15 digits, approximate", "measurements, science"],
              ["text", "unlimited", "almost every string"],
              ["varchar(n)", "up to n characters", "when a length limit is a real rule"],
              ["boolean", "true, false, null", "flags"],
            ],
          },
        ],
        snippets: [
          {
            title: "Exact versus approximate arithmetic",
            lang: "sql",
            desc: "numeric stores decimal digits exactly, so sums of prices always add up, at the cost of slower arithmetic; float8 is fast binary floating point that cannot represent 0.1 exactly. Integer division truncates in PostgreSQL, so 7 / 2 is 3; make one side numeric when you want a fraction.",
            code: `SELECT 0.1::float8 + 0.2::float8 AS float_sum, 0.1::numeric + 0.2::numeric AS numeric_sum;
SELECT 7 / 2 AS int_div, 7 / 2.0 AS num_div, 7 % 2 AS remainder;
SELECT round(2.675::numeric, 2), round(2.675::float8::numeric, 2);`,
            output: `      float_sum      | numeric_sum
---------------------+-------------
 0.30000000000000004 |         0.3
(1 row)`,
          },
          {
            title: "text versus varchar versus char",
            lang: "sql",
            desc: "In PostgreSQL text, varchar(n) and varchar are the same storage and speed; the only difference is the length check. A CHECK constraint is easier to change later than a varchar(n) column type. char(n) pads with spaces and trims them in comparisons, which surprises nearly everyone, so avoid it.",
            code: `CREATE TABLE people (
  name  text NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  code  varchar(3),
  flag  char(2)
);
SELECT 'ab'::char(4) || '|' AS padded, length('ab'::char(4)) AS len;`,
          },
          {
            title: "TOAST and column storage",
            lang: "sql",
            added: true,
            desc: "A row must fit in an 8 kB page, so when a row grows past about 2 kB PostgreSQL compresses its large text, bytea and jsonb values and, if still too big, moves them out of line into the table's TOAST table (up to 1 GB per value). Reading a TOASTed value costs extra lookups and decompression, which is one reason SELECT * on wide tables is slower than naming the columns you need. attstorage shows the strategy: p plain, m main, x extended (compress, then move out), e external (move out uncompressed, fast substring access).",
            code: `SELECT attname, atttypid::regtype, attstorage FROM pg_attribute
WHERE attrelid = 'events'::regclass AND attnum > 0 AND NOT attisdropped;
ALTER TABLE events ALTER COLUMN payload SET STORAGE EXTERNAL;   -- out of line, no compression
ALTER TABLE events ALTER COLUMN payload SET COMPRESSION lz4;    -- 14+, applies to new values
SELECT pg_column_size(payload), pg_column_compression(payload) FROM events LIMIT 5;
SELECT pg_size_pretty(pg_relation_size(reltoastrelid)) AS toast_size FROM pg_class WHERE relname = 'events';`,
          },
        ],
      },
      {
        title: "Dates and Times",
        snippets: [
          {
            title: "timestamptz is almost always the right choice",
            lang: "sql",
            desc: "timestamptz does not store a time zone: it stores an absolute instant in UTC and converts to the session's TimeZone on output. timestamp without time zone stores a wall clock reading with no zone at all, so the same value means different instants for users in different countries. Store instants as timestamptz and keep the user's zone in its own column if you need it.",
            code: `SELECT now(), now()::date, current_time, localtimestamp;
SET timezone = 'Europe/Bucharest';
SELECT '2026-09-29 10:00:00+00'::timestamptz;                 -- shown in the session time zone
SELECT '2026-09-29 10:00:00'::timestamp AT TIME ZONE 'UTC';   -- timestamp to timestamptz
SELECT now() AT TIME ZONE 'America/New_York';                  -- timestamptz to local wall clock`,
            output: `      timestamptz
------------------------
 2026-09-29 13:00:00+03
(1 row)`,
          },
          {
            title: "Intervals and date arithmetic",
            lang: "sql",
            code: `SELECT now() + interval '7 days', now() - interval '1 month 2 hours';
SELECT '2026-09-29'::date - '2026-01-01'::date AS days_between;       -- integer
SELECT age('2026-09-29', '1990-03-14');                              -- years mons days
SELECT date_trunc('month', now()), date_trunc('week', now());
SELECT extract(epoch FROM interval '2 hours 30 minutes');            -- seconds
SELECT make_date(2026, 9, 29), make_interval(days => 10);`,
            output: ` days_between
--------------
          271
(1 row)`,
          },
        ],
      },
      {
        title: "UUIDs, Enums, Domains and More",
        snippets: [
          {
            title: "UUID keys: random or time ordered",
            lang: "sql",
            since: 18,
            desc: "Random version 4 UUIDs scatter inserts across the whole primary key index, so every insert touches a different page and the index grows fragmented. UUIDv7 starts with a millisecond timestamp, so new keys land at the end of the index like a bigint sequence would, while still being globally unique and safe to generate in the application.",
            code: `SELECT gen_random_uuid();          -- version 4, built in since 13
SELECT uuidv7();                   -- 18+: time ordered, friendlier to B-tree indexes
SELECT uuid_extract_timestamp(uuidv7());
CREATE TABLE events (id uuid PRIMARY KEY DEFAULT uuidv7(), payload jsonb);`,
            output: `                uuidv7
--------------------------------------
 019989a2-6f3b-7c1e-9a4d-2f6b0c5e8d11
(1 row)`,
          },
          {
            title: "Enums and domains",
            lang: "sql",
            desc: "An enum is compact and ordered, and adding values is cheap, but removing or renaming one is awkward; a text column with a CHECK constraint or a small lookup table is easier to evolve. A domain attaches a rule to a type once, so every column declared with it enforces the same check.",
            code: `CREATE TYPE order_status AS ENUM ('new', 'paid', 'shipped', 'refunded');
ALTER TYPE order_status ADD VALUE 'cancelled' AFTER 'paid';
SELECT enum_range(NULL::order_status);

CREATE DOMAIN email AS text CHECK (VALUE ~ '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$');
CREATE TABLE subscribers (address email NOT NULL);`,
          },
          {
            title: "Identity columns instead of serial",
            lang: "sql",
            desc: "Identity columns are the SQL standard replacement for serial: the sequence belongs to the column, permissions follow the table, and GENERATED ALWAYS stops the application from inserting its own ids by accident. After a bulk load with explicit ids, move the sequence past the highest value or the next insert fails with a duplicate key.",
            code: `CREATE TABLE customers (
  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
);
INSERT INTO customers (name) VALUES ('Ana') RETURNING id;
INSERT INTO customers (id, name) OVERRIDING SYSTEM VALUE VALUES (1000, 'Imported');
SELECT setval(pg_get_serial_sequence('customers', 'id'), (SELECT max(id) FROM customers));`,
            output: ` id
----
  1
(1 row)`,
          },
          {
            title: "Types people forget PostgreSQL has",
            lang: "sql",
            code: `SELECT '192.168.1.20'::inet << '192.168.1.0/24'::cidr AS in_subnet;
SELECT '\\xdeadbeef'::bytea, md5('hello'), sha256('hello'::bytea);
SELECT 'fat & rat'::tsquery, '[2026-09-01,2026-10-01)'::daterange;
SELECT '(1,2)'::point <-> '(4,6)'::point AS distance;`,
            output: ` in_subnet
-----------
 t
(1 row)`,
          },
          {
            title: "Composite types: CREATE TYPE ... AS (...)",
            lang: "sql",
            added: true,
            desc: "A composite type groups several fields into one value, like a struct. Every table also defines a composite type with its own name, which is what to_jsonb(c) and functions returning a table row use. To read a field, wrap the column in parentheses, (addr).city, or PostgreSQL parses addr as a table name; in UPDATE ... SET the target is written without them.",
            code: `CREATE TYPE address AS (street text, city text, zip text);
CREATE TABLE warehouses (id int PRIMARY KEY, addr address);
INSERT INTO warehouses VALUES (1, ROW('Str. Lalelelor 4', 'Cluj', '400000'));
SELECT (addr).city, (addr).* FROM warehouses;           -- parentheses are required
UPDATE warehouses SET addr.city = 'Iasi' WHERE id = 1;   -- but not on the SET target
SELECT w::text, row_to_json(w) FROM warehouses w;        -- a whole row as one value`,
          },
        ],
      },
    ],
  },
  {
    id: "tables-constraints",
    title: "Tables & Constraints",
    groups: [
      {
        title: "Create Tables",
        snippets: [
          {
            title: "A table with the constraints you will actually want",
            lang: "sql",
            desc: "PostgreSQL does not index foreign key columns automatically, only the referenced primary key. Without an index on orders.customer_id, deleting a customer or joining from customers to orders scans the whole orders table, so add one for almost every foreign key.",
            code: `CREATE TABLE orders (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id  bigint NOT NULL REFERENCES customers (id) ON DELETE RESTRICT,
  status       text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'paid', 'shipped', 'refunded')),
  total        numeric(12,2) NOT NULL CHECK (total >= 0),
  email        text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (customer_id, created_at)
);
CREATE INDEX ON orders (customer_id);
COMMENT ON TABLE orders IS 'One row per checkout';
INSERT INTO orders (customer_id, status, total, email) VALUES (1, 'lost', 10, 'a@b.c');`,
            output: `ERROR:  new row for relation "orders" violates check constraint "orders_status_check"
DETAIL:  Failing row contains (7, 1, lost, 10.00, a@b.c, 2026-09-29 10:14:02.118+00).`,
          },
          {
            title: "Generated columns, virtual by default in 18",
            lang: "sql",
            since: 18,
            desc: "A STORED generated column is computed on write and takes disk space, and it can be indexed. PostgreSQL 18 adds VIRTUAL columns, computed when read, and makes VIRTUAL the default when you write neither keyword. Before 18 only STORED exists, so spell it out if the schema must also work on older servers.",
            code: `CREATE TABLE line_items (
  qty         integer NOT NULL,
  unit_price  numeric(10,2) NOT NULL,
  amount      numeric(12,2) GENERATED ALWAYS AS (qty * unit_price) VIRTUAL,
  search      tsvector GENERATED ALWAYS AS (to_tsvector('english', coalesce(note, ''))) STORED,
  note        text
);`,
          },
          {
            title: "Exclusion constraints: no overlapping bookings",
            lang: "sql",
            desc: "A unique constraint can only forbid equal values; an exclusion constraint forbids any pair of rows for which all listed operators return true, here the same room and overlapping time ranges. It is enforced by the database under concurrency, which application code checking first and inserting second cannot guarantee.",
            code: `CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TABLE bookings (
  room_id  integer NOT NULL,
  during   tstzrange NOT NULL,
  EXCLUDE USING gist (room_id WITH =, during WITH &&)
);
INSERT INTO bookings VALUES (1, '[2026-10-01 14:00, 2026-10-03 11:00)');
INSERT INTO bookings VALUES (1, '[2026-10-02 14:00, 2026-10-04 11:00)');`,
            output: `ERROR:  conflicting key value violates exclusion constraint "bookings_room_id_during_excl"
DETAIL:  Key (room_id, during)=(1, ["2026-10-02 14:00:00+00","2026-10-04 11:00:00+00")) conflicts with existing key (room_id, during)=(1, ["2026-10-01 14:00:00+00","2026-10-03 11:00:00+00")).`,
          },
          {
            title: "Temporal primary keys, 18+",
            lang: "sql",
            since: 18,
            desc: "WITHOUT OVERLAPS turns the last key column into a range that may not overlap for the same other key values, so a price list can keep its history in one table. PERIOD foreign keys check that the referenced ranges cover the referencing range. Both need the btree_gist extension for the scalar columns.",
            code: `CREATE TABLE prices (
  sku       text NOT NULL,
  valid     daterange NOT NULL,
  price     numeric(10,2) NOT NULL,
  PRIMARY KEY (sku, valid WITHOUT OVERLAPS)
);
CREATE TABLE price_refs (
  sku text, valid daterange,
  FOREIGN KEY (sku, PERIOD valid) REFERENCES prices (sku, PERIOD valid)
);`,
          },
          {
            title: "UNIQUE NULLS NOT DISTINCT",
            lang: "sql",
            since: 15,
            desc: "By default a unique constraint treats NULLs as distinct, so any number of rows with a NULL in a key column are allowed, which is rarely what a rule like one welcome coupon per customer or guest means. NULLS NOT DISTINCT, added in 15, treats NULLs as equal; on 14 a partial unique index WHERE customer_id IS NULL does the same job.",
            code: `CREATE TABLE coupons (code text, customer_id bigint, UNIQUE NULLS NOT DISTINCT (code, customer_id));
INSERT INTO coupons VALUES ('WELCOME', NULL);
INSERT INTO coupons VALUES ('WELCOME', NULL);     -- rejected from 15 with NULLS NOT DISTINCT`,
            output: `ERROR:  duplicate key value violates unique constraint "coupons_code_customer_id_key"
DETAIL:  Key (code, customer_id)=(WELCOME, null) already exists.`,
          },
          {
            title: "Temporary, unlogged and copied tables",
            lang: "sql",
            code: `CREATE TEMP TABLE staging (LIKE products INCLUDING DEFAULTS);   -- gone at the end of the session
CREATE UNLOGGED TABLE import_buffer (line text);                -- fast, not crash safe, not replicated
CREATE TABLE orders_archive (LIKE orders INCLUDING ALL);        -- columns, defaults, constraints, indexes
CREATE TABLE top_customers AS SELECT customer_id, sum(total) FROM orders GROUP BY 1;`,
          },
          {
            title: "Deferrable constraints: check at COMMIT",
            lang: "sql",
            added: true,
            desc: "Unique, primary key, foreign key and exclusion constraints are checked immediately by default, row by row, so shifting every position up by one or inserting two rows that reference each other fails halfway. Declared DEFERRABLE, the check can be postponed to COMMIT with SET CONSTRAINTS. A deferrable unique constraint cannot be the arbiter of INSERT ... ON CONFLICT, and deferred checks cost memory for every pending row.",
            code: `CREATE TABLE playlist (
  id  int PRIMARY KEY,
  pos int NOT NULL,
  CONSTRAINT playlist_pos_key UNIQUE (pos) DEFERRABLE INITIALLY IMMEDIATE
);
BEGIN;
SET CONSTRAINTS playlist_pos_key DEFERRED;
UPDATE playlist SET pos = pos + 1;       -- temporary duplicates are fine
COMMIT;                                  -- checked here

ALTER TABLE orders ALTER CONSTRAINT orders_customer_fk DEFERRABLE INITIALLY DEFERRED;   -- foreign keys`,
          },
          {
            title: "COMMENT ON: document the schema in the database",
            lang: "sql",
            added: true,
            desc: "Comments are stored in the catalog next to the object, travel with pg_dump and show up in psql's \\d+ and in most GUI tools, so the meaning of a column lives where people look for it. Setting a comment to NULL removes it.",
            code: `COMMENT ON COLUMN orders.total IS 'Gross amount including VAT, in EUR';
COMMENT ON SCHEMA billing IS 'Invoices and payments; owned by the finance team';
COMMENT ON COLUMN orders.total IS NULL;                 -- remove
\\d+ orders                                              -- Description column per column
\\dt+                                                    -- table descriptions
SELECT obj_description('orders'::regclass, 'pg_class'), col_description('orders'::regclass, 4);`,
          },
        ],
      },
      {
        title: "Sequences",
        snippets: [
          {
            title: "Sequences and identity values",
            lang: "sql",
            desc: "nextval is never rolled back, so a failed or rolled back INSERT leaves a gap, and sequences with CACHE hand out blocks per session; never rely on ids being consecutive. For gapless numbers such as legal invoice numbers, use a counter row updated inside the same transaction, accepting that it serializes those inserts.",
            code: `CREATE SEQUENCE invoice_no START 1000 INCREMENT 1;
SELECT nextval('invoice_no'), currval('invoice_no');
SELECT setval('invoice_no', 5000);                       -- next value is 5001
ALTER TABLE customers ALTER COLUMN id RESTART WITH 1000;  -- identity columns
SELECT sequencename, last_value, increment_by FROM pg_sequences;`,
            output: `   sequencename   | last_value | increment_by
------------------+------------+--------------
 customers_id_seq |            |            1
 invoice_no       |       5000 |            1
(2 rows)`,
          },
        ],
      },
      {
        title: "Change Tables Without an Outage",
        tables: [
          {
            title: "Which changes rewrite the whole table",
            columns: ["Change", "Rewrite?", "Notes"],
            rows: [
              ["ADD COLUMN with no default or a constant default", "no", "metadata only since 11"],
              ["ADD COLUMN ... DEFAULT now()", "no", "now() is stable: evaluated once, stored as metadata"],
              ["ADD COLUMN ... DEFAULT random(), gen_random_uuid(), clock_timestamp()", "yes", "volatile defaults are evaluated per row"],
              ["ADD COLUMN identity or GENERATED ... STORED", "yes", "every existing row gets a value"],
              ["ALTER COLUMN TYPE varchar(50) to varchar(100) or text", "no", "widening needs no rewrite"],
              ["ALTER COLUMN TYPE int to bigint", "yes", "plus every index on the column"],
              ["SET NOT NULL", "scan, no rewrite", "skipped if a validated CHECK proves it"],
              ["DROP COLUMN", "no", "the space is reclaimed by later updates or VACUUM FULL"],
              ["ALTER TABLE ... SET TABLESPACE", "yes", "copies every page"],
            ],
          },
        ],
        snippets: [
          {
            title: "Common ALTER TABLE forms",
            lang: "sql",
            code: `ALTER TABLE orders ADD COLUMN note text;
ALTER TABLE orders ADD COLUMN source text NOT NULL DEFAULT 'web';     -- instant since 11
ALTER TABLE orders RENAME COLUMN note TO customer_note;
ALTER TABLE orders ALTER COLUMN customer_note TYPE varchar(500);
ALTER TABLE orders ALTER COLUMN source DROP DEFAULT;
ALTER TABLE orders ALTER COLUMN email SET NOT NULL;
ALTER TABLE orders DROP COLUMN IF EXISTS legacy_flag;
ALTER TABLE orders RENAME TO purchases;`,
          },
          {
            title: "Add constraints on a big table without a long lock",
            lang: "sql",
            desc: "Most ALTER TABLE forms take an ACCESS EXCLUSIVE lock, and while one waits for a long running query to finish, every other query on the table queues behind it, which looks like an outage. lock_timeout makes the ALTER give up and retry later. NOT VALID adds the constraint for new rows at once, and VALIDATE CONSTRAINT checks old rows under a lighter lock.",
            code: `SET lock_timeout = '3s';                               -- give up instead of queueing everyone behind you
ALTER TABLE orders ADD CONSTRAINT orders_customer_fk
  FOREIGN KEY (customer_id) REFERENCES customers (id) NOT VALID;
ALTER TABLE orders VALIDATE CONSTRAINT orders_customer_fk;     -- scans, but lets reads and writes continue
ALTER TABLE orders ADD CONSTRAINT orders_email_nn CHECK (email IS NOT NULL) NOT VALID;
ALTER TABLE orders VALIDATE CONSTRAINT orders_email_nn;
ALTER TABLE orders ALTER COLUMN email SET NOT NULL;   -- 12+: uses the validated check, no scan
ALTER TABLE orders DROP CONSTRAINT orders_email_nn;`,
            output: `ERROR:  canceling statement due to lock timeout`,
          },
        ],
      },
    ],
  },
  {
    id: "select-filtering",
    title: "SELECT & Filtering",
    groups: [
      {
        title: "The Basics",
        snippets: [
          {
            title: "Filter, sort, limit",
            lang: "sql",
            desc: "Without ORDER BY, PostgreSQL returns rows in whatever order the plan produces, which can change between runs, so LIMIT without ORDER BY is a random sample in disguise. NULLs sort last in ascending order and first in descending order unless you say NULLS FIRST or NULLS LAST.",
            code: `SELECT id, name, email
FROM customers
WHERE country = 'RO' AND created_at >= '2026-01-01'
ORDER BY created_at DESC NULLS LAST, id
LIMIT 20 OFFSET 40;
SELECT * FROM products ORDER BY price DESC FETCH FIRST 3 ROWS WITH TIES;   -- standard form, keeps ties`,
            output: ` id  | name |      email
-----+------+------------------
 812 | Ana  | ana@example.com
 804 | Radu | radu@example.com
(2 rows)`,
          },
          {
            title: "Every WHERE operator you will use",
            lang: "sql",
            code: `WHERE price BETWEEN 10 AND 50              -- inclusive at both ends
WHERE status IN ('paid', 'shipped')
WHERE id = ANY ('{3,7,9}'::bigint[])        -- one array parameter instead of a long IN list
WHERE name ILIKE 'an%'                      -- case insensitive LIKE
WHERE sku ~ '^OAK-[0-9]+$'                  -- POSIX regex; ~* ignores case, !~ negates
WHERE email IS NULL
WHERE shipped_at IS DISTINCT FROM delivered_at    -- NULL aware inequality
WHERE (country, city) = ('RO', 'Cluj')      -- row comparison`,
          },
          {
            title: "NULL rules that trip people up",
            lang: "sql",
            desc: "Any comparison with NULL returns NULL, not false, and WHERE keeps only rows where the condition is true. So coupon <> 'SUMMER' silently drops every row where coupon is NULL; write coupon IS DISTINCT FROM 'SUMMER' when those rows should count.",
            warn: "col <> 'x' silently excludes rows where col is NULL.",
            code: `SELECT NULL = NULL AS eq, NULL IS NULL AS is_null, NULL IS NOT DISTINCT FROM NULL AS same;
SELECT coalesce(phone, email, 'no contact') FROM customers;
SELECT nullif(discount, 0) FROM orders;          -- 0 becomes NULL, avoids division by zero
SELECT count(*) FROM orders WHERE coupon <> 'SUMMER';   -- rows with a NULL coupon are not counted`,
            output: ` eq | is_null | same
----+---------+------
    | t       | t
(1 row)`,
          },
        ],
      },
      {
        title: "Pagination Two Ways",
        snippets: [
          {
            title: "OFFSET: simple, and slower on every page",
            lang: "sql",
            tag: "OFFSET",
            desc: "OFFSET still reads and discards every skipped row, so page 2001 does two thousand times the work of page 1, and rows inserted between requests shift the pages under the user. It is fine for small tables and admin screens with page numbers.",
            code: `SELECT id, created_at, total FROM orders
ORDER BY created_at DESC, id DESC
LIMIT 50 OFFSET 100000;                          -- page 2001`,
            output: ` Limit  (actual time=182.4..182.5 rows=50 loops=1)
   ->  Index Scan using orders_created_id_idx on orders  (actual time=0.03..176.2 rows=100050 loops=1)`,
          },
          {
            title: "Keyset: remember the last row, ask for the next ones",
            lang: "sql",
            desc: "With an index matching the sort order, every page is a short index scan that starts where the previous one stopped, so the thousandth page costs the same as the first. The row comparison keeps rows with equal created_at in a stable order; the trade off is no jumping to page 2001, only next and previous.",
            code: `SELECT id, created_at, total FROM orders
WHERE (created_at, id) < ('2026-09-20 08:15:00+00', 10480)    -- last row of the previous page
ORDER BY created_at DESC, id DESC
LIMIT 50;
CREATE INDEX CONCURRENTLY orders_created_id_idx ON orders (created_at DESC, id DESC);`,
            output: ` Limit  (actual time=0.04..0.09 rows=50 loops=1)
   ->  Index Scan using orders_created_id_idx on orders  (actual time=0.03..0.08 rows=50 loops=1)
         Index Cond: (ROW(created_at, id) < ROW('2026-09-20 08:15:00+00'::timestamp with time zone, 10480))`,
          },
          {
            title: "Cursors: stream a huge result in batches",
            lang: "sql",
            added: true,
            desc: "A plain SELECT sends the whole result to the client at once, so exporting ten million rows can exhaust the application's memory. A cursor keeps the query open on the server and hands out rows in batches with FETCH. It lives only inside its transaction unless declared WITH HOLD, which materializes the remaining rows at COMMIT. Server side cursors in drivers (named cursors in psycopg, setFetchSize in JDBC) and \\set FETCH_COUNT in psql use the same mechanism.",
            code: `BEGIN;
DECLARE big_orders CURSOR FOR
  SELECT id, total FROM orders WHERE created_at >= '2026-01-01' ORDER BY id;
FETCH 1000 FROM big_orders;            -- repeat until it returns no rows
MOVE FORWARD 5000 IN big_orders;       -- skip rows without sending them
CLOSE big_orders;
COMMIT;

\\set FETCH_COUNT 1000                  -- psql: fetch any big result 1000 rows at a time`,
          },
        ],
      },
      {
        title: "PostgreSQL Favourites",
        snippets: [
          {
            title: "DISTINCT ON: the first row of each group",
            lang: "sql",
            desc: "DISTINCT ON keeps the first row for each distinct value of its expressions, in the order given by ORDER BY, which must start with the same expressions. It is the shortest way to write latest row per group in PostgreSQL, and with an index on (customer_id, created_at DESC) it is fast too.",
            code: `SELECT DISTINCT ON (customer_id) customer_id, id, total, created_at
FROM orders
ORDER BY customer_id, created_at DESC;         -- latest order per customer`,
            output: ` customer_id |  id   | total  |       created_at
-------------+-------+--------+------------------------
          12 | 10060 | 410.00 | 2026-09-28 17:02:44+00
          15 | 10049 | 199.00 | 2026-09-19 11:40:02+00
(2 rows)`,
          },
          {
            title: "CASE, and FILTER instead of CASE inside aggregates",
            lang: "sql",
            code: `SELECT id,
       CASE WHEN total >= 500 THEN 'large'
            WHEN total >= 100 THEN 'medium'
            ELSE 'small' END AS size
FROM orders;

SELECT count(*) FILTER (WHERE status = 'paid')     AS paid,
       count(*) FILTER (WHERE status = 'refunded') AS refunded
FROM orders;`,
            output: ` paid | refunded
------+----------
  311 |       27
(1 row)`,
          },
          {
            title: "Random samples without sorting the table",
            lang: "sql",
            code: `SELECT * FROM events TABLESAMPLE SYSTEM (1);              -- about 1% of pages, very fast
SELECT * FROM events TABLESAMPLE BERNOULLI (1) REPEATABLE (42);   -- about 1% of rows, reproducible
SELECT * FROM products ORDER BY random() LIMIT 5;         -- fine for small tables only`,
          },
          {
            title: "Inline data with VALUES",
            lang: "sql",
            code: `SELECT * FROM (VALUES (1, 'RO'), (2, 'DE'), (3, 'FR')) AS t(id, country);
SELECT o.* FROM orders o JOIN (VALUES (10042), (10049)) AS pick(id) USING (id);`,
            output: ` id | country
----+---------
  1 | RO
  2 | DE
  3 | FR
(3 rows)`,
          },
        ],
      },
    ],
  },
  {
    id: "joins",
    title: "Joins",
    groups: [
      {
        title: "The Same Two Tables, Four Joins",
        snippets: [
          {
            title: "INNER JOIN: rows that match on both sides",
            lang: "sql",
            code: `SELECT c.name, o.id AS order_id, o.total
FROM customers c
JOIN orders o ON o.customer_id = c.id
ORDER BY c.name, o.id;`,
            output: ` name | order_id | total
------+----------+--------
 Ana  |    10042 | 249.50
 Ana  |    10051 |  25.25
 Radu |    10049 | 199.00
(3 rows)`,
          },
          {
            title: "LEFT JOIN: every customer, orders when there are some",
            lang: "sql",
            desc: "A condition on the right table belongs in ON when you want to keep unmatched left rows. Put o.status = 'paid' in WHERE instead and the NULL rows for customers without paid orders are filtered out, silently turning the LEFT JOIN into an inner join.",
            code: `SELECT c.name, o.id AS order_id, o.total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
ORDER BY c.name;`,
            output: ` name  | order_id | total
-------+----------+--------
 Ana   |    10042 | 249.50
 Ioana |          |
 Radu  |    10049 | 199.00
(3 rows)`,
          },
          {
            title: "Anti join: customers who never ordered",
            lang: "sql",
            tag: "anti join",
            desc: "NOT EXISTS is planned as an anti join and is safe with NULLs. NOT IN (SELECT customer_id FROM orders) returns no rows at all as soon as one customer_id in orders is NULL, because x NOT IN (..., NULL) is never true.",
            warn: "NOT IN (subquery) returns nothing if the subquery yields a single NULL; use NOT EXISTS.",
            code: `SELECT c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);`,
            output: ` name
-------
 Ioana
(1 row)`,
          },
          {
            title: "FULL OUTER JOIN: everything from both sides",
            lang: "sql",
            code: `SELECT coalesce(a.sku, b.sku) AS sku, a.qty AS warehouse, b.qty AS shop
FROM stock_warehouse a
FULL JOIN stock_shop b ON b.sku = a.sku;`,
            output: `  sku  | warehouse | shop
-------+-----------+------
 OAK-1 |        12 |    3
 ASH-4 |         5 |
 ELM-2 |           |    7
(3 rows)`,
          },
        ],
      },
      {
        title: "LATERAL and Other Shapes",
        snippets: [
          {
            title: "LATERAL: the top 3 orders per customer",
            lang: "sql",
            desc: "A LATERAL subquery can refer to columns of the tables before it, so it runs once per outer row, like a correlated subquery that returns several columns and rows. With an index on (customer_id, total DESC) each run is a short index scan, which beats ranking the whole orders table with a window function when customers have many orders.",
            code: `SELECT c.name, t.id, t.total
FROM customers c
CROSS JOIN LATERAL (
  SELECT o.id, o.total FROM orders o
  WHERE o.customer_id = c.id
  ORDER BY o.total DESC LIMIT 3
) t;`,
          },
          {
            title: "USING, self joins, several tables",
            lang: "sql",
            code: `SELECT * FROM order_items JOIN order_notes USING (order_id);   -- one output column for order_id

SELECT e.name AS employee, m.name AS manager
FROM staff e LEFT JOIN staff m ON m.id = e.manager_id;       -- self join

SELECT o.id, c.name, p.name AS product
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN order_items i ON i.order_id = o.id
JOIN products p ON p.id = i.product_id;`,
          },
          {
            title: "Combine result sets",
            lang: "sql",
            code: `SELECT email FROM customers UNION SELECT email FROM newsletter;      -- distinct rows
SELECT email FROM customers UNION ALL SELECT email FROM newsletter;  -- keeps duplicates, faster
SELECT email FROM customers INTERSECT SELECT email FROM newsletter;  -- in both
SELECT email FROM customers EXCEPT SELECT email FROM newsletter;     -- in the first only`,
            output: `      email
------------------
 ana@example.com
 radu@example.com
(2 rows)`,
          },
          {
            title: "Semi join and join with an array column",
            lang: "sql",
            code: `SELECT * FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.total > 500);
SELECT p.name, t.tag FROM products p CROSS JOIN LATERAL unnest(p.tags) AS t(tag);
SELECT p.* FROM products p JOIN tags t ON t.name = ANY (p.tags);`,
          },
        ],
      },
    ],
  },
  {
    id: "aggregates",
    title: "Aggregates",
    groups: [
      {
        title: "Group and Aggregate",
        snippets: [
          {
            title: "GROUP BY with HAVING",
            lang: "sql",
            desc: "WHERE filters rows before grouping, HAVING filters groups after aggregation, so conditions on plain columns belong in WHERE where they can use an index. PostgreSQL lets you GROUP BY a primary key and select the other columns of that table without listing them, because they are functionally dependent on it.",
            code: `SELECT status, count(*) AS orders, round(avg(total), 2) AS avg_total, sum(total) AS revenue
FROM orders
WHERE created_at >= date_trunc('month', now())
GROUP BY status
HAVING count(*) > 10
ORDER BY revenue DESC;`,
            output: `  status  | orders | avg_total | revenue
----------+--------+-----------+----------
 shipped  |   1284 |     75.09 | 96412.50
 paid     |    311 |     73.55 | 22873.10
 refunded |     27 |     70.52 |  1904.00
(3 rows)`,
          },
          {
            title: "count variants and NULLs",
            lang: "sql",
            code: `SELECT count(*) AS rows, count(phone) AS with_phone, count(DISTINCT country) AS countries FROM customers;
SELECT coalesce(sum(total), 0) FROM orders WHERE customer_id = 999;   -- sum of no rows is NULL`,
            output: `  rows  | with_phone | countries
--------+------------+-----------
 210044 |     162310 |        31
(1 row)`,
          },
          {
            title: "Strings, arrays and JSON from groups",
            lang: "sql",
            code: `SELECT o.customer_id,
       string_agg(DISTINCT i.sku, ', ' ORDER BY i.sku) AS skus,
       array_agg(DISTINCT o.status) AS statuses,
       jsonb_agg(DISTINCT jsonb_build_object('id', o.id, 'total', o.total)) AS orders
FROM orders o JOIN order_items i ON i.order_id = o.id
GROUP BY o.customer_id;`,
            output: ` customer_id |     skus     |    statuses
-------------+--------------+----------------
          12 | ASH-4, OAK-1 | {paid,shipped}
(1 row)`,
          },
        ],
      },
      {
        title: "Beyond the Basics",
        snippets: [
          {
            title: "Subtotals and a grand total in one query",
            lang: "sql",
            desc: "ROLLUP (a, b) produces the groups (a, b), (a) and () in one pass, CUBE produces every combination, and GROUPING SETS lists exactly the ones you want. grouping() tells a subtotal row from a real NULL in the data.",
            code: `SELECT country, status, sum(total) AS revenue, grouping(country, status) AS level
FROM orders JOIN customers c ON c.id = orders.customer_id
GROUP BY ROLLUP (country, status)
ORDER BY country NULLS LAST, status NULLS LAST;`,
            output: ` country | status  |  revenue  | level
---------+---------+-----------+-------
 DE      | paid    |   5120.00 |     0
 DE      |         |   5120.00 |     1
 RO      | paid    |  17753.10 |     0
 RO      | shipped |  96412.50 |     0
 RO      |         | 114165.60 |     1
         |         | 119285.60 |     3
(6 rows)`,
          },
          {
            title: "Median, percentiles, mode",
            lang: "sql",
            code: `SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY total) AS median,
       percentile_cont(ARRAY[0.9, 0.99]) WITHIN GROUP (ORDER BY total) AS p90_p99,
       percentile_disc(0.5) WITHIN GROUP (ORDER BY total) AS median_actual_value,
       mode() WITHIN GROUP (ORDER BY status) AS most_common_status
FROM orders;`,
            output: ` median |    p90_p99     | median_actual_value | most_common_status
--------+----------------+---------------------+--------------------
     74 | {199.5,412.25} |               74.00 | shipped
(1 row)`,
          },
          {
            title: "Fill the gaps: days with no orders",
            lang: "sql",
            code: `SELECT d::date AS day, count(o.id) AS orders
FROM generate_series('2026-09-01'::date, '2026-09-03', interval '1 day') AS d
LEFT JOIN orders o ON o.created_at >= d AND o.created_at < d + interval '1 day'
GROUP BY d ORDER BY d;`,
            output: `    day     | orders
------------+--------
 2026-09-01 |     41
 2026-09-02 |      0
 2026-09-03 |     38
(3 rows)`,
          },
          {
            title: "any_value, bool_and and friends",
            lang: "sql",
            since: 16,
            desc: "any_value, new in 16, returns an arbitrary value from the group, for columns you know are identical within it but cannot prove to the planner. On older versions min() does the same job.",
            code: `SELECT customer_id, any_value(email) AS email, bool_and(paid) AS all_paid, bool_or(refunded) AS any_refund,
       min(created_at), max(created_at)
FROM orders GROUP BY customer_id;`,
          },
        ],
      },
    ],
  },
  {
    id: "subqueries-ctes",
    title: "Subqueries & CTEs",
    groups: [
      {
        title: "Subqueries",
        snippets: [
          {
            title: "Scalar, list, derived table, correlated",
            lang: "sql",
            code: `SELECT name, (SELECT count(*) FROM orders o WHERE o.customer_id = c.id) AS orders FROM customers c;
SELECT * FROM products WHERE price > (SELECT avg(price) FROM products);
SELECT * FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE total > 500);
SELECT avg(n) FROM (SELECT customer_id, count(*) AS n FROM orders GROUP BY 1) per_customer;`,
          },
          {
            title: "ANY and ALL",
            lang: "sql",
            code: `SELECT * FROM products WHERE price > ALL (SELECT price FROM products WHERE category = 'chairs');
SELECT * FROM orders WHERE status = ANY (ARRAY['paid', 'shipped']);
SELECT * FROM customers WHERE email ILIKE ANY (ARRAY['%@gmail.com', '%@yahoo.com']);`,
          },
        ],
      },
      {
        title: "Common Table Expressions",
        snippets: [
          {
            title: "WITH: name the steps",
            lang: "sql",
            desc: "Since PostgreSQL 12, a CTE that is referenced once and has no side effects is inlined into the main query, so the planner can push filters into it. Write WITH x AS MATERIALIZED (...) to force the old behaviour of computing it once, or NOT MATERIALIZED to force inlining of a CTE used several times.",
            code: `WITH monthly AS (
  SELECT date_trunc('month', created_at) AS month, sum(total) AS revenue
  FROM orders GROUP BY 1
)
SELECT month, revenue, revenue - lag(revenue) OVER (ORDER BY month) AS change
FROM monthly ORDER BY month;`,
            output: `         month          |  revenue  |  change
------------------------+-----------+----------
 2026-07-01 00:00:00+00 |  88410.00 |
 2026-08-01 00:00:00+00 |  91275.30 |  2865.30
 2026-09-01 00:00:00+00 | 121189.60 | 29914.30
(3 rows)`,
          },
          {
            title: "Recursive CTE: walk a tree",
            lang: "sql",
            code: `WITH RECURSIVE tree AS (
  SELECT id, name, parent_id, 1 AS depth, ARRAY[id] AS path
  FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.name, c.parent_id, t.depth + 1, t.path || c.id
  FROM categories c JOIN tree t ON c.parent_id = t.id
)
SELECT repeat('  ', depth - 1) || name AS category FROM tree ORDER BY path;`,
            output: `   category
--------------
 Furniture
   Chairs
   Desks
     Standing
 Lighting
(5 rows)`,
          },
          {
            title: "SEARCH and CYCLE clauses",
            lang: "sql",
            since: 14,
            desc: "SEARCH DEPTH FIRST or BREADTH FIRST adds an ordering column without building path arrays by hand, and CYCLE stops the recursion when a row repeats, which protects you from infinite loops in data that is supposed to be a tree but is not.",
            code: `WITH RECURSIVE tree AS (
  SELECT id, parent_id, name FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.parent_id, c.name FROM categories c JOIN tree t ON c.parent_id = t.id
) SEARCH DEPTH FIRST BY id SET ordercol
  CYCLE id SET is_cycle USING path
SELECT name FROM tree ORDER BY ordercol;`,
          },
          {
            title: "Data-modifying CTE: move rows in one statement",
            lang: "sql",
            desc: "Every part of the statement sees the same snapshot and commits together, so rows cannot be deleted without being archived or archived twice. The RETURNING rows of the DELETE feed the INSERT directly, with no temporary table.",
            code: `WITH moved AS (
  DELETE FROM orders
  WHERE created_at < now() - interval '2 years'
  RETURNING *
)
INSERT INTO orders_archive SELECT * FROM moved;`,
            output: `INSERT 0 18244`,
          },
          {
            title: "Latest row per group, three ways",
            lang: "sql",
            desc: "DISTINCT ON is the shortest, row_number() is portable to other databases, and LATERAL with LIMIT 1 is the fastest when there are few customers and many orders per customer, because it does one short index scan per customer instead of sorting all orders.",
            code: `SELECT DISTINCT ON (customer_id) * FROM orders ORDER BY customer_id, created_at DESC;

SELECT * FROM (
  SELECT o.*, row_number() OVER (PARTITION BY customer_id ORDER BY created_at DESC) AS rn FROM orders o
) t WHERE rn = 1;

SELECT c.id, last.* FROM customers c
CROSS JOIN LATERAL (SELECT * FROM orders o WHERE o.customer_id = c.id ORDER BY created_at DESC LIMIT 1) last;`,
          },
        ],
      },
    ],
  },
  {
    id: "window-functions",
    title: "Window Functions",
    groups: [
      {
        title: "Ranking",
        snippets: [
          {
            title: "row_number, rank, dense_rank",
            lang: "sql",
            desc: "A window function computes over a set of rows related to the current row without collapsing them the way GROUP BY does. row_number breaks ties arbitrarily, rank leaves gaps after ties and dense_rank does not. A named WINDOW clause avoids repeating the same OVER definition.",
            code: `SELECT name, category, price,
       row_number() OVER w AS rn,
       rank()       OVER w AS rnk,
       dense_rank() OVER w AS dense
FROM products
WINDOW w AS (PARTITION BY category ORDER BY price DESC);`,
            output: `    name     | category | price  | rn | rnk | dense
-------------+----------+--------+----+-----+-------
 Oak desk    | desks    | 410.00 |  1 |   1 |     1
 Walnut desk | desks    | 410.00 |  2 |   1 |     1
 Pine desk   | desks    | 199.00 |  3 |   3 |     2
(3 rows)`,
          },
          {
            title: "Top N per group",
            lang: "sql",
            code: `SELECT * FROM (
  SELECT p.*, row_number() OVER (PARTITION BY category ORDER BY sold DESC) AS rn
  FROM products p
) ranked
WHERE rn <= 3;`,
          },
        ],
      },
      {
        title: "Running and Moving Values",
        snippets: [
          {
            title: "Running total, share of total, change from previous",
            lang: "sql",
            code: `SELECT created_at::date AS day, total,
       sum(total) OVER (ORDER BY created_at) AS running,
       round(100 * total / sum(total) OVER (), 1) AS pct,
       total - lag(total) OVER (ORDER BY created_at) AS diff
FROM orders WHERE customer_id = 12;`,
            output: `    day     | total  | running | pct  |  diff
------------+--------+---------+------+---------
 2026-07-02 | 249.50 |  249.50 | 36.4 |
 2026-08-14 |  25.25 |  274.75 |  3.7 | -224.25
 2026-09-28 | 410.00 |  684.75 | 59.9 |  384.75
(3 rows)`,
          },
          {
            title: "Moving averages with frames",
            lang: "sql",
            desc: "ROWS counts physical rows, so a missing day makes the window reach further back in time; RANGE with an interval uses the values of the ORDER BY column, so the window always covers seven calendar days. The default frame with ORDER BY is RANGE UNBOUNDED PRECEDING, which is why last_value() usually returns the current row unless you widen the frame.",
            code: `SELECT day, revenue,
       avg(revenue) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS avg_7_rows,
       avg(revenue) OVER (ORDER BY day RANGE BETWEEN interval '6 days' PRECEDING AND CURRENT ROW) AS avg_7_days
FROM daily_revenue;`,
          },
          {
            title: "first, last and nth values",
            lang: "sql",
            code: `SELECT customer_id, created_at,
       first_value(total) OVER w AS first_order,
       last_value(total)  OVER w AS last_order,
       nth_value(total, 2) OVER w AS second_order
FROM orders
WINDOW w AS (PARTITION BY customer_id ORDER BY created_at ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING);`,
          },
          {
            title: "IGNORE NULLS in window functions, PostgreSQL 19",
            lang: "sql",
            since: 19,
            desc: "Filling gaps with the last known value used to need a subquery that grouped runs of NULLs. PostgreSQL 19 accepts IGNORE NULLS on lag, lead, first_value, last_value and nth_value, as the SQL standard specifies. 19 is at the release candidate stage as of late September 2026, so confirm against the final release notes.",
            code: `SELECT day, price,
       lag(price) IGNORE NULLS OVER (ORDER BY day) AS last_known_price
FROM price_history;`,
          },
        ],
      },
      {
        title: "Patterns",
        snippets: [
          {
            title: "Gaps and islands: consecutive active days",
            lang: "sql",
            desc: "Subtracting a row number from a date gives the same value for every day in an unbroken run, because both increase by one per row; a gap changes the difference. Grouping by that difference turns each run into one row.",
            code: `SELECT user_id, min(day) AS streak_start, max(day) AS streak_end, count(*) AS days
FROM (
  SELECT user_id, day, day - (row_number() OVER (PARTITION BY user_id ORDER BY day))::int AS grp
  FROM (SELECT DISTINCT user_id, created_at::date AS day FROM events) d
) t
GROUP BY user_id, grp
ORDER BY days DESC LIMIT 5;`,
            output: ` user_id | streak_start | streak_end | days
---------+--------------+------------+------
      12 | 2026-09-01   | 2026-09-21 |   21
      40 | 2026-08-11   | 2026-08-19 |    9
(2 rows)`,
          },
          {
            title: "Sessions: a new session after 30 idle minutes",
            lang: "sql",
            code: `SELECT user_id, ts, sum(new_session) OVER (PARTITION BY user_id ORDER BY ts) AS session_no
FROM (
  SELECT user_id, ts,
         CASE WHEN ts - lag(ts) OVER (PARTITION BY user_id ORDER BY ts) <= interval '30 minutes' THEN 0 ELSE 1 END AS new_session
  FROM events
) e;`,
          },
          {
            title: "Distribution: percent_rank, cume_dist, ntile",
            lang: "sql",
            code: `SELECT id, total,
       round(percent_rank() OVER (ORDER BY total)::numeric, 3) AS pct_rank,
       ntile(4) OVER (ORDER BY total) AS quartile
FROM orders WHERE customer_id = 12;`,
            output: `  id   | total  | pct_rank | quartile
-------+--------+----------+----------
 10051 |  25.25 |    0.000 |        1
 10042 | 249.50 |    0.500 |        2
 10060 | 410.00 |    1.000 |        3
(3 rows)`,
          },
        ],
      },
    ],
  },
  {
    id: "functions",
    title: "Built-in Functions",
    groups: [
      {
        title: "Strings",
        snippets: [
          {
            title: "The string functions you use every week",
            lang: "sql",
            code: `SELECT concat_ws(' ', first_name, last_name) AS full_name,      -- skips NULLs
       first_name || ' ' || last_name AS joined,                  -- NULL if either is NULL
       upper(email), initcap('ana maria'), length('ăîș'),
       left(sku, 3), right(sku, 2), lpad(id::text, 6, '0'),
       trim('  x  '), replace(phone, ' ', ''), position('@' IN email)
FROM customers LIMIT 1;`,
          },
          {
            title: "format(): safe string building",
            lang: "sql",
            desc: "%I quotes an identifier only when needed and %L quotes a literal safely, including NULL, so format() is the correct way to build dynamic SQL in PL/pgSQL. Concatenating values into SQL text is how injection happens.",
            code: `SELECT format('Hello %s, you have %s orders', name, order_count) FROM customer_stats;
SELECT format('SELECT count(*) FROM %I.%I WHERE status = %L', 'public', 'Orders', 'paid');`,
            output: `                           format
------------------------------------------------------------
 SELECT count(*) FROM public."Orders" WHERE status = 'paid'
(1 row)`,
          },
          {
            title: "Split, join and pick apart",
            lang: "sql",
            code: `SELECT split_part('2026-09-29', '-', 2);                       -- 09
SELECT string_to_array('oak,ash,elm', ',');                    -- {oak,ash,elm}
SELECT array_to_string(ARRAY['a', 'b'], ' | ');
SELECT regexp_split_to_table('a1b22c', '\\d+');                 -- a, b, c
SELECT * FROM unnest(string_to_array('x;y;z', ';')) WITH ORDINALITY AS t(item, n);`,
          },
          {
            title: "Regular expressions",
            lang: "sql",
            code: `SELECT regexp_replace('Oak   desk', '\\s+', ' ', 'g');
SELECT (regexp_match('SKU OAK-1204', '([A-Z]+)-(\\d+)'))[2];    -- first match, as an array
SELECT regexp_matches('a1 b2 c3', '([a-z])(\\d)', 'g');         -- every match, one row each
SELECT 'OAK-1' ~ '^[A-Z]+-\\d+$' AS valid;`,
            output: ` regexp_match
--------------
         1204
(1 row)`,
          },
          {
            title: "regexp_count, regexp_substr, regexp_instr, regexp_like",
            lang: "sql",
            code: `SELECT regexp_count('banana', 'a'), regexp_substr('Order #10042', '\\d+');
SELECT regexp_instr('Order #10042', '\\d'), regexp_like('OAK-1', '^[A-Z]+-\\d+$');`,
            output: ` regexp_count | regexp_substr
--------------+---------------
            3 |         10042
(1 row)`,
          },
          {
            title: "casefold() for case insensitive comparison",
            lang: "sql",
            since: 18,
            desc: "lower() maps characters one to one, which is not enough for languages where case folding changes the length of a string. casefold(), new in 18, applies full Unicode case folding with a collation that supports it, so it is the right function for case insensitive comparisons and indexes. On older versions, lower() or the citext extension are the usual choices.",
            code: `SELECT casefold('Straße') = casefold('STRASSE');
CREATE INDEX ON customers (casefold(email));
SELECT * FROM customers WHERE casefold(email) = casefold('Ana@Example.com');`,
          },
        ],
      },
      {
        title: "Dates",
        snippets: [
          {
            title: "Truncate, extract, format, parse",
            lang: "sql",
            code: `SELECT date_trunc('day', now()), date_trunc('month', now()), date_trunc('year', now());
SELECT extract(year FROM now()), extract(isodow FROM now()), extract(epoch FROM now());
SELECT to_char(now(), 'YYYY-MM-DD HH24:MI'), to_char(1234567.8, 'FM9G999G990D00');
SELECT to_date('29.09.2026', 'DD.MM.YYYY'), to_timestamp(1790000000);`,
            output: `     to_char      |   to_char
------------------+--------------
 2026-09-29 10:14 | 1,234,567.80
(1 row)`,
          },
          {
            title: "now() versus clock_timestamp()",
            lang: "sql",
            desc: "now(), current_timestamp and transaction_timestamp() return the start time of the current transaction, so every row inserted in one transaction gets the same timestamp. clock_timestamp() returns the actual time at each call, which is what you want for measuring durations inside a function.",
            code: `BEGIN;
SELECT now(), clock_timestamp();
SELECT pg_sleep(2);
SELECT now(), clock_timestamp();    -- now() is unchanged inside the transaction
COMMIT;`,
          },
          {
            title: "Bucket timestamps with date_bin",
            lang: "sql",
            since: 14,
            code: `SELECT date_bin('15 minutes', created_at, '2026-01-01') AS bucket, count(*)
FROM events GROUP BY 1 ORDER BY 1;`,
            output: `         bucket         | count
------------------------+-------
 2026-09-29 10:00:00+00 |   412
 2026-09-29 10:15:00+00 |   389
(2 rows)`,
          },
        ],
      },
      {
        title: "Numbers and Conditionals",
        snippets: [
          {
            title: "Rounding, ranges, buckets, random",
            lang: "sql",
            code: `SELECT round(2.567, 2), trunc(2.567, 1), ceil(2.1), floor(-2.1), abs(-5);
SELECT greatest(3, 7, 5), least(3, 7, 5);
SELECT width_bucket(total, 0, 500, 5) AS bucket, count(*) FROM orders GROUP BY 1 ORDER BY 1;
SELECT random(), floor(random() * 6 + 1)::int AS die;`,
          },
          {
            title: "random(min, max)",
            lang: "sql",
            since: 17,
            desc: "From 17, random() accepts an integer or numeric range and returns a value in it, inclusive at both ends, so the floor(random() * n + 1) idiom is no longer needed.",
            code: `SELECT random(1, 6) AS die, random(0.0, 1.0) AS fraction;
SELECT setseed(0.42); SELECT random(1, 100);        -- repeatable within the session`,
          },
          {
            title: "Conditional helpers",
            lang: "sql",
            code: `SELECT coalesce(nickname, name) FROM customers;
SELECT nullif(trim(phone), '') FROM customers;          -- empty string becomes NULL
SELECT greatest(updated_at, created_at) FROM orders;    -- ignores NULLs
SELECT num_nulls(phone, email, address), num_nonnulls(phone, email, address) FROM customers;`,
          },
        ],
      },
    ],
  },
  {
    id: "insert-update-merge",
    title: "Insert, Update, MERGE",
    groups: [
      {
        title: "Insert and Upsert",
        snippets: [
          {
            title: "INSERT with RETURNING",
            lang: "sql",
            desc: "RETURNING hands back the generated id, defaults and computed columns in the same round trip, so there is no need for a follow up SELECT or lastval(). It works on UPDATE, DELETE and MERGE too.",
            code: `INSERT INTO customers (name, email) VALUES ('Ana', 'ana@example.com') RETURNING id, created_at;
INSERT INTO customers (name, email) VALUES ('Radu', 'radu@example.com'), ('Ioana', 'ioana@example.com');
INSERT INTO orders_archive SELECT * FROM orders WHERE created_at < '2025-01-01';
INSERT INTO settings DEFAULT VALUES;`,
            output: ` id  |          created_at
-----+-------------------------------
 813 | 2026-09-29 10:14:02.118427+00
(1 row)

INSERT 0 1`,
          },
          {
            title: "Upsert with ON CONFLICT",
            lang: "sql",
            desc: "ON CONFLICT needs a unique index or constraint to arbitrate on, named by its columns or ON CONSTRAINT name. EXCLUDED is the row you tried to insert. The WHERE clause skips updates that would change nothing, which saves writes and dead rows; xmax = 0 is a well known trick to tell an insert from an update in RETURNING.",
            code: `INSERT INTO products (sku, name, price) VALUES ('OAK-1', 'Oak desk', 199)
ON CONFLICT (sku) DO UPDATE
SET name = EXCLUDED.name, price = EXCLUDED.price, updated_at = now()
WHERE products.price IS DISTINCT FROM EXCLUDED.price
RETURNING id, (xmax = 0) AS inserted;

INSERT INTO tags (name) VALUES ('oak') ON CONFLICT DO NOTHING;`,
            output: ` id | inserted
----+----------
 41 | f
(1 row)

INSERT 0 1`,
          },
          {
            title: "ON CONFLICT DO SELECT, PostgreSQL 19",
            lang: "sql",
            since: 19,
            desc: "The get or create pattern needs the id whether the row was inserted or already there; before 19 that takes DO UPDATE SET name = EXCLUDED.name, which writes a new row version, or a second query. DO SELECT returns the conflicting row instead, optionally locked. It is in the PostgreSQL 19 documentation and release notes; 19 was at the release candidate stage in late September 2026.",
            code: `INSERT INTO tags (name) VALUES ('oak')
ON CONFLICT (name) DO SELECT
RETURNING id;                    -- the new row's id, or the existing row's

INSERT INTO tags (name) VALUES ('oak')
ON CONFLICT (name) DO SELECT FOR UPDATE
RETURNING *;                     -- and lock the existing row`,
          },
          {
            title: "Generate test data with generate_series",
            lang: "sql",
            added: true,
            desc: "generate_series produces a row per number or timestamp, so INSERT ... SELECT from it fills a table with realistic volumes in seconds, which is how you check a query plan or an index before production finds the problem for you. Run ANALYZE afterwards so the planner sees the new statistics.",
            code: `INSERT INTO orders (customer_id, status, total, email, created_at)
SELECT 1 + floor(random() * 1000)::int,
       (ARRAY['new', 'paid', 'shipped', 'refunded'])[1 + floor(random() * 4)::int],
       round((random() * 500)::numeric, 2),
       'user' || g || '@example.com',
       now() - random() * interval '365 days'
FROM generate_series(1, 100000) AS g;
ANALYZE orders;

SELECT generate_series(1, 10, 3);                                              -- 1, 4, 7, 10
SELECT generate_series('2026-01-01'::timestamptz, '2026-01-02', '6 hours');   -- timestamps`,
          },
        ],
      },
      {
        title: "Update and Delete",
        snippets: [
          {
            title: "UPDATE and DELETE, with RETURNING",
            lang: "sql",
            code: `UPDATE products SET price = price * 1.10 WHERE category = 'desks' RETURNING id, price;
DELETE FROM sessions WHERE expires_at < now() RETURNING id;
UPDATE orders SET status = 'shipped', shipped_at = now() WHERE id = 10042;`,
            output: `UPDATE 1`,
          },
          {
            title: "UPDATE FROM and DELETE USING: change rows based on another table",
            lang: "sql",
            desc: "If the FROM side matches a target row more than once, PostgreSQL updates it with one of the matches, chosen unpredictably, and reports no error. Aggregate the source first, as above, so every target row matches at most once.",
            code: `UPDATE customers c
SET lifetime_value = x.total, last_order_at = x.last_at
FROM (SELECT customer_id, sum(total) AS total, max(created_at) AS last_at FROM orders GROUP BY 1) x
WHERE x.customer_id = c.id;

DELETE FROM order_items i
USING orders o
WHERE o.id = i.order_id AND o.status = 'cancelled';`,
            output: `UPDATE 188120`,
          },
          {
            title: "RETURNING OLD and NEW values",
            lang: "sql",
            since: 18,
            desc: "From 18, RETURNING can read the row as it was before the change (old) and after it (new) in INSERT, UPDATE, DELETE and MERGE, which makes audit logging and change detection a single statement.",
            code: `UPDATE products SET price = price * 1.10 WHERE id = 41
RETURNING old.price AS before, new.price AS after;

DELETE FROM carts WHERE id = 7 RETURNING old.*;`,
            output: ` before | after
--------+--------
 199.00 | 218.90
(1 row)`,
          },
          {
            title: "Delete millions of rows without one giant transaction",
            lang: "sql",
            desc: "One DELETE of fifty million rows holds its locks for the whole run, bloats the table in one go and generates a burst of WAL that replicas must replay. Batches of a few thousand rows, committed one by one, keep locks short and let autovacuum keep up. With time partitioned tables, DROP or DETACH of an old partition beats any DELETE.",
            code: `DELETE FROM events
WHERE ctid IN (SELECT ctid FROM events WHERE created_at < now() - interval '90 days' LIMIT 10000);
-- repeat until it reports DELETE 0; or drop a whole partition, which is instant`,
            output: `DELETE 10000`,
          },
          {
            title: "TRUNCATE: empty tables instantly",
            lang: "sql",
            warn: "TRUNCATE ... CASCADE also empties every table with a foreign key to the target, recursively.",
            code: `TRUNCATE sessions;
TRUNCATE orders, order_items RESTART IDENTITY;        -- also reset identity sequences
TRUNCATE customers CASCADE;                           -- and every table that references it`,
          },
        ],
      },
      {
        title: "Upsert Two Ways",
        snippets: [
          {
            title: "INSERT ... ON CONFLICT: safe under concurrency",
            lang: "sql",
            tag: "ON CONFLICT",
            desc: "ON CONFLICT relies on a unique index to arbitrate, so two sessions upserting the same key at the same moment never both insert: one inserts and the other updates. Use it for single rows and batches coming from an application.",
            code: `INSERT INTO stock (sku, qty) VALUES ('OAK-1', 12)
ON CONFLICT (sku) DO UPDATE SET qty = EXCLUDED.qty, updated_at = now();`,
          },
          {
            title: "MERGE: many actions, one statement, no unique index needed",
            lang: "sql",
            tag: "MERGE",
            since: 15,
            desc: "MERGE can insert, update and delete in one pass and works without a unique constraint, which suits syncing from a staging table in a batch job. It does not arbitrate concurrent inserts the way ON CONFLICT does, so two sessions merging the same new key can both try to insert and one fails with a unique violation.",
            code: `MERGE INTO stock t
USING (VALUES ('OAK-1', 12)) AS s(sku, qty) ON s.sku = t.sku
WHEN MATCHED AND s.qty = 0 THEN DELETE
WHEN MATCHED THEN UPDATE SET qty = s.qty
WHEN NOT MATCHED THEN INSERT (sku, qty) VALUES (s.sku, s.qty);`,
          },
        ],
      },
      {
        title: "MERGE",
        since: 15,
        snippets: [
          {
            title: "MERGE: sync a staging table into a target",
            lang: "sql",
            since: 15,
            desc: "MERGE applies the first matching WHEN clause to each source row, so one statement can insert, update and delete. Unlike ON CONFLICT it does not need a unique index, but it is not protected against a concurrent insert of the same key: two sessions merging the same new sku at once can both take the NOT MATCHED branch and one fails with a unique violation.",
            code: `MERGE INTO products p
USING staging_products s ON s.sku = p.sku
WHEN MATCHED AND s.discontinued THEN DELETE
WHEN MATCHED THEN UPDATE SET name = s.name, price = s.price
WHEN NOT MATCHED THEN INSERT (sku, name, price) VALUES (s.sku, s.name, s.price);`,
            output: `MERGE 1284`,
          },
          {
            title: "MERGE with RETURNING and NOT MATCHED BY SOURCE",
            lang: "sql",
            since: 17,
            code: `MERGE INTO stock t
USING feed f ON f.sku = t.sku
WHEN MATCHED THEN UPDATE SET qty = f.qty
WHEN NOT MATCHED THEN INSERT (sku, qty) VALUES (f.sku, f.qty)
WHEN NOT MATCHED BY SOURCE THEN DELETE
RETURNING merge_action(), t.sku, t.qty;`,
            output: ` merge_action |  sku  | qty
--------------+-------+-----
 UPDATE       | OAK-1 |  12
 INSERT       | ELM-2 |   7
 DELETE       | ASH-4 |   5
(3 rows)`,
          },
        ],
      },
      {
        title: "Bulk Load with COPY",
        snippets: [
          {
            title: "COPY from and to server files",
            lang: "sql",
            selfHosted: true,
            desc: "COPY is the fastest way to load data, often ten times faster than batched INSERTs. The file path is on the database server, so it needs superuser or the pg_read_server_files and pg_write_server_files roles; from a laptop or on a managed service, use psql's \\copy or COPY ... FROM STDIN from the driver.",
            code: `COPY products (sku, name, price) FROM '/var/lib/postgresql/import/products.csv' WITH (FORMAT csv, HEADER true);
COPY (SELECT * FROM orders WHERE created_at >= '2026-09-01') TO '/tmp/september.csv' WITH (FORMAT csv, HEADER true);`,
          },
          {
            title: "Skip bad rows instead of failing the whole load",
            lang: "sql",
            since: 17,
            code: `COPY products FROM STDIN WITH (FORMAT csv, HEADER true, ON_ERROR ignore, LOG_VERBOSITY verbose);`,
            output: `NOTICE:  skipping row due to data type incompatibility at line 1842 for column "price": "12,50"
NOTICE:  1 row was skipped due to data type incompatibility
COPY 48212`,
          },
          {
            title: "Stop after too many bad rows",
            lang: "sql",
            since: 18,
            desc: "ON_ERROR ignore alone would happily skip every row of a file in the wrong format. REJECT_LIMIT, added in 18, makes COPY fail once more than that many rows were rejected, so a broken file stops the load instead of producing an empty table.",
            code: `COPY products FROM STDIN WITH (FORMAT csv, HEADER true, ON_ERROR ignore, REJECT_LIMIT 100);`,
          },
          {
            title: "Watch a long COPY",
            lang: "sql",
            code: `SELECT relid::regclass, command, type, bytes_processed, bytes_total, tuples_processed, tuples_excluded
FROM pg_stat_progress_copy;                     -- 14+`,
            output: `  relid   |  command  | type | bytes_processed | bytes_total | tuples_processed | tuples_excluded
----------+-----------+------+-----------------+-------------+------------------+-----------------
 products | COPY FROM | FILE |       412091338 |   980110244 |          2044180 |               0
(1 row)`,
          },
        ],
      },
    ],
  },
  {
    id: "json",
    title: "JSON & JSONB",
    groups: [
      {
        title: "Read JSON",
        snippets: [
          {
            title: "The operators: -> ->> #> #>>",
            lang: "sql",
            desc: "-> returns jsonb so you can keep navigating, ->> returns text for comparisons and casts. A missing key gives NULL rather than an error. Use jsonb rather than json for almost everything: it is stored parsed, compares and indexes properly, and drops duplicate keys; json only keeps the original text and key order.",
            code: `SELECT meta -> 'address' AS address_json,          -- jsonb
       meta ->> 'tier' AS tier,                     -- text
       meta #> '{address,city}' AS city_json,       -- by path, jsonb
       meta #>> '{address,city}' AS city,           -- by path, text
       meta -> 'tags' -> 0 AS first_tag,
       (meta ->> 'score')::int + 1 AS score_plus_one
FROM customers WHERE id = 12;`,
            output: ` tier | city | first_tag | score_plus_one
------+------+-----------+----------------
 gold | Cluj | "vip"     |             88
(1 row)`,
          },
          {
            title: "Containment and existence",
            lang: "sql",
            code: `SELECT * FROM customers WHERE meta @> '{"tier": "gold"}';           -- contains
SELECT * FROM customers WHERE meta ? 'phone';                       -- top level key exists
SELECT * FROM customers WHERE meta ?| ARRAY['phone', 'mobile'];     -- any of these keys
SELECT * FROM customers WHERE meta -> 'tags' @> '["vip"]';          -- array contains an element
SELECT * FROM events WHERE payload @? '$.items[*] ? (@.qty > 10)';  -- jsonpath match`,
          },
          {
            title: "jsonpath queries",
            lang: "sql",
            code: `SELECT jsonb_path_query(payload, '$.items[*].sku') FROM events WHERE id = 7;
SELECT jsonb_path_query_array(payload, '$.items[*] ? (@.price > 100).sku') FROM events WHERE id = 7;
SELECT jsonb_path_exists(payload, '$.customer.email ? (@ like_regex "@example\\\\.com$")') FROM events;`,
            output: ` jsonb_path_query
------------------
 "OAK-1"
 "ASH-4"
(2 rows)`,
          },
          {
            title: "Inspect and pretty-print jsonb",
            lang: "sql",
            added: true,
            desc: "jsonb_typeof tells you what a value actually is (object, array, string, number, boolean or null) before you call a function that only accepts one kind: jsonb_array_length and jsonb_array_elements raise an error on a non-array. jsonb_pretty is for humans reading psql output, not for storage.",
            code: `SELECT jsonb_pretty(meta) FROM customers WHERE id = 12;
SELECT jsonb_typeof(meta -> 'tags'), jsonb_array_length(meta -> 'tags') FROM customers WHERE id = 12;
SELECT DISTINCT jsonb_object_keys(meta) FROM customers;       -- which keys are in use at all
SELECT jsonb_strip_nulls('{"a": 1, "b": null}');              -- {"a": 1}`,
          },
        ],
      },
      {
        title: "Change JSON",
        snippets: [
          {
            title: "Set, add and remove keys",
            lang: "sql",
            desc: "Every jsonb update writes a whole new copy of the value and a new row version, even when one key changes, so large documents that change often are expensive. Keep frequently updated fields in normal columns and the flexible, rarely changed part in jsonb.",
            code: `UPDATE customers SET meta = jsonb_set(meta, '{address,city}', '"Iasi"') WHERE id = 12;
UPDATE customers SET meta = meta || '{"tier": "platinum", "vip": true}' WHERE id = 12;   -- merge, right side wins
UPDATE customers SET meta = meta - 'legacy_id' WHERE id = 12;                           -- remove a key
UPDATE customers SET meta = meta #- '{address,zip}' WHERE id = 12;                     -- remove by path
UPDATE customers SET meta['tier'] = '"gold"' WHERE id = 12;                            -- subscripting, 14+`,
          },
          {
            title: "Build JSON from rows",
            lang: "sql",
            code: `SELECT jsonb_build_object('id', id, 'name', name, 'orders', (
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'total', o.total) ORDER BY o.id), '[]')
  FROM orders o WHERE o.customer_id = c.id)) AS doc
FROM customers c WHERE id = 12;
SELECT to_jsonb(c) - 'password_hash' FROM customers c WHERE id = 12;     -- a whole row, minus a column`,
            output: `                                                  doc
-------------------------------------------------------------------------------------------------------
 {"id": 12, "name": "Ana", "orders": [{"id": 10042, "total": 249.50}, {"id": 10060, "total": 410.00}]}
(1 row)`,
          },
          {
            title: "Turn JSON into rows",
            lang: "sql",
            code: `SELECT key, value FROM jsonb_each('{"a": 1, "b": [2, 3]}');
SELECT elem ->> 'sku' AS sku, (elem ->> 'qty')::int AS qty FROM events, jsonb_array_elements(payload -> 'items') AS elem;
SELECT * FROM jsonb_to_recordset('[{"sku": "OAK-1", "qty": 2}, {"sku": "ASH-4", "qty": 1}]') AS t(sku text, qty int);`,
            output: `  sku  | qty
-------+-----
 OAK-1 |   2
 ASH-4 |   1
(2 rows)`,
          },
        ],
      },
      {
        title: "SQL/JSON and Indexes",
        snippets: [
          {
            title: "JSON_TABLE, JSON_VALUE, JSON_QUERY, JSON_EXISTS",
            lang: "sql",
            since: 17,
            desc: "PostgreSQL 17 adds the SQL standard JSON query functions. JSON_TABLE turns a JSON document into a relational table with typed columns in the FROM clause, which replaces chains of jsonb_array_elements and casts; the same queries also run on Oracle and other databases that follow the standard.",
            code: `SELECT jt.* FROM events e,
JSON_TABLE(e.payload, '$.items[*]' COLUMNS (
  sku   text          PATH '$.sku',
  qty   int           PATH '$.qty' DEFAULT 1 ON EMPTY,
  price numeric(10,2) PATH '$.price'
)) AS jt
WHERE e.id = 7;

SELECT JSON_VALUE(payload, '$.customer.email'), JSON_QUERY(payload, '$.items[0]'), JSON_EXISTS(payload, '$.coupon') FROM events;`,
            output: `  sku  | qty | price
-------+-----+--------
 OAK-1 |   2 | 199.00
 ASH-4 |   1 |  89.00
(2 rows)`,
          },
          {
            title: "Index JSONB",
            lang: "sql",
            desc: "A GIN index helps containment (@>) and jsonpath operators, not ->> comparisons. A query written as meta ->> 'tier' = 'gold' needs an expression B-tree index on exactly that expression, while meta @> '{\"tier\": \"gold\"}' can use the GIN index. Choose the query shape and the index together.",
            code: `CREATE INDEX ON customers USING gin (meta jsonb_path_ops);    -- @>, @? and @@, smaller and faster
CREATE INDEX ON customers USING gin (meta);                   -- also ? ?| ?& key existence
CREATE INDEX ON customers ((meta ->> 'tier'));                 -- one key, B-tree, for = and ranges
EXPLAIN SELECT * FROM customers WHERE meta @> '{"tier": "gold"}';`,
            output: `                                     QUERY PLAN
------------------------------------------------------------------------------------
 Bitmap Heap Scan on customers  (cost=28.14..512.40 rows=210 width=96)
   Recheck Cond: (meta @> '{"tier": "gold"}'::jsonb)
   ->  Bitmap Index Scan on customers_meta_idx  (cost=0.00..28.09 rows=210 width=0)
         Index Cond: (meta @> '{"tier": "gold"}'::jsonb)`,
          },
          {
            title: "Validate and construct with SQL/JSON",
            lang: "sql",
            since: 16,
            code: `SELECT '{"a": 1}' IS JSON OBJECT, '[1, 2]' IS JSON ARRAY, 'oops' IS JSON;
SELECT JSON_OBJECT('id': 12, 'tier': 'gold'), JSON_ARRAY(1, 'two', NULL ABSENT ON NULL);
ALTER TABLE raw_events ADD CONSTRAINT payload_is_json CHECK (body IS JSON OBJECT);`,
          },
        ],
      },
    ],
  },
  {
    id: "arrays-ranges",
    title: "Arrays & Ranges",
    groups: [
      {
        title: "Arrays",
        snippets: [
          {
            title: "Array columns and literals",
            lang: "sql",
            code: `CREATE TABLE products (id bigint PRIMARY KEY, name text, tags text[] NOT NULL DEFAULT '{}');
INSERT INTO products VALUES (1, 'Oak desk', ARRAY['wood', 'desk']), (2, 'Ash shelf', '{wood,shelf}');
SELECT tags[1], tags[2:3], cardinality(tags), array_length(tags, 1) FROM products;   -- 1 based
UPDATE products SET tags = array_append(tags, 'sale') WHERE id = 1;
UPDATE products SET tags = array_remove(tags, 'sale');
SELECT array_position(tags, 'desk') FROM products WHERE id = 1;`,
            output: ` tags |  tags  | cardinality | array_length
------+--------+-------------+--------------
 wood | {desk} |           2 |            2
(1 row)`,
          },
          {
            title: "Search inside arrays",
            lang: "sql",
            desc: "'x' = ANY (tags) cannot use a GIN index, while tags @> ARRAY['x'] can, so write containment when the table is large. Arrays are handy for tags and small lists; if you need to join on the elements or enforce foreign keys, a separate table is still the better model.",
            code: `SELECT * FROM products WHERE 'desk' = ANY (tags);            -- element match
SELECT * FROM products WHERE tags @> ARRAY['wood', 'desk'];   -- has all of these
SELECT * FROM products WHERE tags && ARRAY['sale', 'new'];    -- has any of these
CREATE INDEX ON products USING gin (tags);                    -- makes @> and && fast`,
          },
          {
            title: "unnest and array_agg: rows to arrays and back",
            lang: "sql",
            code: `SELECT p.name, t.tag, t.pos FROM products p, unnest(p.tags) WITH ORDINALITY AS t(tag, pos);
SELECT customer_id, array_agg(id ORDER BY created_at) FROM orders GROUP BY 1;
SELECT * FROM unnest(ARRAY[1, 2, 3], ARRAY['a', 'b', 'c']) AS t(n, letter);     -- zip`,
            output: `   name   | tag  | pos
----------+------+-----
 Oak desk | wood |   1
 Oak desk | desk |   2
(2 rows)`,
          },
          {
            title: "array_sort and array_reverse",
            lang: "sql",
            since: 18,
            desc: "PostgreSQL 18 adds array_sort() and array_reverse(); before that the usual idiom is ARRAY(SELECT unnest(a) ORDER BY 1).",
            code: `SELECT array_sort(ARRAY[3, 1, 2]), array_reverse(ARRAY[1, 2, 3]);
SELECT array_sort(tags, descending => true) FROM products;`,
          },
          {
            title: "Build, clean and compare arrays",
            lang: "sql",
            code: `SELECT ARRAY(SELECT DISTINCT unnest(tags) ORDER BY 1) FROM products;       -- dedupe and sort
SELECT array_agg(sku) FILTER (WHERE qty = 0) AS out_of_stock FROM stock;
SELECT ARRAY[1, 2] = ARRAY[2, 1] AS same_order, ARRAY[1, 2] <@ ARRAY[2, 1, 3] AS subset;`,
            output: ` same_order | subset
------------+--------
 f          | t
(1 row)`,
          },
        ],
      },
      {
        title: "Ranges",
        snippets: [
          {
            title: "Range types and operators",
            lang: "sql",
            desc: "A range stores both ends and whether each is inclusive; the half open form [start, end) is the convention because consecutive ranges then meet without overlapping. Operators such as && (overlaps) and @> (contains) use GiST indexes, and exclusion constraints on ranges prevent double bookings.",
            code: `SELECT '[2026-10-01,2026-10-05)'::daterange @> '2026-10-03'::date AS contains,
       '[1,10)'::int4range && '[5,20)'::int4range AS overlaps,
       lower('[2026-10-01,2026-10-05)'::daterange), upper('[2026-10-01,2026-10-05)'::daterange),
       isempty('[5,5)'::int4range);
SELECT * FROM bookings WHERE during && tstzrange('2026-10-01', '2026-10-02');
CREATE INDEX ON bookings USING gist (during);`,
            output: ` contains | overlaps |   lower    |   upper
----------+----------+------------+------------
 t        | t        | 2026-10-01 | 2026-10-05
(1 row)`,
          },
          {
            title: "Multiranges and range_agg",
            lang: "sql",
            since: 14,
            code: `SELECT range_agg(during) FROM bookings WHERE room_id = 1;            -- merged busy periods
SELECT datemultirange('[2026-10-01,2026-10-10)') - datemultirange('[2026-10-03,2026-10-05)');`,
            output: `                     ?column?
---------------------------------------------------
 {[2026-10-01,2026-10-03),[2026-10-05,2026-10-10)}
(1 row)`,
          },
        ],
      },
    ],
  },
  {
    id: "transactions-locks",
    title: "Transactions & Locks",
    groups: [
      {
        title: "Transactions",
        snippets: [
          {
            title: "BEGIN, COMMIT, ROLLBACK, SAVEPOINT",
            lang: "sql",
            desc: "In PostgreSQL, after any error inside a transaction block, every following statement fails with current transaction is aborted until you ROLLBACK or roll back to a savepoint. DDL is transactional too, so CREATE TABLE and ALTER TABLE can be rolled back, which makes migrations far safer than in MySQL.",
            code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;

BEGIN;
INSERT INTO orders (customer_id, total) VALUES (12, 50);
SAVEPOINT before_items;
INSERT INTO order_items (order_id, sku) VALUES (currval('orders_id_seq'), 'NOPE');   -- fails
ROLLBACK TO SAVEPOINT before_items;
COMMIT;`,
          },
          {
            title: "Isolation levels",
            lang: "sql",
            desc: "READ COMMITTED, the default, takes a new snapshot for every statement. REPEATABLE READ keeps one snapshot for the whole transaction. SERIALIZABLE additionally detects patterns that could not happen if the transactions had run one after another and aborts one of them with SQLSTATE 40001, so code using it must retry the whole transaction.",
            code: `SHOW default_transaction_isolation;                  -- read committed
BEGIN ISOLATION LEVEL REPEATABLE READ;               -- one snapshot for the whole transaction
BEGIN ISOLATION LEVEL SERIALIZABLE;                  -- as if transactions ran one at a time
BEGIN READ ONLY;
SET default_transaction_isolation = 'serializable';  -- per session`,
            output: `ERROR:  could not serialize access due to read/write dependencies among transactions
DETAIL:  Reason code: Canceled on identification as a pivot, during commit attempt.
HINT:  The transaction might succeed if retried.`,
          },
          {
            title: "SET LOCAL: settings that end with the transaction",
            lang: "sql",
            added: true,
            desc: "SET LOCAL and set_config(..., true) last only until COMMIT or ROLLBACK, so a migration can raise its own timeouts without touching the session, and a request can stash its user id for triggers or row level security policies. Behind a transaction pooler such as PgBouncer a plain SET leaks into whichever client gets the connection next; SET LOCAL does not.",
            code: `BEGIN;
SET LOCAL statement_timeout = '5min';          -- only until COMMIT or ROLLBACK
SET LOCAL lock_timeout = '2s';
SELECT set_config('app.user_id', '42', true);  -- true = transaction local
SELECT current_setting('app.user_id');         -- read it back, e.g. in a trigger or policy
COMMIT;`,
          },
          {
            title: "System columns: what MVCC row versions look like",
            lang: "sql",
            added: true,
            desc: "Every row carries hidden system columns. xmin is the id of the transaction that created this row version, xmax the one that deleted or locked it (0 if none), ctid its physical position (page, item) and tableoid the table it lives in, which tells partitions apart. An UPDATE never changes a row in place: it writes a new version with a new ctid and xmin and marks the old one dead for VACUUM to reclaim later. ctid changes on every update and after VACUUM FULL, so never store it as a key.",
            code: `SELECT ctid, xmin, xmax, tableoid::regclass, id, status FROM orders WHERE id = 10042;
UPDATE orders SET status = 'paid' WHERE id = 10042;
SELECT ctid, xmin, xmax, id, status FROM orders WHERE id = 10042;   -- new ctid and xmin: a new row version
SELECT pg_current_xact_id();                                        -- this transaction's id, 13+
SELECT n_live_tup, n_dead_tup FROM pg_stat_user_tables WHERE relname = 'orders';`,
          },
          {
            title: "Two-phase commit: PREPARE TRANSACTION",
            lang: "sql",
            added: true,
            desc: "PREPARE TRANSACTION writes a transaction to disk in a state where it can still be committed or rolled back later, from any session and even after a crash. It exists for external transaction managers coordinating several databases or a database and a message broker. It is disabled by default: max_prepared_transactions must be set above 0, which needs a restart.",
            warn: "A forgotten prepared transaction keeps its locks and blocks VACUUM forever, even across restarts. Monitor pg_prepared_xacts.",
            code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
PREPARE TRANSACTION 'transfer-7781';      -- the session is free; the transaction lives on
COMMIT PREPARED 'transfer-7781';          -- later, from any session
ROLLBACK PREPARED 'transfer-7781';        -- or undo it
SELECT gid, prepared, owner, database FROM pg_prepared_xacts;`,
          },
        ],
      },
      {
        title: "Row Locks and Queues",
        snippets: [
          {
            title: "Read, lock, decide, write",
            lang: "sql",
            code: `BEGIN;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;     -- others wait to lock or update this row
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
COMMIT;
SELECT * FROM accounts WHERE id = 1 FOR NO KEY UPDATE;    -- weaker: does not block inserts of child rows
SELECT * FROM seats WHERE id = 42 FOR UPDATE NOWAIT;      -- fail at once instead of waiting`,
            output: `ERROR:  could not obtain lock on row in relation "seats"`,
          },
          {
            title: "A job queue with SKIP LOCKED",
            lang: "sql",
            desc: "SKIP LOCKED makes each worker take rows nobody else has locked, so many workers can pull from one table without blocking each other or processing a job twice. A partial index on (run_at) WHERE status = 'queued' keeps the lookup fast as finished jobs pile up.",
            code: `WITH next AS (
  SELECT id FROM jobs
  WHERE status = 'queued' AND run_at <= now()
  ORDER BY run_at
  LIMIT 10
  FOR UPDATE SKIP LOCKED
)
UPDATE jobs j SET status = 'running', started_at = now(), worker = 'w3'
FROM next WHERE j.id = next.id
RETURNING j.id, j.payload;`,
          },
          {
            title: "Advisory locks: application level mutexes",
            lang: "sql",
            desc: "Advisory locks lock a number, not a row, so they are a cheap way to make sure only one instance of a cron job or migration runs at a time across many servers. Session level locks survive COMMIT and must be released explicitly; with a transaction pooler such as PgBouncer, prefer the transaction level variant.",
            code: `SELECT pg_try_advisory_lock(hashtext('nightly-report'));   -- true if you got it, session lifetime
SELECT pg_advisory_unlock(hashtext('nightly-report'));
SELECT pg_advisory_xact_lock(42);                          -- released at COMMIT or ROLLBACK`,
            output: ` pg_try_advisory_lock
----------------------
 t
(1 row)`,
          },
          {
            title: "Explicit table locks with LOCK TABLE",
            lang: "sql",
            added: true,
            desc: "LOCK TABLE takes one of the table lock modes from the table below explicitly, for the rare case where row locks are not enough, such as computing a value from the whole table and writing it back without anyone inserting in between. The lock is held until the transaction ends; there is no UNLOCK TABLE, and LOCK TABLE outside a transaction block is an error.",
            code: `BEGIN;
LOCK TABLE inventory IN SHARE ROW EXCLUSIVE MODE;    -- blocks other writers, allows reads
-- read, compute, write
COMMIT;                                              -- the only way to release it

BEGIN;
LOCK TABLE orders IN ACCESS EXCLUSIVE MODE NOWAIT;   -- fail at once if anyone holds any lock`,
          },
        ],
      },
      {
        title: "Waiting, Blocking and Timeouts",
        tables: [
          {
            title: "Which lock each statement takes, and what it blocks",
            columns: ["Statements", "Lock", "Blocks"],
            rows: [
              ["SELECT", "ACCESS SHARE", "only ACCESS EXCLUSIVE"],
              ["SELECT ... FOR UPDATE / FOR SHARE", "ROW SHARE", "EXCLUSIVE, ACCESS EXCLUSIVE"],
              ["INSERT, UPDATE, DELETE, MERGE", "ROW EXCLUSIVE", "SHARE and stronger, so a plain CREATE INDEX"],
              ["VACUUM, ANALYZE, CREATE INDEX CONCURRENTLY, VALIDATE CONSTRAINT", "SHARE UPDATE EXCLUSIVE", "other maintenance and schema changes, not reads or writes"],
              ["CREATE INDEX", "SHARE", "every write"],
              ["CREATE TRIGGER, ADD FOREIGN KEY", "SHARE ROW EXCLUSIVE", "writes and other DDL"],
              ["REFRESH MATERIALIZED VIEW CONCURRENTLY", "EXCLUSIVE", "writes and row locks, not plain reads"],
              ["DROP, TRUNCATE, most ALTER TABLE, VACUUM FULL, REFRESH MATERIALIZED VIEW", "ACCESS EXCLUSIVE", "everything, even SELECT"],
            ],
          },
        ],
        snippets: [
          {
            title: "Who is blocking whom",
            lang: "sql",
            code: `SELECT a.pid, a.usename, a.state, now() - a.xact_start AS in_tx,
       pg_blocking_pids(a.pid) AS blocked_by, left(a.query, 60) AS query
FROM pg_stat_activity a
WHERE cardinality(pg_blocking_pids(a.pid)) > 0;`,
            output: `  pid  | usename | state  |  in_tx   | blocked_by |               query
-------+---------+--------+----------+------------+-----------------------------------
 48301 | app     | active | 00:00:41 | {48213}    | UPDATE orders SET status = 'paid'
(1 row)`,
          },
          {
            title: "Inspect held and awaited locks in pg_locks",
            lang: "sql",
            added: true,
            desc: "pg_locks lists every lock currently held or requested in the cluster. Rows with granted = false are sessions waiting; join to pg_stat_activity to see what they run. locktype relation is a table or index lock, transactionid is usually a row lock wait (the waiter wants the other transaction to finish), and advisory shows pg_advisory_lock calls.",
            code: `SELECT l.pid, l.locktype, l.relation::regclass, l.mode, l.granted,
       a.state, now() - a.xact_start AS in_tx, left(a.query, 50) AS query
FROM pg_locks l
JOIN pg_stat_activity a USING (pid)
WHERE a.pid <> pg_backend_pid()
ORDER BY l.granted, a.xact_start;          -- waiters first, then the oldest holders`,
          },
          {
            title: "Timeouts that save you",
            lang: "sql",
            desc: "A session left idle inside a transaction holds its locks and stops VACUUM from removing dead rows everywhere, which slowly degrades the whole database. idle_in_transaction_session_timeout ends such sessions; statement_timeout and lock_timeout keep a single bad query or migration from piling up everything behind it.",
            code: `SET lock_timeout = '5s';                              -- give up waiting for a lock
SET statement_timeout = '30s';                        -- cancel long queries
SET idle_in_transaction_session_timeout = '60s';      -- kill sessions that BEGIN and wander off
ALTER ROLE app SET statement_timeout = '15s';         -- default for every session of a role`,
          },
          {
            title: "transaction_timeout",
            lang: "sql",
            since: 17,
            desc: "statement_timeout limits one statement and idle_in_transaction_session_timeout limits idle gaps, but neither stops a transaction made of many quick statements from running for hours. transaction_timeout, added in 17, caps the whole transaction.",
            code: `SET transaction_timeout = '5min';
ALTER ROLE batch_jobs SET transaction_timeout = '30min';`,
          },
          {
            title: "Deadlocks",
            lang: "sql",
            desc: "PostgreSQL detects the cycle and cancels one transaction, which the application should retry. The lasting fix is to lock rows in a consistent order, for example by always updating accounts in ascending id order, and to keep transactions short.",
            code: `-- session 1: UPDATE accounts SET ... WHERE id = 1; then WHERE id = 2
-- session 2: UPDATE accounts SET ... WHERE id = 2; then WHERE id = 1
SHOW deadlock_timeout;             -- 1s: how long to wait before checking for a deadlock
SET log_lock_waits = on;           -- log waits longer than deadlock_timeout`,
            output: `ERROR:  deadlock detected
DETAIL:  Process 48301 waits for ShareLock on transaction 912044; blocked by process 48213.
Process 48213 waits for ShareLock on transaction 912045; blocked by process 48301.
HINT:  See server log for query details.`,
          },
        ],
      },
    ],
  },
];
