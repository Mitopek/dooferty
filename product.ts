import { z } from "zod";

export enum ServiceId { Website = "website", Custom = "custom" }
export enum WebsiteSection { Offer = "oferta", Contact = "kontakt" }
export enum WebsiteLayout { Editorial = "editorial", Studio = "studio", Bold = "bold" }
export enum AiAction { Audit = "audit", Message = "message", Website = "website" }
export enum StudioStep { Company = "company", Audit = "audit", Website = "website", Message = "message", Followup = "followup" }
export enum OpportunityStage { Checking = "checking", Ready = "ready", Contacted = "contacted", Conversation = "conversation", Won = "won", Closed = "closed" }
export enum EvidenceStatus { Signal = "signal", Confirmed = "confirmed", Rejected = "rejected" }
export enum UsageKind { Search = "search", AiDraft = "ai_draft", AiAudit = "ai_audit", AiWebsite = "ai_website" }
export const aiActionUsage:Record<AiAction,UsageKind>={[AiAction.Audit]:UsageKind.AiAudit,[AiAction.Message]:UsageKind.AiDraft,[AiAction.Website]:UsageKind.AiWebsite};
export enum OrderStatus { Pending = "pending", AwaitingConfirmation = "awaiting_confirmation", Paid = "paid", Refunded = "refunded", Disputed = "disputed", Cancelled = "cancelled" }
export enum ProductEvent { WorkspaceOpened = "workspace_opened", OpportunitySaved = "opportunity_saved", AuditPrepared = "audit_prepared", WebsitePrepared = "website_prepared", OfferPrepared = "offer_prepared", DemoExported = "demo_exported", StageChanged = "stage_changed", CheckoutStarted = "checkout_started", PilotJoined = "pilot_joined" }

export const BRAND = { name: "Proponly", tagline: "Pokaż klientowi swój pomysł.", wordmark: "/brand-wordmark.svg" } as const;
export const PACKAGE = { id: "first-month-v2", name: "Pierwsze oferty", amount: 4900, currency: "pln", days: 30, searches: 10, aiDrafts: 10, opportunities: 50 } as const;
export const aiUsageKinds = [UsageKind.AiDraft,UsageKind.AiAudit,UsageKind.AiWebsite] as const;
export function remainingUsage(counts:{kind:string;count:number}[],limits:{searches:number;aiDrafts:number}|null):Record<UsageKind,number> {
  const used=(kind:UsageKind)=>Number(counts.find(c=>c.kind===kind)?.count??0);
  const aiUsed=aiUsageKinds.reduce((sum,kind)=>sum+used(kind),0);
  return Object.fromEntries(Object.values(UsageKind).map(kind=>[kind,Math.max(0,limits?(kind===UsageKind.Search?limits.searches-used(kind):limits.aiDrafts-aiUsed):1-used(kind))])) as Record<UsageKind,number>;
}
export const LEGAL_VERSION = "2026-10-19-v6";
export const EARLY_START_REQUEST = "Proszę o rozpoczęcie usługi przed upływem 14 dni, po płatności i doręczeniu potwierdzenia umowy. Rozpoczęcie korzystania z pakietu nie pozbawia mnie automatycznie prawa do odstąpienia; zasady rozliczenia opisuje regulamin.";
export const stageLabels: Record<OpportunityStage, string> = {
  checking: "Do sprawdzenia", ready: "Oferta gotowa", contacted: "Kontakt wykonany", conversation: "Rozmowa", won: "Zlecenie zdobyte", closed: "Zamknięta",
};
export const serviceLabels: Record<ServiceId, string> = { website: "Strona internetowa", custom: "Własna usługa" };
const plain = (max: number) => z.string().trim().max(max);
export const publicUrl = z.string().url().max(1500).refine((v) => {
  if (!URL.canParse(v)) return false;
  const u = new URL(v); return u.protocol === "https:" && !u.username && !u.password;
}, "Podaj pełny adres https://.");
export const auditSchema = z.object({
  summary: plain(800).min(10), recommendation: plain(800).min(10),
  observations: z.array(z.object({statement: plain(600).min(5), sourceUrl: publicUrl})).min(1).max(5),
  unknowns: z.array(plain(300).min(3)).max(5),
});
export type OpportunityAudit = z.infer<typeof auditSchema> & { observedAt: string };
export const evidenceSchema = z.object({
  statement: plain(600).min(5), sourceUrl: publicUrl, observedAt: z.string().datetime(),
  status: z.nativeEnum(EvidenceStatus),
});
export const opportunitySchema = z.object({
  business: plain(160).min(2), category: plain(100), location: plain(160),
  sourceUrl: publicUrl, website: z.union([publicUrl, z.literal("")]), phone: plain(60),
  serviceId: z.nativeEnum(ServiceId), serviceName: plain(100),
  evidence: z.array(evidenceSchema).max(8),
  audit: auditSchema.extend({observedAt:z.string().datetime()}).nullable().optional(),
  contactPermission: plain(500),
  stage: z.nativeEnum(OpportunityStage),
  nextAction: plain(500), dueDate: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal("")]),
  offer: z.object({ subject: plain(200), message: plain(6000), scope: plain(2500), price: plain(120), delivery: plain(160), signature: plain(200) }),
  demo: z.object({ headline: plain(180), description: plain(900), services: z.array(plain(160).min(1)).max(6), cta: plain(100), ctaSection: z.nativeEnum(WebsiteSection), contact: plain(200), theme: z.enum(["sage", "ink", "clay"]), layout: z.nativeEnum(WebsiteLayout).optional(), benefits: z.array(z.object({title:plain(100).min(1),description:plain(400).min(1)})).max(4).optional(), imageUrl: z.union([publicUrl, z.literal(""), z.string().max(1500).regex(/^\/[a-zA-Z0-9][a-zA-Z0-9/_-]*\.(?:webp|png|jpe?g)$/)]).optional(), imageAlt: plain(200).optional() }),
  notes: plain(4000),
});
export type Opportunity = z.infer<typeof opportunitySchema>;
export type StoredOpportunity = { id: string; version: number; createdAt: number; updatedAt: number; data: Opportunity };
export type Candidate = { business: string; category: string; location: string; sourceUrl: string; website: string; phone: string; observedAt: string; signal: string };

