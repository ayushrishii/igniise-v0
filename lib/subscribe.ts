export async function subscribeToButtondown(
  email: string,
  source: string
): Promise<void> {
  const res = await fetch("https://api.buttondown.email/v1/subscribers", {
    method: "POST",
    headers: {
      Authorization: `Token ${process.env.BUTTONDOWN_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, tags: [source] }),
  });
  if (!res.ok) throw new Error(`Buttondown error: ${res.status}`);
}
