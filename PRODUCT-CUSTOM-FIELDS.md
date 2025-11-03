# Product Custom Fields (Requirements Configuration) 📝

## ✅ What's Implemented

A flexible system to configure product-specific customer input requirements. Each insurance product can now have custom fields that customers must fill when purchasing.

---

## 🎯 Use Cases

### **Motor Insurance**
- Vehicle registration number
- Postcode
- IC number
- Vehicle make/model
- Year of manufacture

### **Travel Insurance**
- Cover type (Full trip, One way, Annual)
- Travel type (Individual, Family, Group)
- Departure date
- Return date
- Destination
- Number of travelers
- Passport number

### **Medical Insurance**
- Pre-existing conditions
- Height/Weight
- Smoking status
- Occupation
- Medical history

### **Life Insurance**
- Beneficiary information
- Sum assured
- Policy term
- Occupation risk category

---

## 📁 Files Created/Modified

### **Backend:**
1. ✅ `prisma/schema.prisma` - Added `customFields` JSON field to Product model
2. ✅ `src/controllers/admin/product.controller.ts` - Added `updateCustomFields` method
3. ✅ `src/routes/admin.routes.ts` - Added custom fields endpoint

### **Frontend:**
1. ✅ `admin-panel/src/components/CustomFieldsModal.tsx` - Modal component for configuration
2. ✅ `admin-panel/src/pages/ProductsPage.tsx` - Added "Requirements" button
3. ✅ `admin-panel/src/services/api.ts` - Added API method

---

## 🚀 How to Use

### **1. Access Products Page**
```
http://localhost:5173/products
```

### **2. Configure Product Requirements**
1. Find the product you want to configure
2. Click **"Requirements"** button (⚙️ icon)
3. Click **"Add Field"** to create a new field
4. Configure field properties:
   - **Field Name** - Internal identifier (e.g., `vehicle_registration`)
   - **Field Label** - Display text (e.g., "Vehicle Registration Number")
   - **Field Type** - Input type (text, number, email, date, etc.)
   - **Required** - Check if mandatory
   - **Placeholder** - Help text for customers
5. Click **"Save Configuration"**

---

## 🎨 Field Types Supported

| Type | Use Case | Example |
|------|----------|---------|
| **Text Input** | Short text | Name, IC number |
| **Number** | Numeric values | Age, Sum assured |
| **Email** | Email addresses | Contact email |
| **Phone Number** | Phone numbers | Mobile number |
| **Date** | Date selection | Departure date, DOB |
| **Dropdown** | Single selection | Cover type, Gender |
| **Text Area** | Long text | Medical history, Notes |
| **Checkbox** | Yes/No | Accept terms, Has pre-existing conditions |
| **Radio Buttons** | Single choice | Travel type, Smoking status |

---

## 📊 Field Configuration Properties

### **Basic Properties:**
- ✅ **Name** - Unique identifier (auto-formatted to snake_case)
- ✅ **Label** - Display text shown to customers
- ✅ **Type** - Input field type
- ✅ **Required** - Whether field is mandatory
- ✅ **Placeholder** - Helper text

### **Advanced Properties (Future):**
- **Validation Rules:**
  - Min/Max length
  - Pattern matching (regex)
  - Custom error messages
- **Conditional Logic:**
  - Show/hide based on other fields
  - Dynamic options

---

## 💾 Data Storage

### **Database Structure:**
```prisma
model Product {
  // ... other fields
  customFields Json? // Stored as JSON array
}
```

### **JSON Format:**
```json
{
  "customFields": [
    {
      "name": "vehicle_registration",
      "label": "Vehicle Registration Number",
      "type": "text",
      "required": true,
      "placeholder": "e.g., ABC1234"
    },
    {
      "name": "cover_type",
      "label": "Cover Type",
      "type": "select",
      "required": true,
      "options": ["Full Trip", "One Way", "Annual"]
    },
    {
      "name": "departure_date",
      "label": "Departure Date",
      "type": "date",
      "required": true
    }
  ]
}
```

---

## 🔌 API Endpoints

### **Update Product Custom Fields**
```
PUT /api/admin/products/:id/custom-fields
```

