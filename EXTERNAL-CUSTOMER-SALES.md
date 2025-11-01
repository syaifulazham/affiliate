# External Customer Sales Feature 🛒

## 🎯 Overview

Enhanced the commission simulation to include **external customer sales** (non-member purchases). Previously, the simulation only assumed each member renews their own policy (1 sale per member). Now you can model real-world scenarios where members sell to external customers.

---

## ✅ What Changed

### **Before (Limited):**
```
❌ Each member only sells 1 product (their own renewal)
❌ No way to model sales to external customers
❌ Underestimates real earning potential
```

### **After (Enhanced):**
```
✅ Configurable sales per member
✅ Includes member renewals + external sales
✅ Realistic income projections
```

---

## 🎨 New Configuration Field

### **"Average Sales per Member"**

Located in the Configuration Panel:

```
┌─────────────────────────────────────┐
│ Average Product Price (RM)          │
│ [1000]                              │
├─────────────────────────────────────┤
│ Direct Children per Member          │
│ [3]                                 │
├─────────────────────────────────────┤
│ Average Sales per Member  ← NEW!   │
│ [2.5]                               │
│ Products sold per member (own       │
│ renewal + external customers)       │
└─────────────────────────────────────┘
```

**Input Details:**
- **Type:** Number (decimal allowed)
- **Default:** 1 (own renewal only)
- **Step:** 0.5
- **Example Values:**
  - `1.0` = Only own renewals
  - `2.0` = Own renewal + 1 external customer
  - `3.5` = Own renewal + 2.5 external customers (average)
  - `5.0` = Own renewal + 4 external customers

---

## 🧮 How It Works

### **Formula:**
```
Total Sales = Total Members × Sales Per Member
```

### **Example 1: Conservative (1 sale per member)**
```
Network: 13 members
Sales per member: 1.0

Total Sales = 13 × 1.0 = 13 products
```

### **Example 2: Moderate (2 sales per member)**
```
Network: 13 members
Sales per member: 2.0

Total Sales = 13 × 2.0 = 26 products
```

### **Example 3: Aggressive (5 sales per member)**
```
Network: 13 members
Sales per member: 5.0

Total Sales = 13 × 5.0 = 65 products
```

---

## 📊 Real-World Scenarios

### **Scenario A: Insurance Agent Network**

**Configuration:**
- Average Price: RM1,500
- Direct Children: 3
- **Sales Per Member: 3** (own + 2 external customers)
- Commission: 8% → 4% → 2%

**Network:**
```
You: 1 member
Direct Children: 3 members
Grandchildren: 9 members
Total: 13 members
```

**Sales Calculation:**
```
Total Sales = 13 members × 3 sales = 39 products
Total Revenue = 39 × RM1,500 = RM58,500

Commission Breakdown:
- You (T0): 1 × 3 × RM1,500 × 8% = RM360
- Direct (T1): 3 × 3 × RM1,500 × 4% = RM540
- Grand (T2): 9 × 3 × RM1,500 × 2% = RM810
Total Commission: RM1,710 per cycle
```

---

### **Scenario B: Conservative Membership**

**Configuration:**
- Average Price: RM100
- Direct Children: 4
- **Sales Per Member: 1** (only renewals)
- Commission: 4% → 2% → 1%

**Network:**
```
You: 1 member
Direct Children: 4 members
Grandchildren: 16 members
Total: 21 members
```

**Sales Calculation:**
```
Total Sales = 21 members × 1 sale = 21 products
Total Revenue = 21 × RM100 = RM2,100

Commission Breakdown:
- You (T0): 1 × 1 × RM100 × 4% = RM4
- Direct (T1): 4 × 1 × RM100 × 2% = RM8
- Grand (T2): 16 × 1 × RM100 × 1% = RM16
Total Commission: RM28 per cycle
```

---

### **Scenario C: High-Performance Team**

**Configuration:**
- Average Price: RM500
- Direct Children: 5
- **Sales Per Member: 4.5** (very active selling)
- Commission: 10% → 5% → 3%

