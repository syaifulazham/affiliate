# Correct Tier Structure Explanation 🎯

## ✅ The Correct Understanding

### **From ROOT's Perspective:**

The tier level indicates the **relationship to the root**, not the node's own level:

- **Root = T0** - Root's own sales (earns T0% rate)
- **Direct Children = T1** - Root is "parent" to them (earns T1% from their sales)
- **Grandchildren = T2** - Root is "grandparent" to them (earns T2% from their sales)
- **Great-Grandchildren = T3** - Root is "great-grandparent" (earns T3% from their sales)

---

## 📊 Visual Representation

### **Commission Configuration:**
```
T0: 5.0%  (Your own sales)
T1: 2.0%  (Your direct children's sales)
T2: 1.0%  (Your grandchildren's sales)
```

### **Network Structure:**
```
                  Root (T0)
              Earns 5% from own sales
                  /    |    \
                 /     |     \
                /      |      \
              T1      T1      T1      ← Direct children (Root is T0 to them)
           (3 sales)(3 sales)(3 sales)   Root earns T1% (2%) from each
              /|\      /|\      /|\
             / | \    / | \    / | \
           T2 T2 T2  T2 T2 T2  T2 T2 T2  ← Grandchildren (Root is T1 to them)
          (3 sales each)                  Root earns T2% (1%) from each
```

---

## 💰 Commission Breakdown

### **Your Position in the Tree:**

```
YOU (Root) = T0
├── Your position: Seller
├── Your rate for own sales: 5.0%
└── Your earnings: 1 sale × RM 1,000 × 5% = RM 50

Direct Children = T1 (from YOUR perspective)
├── Their position: 1 level below you
├── Your rate from their sales: 2.0%
└── Your earnings: 9 sales × RM 1,000 × 2% = RM 180

Grandchildren = T2 (from YOUR perspective)
├── Their position: 2 levels below you
├── Your rate from their sales: 1.0%
└── Your earnings: 27 sales × RM 1,000 × 1% = RM 270
```

**Total YOUR Commission: RM 50 + RM 180 + RM 270 = RM 500**

---

## 🎯 Tier Relationship Explained

### **The Key Concept:**

The tier number represents **how many generations down** from the root:

- **Generation 0 (T0):** The root themselves
- **Generation 1 (T1):** Direct children of root
- **Generation 2 (T2):** Grandchildren of root
- **Generation 3 (T3):** Great-grandchildren of root

### **Example with Names:**

```
Alice (Root/T0)
  ├── Bob (T1) - Alice's direct recruit
  │     ├── Carol (T2) - Alice's grandchild
  │     ├── David (T2) - Alice's grandchild
  │     └── Eve (T2) - Alice's grandchild
  │
  ├── Frank (T1) - Alice's direct recruit
  │     ├── Grace (T2) - Alice's grandchild
  │     ├── Henry (T2) - Alice's grandchild
  │     └── Iris (T2) - Alice's grandchild
  │
  └── Jack (T1) - Alice's direct recruit
        ├── Kelly (T2) - Alice's grandchild
        ├── Leo (T2) - Alice's grandchild
        └── Mike (T2) - Alice's grandchild
```

**Alice's earnings:**
- From herself (T0): 5% of her sales
- From Bob, Frank, Jack (T1): 2% of their sales
- From Carol, David, Eve, Grace, Henry, Iris, Kelly, Leo, Mike (T2): 1% of their sales

---

## 🔄 Different Perspectives

### **Alice's View (Root/T0):**
```
Me = T0
My children (Bob, Frank, Jack) = T1
My grandchildren (Carol, David, etc.) = T2
```

### **Bob's View (if Bob were the root):**
```
Me = T0
My children (Carol, David, Eve) = T1
My grandchildren = T2 (if they had any)
```

**Important:** Each person can view themselves as T0 of their own tree, but when calculating Alice's commission, we use Alice's perspective where she is T0.

---

