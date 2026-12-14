

document.addEventListener("DOMContentLoaded", () => {
  const businessInput = document.getElementById("businessName");
  const industryInput = document.getElementById("industry");
  const generateBtn = document.getElementById("generateBtn");

  const brandNameOutput = document.getElementById("brandName");
  const taglineOutput = document.getElementById("tagline");
  const descriptionOutput = document.getElementById("description");

  generateBtn.addEventListener("click", async () => {
    const business = businessInput.value.trim();
    const industry = industryInput.value.trim();

    if (!business || !industry) {
      alert("Please enter your business name and industry.");
      return;
    }

    generateBtn.disabled = true;
    generateBtn.textContent = "Generating...";

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ business, industry })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Brand generation failed.");
      }

      brandNameOutput.textContent = result.brandName;
      taglineOutput.textContent = result.tagline;
      descriptionOutput.textContent = result.description;

    } catch (error) {
      alert(error.message);
    } finally {
      generateBtn.disabled = false;
      generateBtn.textContent = "Generate Brand";
    }
  });
});