**Request Body:**
```json
{
  "customFields": [
    {
      "name": "vehicle_registration",
      "label": "Vehicle Registration Number",
      "type": "text",
      "required": true,
      "placeholder": "Enter registration number"
    },
    {
      "name": "postcode",
      "label": "Postcode",
      "type": "text",
      "required": true,
      "placeholder": "e.g., 50450"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "product_id",
    "name": "Product Name",
    "customFields": [...]
  },
  "message": "Product custom fields updated successfully"
}
```

---

## 🎯 Example Configurations

### **Motor Insurance (Takaful Malaysia)**
```json
[
  {
    "name": "vehicle_registration",
    "label": "Vehicle Registration Number",
    "type": "text",
    "required": true,
    "placeholder": "e.g., ABC1234"
  },
  {
    "name": "postcode",
    "label": "Postcode",
    "type": "text",
    "required": true,
    "placeholder": "e.g., 50450"
  },
  {
    "name": "identification_no",
    "label": "IC Number",
    "type": "text",
    "required": true,
    "placeholder": "123456-12-1234"
  },
  {
    "name": "vehicle_make",
    "label": "Vehicle Make",
    "type": "select",
    "required": true,
    "options": ["Perodua", "Proton", "Toyota", "Honda", "Nissan", "Mazda"]
  },
  {
    "name": "year_manufactured",
    "label": "Year of Manufacture",
    "type": "number",
    "required": true,
    "placeholder": "e.g., 2020"
  }
]
```

### **Travel Insurance**
```json
[
  {
    "name": "cover_type",
    "label": "Cover Type",
    "type": "select",
    "required": true,
    "options": ["Full Trip", "One Way", "Annual"]
  },
  {
    "name": "travel_type",
    "label": "Travel Type",
    "type": "radio",
    "required": true,
    "options": ["Individual", "Family", "Group"]
  },
  {
    "name": "departure_date",
    "label": "Departure Date",
    "type": "date",
    "required": true
  },
  {
    "name": "return_date",
    "label": "Return Date",
    "type": "date",
    "required": true
  },
  {
    "name": "destination",
    "label": "Destination",
    "type": "text",
    "required": true,
    "placeholder": "e.g., Thailand, Singapore"
  },
  {
    "name": "number_of_travelers",
    "label": "Number of Travelers",
    "type": "number",
    "required": true,
    "placeholder": "e.g., 2"
  }
]
```

### **Medical Insurance**
```json
[
  {
    "name": "height",
    "label": "Height (cm)",
    "type": "number",
    "required": true
  },
  {
    "name": "weight",
    "label": "Weight (kg)",
    "type": "number",
    "required": true
  },
  {
    "name": "smoking_status",
    "label": "Smoking Status",
    "type": "radio",
    "required": true,
    "options": ["Non-smoker", "Smoker", "Ex-smoker"]
  },
  {
    "name": "pre_existing_conditions",
    "label": "Pre-existing Medical Conditions",
    "type": "textarea",
    "required": false,
    "placeholder": "List any pre-existing conditions"
  },
  {
    "name": "has_pre_existing",
    "label": "I have pre-existing conditions",
    "type": "checkbox",
    "required": false
  }
]
```

---

## 🔄 Customer Purchase Flow (Future Implementation)

### **When Customer Orders Product:**

1. **Customer selects product** → Views product details
2. **Clicks "Buy Now"** → Redirected to order form
3. **Order form dynamically renders** custom fields based on `customFields` configuration
4. **Customer fills required information** → Form validates based on field rules
5. **Submits order** → Data saved with order
6. **Admin/Staff reviews** → Sees all custom field values
7. **Order processed** → Commission calculated and released

---

## 📝 Frontend Implementation (Customer Side - To Do)

### **Dynamic Form Rendering:**
```typescript
// On customer order page
const product = await getProduct(productId);
const customFields = product.customFields || [];

// Render fields dynamically
{customFields.map(field => (
  <div key={field.name}>
    <label>{field.label} {field.required && '*'}</label>
    {renderFieldByType(field)}
  </div>
))}

// Field rendering based on type
function renderFieldByType(field) {
  switch (field.type) {
    case 'text':
      return <input type="text" placeholder={field.placeholder} required={field.required} />;
    case 'select':
      return (
        <select required={field.required}>
          {field.options.map(opt => <option value={opt}>{opt}</option>)}
        </select>
      );
    case 'date':
      return <input type="date" required={field.required} />;
    // ... other types
  }
}
```

