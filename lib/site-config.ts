/**
 * Public business details shown on the About, Contact and policy pages.
 *
 * Payment gateways such as Razorpay check these pages before approving a
 * business, so set the real values as environment variables in Vercel:
 *   NEXT_PUBLIC_BUSINESS_NAME     legal name of the business
 *   NEXT_PUBLIC_SUPPORT_EMAIL     support email address
 *   NEXT_PUBLIC_SUPPORT_PHONE     support phone or WhatsApp number
 *   NEXT_PUBLIC_BUSINESS_ADDRESS  registered business address
 *   NEXT_PUBLIC_GRIEVANCE_OFFICER name of the grievance officer
 *   NEXT_PUBLIC_JURISDICTION_CITY city whose courts handle disputes
 *
 * Until they are set, the pages show a clearly marked placeholder.
 */
const placeholder = (label: string) => `[${label} not added yet]`;

export const siteConfig = {
    brand: "StoreFleet",
    businessName: process.env.NEXT_PUBLIC_BUSINESS_NAME || placeholder("Business name"),
    supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || placeholder("Support email"),
    supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || placeholder("Support phone"),
    address: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS || placeholder("Business address"),
    jurisdictionCity: process.env.NEXT_PUBLIC_JURISDICTION_CITY || placeholder("City"),
    grievanceOfficer: process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER || placeholder("Grievance officer name"),
    // Shown at the top of each policy page.
    policiesUpdated: "1 January 2027",
};
