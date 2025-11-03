# AWS Monthly Cost Estimate - Insurance Affiliate Platform

**Project:** Multi-Principal Insurance Affiliate Platform (Malaysia)  
**Tech Stack:** Node.js/Express Backend + React Admin Panel + MySQL Database  
**Region:** Asia Pacific (Singapore) - ap-southeast-1  
**Date:** November 2025

---

## Architecture Overview

### Application Components
1. **Backend API** - Node.js/Express (TypeScript)
2. **Admin Panel** - React SPA (Vite + TypeScript)
3. **Database** - MySQL (Prisma ORM)
4. **Static Assets** - Landing pages, images, documents
5. **Authentication** - OAuth2 (Google, Facebook)

### AWS Services Required
- EC2 or ECS/Fargate (Compute)
- RDS MySQL (Database)
- S3 (Static assets, file storage)
- CloudFront (CDN)
- Application Load Balancer
- Route 53 (DNS)
- Certificate Manager (SSL/TLS)
- CloudWatch (Monitoring & Logs)

---

## Deployment Architecture Options

### Option A: Cost-Optimized (Startup) - **~USD 110-145/month**
For small scale (< 1,000 users, < 10,000 transactions/month)

### Option B: Production-Ready - **~USD 250-350/month**
For medium scale (1,000-10,000 users, moderate traffic)

### Option C: High-Availability - **~USD 500-700/month**
For large scale (10,000+ users, high traffic, multi-AZ)

---

## OPTION A: Cost-Optimized Deployment

**Target:** Small startup, MVP launch, limited traffic  
**Estimated Users:** < 1,000 active users  
**Transactions:** < 10,000/month

### 1. Compute - EC2 t3.small
```
Service: EC2 Instance (t3.small)
- vCPU: 2
- RAM: 2 GB
- Network: Up to 5 Gbps
- Instance Hours: 730 hrs/month (24/7)

Cost: $0.0232/hour × 730 hours = $16.94/month
```

**Note:** Single instance running both API + Admin Panel

### 2. Database - RDS MySQL t3.micro (Single-AZ)
```
Service: RDS MySQL 8.0 (db.t3.micro)
- vCPU: 2
- RAM: 1 GB
- Storage: 20 GB SSD
- Backup: 7 days retention (20 GB)
- Single-AZ (not multi-AZ)

Instance Cost: $0.017/hour × 730 hours = $12.41/month
Storage Cost: $0.115/GB × 20 GB = $2.30/month
Backup Storage: 20 GB free (same as allocated storage)

Total: $14.71/month
```

### 3. Load Balancer - Application Load Balancer
```
Service: ALB
- LCU Hours: 730 hours
- Processed Data: ~100 GB/month

ALB Hours: $0.0252/hour × 730 hours = $18.40/month
LCU Cost: $0.008/LCU × 730 hours = $5.84/month

Total: $24.24/month
```

### 4. Storage - S3 Standard
```
Service: S3 Standard
- Static files: 5 GB (admin panel, documents)
- User uploads: 10 GB (profile pics, documents)
- Requests: 100,000 GET, 10,000 PUT

Storage: $0.025/GB × 15 GB = $0.38/month
GET Requests: $0.0004 per 1,000 = $0.04/month
PUT Requests: $0.005 per 1,000 = $0.05/month

Total: $0.47/month
```

### 5. CDN - CloudFront
```
Service: CloudFront
- Data Transfer: 50 GB/month
- HTTPS Requests: 500,000/month

Data Transfer: $0.140/GB × 50 GB = $7.00/month
HTTPS Requests: $0.01 per 10,000 = $0.50/month

Total: $7.50/month
```

### 6. DNS - Route 53
```
Service: Route 53
- Hosted Zones: 1
- Queries: 1 million/month

Hosted Zone: $0.50/month
Queries: $0.40 per million = $0.40/month

Total: $0.90/month
```

### 7. SSL/TLS - Certificate Manager
```
Service: AWS Certificate Manager
- Public SSL Certificates: FREE
- Private Certificates: Not used

Total: $0.00/month
```

### 8. Monitoring - CloudWatch
```
Service: CloudWatch
- Logs: 5 GB ingestion, 5 GB storage
- Metrics: 20 custom metrics
- Alarms: 5 alarms

Logs Ingestion: $0.50/GB × 5 GB = $2.50/month
Logs Storage: $0.03/GB × 5 GB = $0.15/month
Custom Metrics: $0.30/metric × 20 = $6.00/month
Alarms: $0.10/alarm × 5 = $0.50/month
(First 10 alarms free)

Total: $9.15/month
```

