CREATE TABLE `unparsed_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`imap_account_id` integer NOT NULL,
	`message_id` text NOT NULL,
	`app_version` text NOT NULL,
	`seen_at` integer NOT NULL,
	FOREIGN KEY (`imap_account_id`) REFERENCES `imap_accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unparsed_messages_imap_message_idx` ON `unparsed_messages` (`imap_account_id`,`message_id`);