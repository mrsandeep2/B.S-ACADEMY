
ALTER TABLE public.fee_payments ADD COLUMN IF NOT EXISTS payment_month text;

-- Enable realtime for fee_payments
ALTER PUBLICATION supabase_realtime ADD TABLE public.fee_payments;
