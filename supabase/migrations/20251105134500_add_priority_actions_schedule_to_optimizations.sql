-- Add JSONB columns to store AI-provided priority actions and schedule
ALTER TABLE public.optimizations
ADD COLUMN IF NOT EXISTS priority_actions JSONB,
ADD COLUMN IF NOT EXISTS schedule JSONB;

-- No RLS changes needed; existing policies cover row visibility via farm ownership.
