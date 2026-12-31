-- IA para todas as contas, novas e atuais. `none` continua servindo para tirar o acesso de alguém.
alter table public.profile alter column ai_access set default 'paid';
update public.profile set ai_access = 'paid' where ai_access = 'none';
