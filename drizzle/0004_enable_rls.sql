-- Bloqueia a API pública do Supabase (PostgREST) nas tabelas do portal.
-- Sem nenhuma policy, os papéis anon e authenticated não leem nem escrevem nada.
-- O portal acessa o banco como dono das tabelas, que não passa pelo RLS.
-- Toda tabela nova precisa de uma linha igual a estas numa migration.
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "materials" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "attendances" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "point_entries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "posts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "comments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "raffles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "raffle_winners" ENABLE ROW LEVEL SECURITY;
