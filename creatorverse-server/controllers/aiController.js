import OpenAI from "openai";

let client = null;

function getClient() {
  if (!client) {
    if (!process.env.MISTRAL_API_KEY) {
      throw new Error("MISTRAL_API_KEY is missing from environment variables");
    }
    client = new OpenAI({
      apiKey: process.env.MISTRAL_API_KEY,
      baseURL: "https://api.mistral.ai/v1",
    });
  }
  return client;
}

export const generateAI = async (req, res) => {
  try {
    const { type, prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        message: "Prompt required",
      });
    }

    let instruction = "";

    switch (type) {
      case "caption":
        instruction =
          "Create a creative social media caption with emojis.";
        break;

      case "hashtags":
        instruction =
          "Generate 20 trending hashtags related to this content.";
        break;

      case "script":
        instruction =
          "Write a professional short video script.";
        break;

      case "ideas":
        instruction =
          "Generate 10 creative content ideas.";
        break;

      default:
        instruction =
          "Answer the user's request.";
    }

    const result = await getClient().chat.completions.create({
      model: "mistral-small-latest",
      messages: [
        { role: "user", content: `${instruction}\n\n${prompt}` }
      ],
    });

    const response = result.choices[0].message.content;

    res.json({
      result: response,
    });

  } catch (error) {

    console.log("AI ERROR:", error);

    res.status(500).json({
      message: "AI generation failed",
    });

  }
};

export const generateImage = async (req, res) => {
  try {
    const { prompt, style, width, height } = req.body;

    if (!prompt) {
      return res.status(400).json({ message: "Prompt required" });
    }

    let styledPrompt = prompt;
    if (style && style !== "none") {
      styledPrompt = `${prompt}, ${style} style`;
    }

    const encoded = encodeURIComponent(styledPrompt);
    const w = width || 1024;
    const h = height || 1024;
    const imageUrl = `https://image.pollinations.ai/prompt/${encoded}?width=${w}&height=${h}&nologo=true&seed=${Date.now()}`;

    res.json({ imageUrl, prompt: styledPrompt });
  } catch (error) {
    console.log("IMAGE GEN ERROR:", error);
    res.status(500).json({ message: "Image generation failed" });
  }
};
