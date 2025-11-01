# Renewal Commission Feature 🔄

## 🎯 Feature Overview

Added policy renewal cycle calculations to show recurring commission income over time, making the simulation more realistic for insurance and subscription-based products.

---

## ✅ Commission Structure Clarification

### **The Correct Perspective:**

From the perspective of DOWNLINE members looking UP at the root:

- **Root earns T0%** from their own sales
- **Direct children see root as T1 upline** → Root earns T1% from direct children's sales
- **Grandchildren see root as T2 upline** → Root earns T2% from grandchildren's sales

### **In Simple Terms:**

```
Root (You)
├─ Earn T0% from YOUR own sales
├─ Earn T1% from direct children (they see you as their T1 upline)
└─ Earn T2% from grandchildren (they see you as their T2 upline)
```

---

## 🔄 Renewal Cycle Options

### **Available Cycles:**
1. **Monthly** - 12 renewals per year
2. **Quarterly** - 4 renewals per year
3. **Semi-Annually** - 2 renewals per year
4. **Annually** - 1 renewal per year

### **Configuration:**
- **Policy Renewal Cycle** - How often policies renew
- **Number of Renewal Periods** - Total periods to calculate (1-120)

---

## 💰 Commission Calculations

### **Per Cycle Commission:**
```
Commission earned in ONE renewal cycle
Example: If annually, this is commission for 1 year
```

### **Recurring Annual Income:**
```
Commission × Cycles per year

Examples:
- Monthly: Commission × 12
- Quarterly: Commission × 4
- Semi-Annually: Commission × 2
- Annually: Commission × 1
```

### **Lifetime Commission:**
```
Commission × Number of renewal periods

Examples:
- 12 monthly periods: Commission × 12
- 4 quarterly periods: Commission × 4
- 5 annual periods: Commission × 5
```

---

## 📊 Example Scenario

### **Configuration:**
```
Product: Motor Insurance
Price: RM 1,000
Network: 3 children, 3 levels
Commission: 5% → 2% → 1%
Renewal: Annually
Periods: 5 years
```

### **Network Sales:**
```
You (T0): 1 sale
Direct Children (T1): 9 sales
Grandchildren (T2): 27 sales
Total: 37 sales
```

### **Commission Breakdown:**

**Per Cycle (Annual):**
```
T0: 1 × RM 1,000 × 5.0% = RM 50
T1: 9 × RM 1,000 × 2.0% = RM 180
T2: 27 × RM 1,000 × 1.0% = RM 270
────────────────────────────────
Total Per Cycle: RM 500
```

**Recurring Annual Income:**
```
RM 500 × 1 (annually) = RM 500/year
```

**Lifetime Commission (5 years):**
```
RM 500 × 5 years = RM 2,500
```

---

## 📈 Monthly Example

### **Same network, but monthly renewals:**

**Per Cycle (Monthly):**
```
Commission = RM 500/month
```

**Recurring Annual Income:**
```
RM 500 × 12 months = RM 6,000/year
```

**Lifetime Commission (12 months):**
```
RM 500 × 12 = RM 6,000
```

---

## 🎨 UI Components

### **New Configuration Fields:**

```
┌─────────────────────────────────┐
│ Policy Renewal Cycle            │
│ [v] Annually                    │
│ ├─ Monthly                      │
│ ├─ Quarterly                    │
│ ├─ Semi-Annually                │
│ └─ Annually                     │
│                                 │
│ Number of Renewal Periods       │
│ [    5    ]                     │
│ Total periods to calculate      │
└─────────────────────────────────┘
```

### **Updated Results Display:**

```
┌─────────────────────────────────┐
│ 📈 Your Potential Returns       │
├─────────────────────────────────┤
│ Total Network Sales: 37 units  │
│                                 │
│ Network Revenue: RM 37,000.00  │
│                                 │
│ Commission Per Cycle: RM 500   │
│ (One renewal cycle)             │
│                                 │
│ Recurring Annual Income:        │
│ RM 500.00                       │
│ (Annualized commission)         │
│                                 │
│ 💰 Lifetime Commission:         │
│ RM 2,500.00                     │
│ (5 annually)                    │
└─────────────────────────────────┘
```

---

## 🔢 Formula Details

### **Cycles Per Year:**
```typescript
const cyclesPerYear = {
  'monthly': 12,
  'quarterly': 4,
  'semi-annually': 2,
  'annually': 1
}[renewalCycle];
```

### **Recurring Annual Income:**
```typescript
const recurringCommission = perCycleCommission × cyclesPerYear;
```

### **Lifetime Commission:**
```typescript
const lifetimeCommission = perCycleCommission × renewalPeriods;
```

---

## 🎯 Use Cases