**Network:**
```
You: 1 member
Direct Children: 5 members
Grandchildren: 25 members
Total: 31 members
```

**Sales Calculation:**
```
Total Sales = 31 members × 4.5 sales = 139.5 products
Total Revenue = 139.5 × RM500 = RM69,750

Commission Breakdown:
- You (T0): 1 × 4.5 × RM500 × 10% = RM225
- Direct (T1): 5 × 4.5 × RM500 × 5% = RM562.50
- Grand (T2): 25 × 4.5 × RM500 × 3% = RM1,687.50
Total Commission: RM2,475 per cycle
```

---

## 🎯 Use Cases

### **Use Case 1: Planning**

**Question:** "What if each agent sells to 2 external customers per month?"

**Setup:**
```
Sales Per Member = 3.0
(1 own renewal + 2 external customers)
```

**Result:** See projected income with realistic sales targets

---

### **Use Case 2: Performance Benchmarking**

**Test different performance levels:**
```
Conservative: 1.0 sales per member
Average:      2.0 sales per member
Good:         3.5 sales per member
Excellent:    5.0 sales per member
```

**Compare results** to set team goals

---

### **Use Case 3: Team Training**

**Show team members:**
```
"If you sell to just 1 extra customer per month (2.0 sales),
your contribution to the network increases from RM100 to RM200"
```

**Motivates** proactive selling to non-members

---

### **Use Case 4: Capacity Planning**

**Question:** "Can our network handle 5 sales per member?"

**Setup:**
```
Sales Per Member = 5.0
Check: Total Sales, Revenue, Commission
```

**Identify** operational capacity limits

---

## 📈 Impact on Commission Calculations

### **Commission Formula (Per Level):**
```
Level Contribution = Members × Sales Per Member × Avg Price × Rate
```

### **Example:**

**T1 (Direct Children) with 2.5 sales per member:**
```
Members: 3
Sales Per Member: 2.5
Avg Price: RM1,000
Rate: 5%

Contribution = 3 × 2.5 × RM1,000 × 5%
             = 7.5 sales × RM1,000 × 5%
             = RM375
```

**Compare to 1 sale per member:**
```
Contribution = 3 × 1.0 × RM1,000 × 5%
             = RM150

Increase: RM375 - RM150 = RM225 (+150%)
```

---

## 🎨 Visual Example

### **Growth Table with 2.5 Sales Per Member:**

```
┌────────┬───────┬─────┬──────────┬────────────┬────────┬─────────┐
│ Direct │ Total │ You │  Direct  │Grandchild  │ Total  │ Annual  │
│ Child  │ Refs  │     │ Children │   ren      │ Sales  │ Income  │
├────────┼───────┼─────┼──────────┼────────────┼────────┼─────────┤
│   3    │  12   │  1  │    3     │     9      │   33   │         │
│        │       │ 2.5 │   7.5    │   22.5     │ (×2.5) │RM 1,300 │
│        │       │sales│  sales   │   sales    │        │         │
└────────┴───────┴─────┴──────────┴────────────┴────────┴─────────┘

Without external sales (1.0):
Total Sales: 13
Annual Income: RM 520

With external sales (2.5):
Total Sales: 33 (+20 sales)
Annual Income: RM 1,300 (+RM 780, +150%)
```

---

## 🔧 Technical Implementation

### **1. Updated Interface:**

```typescript
interface SimulationConfig {
  averagePrice: number;
  directChildren: number;
  salesPerMember: number;  // NEW FIELD
  tierLevels: number;
  renewalCycle: 'monthly' | 'quarterly' | 'semi-annually' | 'annually';
  renewalPeriods: number;
}
```

### **2. Updated buildTree Function:**

**Before:**
```typescript
const sales = 1; // Fixed at 1
```

**After:**
```typescript
const sales = salesPerMember; // Configurable
```

### **3. Updated Calculations:**

