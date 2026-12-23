/**
 * Most failure reports stored per monitored domain in one UTC day, whatever
 * arrival date they claim. The sender writes that date, so the cap per arrival
 * day alone does not bound them; this one leaves room to import old mail.
 */
export const FORENSIC_INTAKE_CAP_PER_DOMAIN = 5000
