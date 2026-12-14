
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const { business, industry } = req.body || {};

  if (
    typeof business !== "string" ||
    typeof industry !== "string" ||
    !business.trim() ||
    !industry.trim()
  ) {
    return res.status(400).json({
      error: "Please provide a business name and industry."
    });
  }

  if (business.length > 100 || industry.length > 100) {
    return res.status(400).json({
      error: "Please keep each field under 100 characters."
    });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({
      error: "The AI service is not configured yet."
    });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-6-luna",
        instructions:
          "You are a professional brand strategist. Create original, clear and memorable branding. Return valid JSON only, with exactly these string fields: brandName, tagline, description.",
        input: `Create a brand identity for this business:
Business name: ${business.trim()}
Industry: ${industry.trim()}

Return JSON with:
- brandName: a polished brand name
- tagline: a memorable short tagline
- description: a compelling two-sentence brand description`,
        text: {
          format: { type: "json_object" }
        },
        max_output_tokens: 400
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenAI API error:", data.error?.message || "Request failed");
      return res.status(502).json({
        error: "The AI service could not complete your request."
      });
    }

    const outputText = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("");

    const result = JSON.parse(outputText);

    return res.status(200).json(result);

  } catch (error) {
    console.error("Brand generation error:", error.message);
    return res.status(500).json({
      error: "Something went wrong while generating your brand."
    });
  }
}
