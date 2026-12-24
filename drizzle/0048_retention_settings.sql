ALTER TABLE `app_settings` ADD `retention_reports_days` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `app_settings` ADD `retention_processed_messages_days` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `app_settings` ADD `retention_audit_log_days` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `app_settings` ADD `retention_poll_events_days` integer DEFAULT 90 NOT NULL;