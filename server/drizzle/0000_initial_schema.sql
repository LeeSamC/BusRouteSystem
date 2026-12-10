CREATE TYPE "public"."accessibility" AS ENUM('unknown', 'accessible', 'inaccessible');--> statement-breakpoint
CREATE TYPE "public"."calendar_exception_type" AS ENUM('added', 'removed');--> statement-breakpoint
CREATE TYPE "public"."currency_enum" AS ENUM('TTD');--> statement-breakpoint
CREATE TYPE "public"."route_direction" AS ENUM('outbound', 'inbound', 'loop');--> statement-breakpoint
CREATE TYPE "public"."island" AS ENUM('trinidad', 'tobago');--> statement-breakpoint
CREATE TYPE "public"."operator_type" AS ENUM('public', 'private', 'community');--> statement-breakpoint
CREATE TYPE "public"."passenger_type" AS ENUM('adult', 'child', 'student', 'senior', 'concession');--> statement-breakpoint
CREATE TYPE "public"."permission_status" AS ENUM('unknown', 'permitted', 'restricted');--> statement-breakpoint
CREATE TYPE "public"."reliability_level" AS ENUM('unknown', 'low', 'medium', 'high');--> statement-breakpoint
CREATE TYPE "public"."source_type" AS ENUM('official', 'open_data', 'community', 'field_survey', 'other');--> statement-breakpoint
CREATE TYPE "public"."stop_type" AS ENUM('bus_stop', 'terminal', 'maxi_taxi_stand', 'other');--> statement-breakpoint
CREATE TYPE "public"."terminal_type" AS ENUM('bus_terminal', 'maxi_taxi_stand', 'interchange', 'other');--> statement-breakpoint
CREATE TYPE "public"."transport_type" AS ENUM('bus', 'maxi_taxi');--> statement-breakpoint
CREATE TYPE "public"."verification_status" AS ENUM('unverified', 'verified', 'disputed');--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"first_name" varchar NOT NULL,
	"last_name" varchar NOT NULL,
	"username" varchar NOT NULL,
	"password_hash" varchar NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_first_name_non_blank" CHECK (length(btrim("users"."first_name")) > 0),
	CONSTRAINT "users_last_name_non_blank" CHECK (length(btrim("users"."last_name")) > 0),
	CONSTRAINT "users_username_non_blank" CHECK (length(btrim("users"."username")) > 0),
	CONSTRAINT "users_password_hash_non_blank" CHECK (length(btrim("users"."password_hash")) > 0)
);
--> statement-breakpoint
CREATE TABLE "data_sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"type" "source_type" NOT NULL,
	"url" text,
	"date_accessed" timestamp with time zone DEFAULT now() NOT NULL,
	"reliability_level" "reliability_level" DEFAULT 'unknown' NOT NULL,
	"permission_status" "permission_status" DEFAULT 'unknown' NOT NULL,
	"license" text,
	"attribution" text,
	"notes" text,
	CONSTRAINT "data_sources_name_non_blank" CHECK (length(btrim("data_sources"."name")) > 0)
);
--> statement-breakpoint
CREATE TABLE "operators" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"type" "operator_type" NOT NULL,
	"contact_person" varchar(200),
	"telephone" varchar(40),
	"email" varchar(254),
	"website" text,
	"source_id" uuid,
	"notes" text,
	CONSTRAINT "operators_name_non_blank" CHECK (length(btrim("operators"."name")) > 0)
);
--> statement-breakpoint
CREATE TABLE "stop_masters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"description" text,
	"community" varchar(150),
	"municipality" varchar(150),
	"address" text,
	"island" "island" NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"type" "stop_type" DEFAULT 'bus_stop' NOT NULL,
	"accessibility" "accessibility" DEFAULT 'unknown' NOT NULL,
	"source_id" uuid,
	"verification_status" "verification_status" DEFAULT 'unverified' NOT NULL,
	CONSTRAINT "stop_masters_name_non_blank" CHECK (length(btrim("stop_masters"."name")) > 0),
	CONSTRAINT "stop_masters_latitude_valid" CHECK ("stop_masters"."latitude" between -90 and 90),
	CONSTRAINT "stop_masters_longitude_valid" CHECK ("stop_masters"."longitude" between -180 and 180)
);
--> statement-breakpoint
CREATE TABLE "terminals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"stop_id" uuid NOT NULL,
	"operator_id" uuid,
	"terminal_type" "terminal_type" DEFAULT 'bus_terminal' NOT NULL,
	"source_id" uuid,
	"notes" text,
	CONSTRAINT "terminals_stop_id_unique" UNIQUE("stop_id")
);
--> statement-breakpoint
CREATE TABLE "routes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"route_num" varchar(40),
	"operator_id" uuid NOT NULL,
	"transport_type" "transport_type" DEFAULT 'bus' NOT NULL,
	"origin_terminal_id" uuid,
	"destination_terminal_id" uuid,
	"island" "island" NOT NULL,
	"direction" "route_direction" DEFAULT 'outbound' NOT NULL,
	"color" varchar(6) DEFAULT '2563EB' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"source_id" uuid,
	"notes" text,
	CONSTRAINT "routes_name_non_blank" CHECK (length(btrim("routes"."name")) > 0),
	CONSTRAINT "routes_color_hex" CHECK ("routes"."color" ~ '^[0-9A-Fa-f]{6}$')
);
--> statement-breakpoint
CREATE TABLE "route_stops" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"route_id" uuid NOT NULL,
	"stop_id" uuid NOT NULL,
	"stop_sequence" integer NOT NULL,
	"pickup_allowed" boolean DEFAULT true NOT NULL,
	"dropoff_allowed" boolean DEFAULT true NOT NULL,
	"estimated_travel_minutes" integer,
	"source_id" uuid,
	CONSTRAINT "route_stops_sequence_nonnegative" CHECK ("route_stops"."stop_sequence" >= 0),
	CONSTRAINT "route_stops_travel_minutes_nonnegative" CHECK ("route_stops"."estimated_travel_minutes" >= 0)
);
--> statement-breakpoint
CREATE TABLE "route_shapes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"route_id" uuid NOT NULL,
	"point_sequence" integer NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"distance_traveled" double precision,
	"source_id" uuid,
	CONSTRAINT "route_shapes_latitude_valid" CHECK ("route_shapes"."latitude" between -90 and 90),
	CONSTRAINT "route_shapes_longitude_valid" CHECK ("route_shapes"."longitude" between -180 and 180),
	CONSTRAINT "route_shapes_sequence_nonnegative" CHECK ("route_shapes"."point_sequence" >= 0),
	CONSTRAINT "route_shapes_distance_nonnegative" CHECK ("route_shapes"."distance_traveled" >= 0 AND "route_shapes"."distance_traveled" < 'Infinity'::float8)
);
--> statement-breakpoint
CREATE TABLE "service_calendar" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(200) NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"monday" boolean DEFAULT false NOT NULL,
	"tuesday" boolean DEFAULT false NOT NULL,
	"wednesday" boolean DEFAULT false NOT NULL,
	"thursday" boolean DEFAULT false NOT NULL,
	"friday" boolean DEFAULT false NOT NULL,
	"saturday" boolean DEFAULT false NOT NULL,
	"sunday" boolean DEFAULT false NOT NULL,
	"source_id" uuid,
	CONSTRAINT "service_calendar_name_non_blank" CHECK (length(btrim("service_calendar"."name")) > 0),
	CONSTRAINT "service_calendar_dates_ordered" CHECK ("service_calendar"."start_date" <= "service_calendar"."end_date")
);
--> statement-breakpoint
CREATE TABLE "service_calendar_exceptions" (
	"service_id" uuid NOT NULL,
	"date" date NOT NULL,
	"exception_type" "calendar_exception_type" NOT NULL,
	"source_id" uuid,
	CONSTRAINT "service_calendar_exceptions_service_id_date_pk" PRIMARY KEY("service_id","date")
);
--> statement-breakpoint
CREATE TABLE "schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"route_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"departure_seconds" integer NOT NULL,
	"arrival_seconds" integer,
	"end_departure_seconds" integer,
	"frequency_minutes" integer,
	"source_id" uuid,
	CONSTRAINT "schedules_departure_nonnegative" CHECK ("schedules"."departure_seconds" >= 0),
	CONSTRAINT "schedules_arrival_ordered" CHECK ("schedules"."arrival_seconds" >= "schedules"."departure_seconds"),
	CONSTRAINT "schedules_end_departure_ordered" CHECK ("schedules"."end_departure_seconds" >= "schedules"."departure_seconds"),
	CONSTRAINT "schedules_frequency_positive" CHECK ("schedules"."frequency_minutes" > 0)
);
--> statement-breakpoint
CREATE TABLE "fares" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"route_id" uuid NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"currency" "currency_enum" DEFAULT 'TTD' NOT NULL,
	"passenger_type" "passenger_type" DEFAULT 'adult' NOT NULL,
	"source_id" uuid,
	CONSTRAINT "fares_amount_nonnegative" CHECK ("fares"."amount" >= 0 AND "fares"."amount" < 'Infinity'::numeric)
);
--> statement-breakpoint
CREATE TABLE "vehicle_locations" (
	"vehicle_id" uuid PRIMARY KEY NOT NULL,
	"route_id" uuid NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"heading" double precision,
	"speed_meters_per_second" double precision,
	"recorded_at" timestamp with time zone NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "vehicle_locations_latitude_valid" CHECK ("vehicle_locations"."latitude" between -90 and 90),
	CONSTRAINT "vehicle_locations_longitude_valid" CHECK ("vehicle_locations"."longitude" between -180 and 180),
	CONSTRAINT "vehicle_locations_heading_valid" CHECK ("vehicle_locations"."heading" >= 0 AND "vehicle_locations"."heading" < 360),
	CONSTRAINT "vehicle_locations_speed_valid" CHECK ("vehicle_locations"."speed_meters_per_second" >= 0 AND "vehicle_locations"."speed_meters_per_second" <= 80)
);
--> statement-breakpoint
CREATE TABLE "vehicles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"label" varchar(80) NOT NULL,
	"route_id" uuid NOT NULL,
	"telemetry_key_hash" varchar(64) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "vehicles_label_non_blank" CHECK (length(btrim("vehicles"."label")) > 0),
	CONSTRAINT "vehicles_telemetry_key_hash_hex" CHECK ("vehicles"."telemetry_key_hash" ~ '^[0-9A-Fa-f]{64}$')
);
--> statement-breakpoint
ALTER TABLE "operators" ADD CONSTRAINT "operators_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stop_masters" ADD CONSTRAINT "stop_masters_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "terminals" ADD CONSTRAINT "terminals_stop_id_stop_masters_id_fk" FOREIGN KEY ("stop_id") REFERENCES "public"."stop_masters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "terminals" ADD CONSTRAINT "terminals_operator_id_operators_id_fk" FOREIGN KEY ("operator_id") REFERENCES "public"."operators"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "terminals" ADD CONSTRAINT "terminals_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "routes" ADD CONSTRAINT "routes_operator_id_operators_id_fk" FOREIGN KEY ("operator_id") REFERENCES "public"."operators"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "routes" ADD CONSTRAINT "routes_origin_terminal_id_terminals_id_fk" FOREIGN KEY ("origin_terminal_id") REFERENCES "public"."terminals"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "routes" ADD CONSTRAINT "routes_destination_terminal_id_terminals_id_fk" FOREIGN KEY ("destination_terminal_id") REFERENCES "public"."terminals"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "routes" ADD CONSTRAINT "routes_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "route_stops" ADD CONSTRAINT "route_stops_route_id_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "public"."routes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "route_stops" ADD CONSTRAINT "route_stops_stop_id_stop_masters_id_fk" FOREIGN KEY ("stop_id") REFERENCES "public"."stop_masters"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "route_stops" ADD CONSTRAINT "route_stops_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "route_shapes" ADD CONSTRAINT "route_shapes_route_id_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "public"."routes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "route_shapes" ADD CONSTRAINT "route_shapes_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_calendar" ADD CONSTRAINT "service_calendar_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_calendar_exceptions" ADD CONSTRAINT "service_calendar_exceptions_service_id_service_calendar_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."service_calendar"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_calendar_exceptions" ADD CONSTRAINT "service_calendar_exceptions_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_route_id_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "public"."routes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_service_id_service_calendar_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."service_calendar"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "schedules" ADD CONSTRAINT "schedules_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fares" ADD CONSTRAINT "fares_route_id_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "public"."routes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fares" ADD CONSTRAINT "fares_source_id_data_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."data_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_locations" ADD CONSTRAINT "vehicle_locations_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_locations" ADD CONSTRAINT "vehicle_locations_route_id_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "public"."routes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_route_id_routes_id_fk" FOREIGN KEY ("route_id") REFERENCES "public"."routes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "users_username_unique" ON "users" USING btree (lower(btrim("username")));--> statement-breakpoint
CREATE UNIQUE INDEX "route_stops_route_sequence_unique" ON "route_stops" USING btree ("route_id","stop_sequence");--> statement-breakpoint
CREATE INDEX "route_stops_stop_route_idx" ON "route_stops" USING btree ("stop_id","route_id");--> statement-breakpoint
CREATE UNIQUE INDEX "route_shapes_route_sequence_unique" ON "route_shapes" USING btree ("route_id","point_sequence");--> statement-breakpoint
CREATE INDEX "service_calendar_exceptions_date_idx" ON "service_calendar_exceptions" USING btree ("date");--> statement-breakpoint
CREATE INDEX "service_calendar_exceptions_source_idx" ON "service_calendar_exceptions" USING btree ("source_id");--> statement-breakpoint
CREATE INDEX "schedules_route_departure_idx" ON "schedules" USING btree ("route_id","departure_seconds","id");--> statement-breakpoint
CREATE INDEX "fares_route_passenger_idx" ON "fares" USING btree ("route_id","passenger_type","id");--> statement-breakpoint
CREATE INDEX "vehicle_locations_route_recorded_idx" ON "vehicle_locations" USING btree ("route_id","recorded_at");--> statement-breakpoint
CREATE INDEX "vehicle_locations_recorded_idx" ON "vehicle_locations" USING btree ("recorded_at");--> statement-breakpoint
CREATE INDEX "vehicles_route_idx" ON "vehicles" USING btree ("route_id");