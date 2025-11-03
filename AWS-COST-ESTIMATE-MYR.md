# AWS Monthly Cost Estimate - Insurance Affiliate Platform (MYR)

**Project:** Multi-Principal Insurance Affiliate Platform (Malaysia)  
**Tech Stack:** Node.js/Express Backend + React Admin Panel + MySQL Database  
**Region:** Asia Pacific (Singapore) - ap-southeast-1  
**Currency:** Malaysian Ringgit (MYR)  
**Exchange Rate:** 1 USD = 4.45 MYR (November 2025)  
**Date:** November 2025

---

## Quick Summary

| Deployment Option | USD/Month | **MYR/Month** | Best For |
|------------------|-----------|---------------|----------|
| **Option A: Cost-Optimized** | $95-110 | **RM 423-490** | MVP, < 1,000 users |
| **Option B: Production-Ready** | $310-380 | **RM 1,380-1,691** | 1,000-10,000 users |
| **Option C: High-Availability** | $900-1,200 | **RM 4,005-5,340** | 10,000+ users |

---

## OPTION A: Cost-Optimized Deployment

**Target:** Small startup, MVP launch, limited traffic  
**Monthly Cost:** **RM 423 - 490**

### Detailed Breakdown (MYR)

| Component | USD/Month | **MYR/Month** |
|-----------|-----------|---------------|
| EC2 t3.small | $16.94 | **RM 75.38** |
| RDS MySQL t3.micro | $14.71 | **RM 65.46** |
| Application Load Balancer | $24.24 | **RM 107.87** |
| S3 Storage | $0.47 | **RM 2.09** |
| CloudFront CDN | $7.50 | **RM 33.38** |
| Route 53 DNS | $0.90 | **RM 4.01** |
| CloudWatch Monitoring | $9.15 | **RM 40.72** |
| Data Transfer | $5.88 | **RM 26.17** |
| AWS Backup | $1.00 | **RM 4.45** |
| Secrets Manager | $2.05 | **RM 9.12** |
| **SUBTOTAL** | **$82.84** | **RM 368.65** |
| Buffer (15%) | $12.43 | **RM 55.31** |
| **TOTAL** | **$95.27** | **RM 423.95** |

**Cost Range:** RM 400 - 490/month

---

## OPTION B: Production-Ready Deployment

**Target:** Production environment, moderate traffic  
**Monthly Cost:** **RM 1,380 - 1,691**

### Detailed Breakdown (MYR)

| Component | USD/Month | **MYR/Month** |
|-----------|-----------|---------------|
| ECS Fargate (2 tasks) | $82.86 | **RM 368.73** |
| RDS MySQL Multi-AZ (t3.small) | $58.27 | **RM 259.30** |
| Application Load Balancer | $30.08 | **RM 133.86** |
| S3 Storage | $2.40 | **RM 10.68** |
| CloudFront CDN | $75.00 | **RM 333.75** |
| Route 53 DNS | $3.00 | **RM 13.35** |
| CloudWatch + X-Ray | $27.10 | **RM 120.60** |
| Data Transfer | $20.00 | **RM 89.00** |
| AWS Backup | $7.50 | **RM 33.38** |
| Secrets Manager | $4.50 | **RM 20.03** |
| SES Email Service | $0.12 | **RM 0.53** |
| **SUBTOTAL** | **$310.83** | **RM 1,383.20** |
| Optional WAF | $21.00 | **RM 93.45** |
| Buffer (10%) | $31.08 | **RM 138.31** |
| **TOTAL** | **$341.91** | **RM 1,521.50** |

**Without WAF:** RM 1,380 - 1,450/month  
**With WAF:** RM 1,550 - 1,691/month

---

## OPTION C: High-Availability Deployment

**Target:** Enterprise-grade, high traffic, mission-critical  
**Monthly Cost:** **RM 4,005 - 5,340**

### Detailed Breakdown (MYR)

| Component | USD/Month | **MYR/Month** |
|-----------|-----------|---------------|
| ECS Fargate (3-6 tasks) | $250-500 | **RM 1,113-2,225** |
| RDS MySQL (t3.medium Multi-AZ) | $120-180 | **RM 534-801** |
| ElastiCache Redis | $50-80 | **RM 223-356** |
| ALB (2 zones) | $40-60 | **RM 178-267** |
| S3 + Glacier | $30-50 | **RM 134-223** |
| CloudFront | $150-250 | **RM 668-1,113** |
| Route 53 | $5-10 | **RM 22-45** |
| CloudWatch Enhanced | $50-80 | **RM 223-356** |
| Data Transfer | $50-100 | **RM 223-445** |
| AWS Backup (cross-region) | $30-50 | **RM 134-223** |
| Secrets Manager | $5-10 | **RM 22-45** |
| SES | $5-15 | **RM 22-67** |
| WAF + Shield | $30-50 | **RM 134-223** |
| **SUBTOTAL** | **$815-1,435** | **RM 3,627-6,386** |
| Buffer (10%) | $82-144 | **RM 365-641** |
| **TOTAL** | **$897-1,579** | **RM 3,992-7,027** |

