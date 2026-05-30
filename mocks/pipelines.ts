import type {
  Pipeline,
  PipelineStage,
  Deal,
} from "@/types/pipeline";

// ─── Mock Pipelines ───────────────────────────────────────────────────────────

export const samplePipelines: Pipeline[] = [
  {
    id: "pipeline-1",
    organizationId: "org-1",
    name: "Sales Pipeline",
    createdAt: "2026-01-15T10:00:00Z",
    updatedAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "pipeline-2",
    organizationId: "org-1",
    name: "Enterprise Deals",
    createdAt: "2026-02-01T14:30:00Z",
    updatedAt: "2026-02-01T14:30:00Z",
  },
  {
    id: "pipeline-3",
    organizationId: "org-1",
    name: "Restaurant Onboarding",
    createdAt: "2026-03-10T09:15:00Z",
    updatedAt: "2026-03-10T09:15:00Z",
  },
];

// ─── Mock Pipeline Stages ─────────────────────────────────────────────────────

export const sampleStages: PipelineStage[] = [
  // Sales Pipeline stages
  {
    id: "stage-1",
    pipelineId: "pipeline-1",
    name: "New Lead",
    position: 0,
    color: "#3b82f6", // blue
    createdAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "stage-2",
    pipelineId: "pipeline-1",
    name: "Qualified",
    position: 1,
    color: "#eab308", // yellow
    createdAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "stage-3",
    pipelineId: "pipeline-1",
    name: "Proposal Sent",
    position: 2,
    color: "#f97316", // orange
    createdAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "stage-4",
    pipelineId: "pipeline-1",
    name: "Negotiation",
    position: 3,
    color: "#8b5cf6", // purple
    createdAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "stage-5",
    pipelineId: "pipeline-1",
    name: "Won",
    position: 4,
    color: "#22c55e", // green
    createdAt: "2026-01-15T10:00:00Z",
  },

  // Enterprise Deals stages
  {
    id: "stage-6",
    pipelineId: "pipeline-2",
    name: "Discovery",
    position: 0,
    color: "#06b6d4", // cyan
    createdAt: "2026-02-01T14:30:00Z",
  },
  {
    id: "stage-7",
    pipelineId: "pipeline-2",
    name: "Technical Review",
    position: 1,
    color: "#6366f1", // indigo
    createdAt: "2026-02-01T14:30:00Z",
  },
  {
    id: "stage-8",
    pipelineId: "pipeline-2",
    name: "Proposal",
    position: 2,
    color: "#f59e0b", // amber
    createdAt: "2026-02-01T14:30:00Z",
  },
  {
    id: "stage-9",
    pipelineId: "pipeline-2",
    name: "Contract Review",
    position: 3,
    color: "#ec4899", // pink
    createdAt: "2026-02-01T14:30:00Z",
  },
  {
    id: "stage-10",
    pipelineId: "pipeline-2",
    name: "Closed Won",
    position: 4,
    color: "#10b981", // emerald
    createdAt: "2026-02-01T14:30:00Z",
  },

  // Restaurant Onboarding stages
  {
    id: "stage-11",
    pipelineId: "pipeline-3",
    name: "Initial Contact",
    position: 0,
    color: "#3b82f6", // blue
    createdAt: "2026-03-10T09:15:00Z",
  },
  {
    id: "stage-12",
    pipelineId: "pipeline-3",
    name: "Demo Scheduled",
    position: 1,
    color: "#8b5cf6", // purple
    createdAt: "2026-03-10T09:15:00Z",
  },
  {
    id: "stage-13",
    pipelineId: "pipeline-3",
    name: "Trial Period",
    position: 2,
    color: "#f59e0b", // amber
    createdAt: "2026-03-10T09:15:00Z",
  },
  {
    id: "stage-14",
    pipelineId: "pipeline-3",
    name: "Onboarded",
    position: 3,
    color: "#22c55e", // green
    createdAt: "2026-03-10T09:15:00Z",
  },
];

// ─── Mock Deals ───────────────────────────────────────────────────────────────

