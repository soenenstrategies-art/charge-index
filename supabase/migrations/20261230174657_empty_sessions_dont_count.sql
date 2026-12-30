-- A Charge Index nobody ever logged an hour in doesn't use up the client's one.
--
-- Why: on 2026-12-13 a real person signed up, created a 7-day session, looked
-- around and logged nothing. Her tracking week then expired under the 24-hour
-- entry window, so the session can never be filled in — and because the
-- one-session rule counts the row rather than the tracking, she was locked out
-- of ever doing it properly without Jen granting her another by hand.
--
-- People look before they commit. Looking should not cost them their one go.
--
-- The rule now counts only sessions that have at least one logged hour.
-- Everything else is untouched: coaches and admins still bypass the limit,
-- corporate rounds still have their own branch, and grants and completed
-- basic_peak_plan purchases still each add one.
--
-- Known trade-off, accepted deliberately: a client could create any number of
-- empty sessions, since none of them count. That is clutter on Jen's roster,
-- not a way to reach anything they haven't paid for — a Peak Plan still needs
-- a purchase, and a result still needs MIN_HOURS_FOR_RESULT logged hours. The
-- alternative rules that close it are all materially more complex, and /setup
-- already lists an in-progress session with a resume link rather than
-- encouraging a second.

create or replace function public.can_start_session()
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $function$
  select public.is_coach()
    or (
      -- A round they haven't tracked for yet.
      public.active_round() is not null
      and not exists (
        select 1 from public.tracking_sessions
        where client_id = auth.uid() and round_id = public.active_round()
      )
    )
    or (
      (
        select count(*) from public.tracking_sessions ts
        where ts.client_id = auth.uid()
          and ts.round_id is null
          -- The change: a session with no logged hours doesn't count.
          and exists (
            select 1 from public.daily_entries de where de.session_id = ts.id
          )
      )
      < 1
        + (select count(*) from public.session_grants where client_id = auth.uid())
        + (
          select count(*) from public.purchases
          where client_id = auth.uid()
            and product = 'basic_peak_plan'
            and status = 'completed'
        )
    )
$function$;