**Typical Range:** RM 4,450 - 5,340/month

---

## Cost Per User Analysis (MYR)

### Option A (Startup)
- Monthly Cost: **RM 424**
- Users: 500 active users
- **Cost per user: RM 0.85/user/month**

### Option B (Production)
- Monthly Cost: **RM 1,522**
- Users: 5,000 active users
- **Cost per user: RM 0.30/user/month**

### Option C (Enterprise)
- Monthly Cost: **RM 4,450**
- Users: 50,000 active users
- **Cost per user: RM 0.09/user/month**

---

## Phased Cost Roadmap (MYR)

```
Phase 1: MVP Launch (Months 1-3)
└── RM 424/month (Option A)
    └── Validate product-market fit
    └── Test core features
    └── Gather user feedback

Phase 2: Early Growth (Months 4-6)
└── RM 890/month (Scaled Option A)
    └── Increased traffic
    └── More storage
    └── Enhanced monitoring

Phase 3: Production Launch (Months 7-12)
└── RM 1,522/month (Option B)
    └── Multi-AZ database
    └── Auto-scaling
    └── High availability

Phase 4: Scale (Year 2+)
└── RM 2,225 - 4,450/month (Option B/C)
    └── Caching layer
    └── Advanced security
    └── Enterprise features
```

---

## Cost Optimization Strategies (MYR Savings)

### 1. Reserved Instances (1-Year Commitment)
```
Savings: 30-40% on compute
Option B with Reserved Instances:
- Before: RM 1,522/month
- After:  RM 1,318/month
- Savings: RM 204/month (RM 2,448/year)
```

### 2. Savings Plans
```
Commit to RM 670/month for 1 year:
- Savings: 20% = RM 134/month
- Total saved: RM 1,608/year
```

### 3. S3 Lifecycle Policies
```
Move old documents to Glacier after 90 days:
- Savings: 84% on archived data
- Example: RM 89/month → RM 14/month
- Savings: RM 75/month
```

### 4. Auto Scaling (Off-Peak)
```
Scale down during off-peak hours:
- Night: 1 instance instead of 2
- Weekend: Reduce by 50%
- Potential savings: RM 267-445/month (20-30%)
```

---

## Additional Monthly Costs (MYR)

### 1. Domain & DNS
```
Domain Registration: RM 5-7/month (RM 60-80/year)
```

### 2. Third-Party Services
```
SMS Gateway (OTP): RM 223-890/month
- Typical: 10,000 SMS × RM 0.02-0.05 each
Email Marketing: RM 0-223/month
Monitoring Tools: RM 0-445/month (optional)
```

### 3. Development & Testing
```
Staging Environment: RM 127-223/month (30% of production)
Testing/QA: RM 89-223/month
```

### 4. AWS Support Plans
```
Developer: RM 129/month
Business: RM 445/month (recommended for production)
```

### 5. Malaysian Service Tax
```
Malaysia Service Tax: 8% on AWS services
Option A: RM 424 + 8% = RM 458/month
Option B: RM 1,522 + 8% = RM 1,644/month
Option C: RM 4,450 + 8% = RM 4,806/month
```

---

## Realistic Total Monthly Cost (Including Tax)

### Option A: Startup Package
```
AWS Services:           RM   424
Service Tax (8%):       RM    34
Domain:                 RM     6
SMS Gateway:            RM   100
────────────────────────────────
TOTAL:                  RM   564/month
```

### Option B: Production Package
```
AWS Services:           RM 1,522
Service Tax (8%):       RM   122
Domain:                 RM     6
SMS Gateway:            RM   223
Email Service:          RM    50
AWS Support:            RM   445
────────────────────────────────
TOTAL:                  RM 2,368/month
```

### Option C: Enterprise Package
```
AWS Services:           RM 4,450
Service Tax (8%):       RM   356
Domain:                 RM     6
SMS Gateway:            RM   445
Email Service:          RM   100
AWS Support:            RM   445
Security & Compliance:  RM   223
────────────────────────────────
TOTAL:                  RM 6,025/month
```

