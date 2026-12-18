// A placeholder like sign-in: the demo prints mail instead of sending it.
export async function sendMail(to: string, subject: string, body: string): Promise<void> {
  console.log(`mail to ${to}: ${subject}\n${body}`);
}
