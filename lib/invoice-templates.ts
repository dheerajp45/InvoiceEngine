import type { InvoiceDisplayData, BusinessDisplayData } from "@/app/components/InvoiceDocument";
import type { Item } from "@/app/types/invoice";
import type { FaqItem, PublicPath } from "./seo";

export type InvoiceTemplate = {
  slug: "freelance" | "hourly" | "product-sales";
  path: PublicPath;
  /** Used mid-sentence: "load the freelance example". */
  name: string;
  title: string;
  heading: string;
  metaDescription: string;
  summary: string;
  intro: string;
  sample: {
    business: BusinessDisplayData;
    invoice: InvoiceDisplayData & { items: Item[]; note: string };
  };
  guidance: readonly { title: string; body: string }[];
  faq: readonly FaqItem[];
};

export const INVOICE_TEMPLATES: readonly InvoiceTemplate[] = [
  {
    slug: "freelance",
    path: "/invoice-templates/freelance",
    name: "freelance",
    title: "Freelance Invoice Template (Free PDF & Excel)",
    heading: "Freelance invoice template",
    metaDescription:
      "Free freelance invoice template for project work with milestones and extras. Fill it in online with no signup, or download it for Excel or as a PDF.",
    summary: "Fixed-price projects billed by milestone, with agreed extras.",
    intro:
      "Use this for project work at an agreed price. It bills one milestone and one agreed extra, says in the note what was already paid, and ends with clear payment terms.",
    sample: {
      business: {
        businessName: "Mara Lindqvist Design",
        address: "14 Harbour Street, Studio 3",
        currency: "USD",
      },
      invoice: {
        invoiceName: "Website redesign, milestone 2",
        invoiceNumber: "INV-2026-0014",
        invoiceDate: "2026-12-23",
        customerName: "Bright Lane Café",
        customerEmail: "accounts@example.com",
        tax: 0,
        discount: 0,
        currency: "USD",
        note: "Milestone 1 was billed and paid on INV-2026-0009.\nPayment due within 14 days by bank transfer.\nPlease use the invoice number as the payment reference.",
        items: [
          { name: "Homepage and menu page design, approved 18 Dec", quantity: 1, unit: "", price: 1200 },
          { name: "Extra revision round, agreed by email 12 Dec", quantity: 2, unit: "hrs", price: 65 },
        ],
      },
    },
    guidance: [
      {
        title: "Name the milestone, not the activity",
        body: "“Homepage and menu page design, approved 18 Dec” can be checked against an email. “Design work” cannot, and whoever pays the bill may not be the person who hired you.",
      },
      {
        title: "Leave the unit blank for a fixed price",
        body: "A quantity of 1 with no unit reads as a flat fee. Keep hours for the extras, so the client sees which part was agreed up front and which part was added.",
      },
      {
        title: "Handle the deposit in the note",
        body: "Bill the deposit on its own invoice, then bill only what is left on the next one and quote the first invoice number in the note. Neither invoice then asks for the same money twice.",
      },
      {
        title: "Write a due date the client can act on",
        body: "“Payment due within 14 days” is clear. “Due on receipt” leaves the client to decide when that is.",
      },
    ],
    faq: [
      {
        question: "How do I show a deposit on a freelance invoice?",
        answer:
          "Send the deposit as its own invoice before work starts. When you bill the rest, charge only the remaining amount and mention the deposit invoice number in the note.",
      },
      {
        question: "Should a freelancer charge tax on an invoice?",
        answer:
          "Only if you are registered for a sales tax such as VAT or GST where you work, or are otherwise required to collect it. If not, leave the tax at 0%. Your tax authority or accountant can confirm which applies to you.",
      },
      {
        question: "Can I use this template without making an account?",
        answer:
          "Yes. Fill it in on this page and download the PDF, or download the Excel file. An account is only needed to save invoices, share a link or email them from Invoice Engine.",
      },
    ],
  },
  {
    slug: "hourly",
    path: "/invoice-templates/hourly",
    name: "hourly",
    title: "Hourly Invoice Template (Free PDF & Excel)",
    heading: "Hourly invoice template",
    metaDescription:
      "Free hourly invoice template for consultants, tutors and contractors. Bill part hours at different rates, online with no signup, or download it for Excel or as a PDF.",
    summary: "Time billed by the hour, with more than one rate and part hours.",
    intro:
      "Use this when you bill for time: consulting, tutoring, repairs or contract work. Each line is one kind of work at one rate, and part hours are written as decimals so the sums check out.",
    sample: {
      business: {
        businessName: "Okafor Consulting",
        address: "Unit 8, 220 Mill Road",
        currency: "USD",
      },
      invoice: {
        invoiceName: "Consulting, 1 to 15 December",
        invoiceNumber: "INV-2026-0031",
        invoiceDate: "2026-12-16",
        customerName: "Northgate Logistics",
        customerEmail: "ap@example.com",
        tax: 0,
        discount: 0,
        currency: "USD",
        note: "Period: 1 to 15 December 2026. Timesheet available on request.\nPayment due within 30 days by bank transfer.",
        items: [
          { name: "Process review and interviews", quantity: 11.5, unit: "hrs", price: 90 },
          { name: "On-site workshop", quantity: 4, unit: "hrs", price: 120 },
          { name: "Travel time, half rate", quantity: 1.75, unit: "hrs", price: 45 },
        ],
      },
    },
    guidance: [
      {
        title: "Turn minutes into decimals",
        body: "Divide the minutes by 60. Fifteen minutes is 0.25, twenty is 0.33 and forty-five is 0.75. Writing 1.45 for an hour and 45 minutes undercharges you by 18 minutes.",
      },
      {
        title: "Use one line per rate",
        body: "Workshop, desk work and travel often cost different amounts. Separate lines show the client why the average rate looks higher or lower than they expected.",
      },
      {
        title: "State the period covered",
        body: "Put the dates in the invoice name or the note. It stops the same week being billed twice and lets the client match the bill to their own records.",
      },
      {
        title: "Round the same way every time",
        body: "Pick a step, such as the nearest quarter hour, agree it before you start and keep to it on every invoice.",
      },
    ],
    faq: [
      {
        question: "How do I write 1 hour 30 minutes on an invoice?",
        answer:
          "Write 1.5 as the quantity and hrs as the unit. Divide the minutes by 60 to get the decimal: 30 ÷ 60 = 0.5.",
      },
      {
        question: "Should I attach a timesheet to an hourly invoice?",
        answer:
          "Attach one if your contract asks for it or the client is new. Otherwise, a line per type of work plus the dates covered is usually enough, with a note that a timesheet is available.",
      },
      {
        question: "Can I bill days instead of hours?",
        answer:
          "Yes. The unit is free text, so type days, half-days, sessions or visits, and set the price for one of them.",
      },
    ],
  },
  {
    slug: "product-sales",
    path: "/invoice-templates/product-sales",
    name: "product sales",
    title: "Product Sales Invoice Template (Free PDF & Excel)",
    heading: "Product sales invoice template",
    metaDescription:
      "Free sales invoice template for shops and suppliers. Bill goods by weight, piece or box with tax and discount, online with no signup, or in Excel or PDF.",
    summary: "Goods sold by weight, piece or box, with tax and a discount.",
    intro:
      "Use this to bill goods: wholesale orders, market stock or made-to-order products. Each line has its own unit, so kilos, boxes and single pieces can sit on the same invoice.",
    sample: {
      business: {
        businessName: "Hillside Roasters",
        address: "3 Station Yard",
        taxInfo: "Tax ID: 00-000000 (example)",
        currency: "USD",
      },
      invoice: {
        invoiceName: "Wholesale order 1182",
        invoiceNumber: "INV-2026-0207",
        invoiceDate: "2026-12-21",
        customerName: "Corner Table Bistro",
        customerEmail: "orders@example.com",
        tax: 10,
        discount: 5,
        currency: "USD",
        note: "Your order 1182, delivered 21 December 2026.\nPayment due within 7 days.\nPlease report damaged goods within 48 hours of delivery.",
        items: [
          { name: "House blend coffee beans", quantity: 12.5, unit: "kg", price: 18 },
          { name: "Paper filters, size 4", quantity: 6, unit: "box", price: 7.5 },
          { name: "Ceramic dripper", quantity: 2, unit: "pcs", price: 24 },
        ],
      },
    },
    guidance: [
      {
        title: "Price the unit you actually count",
        body: "If you weigh it, use kg. If you hand over boxes, use box. The customer checks the delivery against the invoice, so the two should be counted the same way.",
      },
      {
        title: "Quote the customer’s order number",
        body: "Put it in the invoice name or the note. Many buyers will not pay a bill they cannot match to an order.",
      },
      {
        title: "Check how the discount and tax combine",
        body: "This template works out tax and discount as percentages of the same subtotal. Some places require tax on the discounted price instead. If yours does, lower the unit prices and leave the discount at 0%.",
      },
      {
        title: "Record the delivery date",
        body: "The invoice date and the delivery date can differ, and some tax rules ask for both. Add the delivery date to the note.",
      },
    ],
    faq: [
      {
        question: "Can one invoice mix kilos, boxes and pieces?",
        answer:
          "Yes. Each line has its own unit and price per unit, and quantities can be decimals, such as 12.5 kg.",
      },
      {
        question: "Is the discount taken off before or after tax?",
        answer:
          "In this template both are percentages of the subtotal, so 10% tax and a 5% discount on 100 comes to 105. If your rules need tax on the discounted price, reduce the unit prices and leave the discount at 0%.",
      },
      {
        question: "What is the difference between a sales invoice and a delivery note?",
        answer:
          "A delivery note lists what was handed over and usually shows no prices. A sales invoice asks for payment and shows the price of each item, tax and the total.",
      },
    ],
  },
];

export function getInvoiceTemplate(slug: string) {
  return INVOICE_TEMPLATES.find((template) => template.slug === slug);
}