## 📈 Commission Rate Application

### **Configuration:**
```
T0: 5.0%
T1: 2.0%
T2: 1.0%
```

### **What This Means:**

| Position | Relationship to Root | Rate Root Earns |
|----------|---------------------|-----------------|
| Root | Self (T0) | 5.0% of own sales |
| Direct Child | Child (T1) | 2.0% of their sales |
| Grandchild | Grandchild (T2) | 1.0% of their sales |

---

## 🌳 Tree Visualization Labels

### **Correct Labeling:**

```
            ┌──────────────┐
            │  Root (T0)   │  ← You are T0
            │  Sales: 1    │
            │  RM 50       │
            └──────┬───────┘
          ┌────────┼────────┐
         /         |         \
       /           |           \
    ╭────╮      ╭────╮      ╭────╮
    │ T1 │      │ T1 │      │ T1 │  ← Your direct children are T1
    │  3 │      │  3 │      │  3 │
    │ 20 │      │ 20 │      │ 20 │
    ╰──┬─╯      ╰──┬─╯      ╰──┬─╯
      /|\        /|\        /|\
     / | \      / | \      / | \
   ○   ○  ○    ○  ○  ○    ○  ○  ○
  T2  T2 T2   T2 T2 T2   T2 T2 T2  ← Your grandchildren are T2
```

---

## ✅ Validation

### **Quick Check:**

**Question:** If I recruit someone directly, what tier are they?
**Answer:** T1 (from your perspective as root)

**Question:** If my T1 recruits someone, what tier is that person to me?
**Answer:** T2 (they are your grandchild)

**Question:** What tier am I to myself?
**Answer:** T0 (you are the root of your own tree)

---

## 💡 Real-World Example

### **Scenario:**
- You (Alice) sell insurance
- You recruit 3 agents: Bob, Carol, David
- Bob recruits 2 agents: Eve, Frank

### **Your Commission Structure:**

**Your own sales (T0):**
- You sell 5 policies @ RM 1,000 each
- Your commission: 5 × 1,000 × 5% = RM 250

**From direct recruits (T1):**
- Bob sells 10 policies: 10 × 1,000 × 2% = RM 200
- Carol sells 8 policies: 8 × 1,000 × 2% = RM 160
- David sells 12 policies: 12 × 1,000 × 2% = RM 240
- Subtotal: RM 600

**From grandchildren (T2):**
- Eve sells 7 policies: 7 × 1,000 × 1% = RM 70
- Frank sells 9 policies: 9 × 1,000 × 1% = RM 90
- Subtotal: RM 160

**Your Total Commission: RM 250 + RM 600 + RM 160 = RM 1,010**

---

## 🎯 Key Takeaways

### **Remember:**
1. ✅ **T0 = You** (root of your tree)
2. ✅ **T1 = Your direct recruits** (your children)
3. ✅ **T2 = Your recruits' recruits** (your grandchildren)
4. ✅ **T3 = Your great-grandchildren** (if you have that many tiers)

### **Commission Structure:**
- ✅ You earn **different rates** from each tier
- ✅ **T0 rate is highest** (5%) but **volume is lowest** (just you)
- ✅ **T2 rate is lower** (1%) but **volume is highest** (exponential growth)
- ✅ **Total commission** = Sum of all tiers

### **Visualization:**
- ✅ Root node labeled "Root (T0)"
- ✅ Direct children labeled "T1"
- ✅ Grandchildren labeled "T2"
- ✅ Labels show relationship to root, not individual perspective

---

## 🎊 Summary

**The tier structure correctly represents:**
- Your relationship to each member in your network
- What commission rate you earn from each tier
- How the multi-level commission system works

**The visualization now correctly shows:**
- Root (T0) = You
- T1 nodes = Your direct children
- T2 nodes = Your grandchildren
- Each label represents that node's tier from YOUR perspective

---

**Tier structure is now correctly represented in the visualization!** 🎉
