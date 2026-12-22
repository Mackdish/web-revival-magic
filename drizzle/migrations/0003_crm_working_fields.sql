-- CRM working fields: follow-ups, lead scoring, client plans and health,
-- project costing and invoice balances.
-- Additive only: no existing column, value or row is changed or removed.

-- Leads: who, why, how hot, and what happens next.
ALTER TABLE public.crm_leads
  ADD COLUMN IF NOT EXISTS contact_role text,
  ADD COLUMN IF NOT EXISTS area text,
  ADD COLUMN IF NOT EXISTS segment text,
  ADD COLUMN IF NOT EXISTS service_interest text,
  ADD COLUMN IF NOT EXISTS observation text,
  ADD COLUMN IF NOT EXISTS next_action text,
  ADD COLUMN IF NOT EXISTS next_follow_up date,
  ADD COLUMN IF NOT EXISTS last_contacted_at timestamptz,
  ADD COLUMN IF NOT EXISTS touches integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS score_need smallint CHECK (score_need BETWEEN 0 AND 25),
  ADD COLUMN IF NOT EXISTS score_budget smallint CHECK (score_budget BETWEEN 0 AND 20),
  ADD COLUMN IF NOT EXISTS score_authority smallint CHECK (score_authority BETWEEN 0 AND 20),
  ADD COLUMN IF NOT EXISTS score_timeline smallint CHECK (score_timeline BETWEEN 0 AND 15),
  ADD COLUMN IF NOT EXISTS score_intent smallint CHECK (score_intent BETWEEN 0 AND 20),
  ADD COLUMN IF NOT EXISTS permission text NOT NULL DEFAULT 'Not asked',
  ADD COLUMN IF NOT EXISTS lost_reason text,
  ADD COLUMN IF NOT EXISTS contact_id uuid REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS deal_id uuid REFERENCES public.crm_deals(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS closed_at timestamptz;

-- Clients: monthly plan, renewal and health.
ALTER TABLE public.crm_companies
  ADD COLUMN IF NOT EXISTS source text,
  ADD COLUMN IF NOT EXISTS kra_pin text,
  ADD COLUMN IF NOT EXISTS plan text,
  ADD COLUMN IF NOT EXISTS plan_price numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS plan_status text NOT NULL DEFAULT 'None',
  ADD COLUMN IF NOT EXISTS plan_start date,
  ADD COLUMN IF NOT EXISTS renewal_date date,
  ADD COLUMN IF NOT EXISTS last_contact_at timestamptz,
  ADD COLUMN IF NOT EXISTS health_payment smallint CHECK (health_payment BETWEEN 0 AND 2),
  ADD COLUMN IF NOT EXISTS health_contact smallint CHECK (health_contact BETWEEN 0 AND 2),
  ADD COLUMN IF NOT EXISTS health_usage smallint CHECK (health_usage BETWEEN 0 AND 2),
  ADD COLUMN IF NOT EXISTS health_results smallint CHECK (health_results BETWEEN 0 AND 2),
  ADD COLUMN IF NOT EXISTS health_satisfaction smallint CHECK (health_satisfaction BETWEEN 0 AND 2);

ALTER TABLE public.crm_deals
  ADD COLUMN IF NOT EXISTS lead_id uuid REFERENCES public.crm_leads(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS lost_reason text,
  ADD COLUMN IF NOT EXISTS closed_at timestamptz;

ALTER TABLE public.crm_tasks
  ADD COLUMN IF NOT EXISTS project_id uuid REFERENCES public.crm_projects(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS completed_at timestamptz;

ALTER TABLE public.crm_activities
  ADD COLUMN IF NOT EXISTS project_id uuid REFERENCES public.crm_projects(id) ON DELETE CASCADE;

-- Projects: price, hours and costs give the real margin.
ALTER TABLE public.crm_projects
  ADD COLUMN IF NOT EXISTS price numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS estimated_hours numeric,
  ADD COLUMN IF NOT EXISTS actual_hours numeric,
  ADD COLUMN IF NOT EXISTS outside_cost numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS handed_over_on date,
  ADD COLUMN IF NOT EXISTS satisfaction smallint CHECK (satisfaction BETWEEN 0 AND 10),
  ADD COLUMN IF NOT EXISTS notes text;

ALTER TABLE public.crm_quotes
  ADD COLUMN IF NOT EXISTS lead_id uuid REFERENCES public.crm_leads(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS scope text,
  ADD COLUMN IF NOT EXISTS sent_on date,
  ADD COLUMN IF NOT EXISTS decided_on date;

ALTER TABLE public.crm_invoices
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'Project',
  ADD COLUMN IF NOT EXISTS issued_on date,
  ADD COLUMN IF NOT EXISTS tax_withheld numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS etims_number text,
  ADD COLUMN IF NOT EXISTS quote_id uuid REFERENCES public.crm_quotes(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS notes text;

-- Existing invoices were issued when they were created, not on the day of this migration.
UPDATE public.crm_invoices SET issued_on = created_at::date WHERE issued_on IS NULL;
ALTER TABLE public.crm_invoices ALTER COLUMN issued_on SET DEFAULT current_date;

-- Keep updated_at honest.
CREATE OR REPLACE FUNCTION public.crm_set_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['crm_companies','crm_contacts','crm_campaigns','crm_leads','crm_deals','crm_projects','crm_quotes','crm_invoices','crm_automations','crm_workflows'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS crm_set_updated_at ON public.%I', t);
    EXECUTE format('CREATE TRIGGER crm_set_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.crm_set_updated_at()', t);
  END LOOP;
END $$;

-- A payment changes its invoice's paid total by its own amount.
-- Adjusting by the difference keeps paid amounts typed in before this migration.
CREATE OR REPLACE FUNCTION public.crm_apply_payment() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    UPDATE public.crm_invoices SET paid = greatest(coalesce(paid, 0) - OLD.amount, 0) WHERE id = OLD.invoice_id;
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    UPDATE public.crm_invoices SET paid = coalesce(paid, 0) + NEW.amount WHERE id = NEW.invoice_id;
  END IF;
  RETURN NULL;
END $$;

DROP TRIGGER IF EXISTS crm_apply_payment ON public.crm_payments;
CREATE TRIGGER crm_apply_payment AFTER INSERT OR DELETE OR UPDATE OF amount, invoice_id ON public.crm_payments
FOR EACH ROW EXECUTE FUNCTION public.crm_apply_payment();

-- Invoice status follows the balance once money arrives. Draft and Cancelled stay as set.
CREATE OR REPLACE FUNCTION public.crm_invoice_status() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
DECLARE settled numeric := coalesce(NEW.paid, 0) + coalesce(NEW.tax_withheld, 0);
BEGIN
  IF coalesce(NEW.status, '') = 'Cancelled' THEN RETURN NEW; END IF;
  IF coalesce(NEW.amount, 0) > 0 AND settled >= NEW.amount THEN
    NEW.status := 'Paid';
  ELSIF coalesce(NEW.paid, 0) > 0 THEN
    NEW.status := 'Part Paid';
  ELSIF NEW.status IN ('Paid', 'Part Paid') THEN
    NEW.status := 'Sent';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS crm_invoice_status ON public.crm_invoices;
CREATE TRIGGER crm_invoice_status BEFORE INSERT OR UPDATE OF paid, amount, tax_withheld, status ON public.crm_invoices
FOR EACH ROW EXECUTE FUNCTION public.crm_invoice_status();

-- Lookups the dashboard makes on every load.
CREATE INDEX IF NOT EXISTS crm_leads_next_follow_up_idx ON public.crm_leads (next_follow_up);
CREATE INDEX IF NOT EXISTS crm_leads_status_idx ON public.crm_leads (status);
CREATE INDEX IF NOT EXISTS crm_contacts_company_idx ON public.crm_contacts (company_id);
CREATE INDEX IF NOT EXISTS crm_deals_company_idx ON public.crm_deals (company_id);
CREATE INDEX IF NOT EXISTS crm_tasks_due_idx ON public.crm_tasks (due_date) WHERE completed IS NOT TRUE;
CREATE INDEX IF NOT EXISTS crm_activities_lead_idx ON public.crm_activities (lead_id);
CREATE INDEX IF NOT EXISTS crm_activities_company_idx ON public.crm_activities (company_id);
CREATE INDEX IF NOT EXISTS crm_projects_company_idx ON public.crm_projects (company_id);
CREATE INDEX IF NOT EXISTS crm_invoices_company_idx ON public.crm_invoices (company_id);
CREATE INDEX IF NOT EXISTS crm_payments_invoice_idx ON public.crm_payments (invoice_id);