---

## ✅ Benefits

### **For Admin:**
- ✅ **Flexible configuration** - No code changes needed
- ✅ **Product-specific requirements** - Each product has unique fields
- ✅ **Easy management** - Visual interface for configuration
- ✅ **No developer dependency** - Non-technical staff can configure

### **For Customers:**
- ✅ **Clear requirements** - Know exactly what information is needed
- ✅ **Validation** - Prevent incomplete submissions
- ✅ **Better UX** - Only show relevant fields for each product

### **For Business:**
- ✅ **Compliance** - Collect required information for each product type
- ✅ **Data quality** - Structured, validated customer data
- ✅ **Flexibility** - Adapt to new product requirements quickly

---

## 🔮 Future Enhancements

### **Phase 1: Validation Rules**
- Min/max length validation
- Regex pattern matching
- Custom error messages
- Number range validation

### **Phase 2: Conditional Logic**
- Show/hide fields based on conditions
- Dynamic field options
- Calculated fields
- Cross-field validation

### **Phase 3: Advanced Features**
- File uploads (e.g., IC copy, vehicle photo)
- Multi-step forms
- Field groups/sections
- Field dependencies
- Pre-fill from user profile

### **Phase 4: Integration**
- Integration with Principal APIs
- Auto-quote generation
- Real-time premium calculation
- Document generation

---

## 🧪 Test Scenarios

### **Scenario 1: Configure Motor Insurance**
1. Go to Products page
2. Find "Allianz Motor Comprehensive"
3. Click "Requirements"
4. Add fields:
   - Vehicle Registration (text, required)
   - Postcode (text, required)
   - IC Number (text, required)
5. Save configuration
6. Verify success message

### **Scenario 2: Configure Travel Insurance**
1. Find "Allianz Travel InsurEasy"
2. Click "Requirements"
3. Add dropdown field "Cover Type"
4. Add options: "Full Trip", "One Way", "Annual"
5. Add date fields for departure/return
6. Save and verify

### **Scenario 3: Edit Existing Configuration**
1. Open product with existing custom fields
2. Click "Requirements"
3. See existing fields loaded
4. Add new field or modify existing
5. Save updates

### **Scenario 4: Remove Field**
1. Open configuration modal
2. Click trash icon on field to remove
3. Save configuration
4. Verify field removed

---

## 🎨 UI Features

### **Modal Interface:**
- ✅ Drag handles for reordering (future)
- ✅ Field cards with clear labeling
- ✅ Add/remove field buttons
- ✅ Type selector dropdown
- ✅ Options management for select/radio
- ✅ Required checkbox
- ✅ Empty state message

### **Visual Indicators:**
- Field numbering
- Required field marker (*)
- Type-specific icons
- Validation messages

---

## 💡 Best Practices

### **Field Naming:**
- Use snake_case (e.g., `vehicle_registration`)
- Be descriptive but concise
- Avoid special characters
- Keep consistent across products

### **Field Labels:**
- Clear and user-friendly
- Include format examples in placeholder
- Use sentence case
- Add units where applicable (cm, kg, etc.)

### **Required Fields:**
- Only mark truly necessary fields as required
- Provide clear reason why field is needed
- Offer help text for complex fields

### **Options (Dropdown/Radio):**
- Keep options list reasonable (< 20 items)
- Order logically (alphabetical or by frequency)
- Consider "Other" option for flexibility

---

## ✨ Summary

**Product requirements configuration is ready!**

You can now:
- ✅ Configure custom fields for each product
- ✅ Define field types (9 different types)
- ✅ Mark fields as required/optional
- ✅ Add dropdown/radio options
- ✅ Store configurations in database
- ✅ Manage requirements via admin panel

**Next Steps:**
1. Implement customer-facing order form
2. Render dynamic fields based on configuration
3. Validate customer input
4. Store custom field data with orders

**Access:** `http://localhost:5173/products` → Click "Requirements" on any product

Perfect for collecting product-specific information from customers! 🎉
