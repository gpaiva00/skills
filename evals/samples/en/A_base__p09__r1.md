# MySQL to Postgres migration plan (50GB, near-zero downtime)

50GB is small enough for a straightforward approach: **bulk load plus continuous CDC replication, then a short controlled cutover**. "No downtime" in practice means seconds of write pause, or none if you use dual-writes.

## Recommended tooling
- **AWS DMS** if you're on AWS (full load + CDC, managed).
- **pgloader** for the initial schema and data load, if you want to self-manage.
- **Debezium + Kafka Connect** (MySQL binlog source, JDBC sink to Postgres) for self-managed CDC.

My pick: pgloader or DMS for the full load, and DMS or Debezium for CDC. Choose based on whether you're already in AWS or running Kafka.

## Phases

**1. Assess and prepare (days 1-5)**
- Inventory schema features that don't map cleanly: `AUTO_INCREMENT` (use identity columns), `ENUM`, `UNSIGNED` ints, `TINYINT(1)` booleans, zero dates (`0000-00-00`), `utf8mb3` vs UTF-8, case-insensitive collations, `ON UPDATE CURRENT_TIMESTAMP`, and `JSON` handling.
- Inventory stored procedures, triggers, views, and events. These must be rewritten by hand.
- Audit SQL in the app: backtick quoting, `LIMIT x,y`, `INSERT IGNORE`, `ON DUPLICATE KEY UPDATE`, `GROUP BY` leniency, and `IFNULL`/`GROUP_CONCAT`. Fix these behind an ORM or query-layer abstraction where possible.
- Make sure every table has a primary key. CDC needs one.
- On MySQL, enable the binlog with `binlog_format=ROW`, `binlog_row_image=FULL`, and a retention long enough to cover the load (at least 48-72h).

**2. Build the target (days 5-8)**
- Convert the schema, then create tables **without secondary indexes and foreign keys** initially. Add them after the bulk load for speed.
- Size Postgres, then tune it for the load: higher `maintenance_work_mem`, `max_wal_size`, and `synchronous_commit=off` temporarily.

**3. Initial load plus CDC (about 1-2 days elapsed)**
- Record the binlog position or GTID, then start the full load. 50GB typically takes a few hours.
- Start CDC from the recorded position so changes made during the load are applied.
- When the load finishes, build indexes and constraints, then `ANALYZE`.
- Let CDC catch up until lag is consistently under a second.

**4. Validate (1-2 weeks, in parallel with live replication)**
- Compare row counts and per-table checksums, on sampled ranges for large tables.
- Use a tool like `pg_comparator` or a custom script to diff critical tables.
- Replay or shadow production read traffic against Postgres and compare results and latency.
- Run the full test suite and load tests against Postgres.
- Reset sequences to `max(id)+1` at cutover.

**5. Cutover (minutes)**
Pick one:
- **Brief write freeze (simplest, recommended):** put the app in read-only mode, wait for CDC lag to reach 0, verify counts, fix sequences, flip the connection string, and re-enable writes. Typically 30-120 seconds.
- **Dual-write:** the app writes to both, with Postgres as the source of truth after the flip. This is truly zero-pause but adds complexity and consistency risk. I'd only do it if a freeze is truly unacceptable.

**6. Rollback safety**
- Before cutover, set up **reverse replication** (Postgres to MySQL) if feasible, so you can fail back without data loss.
- Keep MySQL running read-only for 1-2 weeks, then decommission.

## Biggest risks
1. **Semantic differences in SQL and types** cause more problems than the data movement. Budget most of your time here.
2. **Collation and case sensitivity.** MySQL's default comparisons are case-insensitive, so unique constraints and lookups can behave differently. Consider `citext` or `lower()` indexes.
3. **Binlog retention** expiring mid-load, which forces a restart.
4. **Sequence values** not being reset, which causes duplicate key errors right after cutover.
5. **Long transactions or DDL on MySQL** during CDC. Freeze schema changes from phase 3 to cutover.

## Timeline
Roughly 3-4 weeks end to end for a typical app, most of it spent on application compatibility and validation rather than data transfer.

If you tell me your hosting (AWS, GCP, self-hosted), your ORM or framework, and whether you rely on stored procedures, I can tighten this into a concrete runbook, including the schema conversion config and cutover checklist.
