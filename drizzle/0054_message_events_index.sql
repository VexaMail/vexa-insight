CREATE INDEX `job_poll_events_run_message_idx` ON `job_poll_events` (`job_run_id`,`imap_account_id`,`message_uid`,`id`);--> statement-breakpoint
-- The parser now decodes XML references. Decode the stored identity the same way,
-- `&amp;` last, so that a report read again is still recognised. A row that would
-- repeat another one stays as it is.
UPDATE OR IGNORE `raw_reports`
SET
  `report_id` = REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(`report_id`, '&lt;', '<'), '&gt;', '>'), '&quot;', '"'), '&apos;', ''''), '&amp;', '&'),
  `org_name` = REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(`org_name`, '&lt;', '<'), '&gt;', '>'), '&quot;', '"'), '&apos;', ''''), '&amp;', '&')
WHERE INSTR(`report_id`, '&') > 0 OR INSTR(`org_name`, '&') > 0;
