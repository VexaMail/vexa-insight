CREATE TABLE `ip_rdns_changes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ip` text NOT NULL,
	`previous_hostname` text,
	`hostname` text,
	`previous_fcrdns_status` text,
	`fcrdns_status` text NOT NULL,
	`observed_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `ip_rdns_changes_ip_idx` ON `ip_rdns_changes` (`ip`,`observed_at`);--> statement-breakpoint
ALTER TABLE `ip_hostname_enrichments` ADD `fcrdns_status` text;--> statement-breakpoint
ALTER TABLE `ip_hostname_enrichments` ADD `fcrdns_name` text;--> statement-breakpoint
ALTER TABLE `ip_hostname_enrichments` ADD `fcrdns_checked_at` integer;