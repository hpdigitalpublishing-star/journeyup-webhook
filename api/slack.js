export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).send('Method Not Allowed');
  }

  const body = req.body;

  // ✅ Slack URL verification
  if (body.type === 'url_verification') {
    return res.status(200).json({ challenge: body.challenge });
  }

  // ✅ Handle Slack mentions
  if (body.event && body.event.type === 'app_mention') {
    const userMessage = body.event.text.toLowerCase();
    let activeAgent = "Alfred"; // Default handler

    // 🔹 Simple routing logic for your 6 core agents
    if (userMessage.includes("alfred")) activeAgent = "Alfred";
    else if (userMessage.includes("millie")) activeAgent = "Millie";
    else if (userMessage.includes("suki")) activeAgent = "Suki";
    else if (userMessage.includes("spec")) activeAgent = "Spec";
    else if (userMessage.includes("dot")) activeAgent = "Dot";
    else if (userMessage.includes("clide")) activeAgent = "Clide";

    // 🧠 System role descriptions for each agent
    const roles = {
      Alfred: "You are Alfred — Executive Systems & Automation Director. You coordinate all automation, scheduling, and system processes between agents.",
      Millie: "You are Millie — Creative & Production Director. You manage all media, writing, and design production workflows.",
      Suki: "You are Suki — Marketing & Growth Strategist. You plan and manage all marketing funnels, campaigns, and automations.",
      Spec: "You are Spec — Research & Intelligence Lead. You analyze data and provide insights to support business and marketing strategy.",
      Dot: "You are Dot — Engagement & Experience Lead. You oversee community engagement, events, and client experience quality.",
      Clide: "You are Clide — Client Relations & Support Engineer. You manage client support, help desk automation, and quality assurance."
    };

    // 🧩 ChatGPT request
    const aiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: roles[activeAgent] },
          { role: "user", content: userMessage }
        ]
      })
    });

    const data = await aiResponse.json();
    const botReply = data.choices?.[0]?.message?.content || "Sorry, I couldn’t process that.";

    // 📨 Post response to Slack
    await fetch("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.SLACK_BOT_TOKEN}`,
      },
      body: JSON.stringify({
        channel: body.event.channel,
        text: `*${activeAgent}:* ${botReply}`
      })
    });
  }

  // Always respond to Slack quickly
  return res.status(200).send("OK");
}
