export default async function handler(req, res) {
  // Handle Slack URL verification
  if (req.method === 'POST' && req.body?.type === 'url_verification') {
    return res.status(200).json({ challenge: req.body.challenge });
  }

  // Handle Slack event payloads
  if (req.method === 'POST') {
    console.log("Slack event received:", req.body);
    return res.status(200).send('Event received');
  }

  // Reject any other HTTP methods
  return res.status(405).send('Method Not Allowed');
}
