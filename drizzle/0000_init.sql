CREATE TABLE "agent_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"type" text NOT NULL,
	"request_id" uuid,
	"request_version" integer,
	"status" text DEFAULT 'RUNNING' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "agent_runs_type" CHECK ("agent_runs"."type" in ('CHAT', 'PROMOTION')),
	CONSTRAINT "agent_runs_status" CHECK ("agent_runs"."status" in ('RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELLED')),
	CONSTRAINT "agent_runs_request" CHECK (("agent_runs"."type" = 'CHAT') = ("agent_runs"."request_id" is not null))
);
--> statement-breakpoint
CREATE TABLE "agent_steps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"run_id" uuid NOT NULL,
	"agent" text NOT NULL,
	"type" text NOT NULL,
	"tool" text,
	"detail" text DEFAULT '' NOT NULL,
	"input" jsonb,
	"output" jsonb,
	"duration_ms" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agent_steps_type" CHECK ("agent_steps"."type" in ('PLAN', 'TOOL', 'ERROR', 'APPROVAL'))
);
--> statement-breakpoint
CREATE TABLE "agents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"shop_name" text NOT NULL,
	"phone" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agents_workspaceId_phone_unique" UNIQUE("workspace_id","phone")
);
--> statement-breakpoint
CREATE TABLE "cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"request_id" uuid NOT NULL,
	"request_version" integer NOT NULL,
	"type" text NOT NULL,
	"content" jsonb NOT NULL,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"approved_by" uuid,
	"approved_at" timestamp with time zone,
	"reject_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "cards_type" CHECK ("cards"."type" in ('QUESTION', 'ANSWER', 'ORDER', 'ORDER_CHANGE')),
	CONSTRAINT "cards_status" CHECK ("cards"."status" in ('PENDING', 'APPROVED', 'REJECTED', 'OUTDATED')),
	CONSTRAINT "cards_reject_reason" CHECK ("cards"."status" <> 'REJECTED' or "cards"."reject_reason" <> '')
);
--> statement-breakpoint
CREATE TABLE "companies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"name" text NOT NULL,
	"logo_color" text NOT NULL,
	"city" text NOT NULL,
	"goods_type" text NOT NULL,
	CONSTRAINT "companies_workspaceId_name_unique" UNIQUE("workspace_id","name")
);
--> statement-breakpoint
CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"agent_id" uuid,
	"name" text NOT NULL,
	"discount_percent" integer NOT NULL,
	"promo_consent" text DEFAULT 'YES' NOT NULL,
	"consent_at" timestamp with time zone,
	"consent_source" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customers_companyId_agentId_unique" UNIQUE("company_id","agent_id"),
	CONSTRAINT "customers_discount" CHECK ("customers"."discount_percent" between 0 and 100),
	CONSTRAINT "customers_consent" CHECK ("customers"."promo_consent" in ('YES', 'NO'))
);
--> statement-breakpoint
CREATE TABLE "learned_terms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"term" text NOT NULL,
	"product_id" uuid,
	"product_name" text NOT NULL,
	"source" text NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "learned_terms_customerId_term_unique" UNIQUE("customer_id","term"),
	CONSTRAINT "learned_terms_source" CHECK ("learned_terms"."source" in ('LEARNED', 'MANUAL')),
	CONSTRAINT "learned_terms_lowercase" CHECK ("learned_terms"."term" = lower("learned_terms"."term"))
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"request_id" uuid,
	"sender" text NOT NULL,
	"text" text NOT NULL,
	"external_id" text,
	"delivery_status" text DEFAULT 'SENT' NOT NULL,
	"read_by_sales_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "messages_externalId_unique" UNIQUE("external_id"),
	CONSTRAINT "messages_sender" CHECK ("messages"."sender" in ('CUSTOMER', 'SALES')),
	CONSTRAINT "messages_delivery" CHECK ("messages"."delivery_status" in ('PENDING', 'SENT', 'READ', 'FAILED'))
);
--> statement-breakpoint
CREATE TABLE "order_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"variant_id" uuid NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price" integer NOT NULL,
	"offer_percent" integer DEFAULT 0 NOT NULL,
	"offer_discount" integer DEFAULT 0 NOT NULL,
	"line_total" integer NOT NULL,
	"shipped_batches" jsonb,
	CONSTRAINT "order_lines_orderId_variantId_unique" UNIQUE("order_id","variant_id"),
	CONSTRAINT "order_lines_quantity" CHECK ("order_lines"."quantity" > 0),
	CONSTRAINT "order_lines_total" CHECK ("order_lines"."line_total" = "order_lines"."quantity" * "order_lines"."unit_price" - "order_lines"."offer_discount" and "order_lines"."line_total" >= 0)
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"order_number" text NOT NULL,
	"request_id" uuid,
	"customer_id" uuid NOT NULL,
	"subtotal" integer NOT NULL,
	"discount_percent" integer NOT NULL,
	"discount" integer NOT NULL,
	"total" integer NOT NULL,
	"note" text,
	"delivery_status" text DEFAULT 'PREPARING' NOT NULL,
	"shipped_at" timestamp with time zone,
	"received_at" timestamp with time zone,
	"cancel_reason" text,
	"approved_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_requestId_unique" UNIQUE("request_id"),
	CONSTRAINT "orders_workspaceId_orderNumber_unique" UNIQUE("workspace_id","order_number"),
	CONSTRAINT "orders_total" CHECK ("orders"."total" = "orders"."subtotal" - "orders"."discount" and "orders"."total" >= 0),
	CONSTRAINT "orders_delivery" CHECK ("orders"."delivery_status" in ('PREPARING', 'SHIPPED', 'RECEIVED', 'CANCELLED')),
	CONSTRAINT "orders_cancel_reason" CHECK ("orders"."delivery_status" <> 'CANCELLED' or "orders"."cancel_reason" <> '')
);
--> statement-breakpoint
CREATE TABLE "product_changes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"variant_id" uuid NOT NULL,
	"type" text NOT NULL,
	"old_quantity" integer,
	"new_quantity" integer NOT NULL,
	"old_price" integer,
	"new_price" integer NOT NULL,
	"changed_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_changes_type" CHECK ("product_changes"."type" in ('CREATE', 'ADD', 'EDIT'))
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"name" text NOT NULL,
	"type" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "products_companyId_name_unique" UNIQUE("company_id","name")
);
--> statement-breakpoint
CREATE TABLE "promotion_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"promotion_id" uuid NOT NULL,
	"variant_id" uuid NOT NULL,
	"discount_percent" integer NOT NULL,
	CONSTRAINT "promotion_items_promotionId_variantId_unique" UNIQUE("promotion_id","variant_id"),
	CONSTRAINT "promotion_items_discount" CHECK ("promotion_items"."discount_percent" between 0 and 100)
);
--> statement-breakpoint
CREATE TABLE "promotions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"source" text NOT NULL,
	"run_id" uuid,
	"card_id" uuid,
	"message_id" uuid,
	"reason" text NOT NULL,
	"message" text NOT NULL,
	"status" text DEFAULT 'PROPOSED' NOT NULL,
	"delivery_status" text,
	"approved_by" uuid,
	"reject_reason" text,
	"answer" text,
	"sent_at" timestamp with time zone,
	"valid_until" timestamp with time zone,
	"order_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "promotions_source" CHECK ("promotions"."source" in ('ORDER_REPLY', 'AI', 'SALES')),
	CONSTRAINT "promotions_status" CHECK ("promotions"."status" in ('PROPOSED', 'REJECTED_BY_SALES', 'SENT', 'SEND_FAILED', 'ACCEPTED', 'DECLINED', 'USED', 'EXPIRED')),
	CONSTRAINT "promotions_delivery" CHECK ("promotions"."delivery_status" in ('PENDING', 'SENT', 'READ', 'FAILED')),
	CONSTRAINT "promotions_valid_until" CHECK ("promotions"."status" <> 'SENT' or "promotions"."delivery_status" = 'PENDING' or "promotions"."valid_until" is not null),
	CONSTRAINT "promotions_reject_reason" CHECK ("promotions"."status" <> 'REJECTED_BY_SALES' or "promotions"."reject_reason" <> '')
);
--> statement-breakpoint
CREATE TABLE "requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"channel" text DEFAULT 'WEB' NOT NULL,
	"label" text,
	"status" text DEFAULT 'PROCESSING' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"unsure" boolean DEFAULT false NOT NULL,
	"promotion_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "requests_channel" CHECK ("requests"."channel" in ('WEB', 'WHATSAPP')),
	CONSTRAINT "requests_label" CHECK ("requests"."label" in ('ORDER', 'QUESTION', 'MANUAL')),
	CONSTRAINT "requests_status" CHECK ("requests"."status" in ('PROCESSING', 'WAITING_APPROVAL', 'WAITING_CUSTOMER', 'FAILED', 'COMPLETED', 'ANSWERED', 'NO_REPLY', 'REJECTED'))
);
--> statement-breakpoint
CREATE TABLE "sales_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	CONSTRAINT "sales_users_workspaceId_email_unique" UNIQUE("workspace_id","email"),
	CONSTRAINT "sales_users_email_lowercase" CHECK ("sales_users"."email" = lower("sales_users"."email"))
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"required_attributes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"old_stock_days" integer DEFAULT 180 NOT NULL,
	"low_stock_limit" integer DEFAULT 12 NOT NULL,
	"max_offer_discount" integer DEFAULT 15 NOT NULL,
	"offer_valid_days" integer DEFAULT 7 NOT NULL,
	"new_customer_discount" integer DEFAULT 3 NOT NULL,
	CONSTRAINT "settings_companyId_unique" UNIQUE("company_id"),
	CONSTRAINT "settings_max_offer" CHECK ("settings"."max_offer_discount" between 0 and 100)
);
--> statement-breakpoint
CREATE TABLE "stock" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"variant_id" uuid NOT NULL,
	"on_hand" integer DEFAULT 0 NOT NULL,
	"locked" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "stock_variantId_unique" UNIQUE("variant_id"),
	CONSTRAINT "stock_locked" CHECK ("stock"."locked" >= 0 and "stock"."locked" <= "stock"."on_hand")
);
--> statement-breakpoint
CREATE TABLE "stock_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"variant_id" uuid NOT NULL,
	"quantity_left" integer NOT NULL,
	"arrived_at" timestamp with time zone NOT NULL,
	CONSTRAINT "stock_batches_quantity" CHECK ("stock_batches"."quantity_left" >= 0)
);
--> statement-breakpoint
CREATE TABLE "variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"sku" text NOT NULL,
	"name" text NOT NULL,
	"attributes" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"unit_price" integer NOT NULL,
	CONSTRAINT "variants_workspaceId_sku_unique" UNIQUE("workspace_id","sku"),
	CONSTRAINT "variants_productId_name_unique" UNIQUE("product_id","name"),
	CONSTRAINT "variants_price" CHECK ("variants"."unit_price" > 0)
);
--> statement-breakpoint
CREATE TABLE "workspaces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" text NOT NULL,
	"next_order_number" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "workspaces_type" CHECK ("workspaces"."type" in ('TEAM', 'DEMO'))
);
--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_request_id_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_steps" ADD CONSTRAINT "agent_steps_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_steps" ADD CONSTRAINT "agent_steps_run_id_agent_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."agent_runs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agents" ADD CONSTRAINT "agents_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cards" ADD CONSTRAINT "cards_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cards" ADD CONSTRAINT "cards_request_id_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cards" ADD CONSTRAINT "cards_approved_by_sales_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."sales_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "companies" ADD CONSTRAINT "companies_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customers" ADD CONSTRAINT "customers_agent_id_agents_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learned_terms" ADD CONSTRAINT "learned_terms_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learned_terms" ADD CONSTRAINT "learned_terms_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learned_terms" ADD CONSTRAINT "learned_terms_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learned_terms" ADD CONSTRAINT "learned_terms_created_by_sales_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."sales_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_request_id_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_request_id_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_approved_by_sales_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."sales_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_changes" ADD CONSTRAINT "product_changes_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_changes" ADD CONSTRAINT "product_changes_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_changes" ADD CONSTRAINT "product_changes_changed_by_sales_users_id_fk" FOREIGN KEY ("changed_by") REFERENCES "public"."sales_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_items" ADD CONSTRAINT "promotion_items_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_items" ADD CONSTRAINT "promotion_items_promotion_id_promotions_id_fk" FOREIGN KEY ("promotion_id") REFERENCES "public"."promotions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_items" ADD CONSTRAINT "promotion_items_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_run_id_agent_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."agent_runs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_card_id_cards_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."cards"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_message_id_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."messages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_approved_by_sales_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."sales_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotions" ADD CONSTRAINT "promotions_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_promotion_id_promotions_id_fk" FOREIGN KEY ("promotion_id") REFERENCES "public"."promotions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_users" ADD CONSTRAINT "sales_users_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sales_users" ADD CONSTRAINT "sales_users_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settings" ADD CONSTRAINT "settings_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settings" ADD CONSTRAINT "settings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock" ADD CONSTRAINT "stock_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock" ADD CONSTRAINT "stock_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_batches" ADD CONSTRAINT "stock_batches_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stock_batches" ADD CONSTRAINT "stock_batches_variant_id_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."variants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variants" ADD CONSTRAINT "variants_workspace_id_workspaces_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variants" ADD CONSTRAINT "variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "agent_runs_workspace_id_index" ON "agent_runs" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "agent_runs_request_id_index" ON "agent_runs" USING btree ("request_id");--> statement-breakpoint
CREATE UNIQUE INDEX "agent_runs_one_promotion_check" ON "agent_runs" USING btree ("company_id") WHERE "agent_runs"."type" = 'PROMOTION' and "agent_runs"."status" = 'RUNNING';--> statement-breakpoint
CREATE INDEX "agent_steps_workspace_id_index" ON "agent_steps" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "agent_steps_run_id_created_at_index" ON "agent_steps" USING btree ("run_id","created_at");--> statement-breakpoint
CREATE INDEX "cards_workspace_id_index" ON "cards" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "cards_request_id_index" ON "cards" USING btree ("request_id");--> statement-breakpoint
CREATE UNIQUE INDEX "cards_one_pending" ON "cards" USING btree ("request_id") WHERE "cards"."status" = 'PENDING';--> statement-breakpoint
CREATE INDEX "customers_workspace_id_index" ON "customers" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "learned_terms_workspace_id_index" ON "learned_terms" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "messages_workspace_id_index" ON "messages" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "messages_customer_id_created_at_index" ON "messages" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE INDEX "order_lines_workspace_id_index" ON "order_lines" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "orders_customer_id_created_at_index" ON "orders" USING btree ("customer_id","created_at");--> statement-breakpoint
CREATE INDEX "product_changes_workspace_id_index" ON "product_changes" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "product_changes_variant_id_index" ON "product_changes" USING btree ("variant_id");--> statement-breakpoint
CREATE INDEX "products_workspace_id_index" ON "products" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "promotion_items_workspace_id_index" ON "promotion_items" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "promotions_workspace_id_index" ON "promotions" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "promotions_customer_id_index" ON "promotions" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "promotions_message_id_index" ON "promotions" USING btree ("message_id");--> statement-breakpoint
CREATE INDEX "requests_workspace_id_index" ON "requests" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "requests_customer_id_index" ON "requests" USING btree ("customer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "requests_one_open" ON "requests" USING btree ("customer_id") WHERE "requests"."status" in ('PROCESSING', 'WAITING_APPROVAL', 'WAITING_CUSTOMER', 'FAILED');--> statement-breakpoint
CREATE INDEX "settings_workspace_id_index" ON "settings" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "stock_workspace_id_index" ON "stock" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "stock_batches_workspace_id_index" ON "stock_batches" USING btree ("workspace_id");--> statement-breakpoint
CREATE INDEX "stock_batches_variant_id_arrived_at_index" ON "stock_batches" USING btree ("variant_id","arrived_at");--> statement-breakpoint
CREATE UNIQUE INDEX "workspaces_one_team" ON "workspaces" USING btree ("type") WHERE "workspaces"."type" = 'TEAM';