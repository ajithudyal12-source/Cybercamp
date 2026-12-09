-- CyberCamp Stage 4/5 Migration: Allow 'qr' and 'email' input types in scans table
alter table public.scans
  drop constraint if exists scans_input_type_check;

alter table public.scans
  add constraint scans_input_type_check
  check (input_type in ('text', 'url', 'app', 'qr', 'email'));
