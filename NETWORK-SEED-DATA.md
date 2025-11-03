# Referral Network Seed Data 🌳

## 📊 Network Structure

I've created a realistic referral network with **18 members** across **5 levels**:

```
                    Alex Johnson (Top Leader)
                          ALEX2024
                             |
        ┌────────────────────┼────────────────────┐
        |                    |                    |
   Sarah Tan           Michael Lee           Priya Kumar
   SARAH123              MIKE2024            PRIYA2024
   (Active)              (Active)            (Pending)
        |                    |
    ┌───┼────┬────┐      ┌───┴──┐
    |   |    |    |      |      |
  David Emily Ryan Lisa Kevin Amanda
  (4 members)           (2 members)
        |
    ┌───┼────┬────┐
    |   |    |
  Jason Nicole Brian
  (3 members)
        |
    ┌───┼───┐
    |       |
   Tom    Grace
```

---

## 👥 Member Details

### **Level 0 - Top Leader**
- **Alex Johnson** (leader@example.com) - `ALEX2024`
  - Status: Active ✅
  - Direct Referrals: 3
  - Total Network: 17 downlines

### **Level 1 - Direct Team (3 members)**
1. **Sarah Tan** (sarah.tan@example.com) - `SARAH123`
   - Status: Active ✅
   - Direct Referrals: 4
   
2. **Michael Lee** (michael.lee@example.com) - `MIKE2024`
   - Status: Active ✅
   - Direct Referrals: 2
   
3. **Priya Kumar** (priya.kumar@example.com) - `PRIYA2024`
   - Status: Pending Verification ⏳
   - Direct Referrals: 0

### **Level 2 - Teams (6 members)**

**Sarah's Team:**
1. **David Wong** (david.wong@example.com) - `DAVID456` ✅
2. **Emily Chan** (emily.chan@example.com) - `EMILY789` ✅
3. **Ryan Lim** (ryan.lim@example.com) - `RYAN2024` ✅
4. **Lisa Ng** (lisa.ng@example.com) - `LISA2024` ⭕ Inactive

**Michael's Team:**
5. **Kevin Tan** (kevin.tan@example.com) - `KEVIN123` ✅
6. **Amanda Goh** (amanda.goh@example.com) - `AMANDA99` ✅

### **Level 3 - Sub-Teams (6 members)**

**David's Team:**
1. **Jason Liew** (jason.liew@example.com) - `JASON777` ✅
2. **Nicole Teo** (nicole.teo@example.com) - `NICOLE88` ✅
3. **Brian Ong** (brian.ong@example.com) - `BRIAN555` 🚫 Suspended

**Emily's Team:**
4. **Sophia Koh** (sophia.koh@example.com) - `SOPHIA22` ✅
5. **Daniel Chong** (daniel.chong@example.com) - `DANIEL00` ⏳ Pending

**Kevin's Team:**
6. **Rachel Yap** (rachel.yap@example.com) - `RACHEL95` ✅

### **Level 4 - Deep Network (2 members)**

**Jason's Team:**
1. **Tom Lau** (tom.lau@example.com) - `TOM2024` ✅
2. **Grace Lim** (grace.lim@example.com) - `GRACE22` ✅

---

## 📈 Network Statistics

| Metric | Count |
|--------|-------|
| **Total Members** | 18 |
| **Active Members** | 13 |
| **Pending Verification** | 3 |
| **Inactive Members** | 1 |
| **Suspended Members** | 1 |
| **Network Depth** | 5 levels (0-4) |

---

## 🔐 Login Credentials

All users have the same password: **`password123`**

You can login as any member using their email and password.

---

## 🚀 How to Seed the Database

### **Run the seed script:**
```bash
npm run prisma:seed-network
```

This will create:
- ✅ 18 users with complete profiles
- ✅ Referral codes for each member
- ✅ Proper upline/downline relationships
- ✅ Various member statuses (Active, Pending, Inactive, Suspended)
- ✅ Malaysian addresses and phone numbers

---

## 🧪 Test the Network

### **1. View Members List**
```
http://localhost:5173/members
```
You should see all 18 members in a paginated table.

