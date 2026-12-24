CREATE TABLE `diagnostics_changes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`domain_id` integer NOT NULL,
	`protocol` text NOT NULL,
	`from_severity` text NOT NULL,
	`from_state` text NOT NULL,
	`to_severity` text NOT NULL,
	`to_state` text NOT NULL,
	`checked_at` integer NOT NULL,
	FOREIGN KEY (`domain_id`) REFERENCES `domains`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `diagnostics_changes_domain_idx` ON `diagnostics_changes` (`domain_id`,`checked_at`);--> statement-breakpoint
ALTER TABLE `domain_diagnostics` ADD `compared_protocols` text;