---

## Recommendation for Malaysian Market

### Start Small, Scale Smart

**Month 1-3: MVP Phase**
- **Budget: RM 550-650/month**
- Option A + Basic services
- Focus on validation

**Month 4-6: Growth Phase**
- **Budget: RM 1,000-1,200/month**
- Scaled Option A or Entry Option B
- Add monitoring and support

**Month 7-12: Production Phase**
- **Budget: RM 2,400-2,800/month**
- Full Option B with support
- High availability enabled

**Year 2+: Scale Phase**
- **Budget: RM 4,000-6,500/month**
- Option C or Custom
- Enterprise features

---

## Cost Comparison with Local Providers

### AWS (Option B)
```
Cost: RM 1,522/month
Pros: Global infrastructure, reliability, scalability
Cons: Higher cost, foreign currency exposure
```

### Local VPS (Alternative)
```
Cost: RM 200-400/month
Pros: Lower cost, local payment
Cons: Limited scalability, self-managed
```

### Hybrid Approach
```
Cost: RM 800-1,200/month
Setup:
- Database: AWS RDS (RM 259)
- Compute: Local VPS (RM 200)
- Storage: AWS S3 (RM 11)
- CDN: CloudFront (RM 334)
- Monitoring: Local/Self-hosted
```

---

## Financial Planning

### First Year Total Cost Projection

**Conservative (Option A → B Transition)**
```
Q1 (Months 1-3):    RM  550 × 3 = RM  1,650
Q2 (Months 4-6):    RM  900 × 3 = RM  2,700
Q3 (Months 7-9):    RM 1,800 × 3 = RM  5,400
Q4 (Months 10-12):  RM 2,400 × 3 = RM  7,200
────────────────────────────────────────────
First Year Total:                RM 16,950
Monthly Average:                 RM  1,413
```

**Aggressive Growth (Option B from Month 4)**
```
Q1 (Months 1-3):    RM  550 × 3 = RM  1,650
Q2 (Months 4-6):    RM 2,400 × 3 = RM  7,200
Q3 (Months 7-9):    RM 2,400 × 3 = RM  7,200
Q4 (Months 10-12):  RM 2,800 × 3 = RM  8,400
────────────────────────────────────────────
First Year Total:                RM 24,450
Monthly Average:                 RM  2,038
```

---

## Key Insights for Malaysia

### 1. Currency Considerations
- AWS bills in USD, subject to exchange rate fluctuations
- Consider hedging or budgeting 10-15% buffer for forex
- Current rate: 1 USD = RM 4.45

### 2. Tax Implications
- 8% Malaysian service tax applies
- Eligible for tax deductions as business expense
- Keep proper documentation for SSM compliance

### 3. Local Alternatives
- For very early stage: Consider local VPS (RM 200-400)
- For production: AWS/Azure/GCP recommended
- Hybrid: Use local for dev, AWS for production

### 4. Insurance Industry Requirements
- Bank Negara Malaysia (BNM) compliance may require:
  - Data residency in Malaysia
  - Enhanced security (add RM 200-500/month)
  - Audit logging
  - Disaster recovery

---

## Summary & Recommendations

### For Insurance Affiliate Platform:

**Start with Option A** (RM 424/month) if:
✅ MVP/Testing phase  
✅ < 1,000 users expected  
✅ Budget-conscious  
✅ Can tolerate some downtime  
✅ Testing business model

**Move to Option B** (RM 1,522/month) when:
✅ Product validated  
✅ 1,000+ active affiliates  
✅ Need 99.9% uptime  
✅ Handling real commissions  
✅ Generating revenue  
✅ BNM compliance required

**Scale to Option C** (RM 4,450+/month) when:
✅ 10,000+ users  
✅ High transaction volume  
✅ Multiple insurance principals  
✅ Enterprise SLA needed  
✅ Strong revenue stream

---

## Final Budget Recommendation

```
YEAR 1 BUDGET: RM 17,000 - 25,000
MONTHLY AVERAGE: RM 1,400 - 2,100

Breakdown:
- AWS Infrastructure: 65-70%
- Third-party Services: 15-20%
- Support & Monitoring: 10-15%
- Contingency: 10%
```

---

**Exchange Rate:** 1 USD = 4.45 MYR  
**Last Updated:** November 2, 2025  
**Note:** Prices subject to change based on USD/MYR exchange rate fluctuations

**Service Tax:** Malaysian service tax (8%) applies to all AWS services  
**Payment:** Credit card or bank transfer (USD billing)

