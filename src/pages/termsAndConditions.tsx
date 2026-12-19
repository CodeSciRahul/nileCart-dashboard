import {
  LegalDocumentPage,
  type LegalHighlight,
  type LegalSection,
} from "@/components/legal/LegalDocumentPage";

const HIGHLIGHTS: LegalHighlight[] = [
  {
    label: "Independent Sellers",
    value:
      "Sellers operate independent businesses and remain responsible for product authenticity and compliance.",
  },
  {
    label: "Fulfillment & Pricing",
    value:
      "Accurate inventory, lawful MRP/discounts, and timely dispatch & returns compliance.",
  },
  {
    label: "Settlements & Tax",
    value:
      "Earnings reconciled with disclosed commissions, taxes (GST/TCS/TDS), and payouts to verified bank accounts.",
  },
  {
    label: "Customer Data",
    value:
      "Customer details provided solely for order fulfillment, invoicing, and support.",
  },
];

const SECTIONS: LegalSection[] = [
  {
    id: "introduction",
    heading: "1. Introduction",
    paragraphs: [
      "These Seller Terms and Conditions constitute an agreement between NilesCart and any individual, merchant, manufacturer, distributor, retailer, or business entity registered to sell products through the NilesCart Platform.",
      "By registering as a seller, listing products, or accepting orders, you agree to comply with these Terms and applicable Platform policies.",
    ],
  },
  {
    id: "seller-eligibility",
    heading: "2. Seller Eligibility",
    paragraphs: ["To register as a seller, you must:"],
    bullets: [
      "Be legally capable of entering into a binding agreement and authorized to conduct the relevant business activities.",
      "Possess applicable licenses, registrations, and permits.",
      "Provide accurate business, taxation, and banking information.",
      "Be legally authorized to sell the listed products and comply with applicable laws and marketplace requirements.",
    ],
  },
  {
    id: "registration-verification",
    heading: "3. Seller Registration and Verification",
    paragraphs: [
      "NilesCart may verify submitted information and request additional documents where reasonably necessary. Seller approval may be withheld or withdrawn where information is fraudulent, invalid, or insufficient, and sellers must promptly update any changes to their business information. Sellers may be required to provide:",
    ],
    bullets: [
      "Individual or business name, authorized representative details, email address, and mobile number.",
      "Business and warehouse addresses, PAN details, GSTIN (where applicable), and government-issued business identifiers.",
      "Business registration documents, bank account details and IFSC code, identity and address verification documents, and brand authorization or distribution documents.",
    ],
  },
  {
    id: "relationship",
    heading: "4. Relationship Between NilesCart and Sellers",
    paragraphs: [
      "NilesCart provides technology and marketplace services that enable sellers to offer products to customers. Unless otherwise agreed in writing, sellers operate as independent businesses.",
      "This agreement does not establish an employment relationship, partnership, franchise, or joint venture between NilesCart and the seller. Any limited authorization granted to NilesCart to facilitate collections, logistics, or refunds is governed by applicable agreements and laws.",
    ],
  },
  {
    id: "account-security",
    heading: "5. Seller Account Security",
    paragraphs: [
      "Seller accounts must not be transferred or shared with unauthorized parties. Sellers are responsible for:",
    ],
    bullets: [
      "Maintaining secure login credentials and managing authorized staff access.",
      "Protecting seller dashboard information and reporting unauthorized activity.",
      "Keeping account and business information updated.",
    ],
  },
  {
    id: "product-listings",
    heading: "6. Product Listing Requirements",
    paragraphs: [
      "Sellers must ensure that all product claims and descriptions are truthful, lawful, and not misleading, and must provide complete and accurate product information including:",
    ],
    bullets: [
      "Product name, description, brand/manufacturer information, images, SKU/identifiers, and product category.",
      "Selling price, maximum retail price (where applicable), available inventory, size, color, dimensions, and specifications.",
      "Country of origin, manufacturer/packer/importer details, applicable taxation information, and expiry/best-before dates (where applicable).",
      "Warranty and guarantee information, return and exchange conditions, delivery/return shipping details, and mandatory safety warnings and certifications.",
    ],
  },
  {
    id: "prohibited-products",
    heading: "7. Prohibited and Restricted Products",
    paragraphs: [
      "Restricted categories may require prior approval and supporting documentation, and NilesCart may remove listings that violate applicable requirements. Sellers must not list prohibited products, including:",
    ],
    bullets: [
      "Counterfeit or unauthorized branded products, stolen goods, or products infringing intellectual property rights.",
      "Illegal drugs, controlled substances, unlawfully distributed medicines, and prohibited weapons or explosives.",
      "Unsafe or recalled products, expired or illegally imported goods, products containing unlawful or exploitative content, and products requiring licenses the seller does not possess.",
    ],
  },
  {
    id: "authenticity-quality",
    heading: "8. Product Authenticity and Quality",
    paragraphs: [
      "Sellers must provide proof of authenticity or sourcing when reasonably requested and ensure that products are:",
    ],
    bullets: [
      "Genuine, legally sourced, and safe for their intended use.",
      "Free from undisclosed defects and accurately represented.",
      "Properly packaged, labeled, and compliant with applicable quality and safety standards.",
    ],
  },
  {
    id: "pricing-promotions",
    heading: "9. Pricing and Promotions",
    paragraphs: [
      "Sellers are responsible for establishing lawful product prices. Participation in Platform promotions may be governed by separate commercial terms, and sellers must provide accurate historical pricing information where required to support lawful discount disclosures. Sellers must not:",
    ],
    bullets: [
      "Charge prices exceeding applicable maximum retail prices.",
      "Publish misleading discounts or artificially inflate prices to create deceptive promotional offers.",
      "Engage in unlawful price manipulation or impose undisclosed charges.",
    ],
  },
  {
    id: "inventory-management",
    heading: "10. Inventory Management",
    paragraphs: [
      "Sellers must maintain accurate inventory records and promptly update stock availability. Sellers are responsible for preventing avoidable order cancellations caused by inaccurate inventory information.",
      "Repeated inventory inaccuracies may result in corrective measures under disclosed seller performance policies.",
    ],
  },
  {
    id: "order-fulfillment",
    heading: "11. Order Acceptance and Fulfillment",
    paragraphs: [
      "Sellers must not manipulate orders or create artificial transactions. Sellers must:",
    ],
    bullets: [
      "Review incoming orders promptly and fulfill accepted orders within applicable timelines.",
      "Supply the exact products ordered, package products securely, and provide required invoices.",
      "Update order and shipment status and cooperate with delivery and customer support processes.",
    ],
  },
  {
    id: "shipping-logistics",
    heading: "12. Shipping and Logistics",
    paragraphs: [
      "Orders may be fulfilled through NilesCart-supported logistics services, approved delivery partners, or seller-managed shipping, depending on the applicable arrangement.",
      "Sellers are responsible for complying with agreed dispatch timelines, packaging requirements, and shipping documentation. Responsibility for shipping charges, delivery failures, return-to-origin shipments, and transit losses is determined by applicable commercial and logistics terms and relevant law.",
    ],
  },
  {
    id: "platform-fees",
    heading: "13. Platform Fees and Commissions",
    paragraphs: [
      "Applicable fees and calculation methods are communicated through the seller dashboard or a separate commercial agreement before they apply, and changes are communicated with appropriate notice. Applicable taxes may be charged on Platform services. Fees may include:",
    ],
    bullets: [
      "Sales commissions and transaction or collection fees.",
      "Logistics, packaging, or fulfillment charges.",
      "Subscription fees, optional advertising fees, and other lawfully disclosed service charges.",
    ],
  },
  {
    id: "payments-settlements",
    heading: "14. Payments and Seller Settlements",
    paragraphs: [
      "Seller earnings are calculated based on completed transactions and the applicable commercial arrangement, and transferred to the seller's verified bank account according to the applicable settlement schedule.",
      "NilesCart may temporarily withhold disputed or reasonably identified high-risk amounts for fraud investigations, chargebacks, or legal compliance, provided such withholding is proportionate, documented, and subject to applicable law and dispute resolution procedures. Settlement adjustments may include:",
    ],
    bullets: [
      "Platform commissions, fees, and applicable taxes or statutory deductions.",
      "Shipping and fulfillment charges, approved refunds and returns, chargebacks, and documented promotional contributions.",
    ],
  },
  {
    id: "taxation-compliance",
    heading: "15. Taxation and Statutory Compliance",
    paragraphs: [
      "NilesCart may collect or deduct applicable taxes, including TCS or TDS, where required by law, and sellers must cooperate with lawful taxation and compliance requirements. Sellers are responsible for:",
    ],
    bullets: [
      "GST registration where legally required, accurate tax invoices, and correct HSN or SAC classification.",
      "Tax reporting, payment obligations, and maintaining legally required business records.",
    ],
  },
  {
    id: "returns-refunds",
    heading: "16. Returns, Refunds and Replacements",
    paragraphs: [
      "Sellers must comply with applicable consumer protection laws and disclosed product return policies, must not refuse lawful return, refund, or replacement requests, and must cooperate in resolving claims involving defective, damaged, incorrect, counterfeit, missing, or materially misdescribed items or qualifying delivery failures.",
      "Eligible return-related costs and adjustments are allocated according to the reason for return, applicable law, and disclosed commercial terms.",
    ],
  },
  {
    id: "customer-service",
    heading: "17. Customer Service and Grievances",
    paragraphs: [
      "Sellers must respond to order-related inquiries, cooperate with NilesCart in resolving customer complaints, appoint a grievance officer where required, comply with applicable complaint acknowledgment and resolution timelines, and provide accurate contact and business information.",
      "Communication with customers must remain professional, lawful, and relevant to the transaction.",
    ],
  },
  {
    id: "customer-data-protection",
    heading: "18. Customer Information and Data Protection",
    paragraphs: [
      "Sellers may receive limited customer information necessary to fulfill orders, arrange deliveries, issue invoices, and resolve customer complaints. Sellers must implement reasonable data security measures and promptly notify NilesCart of suspected unauthorized access or breaches. Sellers must not:",
    ],
    bullets: [
      "Sell or unlawfully disclose customer information, or share it with unauthorized third parties.",
      "Use customer information for unrelated marketing, add customers to unauthorized marketing databases, or contact customers for unrelated commercial purposes.",
      "Retain customer information longer than lawfully necessary.",
    ],
  },
  {
    id: "ratings-performance",
    heading: "19. Seller Ratings and Performance",
    paragraphs: [
      "Seller performance measures are applied in accordance with disclosed policies and applicable laws. Sellers must not manipulate ratings, submit fake reviews, or offer prohibited incentives for misleading feedback. Evaluation factors may include:",
    ],
    bullets: [
      "Order fulfillment, dispatch reliability, cancellation rates, and return rates.",
      "Product quality, customer feedback, complaint resolution, and policy compliance.",
    ],
  },
  {
    id: "ranking-sponsored",
    heading: "20. Product Ranking and Sponsored Listings",
    paragraphs: [
      "Product visibility may be influenced by search relevance, availability, pricing, customer feedback, delivery performance, and seller reliability.",
      "NilesCart publishes applicable main ranking parameters and their relative importance as required by law, identifies paid advertisements and sponsored listings appropriately, and discloses any differentiated seller treatment as legally required.",
    ],
  },
  {
    id: "intellectual-property",
    heading: "21. Intellectual Property Rights",
    paragraphs: [
      "Sellers represent that they own or possess necessary rights to use product images, descriptions, trademarks, branding, and other submitted content. Sellers retain ownership of their original intellectual property.",
      "By uploading content, sellers grant NilesCart a non-exclusive, royalty-free license to display, reproduce, adapt, and distribute that content for marketplace operations and promotion of the listed products. NilesCart may remove content that infringes third-party rights.",
    ],
  },
  {
    id: "fraud-prohibited-conduct",
    heading: "22. Fraud Prevention and Prohibited Conduct",
    paragraphs: [
      "NilesCart may investigate suspected violations and take proportionate corrective action. Sellers must not engage in:",
    ],
    bullets: [
      "Fake orders, artificial transactions, counterfeit product distribution, or payment manipulation.",
      "Coupon or promotional abuse, false invoicing, review manipulation, or unauthorized access to customer information.",
      "Circumvention of legitimate Platform fees or illegal business activities.",
    ],
  },
  {
    id: "safety-recalls",
    heading: "23. Product Safety and Recalls",
    paragraphs: [
      "Sellers must immediately notify NilesCart of unsafe, defective, recalled, or unlawfully distributed products and cooperate with product withdrawals, customer notifications, regulatory investigations, and lawful recall procedures.",
      "Responsibility for recall-related costs is determined according to applicable law and contractual obligations.",
    ],
  },
  {
    id: "suspension-termination",
    heading: "24. Suspension and Termination",
    paragraphs: [
      "Where appropriate, sellers receive notice of the reason and available review or appeal procedures. Termination does not remove existing obligations relating to pending orders, refunds, customer complaints, taxes, or lawful settlements. NilesCart may restrict, suspend, or terminate seller accounts or listings for legitimate reasons including:",
    ],
    bullets: [
      "Material policy violations, fraud or counterfeit activities, or failure to comply with legal requirements.",
      "Serious or repeated fulfillment failures, product safety risks, or unauthorized use of customer information.",
    ],
  },
  {
    id: "indemnification",
    heading: "25. Indemnification",
    paragraphs: [
      "To the extent permitted by applicable law, sellers agree to indemnify NilesCart against third-party claims, reasonable costs, and losses arising from the seller's unlawful conduct, contractual breaches, intellectual property infringement, or defective products for which the seller is responsible.",
      "This provision does not transfer liability arising from NilesCart's own unlawful acts or responsibilities to the seller.",
    ],
  },
  {
    id: "limitation-of-liability",
    heading: "26. Limitation of Liability",
    paragraphs: [
      "Each party's liability is determined in accordance with applicable law and the relevant commercial agreement. Nothing in these Terms excludes liability that cannot lawfully be excluded or restricted.",
    ],
  },
  {
    id: "confidentiality",
    heading: "27. Confidentiality",
    paragraphs: [
      "Confidential information may only be used for authorized business purposes. Sellers must protect confidential business information received through the Platform, including:",
    ],
    bullets: [
      "Non-public commercial information, internal policies, technical information, and financial reports.",
      "Customer records and seller dashboard credentials.",
    ],
  },
  {
    id: "governing-law",
    heading: "28. Governing Law and Dispute Resolution",
    paragraphs: [
      "These Terms are governed by the laws of India. The parties will first attempt to resolve disputes through available seller support and grievance channels; unresolved disputes may be referred to competent courts or other dispute resolution mechanisms permitted by law.",
    ],
  },
  {
    id: "changes",
    heading: "29. Changes to Seller Terms",
    paragraphs: [
      "NilesCart may amend these Terms to reflect changes in business operations, commercial arrangements, or legal requirements. Material changes are communicated to sellers with appropriate notice and do not unlawfully remove existing contractual or statutory rights.",
    ],
  },
  {
    id: "seller-support",
    heading: "30. Seller Support",
    paragraphs: [
      "By registering as a seller and accepting these Terms, you agree to comply with the NilesCart Seller Terms and Conditions and applicable marketplace policies. For support or grievances, reach out via:",
    ],
    details: [
      { label: "Platform", value: "NilesCart" },
      {
        label: "Storefront Website",
        value: "https://beta.nilescart.com",
        href: "https://beta.nilescart.com",
      },
      {
        label: "Seller Support & Grievance Email",
        value: "support@nilescart.com",
        href: "mailto:support@nilescart.com",
      },
      {
        label: "Contact Number",
        value: "1800-123-4567",
        href: "tel:18001234567",
      },
      { label: "Registered Location", value: "Mumbai, Maharashtra, India" },
    ],
  },
];

export default function TermsAndConditions() {
  return (
    <LegalDocumentPage
      kind="terms"
      documentTitle="Seller Terms & Conditions"
      eyebrow="Seller Legal & Compliance"
      title="Seller Terms & Conditions"
      subtitle="Commercial rules, listing standards, order fulfillment obligations, settlements, taxation, and compliance terms for selling on NilesCart."
      effectiveDate="December 15, 2026"
      highlights={HIGHLIGHTS}
      sections={SECTIONS}
      siblingLink={{
        label: "Seller Privacy Policy",
        to: "/privacy-policy",
      }}
    />
  );
}