export function newOpportunity(candidate?: Candidate): Opportunity {
  return {
    business: candidate?.business ?? "", category: candidate?.category ?? "", location: candidate?.location ?? "", sourceUrl: candidate?.sourceUrl ?? "", website: candidate?.website ?? "", phone: candidate?.phone ?? "", serviceId: ServiceId.Website, serviceName: "",
    evidence: candidate ? [{ statement: candidate.signal, sourceUrl: candidate.sourceUrl, observedAt: candidate.observedAt, status: EvidenceStatus.Signal }] : [],
    audit: null, contactPermission: "", stage: OpportunityStage.Checking, nextAction: "Przeanalizuj firmę i wybierz pomysł na propozycję.", dueDate: "", notes: "",
    offer: { subject: "", message: "", scope: "", price: "", delivery: "", signature: "" },
    demo: { headline: "", description: "", services: [], cta: "Zapytaj o dostępność", ctaSection: WebsiteSection.Contact, contact: "", theme: "sage", imageUrl: "", imageAlt: "" },
  };
}
export const EXAMPLE: Opportunity = {
  ...newOpportunity(), business: "Nocne Akta", category: "Gry detektywistyczne do druku", location: "PDF · po polsku", sourceUrl: "https://dooferty.bobofrents.chatgpt.site/przyklad", serviceId: ServiceId.Website,
  evidence: [{ statement: "Historie różnią się liczbą graczy i rodzajem zabawy. Propozycja: pokazać klimat gry i ułatwić wybór historii na wspólny wieczór.", sourceUrl: "https://dooferty.bobofrents.chatgpt.site/przyklad", observedAt: "2026-10-13T12:00:00.000Z", status: EvidenceStatus.Confirmed }],
  stage: OpportunityStage.Ready, nextAction: "Wybrać historię do wyróżnienia i omówić układ strony.",
  offer: { subject: "Nocne Akta — koncepcja prezentacji gier", message: "Dzień dobry,\n\nprzygotowałem propozycję strony dla Nocnych Akt. Punktem wyjścia jest wybór gry na konkretny wieczór: śledztwo we dwoje, wspólne zagadki lub rozmowy w rolach.\n\nKoncepcja pokazuje klimat Pokoju 307 i prowadzi do porównania historii. Korzysta z materiałów naszego własnego projektu.\n\nProponowany zakres obejmuje stronę prezentacyjną z opisem formatu PDF, wyborem historii i miejscem na kontakt. Czy taki kierunek warto rozwinąć?", scope: "Responsywna strona prezentacyjna: klimat wyróżnionej gry, porównanie trzech historii, opis formatu PDF i kontakt. Dopracowanie treści i ilustracji z materiałów projektu. Dwie rundy poprawek. Sklep, płatności i dostarczanie plików wymagają osobnego zakresu; domena i hosting do ustalenia.", price: "Do ustalenia po potwierdzeniu zakresu", delivery: "Do ustalenia po potwierdzeniu materiałów", signature: "" },
  demo: { headline: "Ten wieczór ma swoją tajemnicę.", description: "Rozłóżcie dowody na stole. Porównajcie zeznania. Połączcie tropy. Autorskie gry PDF, które zamieniają wspólny wieczór w śledztwo.", services: ["Pokój 307 · śledztwo dla 1–2 osób", "Sygnał z Północy · zagadki dla 2–4 osób", "Ostatni peron · śledztwo dla 2–5 osób"], cta: "Wybierz historię na wieczór", ctaSection: WebsiteSection.Offer, contact: "Miejsce na zatwierdzony kontakt do projektu.", theme: "ink", imageUrl: "https://nocneakta.pl/images/pokoj-307.webp", imageAlt: "Mosiężny klucz i telefon w nocnej recepcji hotelu — ilustracja gry Pokój 307." },
};
