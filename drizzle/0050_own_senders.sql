CREATE TABLE `own_senders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`addresses` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