### **Use Case 1: Long-term Planning**
```
Question: "What's my potential income over 10 years?"

Config:
- Renewal: Annually
- Periods: 10
- See: Lifetime Commission = 10 years of passive income
```

### **Use Case 2: Monthly Income Goal**
```
Question: "How much monthly income can I make?"

Config:
- Renewal: Monthly
- Periods: 12
- See: Commission Per Cycle = monthly income
```

### **Use Case 3: Comparing Products**
```
Compare:
- Product A: RM 500/month × 12 = RM 6,000/year
- Product B: RM 1,000 annually = RM 1,000/year

Product A has better recurring income!
```

### **Use Case 4: Retention Value**
```
Calculate value of keeping customers:
- First year: RM 500
- 5 years: RM 2,500
- 10 years: RM 5,000

Shows importance of customer retention!
```

---

## 📊 Results Breakdown

### **5 Key Metrics:**

1. **Total Network Sales**
   - Units sold across entire network
   - Example: 37 units

2. **Network Revenue**
   - Total monetary value
   - Example: RM 37,000

3. **Commission Per Cycle**
   - What you earn per renewal
   - Example: RM 500

4. **Recurring Annual Income**
   - Annualized commission
   - Example: RM 6,000/year (if monthly)

5. **Lifetime Commission**
   - Total over all periods
   - Example: RM 2,500 (5 years)

---

## 🎓 Real-World Application

### **Insurance Example:**

**Motor Insurance Product:**
- Annual premium: RM 1,000
- Customer typically renews for 5 years
- Your network: 37 active policies

**Your Income:**
```
Year 1: RM 500
Year 2: RM 500 (renewals)
Year 3: RM 500 (renewals)
Year 4: RM 500 (renewals)
Year 5: RM 500 (renewals)
──────────────────────
Total: RM 2,500 from these 37 policies
```

**Key Insight:** Even after initial sale, you continue earning from renewals!

---

## 💡 Commission Perspective Explained

### **The Hierarchy:**

```
From downline's perspective looking UP:

          Root (You)
            ↑
            │ Root is T1 upline to direct children
            │ (Root earns T1% from them)
            │
      Direct Children
            ↑
            │ Root is T2 upline to grandchildren
            │ (Root earns T2% from them)
            │
      Grandchildren
```

### **What It Means:**

**Direct child's view:**
- "My direct parent (root) is my T1 upline"
- "Root earns T1% commission from my sales"

**Grandchild's view:**
- "My grandparent (root) is my T2 upline"
- "Root earns T2% commission from my sales"

**Root's view:**
- "I earn T0% from my own sales"
- "I earn T1% from my direct children"
- "I earn T2% from my grandchildren"

---

## 🔄 Renewal Assumptions

### **Default Assumptions:**
- All policies renew at the same time
- 100% renewal rate (no churn)
- Same price per cycle
- Same network structure maintained

### **Real-World Considerations:**
These are idealized scenarios. Actual results will vary based on:
- Customer retention rates
- Price changes
- Network growth/shrinkage
- Market conditions

---

## 📱 Responsive Behavior

### **Desktop:**
- Full controls visible
- Clear labels
- Detailed results

### **Mobile:**
- Dropdown menus
- Compact layout
- Essential metrics prioritized

---

## 🎯 Key Benefits

### **For Users:**
- ✅ **See long-term potential** - Not just one-time commission
- ✅ **Plan realistically** - Understand recurring income
- ✅ **Compare products** - Which has better lifetime value?
- ✅ **Set goals** - Target specific income levels

### **For Business:**
- ✅ **Demonstrate value** - Show passive income potential
- ✅ **Attract affiliates** - Recurring income is attractive
- ✅ **Realistic projections** - Based on renewal cycles
- ✅ **Product comparison** - Help affiliates choose products

---

## 🧪 Testing Checklist

- [ ] Monthly cycle shows 12× annual
- [ ] Quarterly shows 4× annual
- [ ] Semi-annually shows 2× annual
- [ ] Annually shows 1× annual
- [ ] Lifetime calculates correctly
- [ ] UI updates in real-time
- [ ] All periods validate (1-120)
- [ ] Results display properly

---

## 🎊 Summary

**New Features:**
- ✅ Policy renewal cycle selection
- ✅ Number of renewal periods
- ✅ Per-cycle commission calculation
- ✅ Recurring annual income projection
- ✅ Lifetime commission total

**Commission Perspective Clarified:**
- ✅ Root = T0 (own sales)
- ✅ Direct children = T1 (from root's perspective)
- ✅ Grandchildren = T2 (from root's perspective)
- ✅ Downline sees root as their upline tier

**Benefits:**
- ✅ More realistic income projections
- ✅ Shows recurring income potential
- ✅ Helps with long-term planning
- ✅ Demonstrates retention value

---

**Simulation now includes renewal cycles for accurate recurring income projections!** 🎉