export const sampleDeals: Deal[] = [
  // Sales Pipeline deals
  {
    id: "deal-1",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-1",
    contactId: "1",
    conversationId: null,
    assignedTo: null,
    title: "Munch Cube POS System",
    value: 15000,
    currency: "USD",
    notes: "Interested in full POS system with inventory management",
    expectedCloseDate: "2026-06-15",
    status: "open",
    createdAt: "2026-05-20T10:00:00Z",
    updatedAt: "2026-05-20T10:00:00Z",
    contact: {
      id: "1",
      name: "Tayyab Zakir",
      phone: "+44 7506 680500",
      email: "tayyab@munchcube.com",
    },
    stage: {
      id: "stage-1",
      pipelineId: "pipeline-1",
      name: "New Lead",
      position: 0,
      color: "#3b82f6",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: null,
  },
  {
    id: "deal-2",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-2",
    contactId: "2",
    conversationId: null,
    assignedTo: "user-1",
    title: "Golden Kebab Restaurant Setup",
    value: 12500,
    currency: "USD",
    notes: "Needs quick setup for new location opening next month",
    expectedCloseDate: "2026-06-01",
    status: "open",
    createdAt: "2026-05-18T14:30:00Z",
    updatedAt: "2026-05-22T09:15:00Z",
    contact: {
      id: "2",
      name: "Mohammad Qamrul",
      phone: "+92 378 9038145",
      email: "qamrul@goldenkebab.com",
    },
    stage: {
      id: "stage-2",
      pipelineId: "pipeline-1",
      name: "Qualified",
      position: 1,
      color: "#eab308",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: {
      id: "user-1",
      fullName: "Shruti Desai",
      email: "shruti@foodchow.com",
    },
  },
  {
    id: "deal-3",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-3",
    contactId: "3",
    conversationId: null,
    assignedTo: "user-2",
    title: "Choudary Foods Complete Solution",
    value: 28000,
    currency: "USD",
    notes: "Multi-location setup with centralized reporting. High priority deal.",
    expectedCloseDate: "2026-06-20",
    status: "open",
    createdAt: "2026-05-15T11:00:00Z",
    updatedAt: "2026-05-23T16:45:00Z",
    contact: {
      id: "3",
      name: "Shahid Iqbal",
      phone: "+92 306 7179719",
      email: "shahid@choudaryfoods.com",
    },
    stage: {
      id: "stage-3",
      pipelineId: "pipeline-1",
      name: "Proposal Sent",
      position: 2,
      color: "#f97316",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: {
      id: "user-2",
      fullName: "Asif Qureshi",
      email: "asif@foodchow.com",
    },
  },
  {
    id: "deal-4",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-3",
    contactId: "4",
    conversationId: null,
    assignedTo: "user-3",
    title: "Top 'N Town POS Upgrade",
    value: 8500,
    currency: "USD",
    notes: "Upgrading from legacy system. Needs data migration support.",
    expectedCloseDate: "2026-06-10",
    status: "open",
    createdAt: "2026-05-12T09:30:00Z",
    updatedAt: "2026-05-24T11:20:00Z",
    contact: {
      id: "4",
      name: "Danish Ali",
      phone: "+92 312 2411122",
      email: "danish@topntown.com",
    },
    stage: {
      id: "stage-3",
      pipelineId: "pipeline-1",
      name: "Proposal Sent",
      position: 2,
      color: "#f97316",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: {
      id: "user-3",
      fullName: "Riya Mehta",
      email: "riya@foodchow.com",
    },
  },
  {
    id: "deal-5",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-4",
    contactId: "5",
    conversationId: null,
    assignedTo: "user-4",
    title: "Cafe Ox Complete Package",
    value: 18500,
    currency: "USD",
    notes: "Negotiating payment terms. Wants 60-day payment plan.",
    expectedCloseDate: "2026-05-30",
    status: "open",
    createdAt: "2026-05-08T15:00:00Z",
    updatedAt: "2026-05-25T14:30:00Z",
    contact: {
      id: "5",
      name: "Adeel Hussain",
      phone: "+92 331 5556677",
      email: "adeel@cafeox.com",
    },
    stage: {
      id: "stage-4",
      pipelineId: "pipeline-1",
      name: "Negotiation",
      position: 3,
      color: "#8b5cf6",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: {
      id: "user-4",
      fullName: "Ankit Arora",
      email: "ankit@foodchow.com",
    },
  },
  {
    id: "deal-6",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-4",
    contactId: "6",
    conversationId: null,
    assignedTo: "user-5",
    title: "Spice Valley Premium Setup",
    value: 22000,
    currency: "USD",
    notes: "Final negotiations on hardware bundle. Very close to closing.",
    expectedCloseDate: "2026-05-28",
    status: "open",
    createdAt: "2026-05-05T10:15:00Z",
    updatedAt: "2026-05-26T09:00:00Z",
    contact: {
      id: "6",
      name: "Fatima Noor",
      phone: "+92 321 7778899",
      email: "fatima@spicevalley.com",
    },
    stage: {
      id: "stage-4",
      pipelineId: "pipeline-1",
      name: "Negotiation",
      position: 3,
      color: "#8b5cf6",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: {
      id: "user-5",
      fullName: "Imran Zahid",
      email: "imran@foodchow.com",
    },
  },
  {
    id: "deal-7",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-5",
    contactId: "21",
    conversationId: null,
    assignedTo: "user-1",
    title: "Sarah's Bistro Full System",
    value: 16500,
    currency: "USD",
    notes: "Deal closed! Installation scheduled for next week.",
    expectedCloseDate: "2026-05-20",
    status: "won",
    createdAt: "2026-04-28T11:00:00Z",
    updatedAt: "2026-05-20T16:30:00Z",
    contact: {
      id: "21",
      name: "Sarah Jenkins",
      phone: "+12025550192",
      email: "sarah.j@outlook.com",
    },
    stage: {
      id: "stage-5",
      pipelineId: "pipeline-1",
      name: "Won",
      position: 4,
      color: "#22c55e",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: {
      id: "user-1",
      fullName: "Shruti Desai",
      email: "shruti@foodchow.com",
    },
  },
  {
    id: "deal-8",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-5",
    contactId: "22",
    conversationId: null,
    assignedTo: "user-2",
    title: "Tech Solutions Restaurant POS",
    value: 19800,
    currency: "USD",
    notes: "Successfully closed. Customer very satisfied with demo.",
    expectedCloseDate: "2026-05-18",
    status: "won",
    createdAt: "2026-04-25T14:20:00Z",
    updatedAt: "2026-05-18T10:15:00Z",
    contact: {
      id: "22",
      name: "Michael Chang",
      phone: "+14165550148",
      email: "mchang@techsolutions.ca",
    },
    stage: {
      id: "stage-5",
      pipelineId: "pipeline-1",
      name: "Won",
      position: 4,
      color: "#22c55e",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: {
      id: "user-2",
      fullName: "Asif Qureshi",
      email: "asif@foodchow.com",
    },
  },

  // Enterprise Deals pipeline
  {
    id: "deal-9",
    organizationId: "org-1",
    pipelineId: "pipeline-2",
    stageId: "stage-6",
    contactId: "26",
    conversationId: null,
    assignedTo: "user-1",
    title: "Multi-Location Chain Expansion",
    value: 125000,
    currency: "USD",
    notes: "Enterprise client with 15 locations. Needs comprehensive solution.",
    expectedCloseDate: "2026-08-15",
    status: "open",
    createdAt: "2026-05-22T09:00:00Z",
    updatedAt: "2026-05-22T09:00:00Z",
    contact: {
      id: "26",
      name: "Jane Smith",
      phone: "+15557654321",
      email: "jane.smith@gmail.com",
    },
    stage: {
      id: "stage-6",
      pipelineId: "pipeline-2",
      name: "Discovery",
      position: 0,
      color: "#06b6d4",
      createdAt: "2026-02-01T14:30:00Z",
    },
    assignee: {
      id: "user-1",
      fullName: "Shruti Desai",
      email: "shruti@foodchow.com",
    },
  },
  {
    id: "deal-10",
    organizationId: "org-1",
    pipelineId: "pipeline-2",
    stageId: "stage-7",
    contactId: "27",
    conversationId: null,
    assignedTo: "user-2",
    title: "Santana Restaurant Group",
    value: 95000,
    currency: "USD",
    notes: "Technical team reviewing integration requirements with existing systems.",
    expectedCloseDate: "2026-07-30",
    status: "open",
    createdAt: "2026-05-10T13:30:00Z",
    updatedAt: "2026-05-24T15:45:00Z",
    contact: {
      id: "27",
      name: "Carlos Santana",
      phone: "+525551234567",
      email: "carlos@santana.mx",
    },
    stage: {
      id: "stage-7",
      pipelineId: "pipeline-2",
      name: "Technical Review",
      position: 1,
      color: "#6366f1",
      createdAt: "2026-02-01T14:30:00Z",
    },
    assignee: {
      id: "user-2",
      fullName: "Asif Qureshi",
      email: "asif@foodchow.com",
    },
  },
  {
    id: "deal-11",
    organizationId: "org-1",
    pipelineId: "pipeline-2",
    stageId: "stage-8",
    contactId: "24",
    conversationId: null,
    assignedTo: "user-3",
    title: "Finance Corp Cafeteria System",
    value: 78000,
    currency: "GBP",
    notes: "Corporate cafeteria management system. Proposal under review.",
    expectedCloseDate: "2026-07-15",
    status: "open",
    createdAt: "2026-05-01T10:00:00Z",
    updatedAt: "2026-05-23T11:30:00Z",
    contact: {
      id: "24",
      name: "David Beck",
      phone: "+447911123456",
      email: "d.beck@financecorp.co.uk",
    },
    stage: {
      id: "stage-8",
      pipelineId: "pipeline-2",
      name: "Proposal",
      position: 2,
      color: "#f59e0b",
      createdAt: "2026-02-01T14:30:00Z",
    },
    assignee: {
      id: "user-3",
      fullName: "Riya Mehta",
      email: "riya@foodchow.com",
    },
  },

  // Restaurant Onboarding pipeline
  {
    id: "deal-12",
    organizationId: "org-1",
    pipelineId: "pipeline-3",
    stageId: "stage-11",
    contactId: "7",
    conversationId: null,
    assignedTo: "user-4",
    title: "Chhotu's Kitchen Onboarding",
    value: 5500,
    currency: "USD",
    notes: "Small restaurant, first-time POS user. Needs training.",
    expectedCloseDate: "2026-06-05",
    status: "open",
    createdAt: "2026-05-24T10:30:00Z",
    updatedAt: "2026-05-24T10:30:00Z",
    contact: {
      id: "7",
      name: "Chhotu Mishra",
      phone: "+918928699229",
      email: "chhotukumarmishra93017@gmail.com",
    },
    stage: {
      id: "stage-11",
      pipelineId: "pipeline-3",
      name: "Initial Contact",
      position: 0,
      color: "#3b82f6",
      createdAt: "2026-03-10T09:15:00Z",
    },
    assignee: {
      id: "user-4",
      fullName: "Ankit Arora",
      email: "ankit@foodchow.com",
    },
  },
  {
    id: "deal-13",
    organizationId: "org-1",
    pipelineId: "pipeline-3",
    stageId: "stage-12",
    contactId: "8",
    conversationId: null,
    assignedTo: "user-5",
    title: "Abdul's Restaurant Setup",
    value: 7200,
    currency: "USD",
    notes: "Demo scheduled for tomorrow. Very interested in online ordering integration.",
    expectedCloseDate: "2026-06-08",
    status: "open",
    createdAt: "2026-05-20T14:00:00Z",
    updatedAt: "2026-05-25T16:00:00Z",
    contact: {
      id: "8",
      name: "Abdul Mazhar",
      phone: "+923012506525",
      email: "abdwaheed879@gmail.com",
    },
    stage: {
      id: "stage-12",
      pipelineId: "pipeline-3",
      name: "Demo Scheduled",
      position: 1,
      color: "#8b5cf6",
      createdAt: "2026-03-10T09:15:00Z",
    },
    assignee: {
      id: "user-5",
      fullName: "Imran Zahid",
      email: "imran@foodchow.com",
    },
  },
  {
    id: "deal-14",
    organizationId: "org-1",
    pipelineId: "pipeline-3",
    stageId: "stage-13",
    contactId: "10",
    conversationId: null,
    assignedTo: "user-1",
    title: "Naveen's Cafe Trial",
    value: 6800,
    currency: "USD",
    notes: "Currently in 30-day trial period. Feedback has been positive.",
    expectedCloseDate: "2026-06-12",
    status: "open",
    createdAt: "2026-05-15T11:00:00Z",
    updatedAt: "2026-05-26T09:30:00Z",
    contact: {
      id: "10",
      name: "Naveen Kumar",
      phone: "+917050507472",
      email: "nk8085579@gmail.com",
    },
    stage: {
      id: "stage-13",
      pipelineId: "pipeline-3",
      name: "Trial Period",
      position: 2,
      color: "#f59e0b",
      createdAt: "2026-03-10T09:15:00Z",
    },
    assignee: {
      id: "user-1",
      fullName: "Shruti Desai",
      email: "shruti@foodchow.com",
    },
  },
  {
    id: "deal-15",
    organizationId: "org-1",
    pipelineId: "pipeline-3",
    stageId: "stage-14",
    contactId: "14",
    conversationId: null,
    assignedTo: "user-2",
    title: "Italian Box Complete Onboarding",
    value: 8900,
    currency: "USD",
    notes: "Successfully onboarded! Training completed, system live.",
    expectedCloseDate: "2026-05-22",
    status: "won",
    createdAt: "2026-04-20T09:00:00Z",
    updatedAt: "2026-05-22T14:00:00Z",
    contact: {
      id: "14",
      name: "Bharat Sharma",
      phone: "+919599115024",
      email: "itallianbox9@gmail.com",
    },
    stage: {
      id: "stage-14",
      pipelineId: "pipeline-3",
      name: "Onboarded",
      position: 3,
      color: "#22c55e",
      createdAt: "2026-03-10T09:15:00Z",
    },
    assignee: {
      id: "user-2",
      fullName: "Asif Qureshi",
      email: "asif@foodchow.com",
    },
  },

  // Some lost deals for analytics
  {
    id: "deal-16",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-2",
    contactId: "23",
    conversationId: null,
    assignedTo: "user-3",
    title: "Rostova Restaurant Deal",
    value: 14000,
    currency: "USD",
    notes: "Lost to competitor. Price was the main concern.",
    expectedCloseDate: "2026-05-15",
    status: "lost",
    createdAt: "2026-04-10T10:00:00Z",
    updatedAt: "2026-05-15T11:00:00Z",
    contact: {
      id: "23",
      name: "Elena Rostova",
      phone: "+79035552345",
      email: "erostova@yandex.ru",
    },
    stage: {
      id: "stage-2",
      pipelineId: "pipeline-1",
      name: "Qualified",
      position: 1,
      color: "#eab308",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: {
      id: "user-3",
      fullName: "Riya Mehta",
      email: "riya@foodchow.com",
    },
  },
  {
    id: "deal-17",
    organizationId: "org-1",
    pipelineId: "pipeline-1",
    stageId: "stage-3",
    contactId: "28",
    conversationId: null,
    assignedTo: "user-4",
    title: "Aiko's Sushi Bar",
    value: 11500,
    currency: "USD",
    notes: "Lost deal. Decided to postpone technology upgrade.",
    expectedCloseDate: "2026-05-10",
    status: "lost",
    createdAt: "2026-04-05T14:30:00Z",
    updatedAt: "2026-05-10T09:00:00Z",
    contact: {
      id: "28",
      name: "Aiko Tanaka",
      phone: "+8135550198",
      email: "aiko.t@docomo.ne.jp",
    },
    stage: {
      id: "stage-3",
      pipelineId: "pipeline-1",
      name: "Proposal Sent",
      position: 2,
      color: "#f97316",
      createdAt: "2026-01-15T10:00:00Z",
    },
    assignee: {
      id: "user-4",
      fullName: "Ankit Arora",
      email: "ankit@foodchow.com",
    },
  },
];

// ─── Helper Functions ─────────────────────────────────────────────────────────

export function getPipelineStages(pipelineId: string): PipelineStage[] {
  return sampleStages
    .filter((stage) => stage.pipelineId === pipelineId)
    .sort((a, b) => a.position - b.position);
}

export function getPipelineDeals(pipelineId: string): Deal[] {
  return sampleDeals.filter((deal) => deal.pipelineId === pipelineId);
}

export function getStageDeals(stageId: string): Deal[] {
  return sampleDeals.filter((deal) => deal.stageId === stageId);
}

export function getDealsByStatus(status: "open" | "won" | "lost"): Deal[] {
  return sampleDeals.filter((deal) => deal.status === status);
}

// ─── Stage Colors ─────────────────────────────────────────────────────────────

export const STAGE_COLORS = [
  "#3b82f6", // blue
  "#6366f1", // indigo
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#f43f5e", // rose
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#14b8a6", // teal
  "#06b6d4", // cyan
];
