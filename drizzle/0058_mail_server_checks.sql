CREATE TABLE `mail_server_checks` (
	`domain_id` integer PRIMARY KEY NOT NULL,
	`checked_at` integer NOT NULL,
	`servers` text NOT NULL,
	`skipped` integer NOT NULL,
	FOREIGN KEY (`domain_id`) REFERENCES `domains`(`id`) ON UPDATE no action ON DELETE cascade
);
