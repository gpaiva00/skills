You can do this with a bulk copy plus continuous change replication, then a short, controlled cutover. At 50GB, the initial copy takes hours, not days. True zero downtime is hard, but a cutover with no failed requests is realistic.

Steps:

1. Audit the source. Check that every table has a primary key, because change replication needs one. List triggers, stored procedures, views, and events, since these do not convert automatically. Enable binary logging with `binlog_format=ROW` and `binlog_row_image=FULL`, and keep binlogs long enough to cover the initial load.

2. Convert the schema. Use pgloader or AWS SCT to generate a first draft, then review it by hand. Common problems:
   - `tinyint(1)` becomes `boolean`.
   - Unsigned integers need a larger type (for example `bigint`).
   - `AUTO_INCREMENT` becomes an identity column.
   - Zero dates like `0000-00-00` are invalid in Postgres.
   - MySQL collations are case-insensitive by default, Postgres is not. Use `citext` or explicit `lower()` indexes where needed.
   - `ENUM` becomes a native enum or a check constraint.

3. Create the target and load the data. Build the Postgres schema without secondary indexes and foreign keys. Run the bulk copy from a consistent snapshot and record the binlog position. Add indexes and constraints after the load, which is much faster.

4. Start continuous replication. Use Debezium with Kafka, or AWS DMS, starting from the recorded binlog position. Postgres then follows MySQL with a lag of seconds. Monitor the lag.

5. Validate. Compare row counts and per-table checksums, and sample rows. Rerun this until the results stay clean while replication runs.

6. Port the application. Rewrite MySQL-specific SQL, such as backticks, `ON DUPLICATE KEY UPDATE`, `INSERT IGNORE`, and `GROUP BY` behavior. Run the app against Postgres in staging. Then run shadow reads in production: send each read to both databases and compare results, without using the Postgres answer.

7. Cut over. First move reads to Postgres gradually behind a feature flag. For writes, pause them for a few seconds, wait for the lag to reach zero, reset sequences with `setval` to above the max ID, and switch the write connection to Postgres. Queue or retry requests during the pause so users see no errors.

8. Keep a rollback path. Before cutover, set up reverse replication from Postgres back to MySQL. If problems appear, you can switch back without losing writes made after cutover.

9. Decommission. Keep MySQL read-only for one to two weeks. Take a final backup, then remove it.

Risk warning: the sequence reset in step 7 is the most common failure. If you skip it, new inserts fail with duplicate key errors. Also do not drop the MySQL database until you have run on Postgres for a full business cycle with no rollback need.

If you share the schema, the MySQL version, and the framework your application uses, I can give a concrete tool choice and a list of the likely type and SQL conflicts.
