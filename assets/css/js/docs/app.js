
/* =====================================
   CHRIS THE BRANDY
   Application Controller
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const generateButton = document.getElementById("generateBtn");

    generateButton.addEventListener("click", function () {

        const business = document
            .getElementById("businessName").value.trim();

        const industry = document
            .getElementById("industry").value.trim();

        if (!business || !industry) {
            alert("Please enter your business name and industry.");
            return;
        }

        const brandName = generateBrandName(business, industry);

        const tagline = generateTagline(business);

        const description = generateBrandDescription(
            business,
            industry
        );

        document.getElementById("brandName").textContent = brandName;

        document.getElementById("tagline").textContent = tagline;

        document.getElementById("description").textContent = description;

    });

});