### **2. View Alex's Network (Top Leader)**
```
http://localhost:5173/members/{alex-id}/network
```
- Upline: None (top of tree)
- Downline: Shows 3 direct members (Sarah, Michael, Priya)

### **3. View Sarah's Network**
```
http://localhost:5173/members/{sarah-id}/network
```
- Upline: Alex Johnson
- Downline: 4 direct members (David, Emily, Ryan, Lisa)

### **4. View David's Network**
```
http://localhost:5173/members/{david-id}/network
```
- Upline: Sarah Tan → Alex Johnson (2 levels)
- Downline: 3 members (Jason, Nicole, Brian)

### **5. View Jason's Network**
```
http://localhost:5173/members/{jason-id}/network
```
- Upline: David Wong → Sarah Tan → Alex Johnson (3 levels)
- Downline: 2 members (Tom, Grace)

---

## 🎯 Testing Scenarios

### **Scenario 1: Deep Network Navigation**
1. Start at Alex Johnson
2. Click Sarah Tan's node
3. Click David Wong's node
4. Click Jason Liew's node
5. See how the network structure changes at each level

### **Scenario 2: Different Statuses**
- **Active members**: Green indicator
- **Pending members**: Yellow indicator (Priya, Daniel)
- **Inactive members**: Gray indicator (Lisa)
- **Suspended members**: Red indicator (Brian)

### **Scenario 3: Adjust Depth Levels**
1. View Sarah's network
2. Set upline depth to 1 (see only Alex)
3. Set downline depth to 3 (see David's team too)
4. Experiment with different combinations

### **Scenario 4: Search & Filter**
- Search for "Tan" - finds Sarah, Kevin
- Filter by "Active" - shows 13 members
- Filter by "Pending" - shows 3 members (Priya, Daniel)

---

## 📊 Network Visualization Examples

### **Alex's View (Top):**
```
         [ALEX - Top]
              |
    ┌─────────┼─────────┐
    ↓         ↓         ↓
  Sarah   Michael   Priya
```

### **Sarah's View (Middle):**
```
          Alex
            ↑
        [SARAH]
            |
   ┌────┬───┼───┬────┐
   ↓    ↓   ↓   ↓    ↓
 David Emily Ryan Lisa
```

### **Jason's View (Deep):**
```
    Alex → Sarah → David
              ↑
          [JASON]
              |
         ┌────┴────┐
         ↓         ↓
        Tom      Grace
```

---

## 🎨 Member Characteristics

### **Diverse Statuses:**
- 13 Active members (72%)
- 3 Pending (17%)
- 1 Inactive (5%)
- 1 Suspended (5%)

### **Age Range:**
- Born 1985-2002 (varied demographics)

### **Gender Balance:**
- 9 Male
- 9 Female

### **Locations:**
- Mostly Kuala Lumpur
- Some in Petaling Jaya and Subang Jaya
- All Malaysian

---

## 🔄 Reset & Re-seed

To start fresh:

```bash
# Reset database
npm run prisma:reset

# Seed admin user
npm run prisma:seed-admin

# Seed referral network
npm run prisma:seed-network
```

---

## 💡 Use Cases

This network data is perfect for testing:

1. **Multi-level visualization** - See networks up to 5 levels deep
2. **Pagination** - 18 members across 2 pages
3. **Search functionality** - Multiple names to search
4. **Status filtering** - Various statuses to filter
5. **Network navigation** - Click through different member views
6. **Depth adjustments** - Test different upline/downline depths
7. **Performance** - Reasonable data size for testing

---

## 📝 Notes

- All members have realistic Malaysian data
- Phone numbers follow +60 format
- Addresses are in Kuala Lumpur area
- Referral codes are unique and memorable
- Network structure is balanced and realistic
- Mix of active and inactive members for testing

---

## ✨ Summary

**Run this command to populate the network:**
```bash
npm run prisma:seed-network
```

**Result:**
- ✅ 18 members across 5 levels
- ✅ Realistic Malaysian profiles
- ✅ Proper referral relationships
- ✅ Various member statuses
- ✅ Ready to test network features

**Login as any member:**
- Email: Any email from the list above
- Password: `password123`

Enjoy exploring the referral network! 🎉
