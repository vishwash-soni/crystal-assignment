create table if not exists reviews (
  id bigint generated always as identity primary key,
  employee_id text not null,
  month text not null,
  output_quality int not null check (output_quality between 1 and 5),
  attendance int not null check (attendance between 1 and 5),
  teamwork int not null check (teamwork between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  unique (employee_id, month)
);
-- Prototype only: the app has no real auth, so the publishable key can read and write.
alter table reviews enable row level security;
create policy "read" on reviews for select to anon using (true);
create policy "insert" on reviews for insert to anon with check (true);
create policy "update" on reviews for update to anon using (true) with check (true);