All commission and sales calculations now use `config.salesPerMember`:

```typescript
const tree = buildTree(
  0, 
  maxLevel, 
  'root', 
  config.directChildren, 
  config.averagePrice, 
  config.salesPerMember  // Passed to tree builder
);
```

---

## 📋 Configuration Examples

### **Insurance Products (Moderate Sales):**
```
Average Price: RM1,500
Sales Per Member: 2.5
Reasoning: Agent sells own policy + 1-2 external customers
```

### **Low-Ticket Products (High Volume):**
```
Average Price: RM50
Sales Per Member: 10
Reasoning: Easy to sell, many external customers
```

### **High-Ticket Products (Low Volume):**
```
Average Price: RM5,000
Sales Per Member: 1.2
Reasoning: Difficult to sell, mostly own renewals
```

### **Subscription Services:**
```
Average Price: RM100
Sales Per Member: 3
Reasoning: Family members + few friends
```

---

## 🎓 Understanding the Concept

### **Sales Per Member Breakdown:**

**1.0 = Only Own Renewal**
```
Member A: Sells 1 (own)
Member B: Sells 1 (own)
Member C: Sells 1 (own)
Average: 1.0
```

**2.0 = Own + 1 External**
```
Member A: Sells 2 (own + 1 customer)
Member B: Sells 2 (own + 1 customer)
Member C: Sells 2 (own + 1 customer)
Average: 2.0
```

**3.5 = Mixed Performance**
```
Member A: Sells 5 (own + 4 customers)
Member B: Sells 3 (own + 2 customers)
Member C: Sells 2 (own + 1 customer)
Member D: Sells 4 (own + 3 customers)
Average: (5+3+2+4)/4 = 3.5
```

---

## 💡 Best Practices

### **Setting Realistic Values:**

**Conservative Estimate:**
```
Sales Per Member = 1.0 - 1.5
Use for: New products, difficult markets
```

**Moderate Estimate:**
```
Sales Per Member = 2.0 - 3.5
Use for: Established products, trained teams
```

**Aggressive Estimate:**
```
Sales Per Member = 4.0 - 6.0
Use for: High-performing teams, easy products
```

**Unrealistic:**
```
Sales Per Member > 10
Caution: Verify if achievable
```

---

## 🧪 Testing

### **Test Case 1: Baseline (Own Renewals Only)**
```
Config: 3 children, RM100, 1.0 sales
Expected T1: 3 members × 1 × RM100 × 2% = RM6
```

### **Test Case 2: Moderate Sales**
```
Config: 3 children, RM100, 2.5 sales
Expected T1: 3 members × 2.5 × RM100 × 2% = RM15
```

### **Test Case 3: High Sales**
```
Config: 4 children, RM500, 5.0 sales
Expected T1: 4 members × 5 × RM500 × 3% = RM300
```

---

## 📱 Legend Update

The table legend now includes:

> **Sales Per Member:** Average products sold per member = 2.5 (includes own renewal + sales to non-members)

> **Total Sales:** Products sold by entire network (members × sales per member)

> **Note:** Sales per member includes both member renewals and sales to external customers.

---

## 🎯 Summary

**Added:** Sales Per Member configuration

**Purpose:** Model real-world scenarios with external customer sales

**Impact:** More accurate commission projections

**Default:** 1.0 (own renewals only, backward compatible)

**Range:** 1.0 to 10.0+ (configurable)

**Formula:** Total Sales = Members × Sales Per Member

**Benefits:**
- ✅ Realistic income projections
- ✅ Better planning and forecasting
- ✅ Team performance benchmarking
- ✅ External sales inclusion

---

## 🔄 Backward Compatibility

**Default value = 1.0** ensures existing simulations remain unchanged:
```
Before: Each member = 1 sale (implicit)
After:  Each member = 1 sale (explicit, salesPerMember=1.0)

Result: Same calculations, backward compatible
```

---

**Simulation now includes external customer sales for realistic projections!** 🛒
