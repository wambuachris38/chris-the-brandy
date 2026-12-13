
/* =====================================
   CHRIS THE BRANDY
   Branding Engine
===================================== */

function generateBrandName(business, industry) {
    const name = business.trim();
    const sector = industry.trim();

    if (!name || !sector) {
        return "Please enter your business name and industry.";
    }

    return `${name} ${sector} Studio`;
}

function generateTagline(business) {
    const name = business.trim();

    if (!name) {
        return "Please enter your business name.";
    }

    const taglines = [
        `Think Bold. Think ${name}.`,
        `${name}: Built to Inspire.`,
        `Your Vision. Our Creativity.`,
        `Stand Out. Stay Memorable.`,
        `Building Tomorrow's Brands Today.`
    ];

    return taglines[Math.floor(Math.random() * taglines.length)];
}

function generateBrandDescription(business, industry) {
    return `${business} is a creative ${industry} brand focused on delivering value, innovation and memorable customer experiences.`;
}
