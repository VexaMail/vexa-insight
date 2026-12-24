CREATE TABLE `silence_notices` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`domain_name` text NOT NULL,
	`org_name` text DEFAULT '' NOT NULL,
	`last_report` integer NOT NULL,
	`announced_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `silence_notices_silence_idx` ON `silence_notices` (`domain_name`,`org_name`,`last_report`);