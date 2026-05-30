# Pipeline Mock Data Documentation

## Overview

This file contains comprehensive mock data for the pipeline feature, including pipelines, stages, and deals with realistic business scenarios.

## Data Structure

### Pipelines (3 total)

1. **Sales Pipeline** (`pipeline-1`)
   - General sales pipeline for standard deals
   - 5 stages: New Lead → Qualified → Proposal Sent → Negotiation → Won
   - 10 deals (6 open, 2 won, 2 lost)

2. **Enterprise Deals** (`pipeline-2`)
   - High-value enterprise customer pipeline
   - 5 stages: Discovery → Technical Review → Proposal → Contract Review → Closed Won
   - 3 deals (all open, high values $78k-$125k)

3. **Restaurant Onboarding** (`pipeline-3`)
   - Specialized pipeline for restaurant customer onboarding
   - 4 stages: Initial Contact → Demo Scheduled → Trial Period → Onboarded
   - 4 deals (3 open, 1 won)

### Stages (14 total)

Each pipeline has custom stages with unique colors:
- **Sales Pipeline**: Blue → Yellow → Orange → Purple → Green
- **Enterprise Deals**: Cyan → Indigo → Amber → Pink → Emerald
- **Restaurant Onboarding**: Blue → Purple → Amber → Green

### Deals (17 total)

**By Status:**
- Open: 13 deals
- Won: 2 deals (Sales Pipeline) + 1 deal (Restaurant Onboarding) = 3 total
- Lost: 2 deals

**By Value Range:**
- Small deals: $5,500 - $8,900 (Restaurant Onboarding)
- Medium deals: $8,500 - $28,000 (Sales Pipeline)
- Large deals: $78,000 - $125,000 (Enterprise Deals)

**Total Pipeline Value:** $682,800 USD (+ £78,000 GBP)

## Deal Details

### Sales Pipeline Deals

| Deal | Contact | Stage | Value | Status | Assignee |
|------|---------|-------|-------|--------|----------|
| Munch Cube POS System | Tayyab Zakir | New Lead | $15,000 | Open | - |
| Golden Kebab Restaurant Setup | Mohammad Qamrul | Qualified | $12,500 | Open | Shruti Desai |
| Choudary Foods Complete Solution | Shahid Iqbal | Proposal Sent | $28,000 | Open | Asif Qureshi |
| Top 'N Town POS Upgrade | Danish Ali | Proposal Sent | $8,500 | Open | Riya Mehta |
| Cafe Ox Complete Package | Adeel Hussain | Negotiation | $18,500 | Open | Ankit Arora |
| Spice Valley Premium Setup | Fatima Noor | Negotiation | $22,000 | Open | Imran Zahid |
| Sarah's Bistro Full System | Sarah Jenkins | Won | $16,500 | Won | Shruti Desai |
| Tech Solutions Restaurant POS | Michael Chang | Won | $19,800 | Won | Asif Qureshi |
| Rostova Restaurant Deal | Elena Rostova | Qualified | $14,000 | Lost | Riya Mehta |
| Aiko's Sushi Bar | Aiko Tanaka | Proposal Sent | $11,500 | Lost | Ankit Arora |

### Enterprise Deals

| Deal | Contact | Stage | Value | Status | Assignee |
|------|---------|-------|-------|--------|----------|
| Multi-Location Chain Expansion | Jane Smith | Discovery | $125,000 | Open | Shruti Desai |
| Santana Restaurant Group | Carlos Santana | Technical Review | $95,000 | Open | Asif Qureshi |
| Finance Corp Cafeteria System | David Beck | Proposal | £78,000 | Open | Riya Mehta |

### Restaurant Onboarding Deals

| Deal | Contact | Stage | Value | Status | Assignee |
|------|---------|-------|-------|--------|----------|
| Chhotu's Kitchen Onboarding | Chhotu Mishra | Initial Contact | $5,500 | Open | Ankit Arora |
| Abdul's Restaurant Setup | Abdul Mazhar | Demo Scheduled | $7,200 | Open | Imran Zahid |
| Naveen's Cafe Trial | Naveen Kumar | Trial Period | $6,800 | Open | Shruti Desai |
| Italian Box Complete Onboarding | Bharat Sharma | Onboarded | $8,900 | Won | Asif Qureshi |

