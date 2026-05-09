// Type definitions for the IT Service Catalog.
// Designed to mirror real-world ITIL 4 Service Catalog conventions.

export type ServiceCategory =
  | 'End User Computing'
  | 'Identity & Access'
  | 'Infrastructure & Network'
  | 'GxP Application Support'
  | 'Lab Systems & Connectivity'
  | 'Compliance & Validation'
  | 'Security'
  | 'Strategic & Project';

// Run / Grow / Transform — Nurix's stated IT financial categorization framework.
// Run = keep-the-lights-on operational spend.
// Grow = scale existing capability to support business growth.
// Transform = strategic, capability-creating investment.
export type RunGrowTransform = 'Run' | 'Grow' | 'Transform';

// Standard ITIL service tiers — drives SLA expectations and prioritization.
export type ServiceTier = 'Tier 1 — Critical' | 'Tier 2 — High' | 'Tier 3 — Standard';

export interface SLA {
  // Maximum time from request submission to acknowledged response.
  responseTime: string;
  // Target time to fully resolve / fulfill the request.
  resolutionTime: string;
  // Operating hours for the service.
  hours: string;
  // Target percentage of requests meeting SLA in a given month.
  target: string;
}

export interface RequestStep {
  step: number;
  title: string;
  description: string;
}

export interface Service {
  id: string; // SVC-001 etc.
  name: string;
  category: ServiceCategory;
  tier: ServiceTier;
  shortDescription: string;
  description: string;
  owner: string; // Functional team that owns the service.
  ownerEmail: string;
  sla: SLA;
  requestFlow: RequestStep[];
  rgt: RunGrowTransform;
  // Whether the service handles GxP-relevant data or systems.
  gxp: boolean;
  // Whether 21 CFR Part 11 (electronic records / signatures) applies.
  cfrPart11: boolean;
  // Annual budget allocation in USD.
  annualBudget: number;
  // Mock current-month metrics for the dashboard.
  metrics: {
    openTickets: number;
    closedThisMonth: number;
    slaCompliancePct: number;
    avgResolutionHours: number;
  };
  // Tags help the AI agent map natural-language requests to services.
  tags: string[];
}
