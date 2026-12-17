import { clinic } from "./clinic";

export interface ClinicReply {
  text: string;
  urgent?: boolean;
  book?: { service?: string };
  whatsapp?: { label: string; message: string };
  chips?: readonly string[];
}

export const quickReplies = ["Clinic Timings", "Book a Slot", "Root Canal Pain", "Location", "Emergency"] as const;

export const welcomeReply: ClinicReply = {
  text: "Hello! I'm the clinic's automated assistant. Ask about timings, location, treatments or booking.",
  chips: quickReplies,
};

const emergency =
  /emergenc|urgent|(severe|unbearable|intense|extreme|terrible|worst|bad|sharp|throbbing|constant)\b.{0,20}\b(pain|ache|toothache)|(pain|ache)\b.{0,20}\b(severe|unbearable|intense|extreme|terrible)|swell|swollen|bleed|abscess|\bpus\b|fever|accident|trauma|knock(ed)?[\s-]*out|tooth.{0,20}(knocked|fell out|came out)|(broke|broken|crack|cracked|chipped|fractured).{0,20}(tooth|teeth|jaw)|(tooth|teeth|jaw).{0,20}(broke|broken|crack|chipped|fractured)/i;

const treatmentInfo: { match: RegExp; service: string; text: string }[] = [
  {
    match: /root[\s-]*canal|\brct\b/i,
    service: "Root Canal Treatment",
    text: "A root canal treats an infected or inflamed tooth nerve so the natural tooth can be kept. The dentist first examines the tooth, usually with an X-ray. It may take one or more visits.",
  },
  {
    match: /implant|missing (tooth|teeth)/i,
    service: "Dental Implants",
    text: "An implant replaces a missing tooth root and supports a crown. The consultation checks your gums, bone and medical history. Treatment usually spans a few months.",
  },
  {
    match: /brace|aligner|crooked|straighten|orthodon/i,
    service: "Braces & Aligners",
    text: "Braces and clear aligners straighten teeth. The consultation assesses your bite and discusses which option suits you. Duration varies by case.",
  },
  {
    match: /whiten|bleach|stain|yellow/i,
    service: "Teeth Whitening",
    text: "Professional whitening lightens many kinds of stains. A check of your teeth and gums comes first, as some sensitivity is possible.",
  },
  {
    match: /child|kid|pediatric|paediatric|\bbaby\b|milk (tooth|teeth)/i,
    service: "Pediatric Dentistry",
    text: "Children's visits focus on gentle examination, prevention and building comfort with the dentist. Bring any earlier dental records.",
  },
  {
    match: /check[\s-]*up|clean|scaling|polish|routine/i,
    service: "Routine Checkups & Cleaning",
    text: "A routine visit includes an examination and cleaning as needed. Every six months is a common interval, though your dentist may suggest otherwise.",
  },
];

function handoff(query: string): NonNullable<ClinicReply["whatsapp"]> {
  return { label: "Chat on WhatsApp", message: `Hello ${clinic.name}, I have a question: ${query}` };
}

export function getClinicReply(input: string): ClinicReply {
  const query = input.trim().slice(0, 300);

  // Checked first, so an urgent symptom is never answered as a routine question.
  if (emergency.test(query)) {
    const knocked = /knock|fell out|came out/i.test(query);
    return {
      urgent: true,
      text: [
        "This may need urgent dental care.",
        "Go to a hospital emergency department or call 112 now if you have trouble breathing or swallowing, swelling spreading to the eye or neck, bleeding that will not stop, or a head or jaw injury.",
        knocked
          ? "Knocked-out adult tooth: hold it by the top, not the root, keep it in milk, and see a dentist within an hour. Do not push a baby tooth back in."
          : "Otherwise, call or message the clinic now. If it is closed or does not reply, do not wait: see another emergency dental or hospital service.",
      ].join("\n\n"),
      whatsapp: {
        label: "Chat Urgently on WhatsApp",
        message: `URGENT: Hello ${clinic.name}, I need help with: ${query}`,
      },
    };
  }

  if (/price|pricing|cost|fee|charge|how much|rate|₹|rupee/i.test(query)) {
    return {
      text: "Consultation and treatment costs vary from case to case, so I can't quote a figure here. Send the clinic a short message for a quick estimate; a final price follows an examination.",
      whatsapp: handoff(query),
      book: {},
    };
  }

  const treatment = treatmentInfo.find((t) => t.match.test(query));
  if (treatment) {
    const pain = /pain|ache|hurt|sensitiv/i.test(query);
    return {
      text: pain
        ? `${treatment.text}\n\nTooth pain has several causes, so it needs an examination. If it is severe, or you notice swelling or fever, type "Emergency".`
        : treatment.text,
      book: { service: treatment.service },
      whatsapp: handoff(query),
    };
  }

  if (/pain|ache|hurt|sensitiv/i.test(query)) {
    return {
      text: 'Sorry you are in discomfort. A dentist needs to examine the tooth to find the cause. If it is severe, or you notice swelling, bleeding or fever, type "Emergency".',
      book: {},
      whatsapp: handoff(query),
    };
  }

  if (/park|location|address|where|direction|\bmap\b|reach/i.test(query)) {
    return {
      text: `We are at ${clinic.area}. For parking and exact directions, please check with the clinic on WhatsApp before you set out.`,
      whatsapp: handoff(query),
    };
  }

  if (/timing|hours|\bopen|clos|sunday|saturday|when/i.test(query)) {
    return { text: "Open Monday to Saturday, 10 AM to 8 PM. Closed on Sundays.", book: {} };
  }

  if (/book|appointment|slot|schedule|visit/i.test(query)) {
    return {
      text: "Choose a treatment, date and time, then send the request on WhatsApp. The clinic's reply confirms your slot.",
      book: {},
    };
  }

  if (/^(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening))\b/i.test(query)) return welcomeReply;
  if (/thank/i.test(query)) return { text: "You're welcome. Take care of that smile!" };

  return {
    text: "I don't have an answer for that. Try one of these, or ask the clinic directly.",
    chips: quickReplies,
    whatsapp: handoff(query),
  };
}