### 9. Data Transfer
```
Service: Data Transfer OUT
- To Internet: 50 GB/month
- First 1 GB: FREE
- Next 49 GB: $0.12/GB

Cost: $0.12 × 49 GB = $5.88/month
```

### 10. Backup - AWS Backup (Optional)
```
Service: AWS Backup
- EBS Snapshots: 20 GB
- Retention: 7 days

Storage: $0.05/GB × 20 GB = $1.00/month
```

### 11. Secrets Manager (Optional)
```
Service: AWS Secrets Manager
- Secrets: 5 (DB, JWT, OAuth keys)
- API Calls: 10,000/month

Secrets: $0.40/secret × 5 = $2.00/month
API Calls: $0.05 per 10,000 = $0.05/month

Total: $2.05/month
```

### OPTION A TOTAL COST
```
Component                     Monthly Cost
─────────────────────────────────────────
EC2 (t3.small)               $  16.94
RDS MySQL (t3.micro)         $  14.71
Application Load Balancer     $  24.24
S3 Storage                   $   0.47
CloudFront CDN               $   7.50
Route 53 DNS                 $   0.90
CloudWatch                   $   9.15
Data Transfer                $   5.88
AWS Backup                   $   1.00
Secrets Manager              $   2.05
─────────────────────────────────────────
SUBTOTAL                     $  82.84/month
Reserve (15% buffer)         $  12.43
─────────────────────────────────────────
ESTIMATED TOTAL              ~$ 95/month

RANGE: $90 - $110/month
```

---

## OPTION B: Production-Ready Deployment

**Target:** Production environment, moderate traffic  
**Estimated Users:** 1,000 - 10,000 active users  
**Transactions:** 10,000 - 100,000/month

### 1. Compute - ECS Fargate (Recommended)
```
Service: ECS Fargate
- vCPU: 1 vCPU × 2 tasks = 2 vCPU
- RAM: 2 GB × 2 tasks = 4 GB
- Running: 24/7

vCPU Cost: $0.04656/vCPU/hour × 2 × 730 = $67.94/month
Memory Cost: $0.00511/GB/hour × 4 × 730 = $14.92/month

Total: $82.86/month
```

**Alternative: EC2 t3.medium**
```
Instance: t3.medium (2 vCPU, 4 GB RAM)
Cost: $0.0464/hour × 730 hours = $33.87/month
(Plus $20/month for Auto Scaling Group with 2 instances = $53.87)
```

### 2. Database - RDS MySQL t3.small (Multi-AZ)
```
Service: RDS MySQL 8.0 (db.t3.small)
- vCPU: 2
- RAM: 2 GB
- Storage: 50 GB SSD
- Backup: 14 days retention
- Multi-AZ: YES (High availability)

Instance Cost: $0.034/hour × 730 hours = $24.82/month
Multi-AZ: $24.82 × 2 = $49.64/month
Storage: $0.115/GB × 50 GB = $5.75/month
Backup Storage: 50 GB free + 25 GB extra = $2.88/month
IOPS: Included in GP2

Total: $58.27/month
```

### 3. Load Balancer - Application Load Balancer
```
Service: ALB
- LCU Hours: 730 hours
- Processed Data: ~500 GB/month

ALB Hours: $0.0252/hour × 730 hours = $18.40/month
LCU Cost: $0.008/LCU × 730 hours × 2 = $11.68/month

Total: $30.08/month
```

### 4. Storage - S3 Standard + S3 Intelligent-Tiering
```
Service: S3
- Static files: 10 GB (Standard)
- User uploads: 100 GB (Intelligent-Tiering)
- Requests: 1M GET, 100K PUT

Storage (Standard): $0.025/GB × 10 GB = $0.25/month
Storage (Intelligent): $0.0125/GB × 100 GB = $1.25/month
GET Requests: $0.0004 per 1,000 × 1,000 = $0.40/month
PUT Requests: $0.005 per 1,000 × 100 = $0.50/month

Total: $2.40/month
```

### 5. CDN - CloudFront
```
Service: CloudFront
- Data Transfer: 500 GB/month
- HTTPS Requests: 5 million/month

Data Transfer: $0.140/GB × 500 GB = $70.00/month
HTTPS Requests: $0.01 per 10,000 × 500 = $5.00/month

Total: $75.00/month
```

### 6. DNS - Route 53
```
Service: Route 53
- Hosted Zones: 2 (main + staging)
- Queries: 5 million/month

Hosted Zones: $0.50 × 2 = $1.00/month
Queries: $0.40 per million × 5 = $2.00/month

Total: $3.00/month
```

