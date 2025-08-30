CREATE TABLE `district_table` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`divition_id` integer NOT NULL,
	FOREIGN KEY (`divition_id`) REFERENCES `divsion_table`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `divsion_table` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `suboffice_table` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`code` text NOT NULL,
	`thana_id` integer NOT NULL,
	FOREIGN KEY (`thana_id`) REFERENCES `thana_table`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `thana_table` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`district_id` integer NOT NULL,
	FOREIGN KEY (`district_id`) REFERENCES `district_table`(`id`) ON UPDATE no action ON DELETE no action
);
