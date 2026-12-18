alter table tasks add column due_on date;

-- One row per reminder sent, so the job can run as often as it likes and never sends the same one twice.
create table task_reminders (
  task_id uuid not null references tasks (id) on delete cascade,
  kind text not null,
  recipient_id uuid not null references users (id) on delete cascade,
  sent_at timestamptz not null default now(),
  primary key (task_id, kind)
);

create index on tasks (due_on) where due_on is not null and status <> 'done';