### 7. Monitoring - CloudWatch + X-Ray
```
Service: CloudWatch + X-Ray
- Logs: 20 GB ingestion, 20 GB storage
- Metrics: 50 custom metrics
- Alarms: 20 alarms
- X-Ray Traces: 100,000/month

CloudWatch Logs: $0.50/GB × 20 + $0.03/GB × 20 = $10.60/month
Custom Metrics: $0.30 × 50 = $15.00/month
Alarms: $0.10 × 10 (beyond free tier) = $1.00/month
X-Ray: $5.00 per 1M traces = $0.50/month

Total: $27.10/month
```

### 8. Data Transfer
```
Service: Data Transfer OUT
- To Internet: 500 GB/month

Cost: $0.12 × 500 GB = $60.00/month
(Reduced via CloudFront)
Actual: ~$20.00/month
```

### 9. Backups - AWS Backup
```
Service: AWS Backup
- RDS Snapshots: 100 GB
- EC2/EBS Snapshots: 50 GB
- Retention: 30 days

Storage: $0.05/GB × 150 GB = $7.50/month
```

### 10. Secrets Manager
```
Service: Secrets Manager
- Secrets: 10
- API Calls: 100,000/month

Secrets: $0.40 × 10 = $4.00/month
API Calls: $0.05 per 10,000 × 10 = $0.50/month

Total: $4.50/month
```

### 11. Email Service - SES (Simple Email Service)
```
Service: Amazon SES
- Emails: 10,000 outbound/month
- Attachments: 1 GB

Email Cost: Free for first 62,000/month (EC2 hosted)
Data Transfer: $0.12/GB = $0.12/month

Total: $0.12/month
```

### 12. WAF (Web Application Firewall) - Optional
```
Service: AWS WAF
- Web ACL: 1
- Rules: 10
- Requests: 10 million/month

Web ACL: $5.00/month
Rules: $1.00 × 10 = $10.00/month
Requests: $0.60 per million × 10 = $6.00/month

Total: $21.00/month
```

### OPTION B TOTAL COST
```
Component                     Monthly Cost
─────────────────────────────────────────
ECS Fargate                  $  82.86
RDS MySQL Multi-AZ           $  58.27
Application Load Balancer     $  30.08
S3 Storage                   $   2.40
CloudFront CDN               $  75.00
Route 53 DNS                 $   3.00
CloudWatch + X-Ray           $  27.10
Data Transfer                $  20.00
AWS Backup                   $   7.50
Secrets Manager              $   4.50
SES Email                    $   0.12
─────────────────────────────────────────
SUBTOTAL                     $ 310.83/month
Optional WAF                 $  21.00
Reserve (10% buffer)         $  31.08
─────────────────────────────────────────
ESTIMATED TOTAL              ~$ 342/month

WITHOUT WAF: ~$310/month
WITH WAF:    ~$363/month

RANGE: $300 - $380/month
```

---

## OPTION C: High-Availability Deployment

**Target:** Enterprise-grade, high traffic, mission-critical  
**Estimated Users:** 10,000+ active users  
**Transactions:** 100,000+/month

### Key Differences from Option B:
- **Auto Scaling:** 3-6 ECS tasks or EC2 instances
- **Database:** RDS t3.medium or r6g.large (Multi-AZ)
- **Caching:** ElastiCache Redis (for sessions, API cache)
- **Storage:** More S3 usage, S3 Glacier for archives
- **CDN:** Higher CloudFront usage
- **Monitoring:** Enhanced monitoring, more alarms
- **Security:** WAF + Shield Standard
- **Disaster Recovery:** Cross-region backups

### Cost Breakdown
```
Component                     Monthly Cost
─────────────────────────────────────────
ECS Fargate (3-6 tasks)      $ 250-500
RDS MySQL (t3.medium Multi)  $ 120-180
ElastiCache Redis            $  50-80
ALB (2 zones)                $  40-60
S3 + Glacier                 $  30-50
CloudFront                   $ 150-250
Route 53                     $   5-10
CloudWatch Enhanced          $  50-80
Data Transfer                $  50-100
AWS Backup (cross-region)    $  30-50
Secrets Manager              $   5-10
SES                          $   5-15
WAF + Shield                 $  30-50
─────────────────────────────────────────
SUBTOTAL                     $ 815-1,435
Reserve (10% buffer)         $  82-144
─────────────────────────────────────────
ESTIMATED TOTAL              $ 900-1,580/month

TYPICAL RANGE: $1,000-1,200/month
```

---

## Cost Optimization Strategies

### 1. **Use Reserved Instances** (Save 30-40%)
```
Option B with 1-year Reserved Instances:
- RDS: Save ~30% = $17/month savings
- EC2/ECS: Save ~35% = $29/month savings
Total Savings: ~$46/month (15% reduction)
```

