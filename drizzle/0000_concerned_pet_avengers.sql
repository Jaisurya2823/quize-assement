CREATE TABLE `attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`started` text NOT NULL,
	`finished` text,
	`answers` text,
	`score` integer
);
