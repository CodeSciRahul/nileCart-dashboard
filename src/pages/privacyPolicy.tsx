import {
  LegalDocumentPage,
  type LegalHighlight,
  type LegalSection,
} from "@/components/legal/LegalDocumentPage";

const HIGHLIGHTS: LegalHighlight[] = [
  {
    label: "Seller & KYC Data",
    value:
      "Business details, PAN/GSTIN, verification documents, and pickup addresses.",
  },
  {
    label: "Settlement Security",
    value:
      "Restricted access to bank account details, IFSC, and payout reconciliation records.",
  },
  {
    label: "Customer Data Rules",
    value:
      "Order and delivery details may be used strictly for fulfillment and support.",
  },
  {
    label: "Seller Controls",
    value:
      "Update profile details, manage communications, or request account closure.",
  },
];

const SECTIONS: LegalSection[] = [
  {
    id: "introduction",
    heading: "1. Introduction",
    paragraphs: [
      "NilesCart is committed to protecting the personal and business information of sellers, merchants, vendors, manufacturers, and authorized representatives using its marketplace services.",
      "This Privacy Policy explains how seller information is collected, used, processed, stored, disclosed, and protected across the NilesCart Seller & Marketplace Dashboard.",
    ],
  },
  {
    id: "information-we-collect",
    heading: "2. Information We Collect",
    subsections: [
      {
        subheading: "2.1 Personal Information",
        bullets: [
          "Full name.",
          "Email address.",
          "Mobile number.",
          "Contact address.",
          "Authorized representative information.",
          "Identity verification information, where required.",
        ],
      },
      {
        subheading: "2.2 Business Information",
        bullets: [
          "Registered business name and trade or store name.",
          "Business registration details and ownership information, where necessary.",
          "Registered office address, warehouse addresses, and pickup addresses.",
          "Business website, product categories, and applicable licenses and certifications.",
        ],
      },
      {
        subheading: "2.3 Taxation and Verification Information",
        paragraphs: [
          "Government-issued identification documents are only collected where legally permitted and reasonably necessary.",
        ],
        bullets: [
          "PAN details and GSTIN, where applicable.",
          "Applicable business registration identifiers and tax registration information.",
          "Identity verification documents, address verification documents, and brand authorization documents.",
        ],
      },
      {
        subheading: "2.4 Banking and Financial Information",
        bullets: [
          "Account holder name, bank name, bank account number, and IFSC code.",
          "Bank verification documents and settlement information.",
          "Transaction records, commission and fee records, and refund and chargeback information.",
        ],
      },
      {
        subheading: "2.5 Product and Commercial Information",
        bullets: [
          "Product listings, images, descriptions, pricing information, and inventory records.",
          "Sales reports, order fulfillment history, promotional activities, and seller ratings and performance information.",
        ],
      },
      {
        subheading: "2.6 Technical and Usage Information",
        bullets: [
          "IP address, device information, operating system, and browser information.",
          "Login activity, seller dashboard interactions, application usage information, and security and diagnostic logs.",
        ],
      },
      {
        subheading: "2.7 Communication Information",
        bullets: [
          "Seller support communications, complaints, feedback, dispute-related records, and business correspondence.",
        ],
      },
    ],
  },
  {
    id: "how-we-collect",
    heading: "3. How We Collect Information",
    paragraphs: ["Seller information may be collected through:"],
    bullets: [
      "Seller registration forms and account verification procedures.",
      "Seller dashboard activities and product listing submissions.",
      "Order and payment transactions and customer support interactions.",
      "Authorized third-party verification services and publicly accessible business records, where lawful.",
    ],
  },
  {
    id: "how-we-use",
    heading: "4. How We Use Seller Information",
    paragraphs: [
      "Processing is limited to disclosed and lawful purposes, with consent obtained where required. Seller information may be processed to:",
    ],
    bullets: [
      "Register and verify seller accounts, establish business relationships, and verify identity and business information.",
      "Process product listings, manage inventory and orders, and facilitate shipping and logistics.",
      "Calculate commissions and service fees, process seller settlements, and manage returns and refunds.",
      "Generate business reports, monitor seller performance, and comply with taxation requirements.",
      "Detect fraudulent or unlawful activities, resolve customer and seller disputes, improve marketplace services, communicate updates, and comply with legal obligations.",
    ],
  },
  {
    id: "publicly-displayed",
    heading: "5. Publicly Displayed Seller Information",
    paragraphs: [
      "Certain seller information may be displayed to customers where necessary for transparency, product discovery, and legal compliance. Private bank account details and confidential verification documents are not displayed publicly.",
    ],
    bullets: [
      "Seller or store name.",
      "Business information and required contact details.",
      "Product listings, seller ratings, and reviews.",
      "Return and warranty information.",
      "Required business registration information and other legally mandated seller disclosures.",
    ],
  },
  {
    id: "sharing",
    heading: "6. Sharing Seller Information",
    paragraphs: [
      "Information is shared subject to appropriate legal and confidentiality safeguards with:",
    ],
    subsections: [
      {
        subheading: "Customers",
        paragraphs: [
          "Information required for product purchases, invoices, seller identification, customer assistance, and lawful grievance resolution.",
        ],
      },
      {
        subheading: "Payment Service Providers and Banks",
        paragraphs: [
          "Information necessary for transaction processing, account verification, settlements, refunds, and financial compliance.",
        ],
      },
      {
        subheading: "Logistics Partners",
        paragraphs: [
          "Pickup addresses, contact information, shipment details, and other information required for order fulfillment.",
        ],
      },
      {
        subheading: "Verification & Technology Service Providers",
        paragraphs: [
          "Information necessary to verify seller identity, business registration, banking or tax details, as well as cloud hosting, analytics, technical infrastructure, communication, and cybersecurity services.",
        ],
      },
      {
        subheading: "Government Authorities & Professional Advisers",
        paragraphs: [
          "Information required under applicable laws, tax regulations, court orders, lawful regulatory requests, and authorized legal, accounting, auditing, and compliance professionals.",
        ],
      },
    ],
  },
  {
    id: "banking-protection",
    heading: "7. Banking and Financial Data Protection",
    paragraphs: [
      "NilesCart restricts access to financial information to authorized personnel and service providers with a legitimate operational or legal need. Sellers should notify NilesCart immediately if they suspect unauthorized changes to their settlement accounts.",
    ],
    bullets: [
      "Account verification and payment processing.",
      "Seller settlements and fee calculations.",
      "Tax compliance and fraud prevention.",
    ],
  },
  {
    id: "customer-info-to-sellers",
    heading: "8. Customer Information Available to Sellers",
    paragraphs: [
      "Sellers may receive limited customer information through their seller accounts for legitimate transaction-related activities, including customer name, delivery address, relevant contact information, order details, invoice-related information, and return or complaint information.",
      "Sellers must protect this information, use it only for authorized fulfillment and support purposes, and remain independently responsible for their own compliance with applicable data protection laws.",
    ],
  },
  {
    id: "cookies-tracking",
    heading: "9. Cookies and Dashboard Tracking",
    paragraphs: [
      "Non-essential tracking is subject to applicable consent requirements. NilesCart may use cookies and similar technologies to:",
    ],
    bullets: [
      "Authenticate seller accounts and maintain login sessions.",
      "Remember dashboard preferences and analyze dashboard usage.",
      "Improve performance, monitor suspicious activities, and protect seller accounts.",
    ],
  },
  {
    id: "analytics-automated",
    heading: "10. Seller Analytics and Automated Processing",
    paragraphs: [
      "NilesCart may analyze seller information to generate reports, detect fraud, evaluate marketplace performance, and improve its services.",
      "Automated systems may assist with product ranking, security monitoring, and identifying policy violations. Where required by law or applicable policies, sellers may request review of decisions affecting their accounts through designated support channels.",
    ],
  },
  {
    id: "data-security",
    heading: "11. Data Security",
    paragraphs: [
      "Although reasonable precautions are taken, no digital system can guarantee absolute security. Sellers must maintain secure account credentials and report suspected security incidents.",
    ],
    bullets: [
      "Access controls and restricted access to sensitive records.",
      "Secure authentication and secure data transmission.",
      "Appropriate encryption and continuous security monitoring.",
    ],
  },
  {
    id: "data-retention",
    heading: "12. Data Retention",
    paragraphs: [
      "Certain information may be retained following account closure where legally required or otherwise lawfully necessary. Information no longer required is securely deleted or anonymized. Seller information may be retained for as long as reasonably necessary to:",
    ],
    bullets: [
      "Maintain active seller accounts and process orders and settlements.",
      "Comply with taxation and financial record requirements.",
      "Resolve disputes, prevent fraud, fulfill contractual obligations, and comply with legal requirements.",
    ],
  },
  {
    id: "seller-rights",
    heading: "13. Seller Privacy Rights",
    paragraphs: [
      "Subject to applicable laws, individual sellers and authorized representatives may exercise the following rights (subject to appropriate identity verification):",
    ],
    bullets: [
      "Request information about the processing of personal data.",
      "Correct inaccurate information and update personal and business details.",
      "Request deletion of eligible personal information and withdraw applicable consent.",
      "Manage promotional communications, raise privacy-related grievances, and exercise other statutory data protection rights.",
    ],
  },
  {
    id: "account-closure",
    heading: "14. Seller Account Closure",
    paragraphs: [
      "Sellers may request account closure through the seller dashboard or seller support. Account closure is subject to the completion of pending customer orders, outstanding returns and refunds, payment settlements, dispute resolution, and existing legal obligations.",
      "Legally required information may continue to be retained following account closure.",
    ],
  },
  {
    id: "communications",
    heading: "15. Business and Promotional Communications",
    paragraphs: [
      "NilesCart may send sellers communications relating to order updates, payment settlements, marketplace announcements, policy changes, security notifications, performance reports, and promotional opportunities.",
      "Sellers may opt out of non-essential promotional communications, while essential transactional, contractual, and security notifications continue to be sent.",
    ],
  },
  {
    id: "international-transfers",
    heading: "16. International Data Transfers",
    paragraphs: [
      "Seller information may be processed in countries where NilesCart or its authorized service providers operate. Any such transfers are subject to applicable laws, restrictions, and appropriate safeguards.",
    ],
  },
  {
    id: "data-breaches",
    heading: "17. Personal Data Breaches",
    paragraphs: [
      "NilesCart investigates suspected security incidents affecting seller information and takes reasonable measures to contain and address them. Affected individuals and relevant authorities are notified where required by applicable law.",
      "Sellers must promptly report suspected data breaches involving marketplace information.",
    ],
  },
  {
    id: "changes",
    heading: "18. Changes to This Privacy Policy",
    paragraphs: [
      "NilesCart may revise this Privacy Policy to reflect changes in its business operations, technology, data processing activities, or legal requirements. Material changes are communicated where required, and additional consent is obtained where legally necessary.",
    ],
  },
  {
    id: "contact",
    heading: "19. Contact Information",
    paragraphs: [
      "For seller privacy inquiries, account information requests, or data protection grievances, please contact:",
    ],
    details: [
      { label: "Platform", value: "NilesCart" },
      {
        label: "Storefront Website",
        value: "https://beta.nilescart.com",
        href: "https://beta.nilescart.com",
      },
      {
        label: "Seller Support & Privacy Email",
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

export default function PrivacyPolicy() {
  return (
    <LegalDocumentPage
      kind="privacy"
      documentTitle="Seller Privacy Policy"
      eyebrow="Seller Legal & Compliance"
      title="Seller Privacy Policy"
      subtitle="How NilesCart collects, processes, protects, and governs personal, business, taxation, and settlement data for sellers and authorized representatives."
      effectiveDate="December 15, 2026"
      highlights={HIGHLIGHTS}
      sections={SECTIONS}
      siblingLink={{
        label: "Seller Terms & Conditions",
        to: "/terms-and-conditions",
      }}
    />
  );
}
