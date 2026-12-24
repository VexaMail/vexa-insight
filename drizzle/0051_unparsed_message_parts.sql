CREATE TABLE `unparsed_message_parts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unparsed_message_id` integer NOT NULL,
	`part_id` text NOT NULL,
	`content` blob NOT NULL,
	FOREIGN KEY (`unparsed_message_id`) REFERENCES `unparsed_messages`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unparsed_message_parts_message_part_idx` ON `unparsed_message_parts` (`unparsed_message_id`,`part_id`);--> statement-breakpoint
ALTER TABLE `unparsed_messages` ADD `subject` text;--> statement-breakpoint
ALTER TABLE `unparsed_messages` ADD `email_date` text;--> statement-breakpoint
ALTER TABLE `unparsed_messages` ADD `body_structure` text;