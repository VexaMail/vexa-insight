-- ACK-DESTRUCTIVE: swaps the unique index on report_id for one on the whole report identity; no row or column is removed
-- A receiver chooses its own report ids, so two receivers, or two domains of one,
-- can use the same id. The previous release cannot store reports without the old
-- index: restore the backup taken before the upgrade to go back to it.
ALTER TABLE `raw_reports` ADD `policy_domain` text DEFAULT '' NOT NULL;--> statement-breakpoint
-- Backfill from the records of each report.
UPDATE `raw_reports`
SET `policy_domain` = COALESCE((
  SELECT LOWER(RTRIM(`d`.`name`, '.'))
  FROM `normalized_events` `e`
  JOIN `domains` `d` ON `d`.`id` = `e`.`domain_id`
  WHERE `e`.`raw_report_id` = `raw_reports`.`id`
  LIMIT 1
), '')
WHERE `policy_domain` = '';--> statement-breakpoint
-- A report without records names its domain only in its XML.
WITH `published` AS (
  SELECT `id`, SUBSTR(`raw_xml`, INSTR(`raw_xml`, '<policy_published')) AS `xml`
  FROM `raw_reports`
  WHERE `policy_domain` = '' AND INSTR(`raw_xml`, '<policy_published') > 0
), `opened` AS (
  SELECT `id`, SUBSTR(`xml`, INSTR(`xml`, '<domain>') + 8, 300) AS `xml`
  FROM `published`
  WHERE INSTR(`xml`, '<domain>') > 0
)
UPDATE `raw_reports`
SET `policy_domain` = (
  SELECT LOWER(RTRIM(TRIM(SUBSTR(`xml`, 1, INSTR(`xml`, '</domain>') - 1), CHAR(9) || CHAR(10) || CHAR(13) || ' '), '.'))
  FROM `opened`
  WHERE `opened`.`id` = `raw_reports`.`id`
)
WHERE `id` IN (SELECT `id` FROM `opened` WHERE INSTR(`xml`, '</domain>') > 0);--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `raw_reports_identity_idx` ON `raw_reports` (`report_id`,`org_name`,`policy_domain`,`begin_date`,`end_date`);--> statement-breakpoint
DROP INDEX IF EXISTS `raw_reports_report_id_unique`;