## Analytics Summary

### Sales Pipeline
- **Total Deals**: 10 (6 open, 2 won, 2 lost)
- **Total Value**: $166,300
- **Average Deal Size**: $16,630
- **Win Rate**: 20% (2 won / 10 total)
- **Loss Rate**: 20% (2 lost / 10 total)
- **Weighted Value** (estimated): ~$85,000

### Enterprise Deals
- **Total Deals**: 3 (all open)
- **Total Value**: $220,000 + £78,000
- **Average Deal Size**: $106,667
- **Win Rate**: 0% (no closed deals yet)
- **Weighted Value** (estimated): ~$110,000

### Restaurant Onboarding
- **Total Deals**: 4 (3 open, 1 won)
- **Total Value**: $28,400
- **Average Deal Size**: $7,100
- **Win Rate**: 25% (1 won / 4 total)
- **Weighted Value** (estimated): ~$15,000

## Helper Functions

The mock file includes utility functions:

```typescript
// Get all stages for a specific pipeline
getPipelineStages(pipelineId: string): PipelineStage[]

// Get all deals for a specific pipeline
getPipelineDeals(pipelineId: string): Deal[]

// Get all deals in a specific stage
getStageDeals(stageId: string): Deal[]

// Get deals by status
getDealsByStatus(status: "open" | "won" | "lost"): Deal[]
```

## Usage Example

```typescript
import {
  samplePipelines,
  sampleStages,
  sampleDeals,
  getPipelineStages,
  getPipelineDeals,
  STAGE_COLORS,
} from "@/mocks";

// Get all pipelines
const pipelines = samplePipelines;

// Get stages for Sales Pipeline
const salesStages = getPipelineStages("pipeline-1");

// Get all deals in Sales Pipeline
const salesDeals = getPipelineDeals("pipeline-1");

// Get all won deals
const wonDeals = getDealsByStatus("won");

// Use stage colors for new stages
const newStageColor = STAGE_COLORS[0]; // #3b82f6 (blue)
```

## Contact Integration

All deals reference contacts from the `sampleContacts` mock data. The contact IDs match:
- IDs 1-20: Restaurant/business contacts
- IDs 21-28: Individual/corporate contacts

## Assignee Information

Deals are assigned to 5 team members:
- **Shruti Desai** (user-1) - shruti@foodchow.com
- **Asif Qureshi** (user-2) - asif@foodchow.com
- **Riya Mehta** (user-3) - riya@foodchow.com
- **Ankit Arora** (user-4) - ankit@foodchow.com
- **Imran Zahid** (user-5) - imran@foodchow.com

## Realistic Scenarios

The mock data includes realistic business scenarios:

1. **New leads** entering the pipeline
2. **Qualified prospects** moving through stages
3. **Active negotiations** with notes about payment terms
4. **Won deals** with successful closures
5. **Lost deals** with reasons (price, postponed)
6. **Enterprise deals** with high values and longer sales cycles
7. **Onboarding pipeline** with trial periods
8. **Multi-currency** support (USD, GBP)
9. **Expected close dates** ranging from past to future
10. **Detailed notes** for each deal

## Testing Scenarios

Use this mock data to test:

✅ Pipeline switching
✅ Drag-and-drop between stages
✅ Deal status changes (open → won/lost)
✅ Analytics calculations
✅ Weighted value computation
✅ Filtering by status
✅ Contact associations
✅ Assignee display
✅ Currency formatting
✅ Date handling
✅ Empty states (create new pipeline)
✅ Stage reordering
✅ Deal creation/editing
✅ Pipeline deletion
✅ Stage deletion (with deals check)

## Notes

- All timestamps use ISO 8601 format
- Dates are set in May-June 2026 for consistency
- Deal values range from $5,500 to $125,000
- Each pipeline demonstrates different use cases
- Contact data is integrated from existing mocks
- Stage colors follow a logical progression
- Notes include realistic business context
