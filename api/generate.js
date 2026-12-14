export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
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
    console.error("OPENAI_API_KEY is not configured for this deployment.");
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
          "You are a professional brand strategist. Create original, specific and memorable branding. Return a JSON object that follows the requested schema. Do not use generic template phrases. Make the result distinctive to the business and its industry.",
        input: `Create a brand identity for this business.

Business name: ${business.trim()}
Industry: ${industry.trim()}

Create:
- brandName: a polished, distinctive brand name that retains or thoughtfully develops the supplied business identity.
- tagline: a memorable, concise tagline tailored to this business.
- description: a compelling two-sentence description explaining its value and audience.`,
        text: {
          format: {
            type: "json_schema",
            name: "brand_identity",
            strict: true,
            schema: {
              type: "object",
              properties: {
                brandName: { type: "string" },
                tagline: { type: "string" },
                description: { type: "string" }
              },
              required: ["brandName", "tagline", "description"],
              additionalProperties: false
            }
          }
        },
        max_output_tokens: 500
      })
    });

    const data = await response.json();

    if (!response.ok) {
      // Log the provider's diagnostic message, never the API key.
      console.error("OpenAI API error:", {
        status: response.status,
        message: data.error?.message || "Request failed"
      });
      return res.status(502).json({
        error: "The AI service could not complete your request. Please try again shortly."
      });
    }

    if (data.status !== "completed") {
      console.error("OpenAI response was not completed:", {
        status: data.status,
        details: data.incomplete_details || null
      });
      return res.status(502).json({
        error: "The AI response was incomplete. Please try again."
      });
    }

    const outputText = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("");

    if (!outputText) {
      console.error("OpenAI returned no output text.");
      return res.status(502).json({
        error: "The AI returned an empty response. Please try again."
      });
    }

    const result = JSON.parse(outputText);
    const fields = ["brandName", "tagline", "description"];

    if (!fields.every(field =>
      typeof result[field] === "string" && result[field].trim()
    )) {
      console.error("OpenAI returned an invalid brand identity structure.");
      return res.status(502).json({
        error: "The AI returned an incomplete brand identity. Please try again."
      });
    }

    return res.status(200).json({
      brandName: result.brandName.trim(),
      tagline: result.tagline.trim(),
      description: result.description.trim()
    });
  } catch (error) {
    console.error("Brand generation error:", error.message);
    return res.status(500).json({
      error: "Something went wrong while generating your brand. Please try again."
    });
  }
}
