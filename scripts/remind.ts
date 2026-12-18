// Sends the task reminders due today. Run it once a day or more often; each reminder goes out once.
import pg from "pg";
import { reminderRecipient, remindersDue, reminderText } from "../lib/reminders.ts";
import { sendMail } from "../lib/mail.ts";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const today = new Date().toISOString().slice(0, 10);
const { rows } = await client.query<{ id: string; title: string; status: string; due_on: string; assignee_id: string | null; created_by: string }>(
  `select id, title, status, to_char(due_on, 'YYYY-MM-DD') as due_on, assignee_id, created_by from tasks
   where due_on is not null and status <> 'done' and due_on between $1::date - 7 and $1::date + 1`,
  [today],
);
for (const task of rows) {
  for (const kind of remindersDue(task, today)) {
    const recipient = reminderRecipient(task);
    const claimed = await client.query(
      "insert into task_reminders (task_id, kind, recipient_id) values ($1, $2, $3) on conflict do nothing returning task_id",
      [task.id, kind, recipient],
    );
    if (!claimed.rowCount) continue;
    const { rows: [user] } = await client.query<{ email: string }>("select email from users where id = $1", [recipient]);
    await sendMail(user.email, reminderText(kind, task.title), "Open it in Plank to update it or move it to Done.");
  }
}
await client.end();
