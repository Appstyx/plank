-- Who started each project, so its creator can archive it. Projects from before this have no creator: only owners archive those.
alter table projects add column created_by uuid references users (id) on delete set null;
