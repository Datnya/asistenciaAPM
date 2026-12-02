alter table public.period_invoices
  add column payment_status text not null default 'unconfirmed',
  add column paid_on date,
  add constraint invoice_payment_valid check (
    (payment_status in ('pending','unconfirmed') and paid_on is null)
    or (payment_status='paid' and paid_on is not null)
  );
alter table public.period_invoices alter column payment_status set default 'pending';
grant update(payment_status,paid_on) on public.period_invoices to service_role;

create table public.consultant_pay_rates (
  consultant_user_id uuid not null references public.profiles(user_id) on delete cascade,
  effective_from date not null,
  rate numeric(10,2) not null check(rate>0),
  primary key(consultant_user_id,effective_from)
);
alter table public.consultant_pay_rates enable row level security;
revoke all on public.consultant_pay_rates from public, anon, authenticated;
grant select on public.consultant_pay_rates to authenticated;
grant select,insert,update on public.consultant_pay_rates to service_role;
create policy consultant_reads_own_rates on public.consultant_pay_rates
  for select to authenticated using (consultant_user_id=(select auth.uid()) and (select private.current_user_is_active()));

create view public.period_earnings with (security_invoker=true) as
select p.id, p.consultant_user_id,p.start_date,
  round(coalesce(sum(s.declared_minutes*r.rate),0)/60,2) earned,
  coalesce(sum(s.declared_minutes) filter(where r.rate is null),0) missing_minutes
from public.report_periods p
left join public.attendance_sessions s on s.consultant_user_id=p.consultant_user_id
  and s.work_date between p.start_date and p.end_date and s.status='closed'
left join lateral (
  select rate from public.consultant_pay_rates
  where consultant_user_id=p.consultant_user_id and effective_from<=s.work_date
  order by effective_from desc limit 1
) r on true
group by p.id,p.consultant_user_id,p.start_date;
revoke all on public.period_earnings from public,anon,authenticated;
grant select on public.period_earnings to authenticated,service_role;