### 2. **Savings Plans** (Save 20-30%)
```
Commit to $150/month compute for 1 year:
- Savings: 20% = $30/month
- Flexible across EC2, Fargate, Lambda
```

### 3. **S3 Lifecycle Policies**
```
Move old documents to S3 Glacier after 90 days:
- Standard: $0.025/GB
- Glacier: $0.004/GB
Savings: 84% on archived data
```

### 4. **CloudFront Cost Reduction**
```
- Enable compression
- Optimize cache hit ratio
- Use Regional Edge Caches
Potential savings: 20-30%
```

### 5. **Database Optimization**
```
- Use RDS Proxy for connection pooling
- Optimize queries (reduce IOPS)
- Enable Performance Insights
Potential savings: 15-25%
```

### 6. **Auto Scaling**
```
Scale down during off-peak hours:
- Night: 1 instance instead of 2
- Weekend: Reduce capacity by 50%
Potential savings: 20-30% on compute
```

---

## Additional Costs to Consider

### 1. **Domain Registration**
```
Route 53 Domain: $12-15/year (~$1.25/month)
```

### 2. **Third-Party Services**
```
- SMS Gateway (for OTP): $50-200/month
- Email Marketing: $0-50/month (if > 10K emails)
- Monitoring (DataDog/New Relic): $0-100/month
```

### 3. **Development & Testing**
```
- Staging Environment: 30-50% of production cost
- Testing: $20-50/month
```

### 4. **Support Plans**
```
- Developer: $29/month
- Business: $100/month (recommended for production)
- Enterprise: $15,000/month (not needed for this scale)
```

---

## Recommended Starting Point

### Phase 1: MVP Launch (Months 1-3)
**Use Option A:** ~$100/month
- Single EC2 instance
- Small RDS instance
- Basic monitoring
- Validate product-market fit

### Phase 2: Growth (Months 4-12)
**Upgrade to Option B:** ~$300-350/month
- Switch to ECS Fargate
- Multi-AZ RDS
- Enhanced monitoring
- Auto-scaling enabled

### Phase 3: Scale (Year 2+)
**Option C or Custom:** $500-1,000/month
- High availability
- Caching layer
- Advanced security
- Global CDN

---

## Cost Summary Comparison

| Component | Option A | Option B | Option C |
|-----------|----------|----------|----------|
| **Compute** | $17 | $83 | $250-500 |
| **Database** | $15 | $58 | $120-180 |
| **Load Balancer** | $24 | $30 | $40-60 |
| **Storage** | $1 | $2 | $30-50 |
| **CDN** | $8 | $75 | $150-250 |
| **Monitoring** | $9 | $27 | $50-80 |
| **Other** | $21 | $36 | $150-260 |
| **Buffer (10-15%)** | $12 | $31 | $100-150 |
| **TOTAL** | **$95-110** | **$310-380** | **$900-1,200** |

---

## Cost Per User Analysis

### Option A (Startup)
- Monthly Cost: $100
- Users: 500 active users
- Cost per user: $0.20/user/month

### Option B (Production)
- Monthly Cost: $350
- Users: 5,000 active users
- Cost per user: $0.07/user/month

### Option C (Enterprise)
- Monthly Cost: $1,000
- Users: 50,000 active users
- Cost per user: $0.02/user/month

---

## Conclusion & Recommendations

### For Your Insurance Affiliate Platform:

**Start with Option A** (~$100/month) if:
- ✅ MVP/Testing phase
- ✅ < 1,000 users expected
- ✅ Budget-conscious
- ✅ Can tolerate some downtime

**Move to Option B** (~$350/month) when:
- ✅ Product validated
- ✅ 1,000+ active users
- ✅ Need 99.9% uptime
- ✅ Revenue generating
- ✅ Handling sensitive financial data

**Scale to Option C** ($1,000+/month) when:
- ✅ 10,000+ users
- ✅ High transaction volume
- ✅ Require 99.99% uptime
- ✅ Enterprise customers
- ✅ Compliance requirements (BNM regulations)

### Final Estimate for Launch:
```
Month 1-3:   $100/month  (MVP)
Month 4-6:   $200/month  (Growth)
Month 7-12:  $350/month  (Production)
Year 2:      $500-800/month (Scale)
```

---

## Notes

1. **All prices in USD** for AWS ap-southeast-1 (Singapore)
2. **Prices as of November 2025** - subject to change
3. **GST/VAT not included** (Malaysia: 8% service tax applies)
4. **Data transfer within AWS** regions: FREE
5. **First year may have AWS Free Tier** benefits (reduce first month by ~$50)

---

**Document Created:** November 2025  
**Last Updated:** November 2025  
**Next Review:** Quarterly

