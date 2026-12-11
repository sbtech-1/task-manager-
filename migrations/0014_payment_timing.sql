ALTER TABLE crm_payments ADD COLUMN advance_payment INTEGER CHECK (advance_payment IN (0, 1));

UPDATE crm_payments AS payment
SET advance_payment = 1
WHERE EXISTS (
  SELECT 1 FROM crm_service_activations a
  WHERE a.client_id = payment.client_id AND a.service = payment.service AND a.invoice_id IS NOT NULL
    AND (payment.paid_on < date(a.activated_at, '+05:30') OR EXISTS (
      SELECT 1 FROM crm_invoices i WHERE i.id = a.invoice_id AND i.payment_id = payment.id
    ))
);
