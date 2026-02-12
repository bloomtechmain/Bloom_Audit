# Purchase Orders - Integration Test Scenarios

## Overview
Integration tests verify that all components of the Purchase Order system work together correctly, including frontend-backend communication, database operations, and business logic workflows.

---

## Test Environment Setup

### Prerequisites
- Backend server running on `http://localhost:5000`
- Frontend dev server running on `http://localhost:5173`
- Database populated with test data
- Test users: Admin, Employee, Viewer

### Test Data Requirements
- At least 2 test vendors
- At least 2 test projects
- Test users with different role permissions
- Clean database state before each test run

---

## Integration Test Scenarios

### **10.3.1: Complete PO Creation Workflow**

**Test ID:** INT-PO-001  
**Priority:** CRITICAL  
**Estimated Time:** 5 minutes

**Steps:**
1. Login as Employee user
2. Navigate to Purchase Orders page
3. Click "Create Purchase Order" button
4. Fill in basic information:
   - Select Vendor: "Test Vendor A"
   - Select Project: "Test Project Alpha"
5. Add line items:
   - Item 1: "Office Supplies", Qty: 10, Price: 50.00
   - Item 2: "Computer Parts", Qty: 2, Price: 500.00
6. Fill financial information:
   - Tax Amount: 115.00
   - Shipping Cost: 25.00
7. Fill payment info:
   - Payment Method: "Check"
   - Expected Delivery: Tomorrow's date
   - Notes: "Urgent order for office setup"
8. Click "Submit"

**Expected Results:**
- ✅ PO created successfully with status "PENDING"
- ✅ PO number auto-generated (format: PO-XXXXXX)
- ✅ Subtotal calculated correctly: LKR 1,500.00
- ✅ Total calculated correctly: LKR 1,640.00
- ✅ PO appears in the purchase orders list
- ✅ Email sent to requestor (confirmation)
- ✅ Email sent to all admins (approval notification)
- ✅ Success toast message displayed
- ✅ Modal closed automatically

**Database Validation:**
```sql
SELECT * FROM purchase_orders WHERE po_number = 'PO-XXXXXX';
SELECT * FROM purchase_order_items WHERE purchase_order_id = X;
```

---

### **10.3.2: PO Approval Workflow**

**Test ID:** INT-PO-002  
**Priority:** CRITICAL  
**Estimated Time:** 3 minutes

**Prerequisite:** PO created in INT-PO-001 exists with PENDING status

**Steps:**
1. Logout current user
2. Login as Admin user
3. Navigate to Purchase Orders page
4. Filter by Status: "PENDING"
5. Click on the test PO to view details
6. Click "Approve" button
7. Confirm approval in modal

**Expected Results:**
- ✅ PO status changes to "APPROVED"
- ✅ Approved_by field set to current admin's ID
- ✅ Approved_at timestamp set
- ✅ Email sent to requestor (approval notification)
- ✅ "Approve" button becomes disabled
- ✅ "Upload Receipt" button becomes enabled
- ✅ Status badge shows green "APPROVED"
- ✅ Timeline shows approval step completed

**Authorization Test:**
- ❌ Employee user should NOT see "Approve" button
- ❌ Viewer user should NOT see "Approve" button

---

### **10.3.3: PO Rejection Workflow**

**Test ID:** INT-PO-003  
**Priority:** CRITICAL  
**Estimated Time:** 3 minutes

**Prerequisite:** Create a new PENDING PO

**Steps:**
1. Login as Admin user
2. Navigate to Purchase Orders page
3. View the pending PO
4. Click "Reject" button
5. Enter rejection reason: "Budget exceeded for this quarter"
6. Click "Submit"

**Expected Results:**
- ✅ PO status changes to "REJECTED"
- ✅ Rejection_reason saved in database
- ✅ Email sent to requestor with rejection reason
- ✅ Status badge shows red "REJECTED"
- ✅ Rejection reason displayed in red box
- ✅ Cannot approve or edit rejected PO
- ✅ Timeline shows rejection step

**Validation Test:**
- ❌ Should fail if rejection reason is empty
- ❌ Should fail if rejection reason < 10 characters

---

### **10.3.4: Receipt Upload and Payment Workflow**

**Test ID:** INT-PO-004  
**Priority:** HIGH  
**Estimated Time:** 4 minutes

**Prerequisite:** PO with APPROVED status exists

**Steps:**
1. Login as Admin user
2. Navigate to approved PO
3. Click "Upload Receipt" button
4. Select file: test_receipt.pdf (or test_receipt.jpg)
5. Verify file preview (for images)
6. Click "Upload"
7. Wait for upload progress
8. Confirm upload success

**Expected Results:**
- ✅ File uploaded successfully
- ✅ Receipt stored in documents table
- ✅ receipt_document_id updated in purchase_orders table
- ✅ PO status changes to "PAID"
- ✅ Receipt download link appears
- ✅ "Upload Receipt" button becomes disabled
- ✅ Success message displayed

**Alternative Test (URL Upload):**
- Use receipt URL instead of file
- URL: "https://example.com/receipt.pdf"
- Should save URL to receipt_url field

**Validation Tests:**
- ❌ Should fail for non-approved POs
- ❌ Should fail for file size > 10MB
- ❌ Should fail for invalid file types (e.g., .exe, .zip)

---

### **10.3.5: PO Update Workflow**

**Test ID:** INT-PO-005  
**Priority:** HIGH  
**Estimated Time:** 3 minutes

**Prerequisite:** PENDING PO exists

**Steps:**
1. Login as Employee (original requestor)
2. Navigate to Purchase Orders
3. Click on PENDING PO
4. Click "Edit" button
5. Modify:
   - Add new line item: "Printer Paper", Qty: 5, Price: 20.00
   - Update tax amount: 125.00
   - Update notes: "Added printer paper to order"
6. Click "Save"

**Expected Results:**
- ✅ PO updated successfully
- ✅ New line item added
- ✅ Total recalculated: LKR 1,740.00
- ✅ Updated_at timestamp refreshed
- ✅ Changes reflected immediately in UI

**Negative Tests:**
- ❌ Cannot edit APPROVED PO as Employee
- ❌ Cannot edit REJECTED PO
- ❌ Cannot edit PAID PO
- ✅ Admin CAN edit any PO (special permission)

---

### **10.3.6: PDF Export Integration**

**Test ID:** INT-PO-006  
**Priority:** MEDIUM  
**Estimated Time:** 2 minutes

**Steps:**
1. Login as any user with view permission
2. Navigate to any PO
3. Click "Export as PDF" button
4. PDF should download automatically

**Expected Results:**
- ✅ PDF file downloads
- ✅ Filename format: PO-XXXXXX.pdf
- ✅ PDF contains:
  - Company letterhead
  - PO number and date
  - Vendor information
  - Project information
  - Line items table
  - Financial summary (subtotal, tax, shipping, total)
  - Status badge with correct color
  - Approval/rejection info (if applicable)
  - Receipt information (if PAID)
- ✅ PDF formatting is professional and readable

---

### **10.3.7: Advanced Filtering Integration**

**Test ID:** INT-PO-007  
**Priority:** MEDIUM  
**Estimated Time:** 5 minutes

**Prerequisite:** Multiple POs with different statuses, vendors, and projects

**Steps:**
1. Login as any user
2. Navigate to Purchase Orders
3. Click "Show Filters" to expand advanced filters
4. Apply filters:
   - Status: PENDING, APPROVED
   - Vendor: "Test Vendor A"
   - Date Range: Last 30 days
   - Amount Range: 1000 - 5000
5. Click "Apply Filters"
6. Save filter preset as "My Active Orders"
7. Clear filters
8. Load saved preset

**Expected Results:**
- ✅ Only POs matching ALL criteria are displayed
- ✅ Count updates correctly
- ✅ Filter preset saved to localStorage
- ✅ Preset loads correctly with all filters applied
- ✅ Can delete saved preset
- ✅ Filters persist during session
- ✅ Reset button clears all filters

---

### **10.3.8: Dashboard Widgets Integration**

**Test ID:** INT-PO-008  
**Priority:** MEDIUM  
**Estimated Time:** 3 minutes

**Prerequisite:** Multiple POs with various vendors

**Steps:**
1. Login as user
2. Navigate to Purchase Orders page
3. Observe dashboard widgets

**Expected Results:**

**Top Vendors Widget:**
- ✅ Shows top 5 vendors by spending
- ✅ Sorted by total amount (highest first)
- ✅ Medal icons for top 3 (🥇🥈🥉)
- ✅ Amounts formatted in LKR currency
- ✅ Vendor names displayed

**Pending Approvals Widget:**
- ✅ Shows all PENDING POs
- ✅ PO cards are clickable
- ✅ Clicking opens PO detail modal
- ✅ Shows PO number, vendor, and amount
- ✅ Empty state message if no pending POs

**Recent POs Widget:**
- ✅ Shows last 5 POs
- ✅ Sorted by created_at (newest first)
- ✅ Shows PO number, vendor, status, amount
- ✅ Status badge with correct color

---

### **10.3.9: Report Export Integration**

**Test ID:** INT-PO-009  
**Priority:** MEDIUM  
**Estimated Time:** 4 minutes

**Steps:**
1. Login as user
2. Navigate to Purchase Orders
3. Apply some filters (optional)
4. Click "Export Reports" dropdown
5. Test each report type:

**CSV Export:**
- Click "Export to CSV"
- **Expected:** CSV file downloads with all filtered POs

**Summary Report:**
- Click "Summary Report"
- **Expected:** PDF with statistics, charts, breakdown by status

**Vendor Spending Report:**
- Click "Vendor Spending Report"
- **Expected:** PDF with vendor analysis, top vendors, spending trends

**Project Cost Report:**
- Click "Project Cost Report"
- **Expected:** PDF with project breakdown, cost allocation

**Validation:**
- ✅ All report files download successfully
- ✅ Data matches current filters
- ✅ Formatting is professional
- ✅ Calculations are accurate

---

### **10.3.10: Email Notification Integration**

**Test ID:** INT-PO-010  
**Priority:** HIGH  
**Estimated Time:** 5 minutes

**Prerequisite:** Email service configured

**Steps:**

**Test 1: PO Created Emails**
1. Create a new PO as Employee
2. Check emails for:
   - Requestor: Confirmation email
   - All Admins: Approval needed notification

**Test 2: PO Approved Email**
1. Approve a PO as Admin
2. Check requestor's email for approval notification

**Test 3: PO Rejected Email**
1. Reject a PO as Admin with reason
2. Check requestor's email for rejection notification with reason

**Expected Results:**
- ✅ All emails sent successfully
- ✅ Email templates render correctly (HTML)
- ✅ All data populated (PO number, vendor, amount, etc.)
- ✅ Links to ERP system work
- ✅ Status badges show correct colors
- ✅ Plain text fallback available
- ✅ Emails don't block PO operations (async)

---

### **10.3.11: RBAC Permissions Integration**

**Test ID:** INT-PO-011  
**Priority:** CRITICAL  
**Estimated Time:** 10 minutes

**Test Matrix:**

| Action | Super Admin | Admin | Accountant | Project Mgr | Employee | Viewer |
|--------|-------------|-------|------------|-------------|----------|--------|
| View POs | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create PO | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Edit Pending PO | ✅ | ✅ | ✅ | ✅ | ✅ (own) | ❌ |
| Edit Approved PO | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Approve PO | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Reject PO | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Upload Receipt | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |

**Steps:**
1. Login as each role
2. Attempt each action
3. Verify permissions match the matrix
4. Check that unauthorized actions show proper error messages

**Expected Results:**
- ✅ All permitted actions succeed
- ❌ All forbidden actions fail with 403 status
- ✅ UI hides buttons/features user doesn't have permission for
- ✅ Backend enforces permissions regardless of UI

---

### **10.3.12: Edge Cases and Error Handling**

**Test ID:** INT-PO-012  
**Priority:** HIGH  
**Estimated Time:** 6 minutes

**Test Scenarios:**

**1. Network Failure During Creation:**
- Disconnect network before submitting PO
- **Expected:** Error message, PO not created, no partial data

**2. Concurrent Editing:**
- User A and User B edit same PO simultaneously
- User A saves first
- User B tries to save
- **Expected:** Conflict detection, refresh prompt

**3. Large Line Items List:**
- Create PO with 50+ line items
- **Expected:** All items saved, UI remains responsive, calculations correct

**4. Special Characters in Notes:**
- Enter notes with quotes, apostrophes, <html> tags
- **Expected:** Properly escaped, no injection vulnerabilities

**5. Invalid File Upload:**
- Try to upload 15MB file
- Try to upload .exe file
- **Expected:** Validation error before upload starts

**6. Deleted Vendor/Project:**
- Create PO with vendor
- Admin deletes vendor
- View PO
- **Expected:** Graceful handling, shows deleted vendor name or placeholder

**7. Session Expiry:**
- Create PO
- Wait for token to expire
- Try to submit
- **Expected:** Redirect to login, preserve form data if possible

---

## Test Execution Checklist

### Pre-Test Setup
- [ ] Database backup created
- [ ] Test data seeded
- [ ] Backend server running
- [ ] Frontend server running
- [ ] Email service configured (for email tests)
- [ ] Test user accounts created

### Test Execution
- [ ] INT-PO-001: Complete PO Creation (CRITICAL)
- [ ] INT-PO-002: PO Approval (CRITICAL)
- [ ] INT-PO-003: PO Rejection (CRITICAL)
- [ ] INT-PO-004: Receipt Upload (HIGH)
- [ ] INT-PO-005: PO Update (HIGH)
- [ ] INT-PO-006: PDF Export (MEDIUM)
- [ ] INT-PO-007: Advanced Filtering (MEDIUM)
- [ ] INT-PO-008: Dashboard Widgets (MEDIUM)
- [ ] INT-PO-009: Report Export (MEDIUM)
- [ ] INT-PO-010: Email Notifications (HIGH)
- [ ] INT-PO-011: RBAC Permissions (CRITICAL)
- [ ] INT-PO-012: Edge Cases (HIGH)

### Post-Test Cleanup
- [ ] Test data removed
- [ ] Database restored to clean state
- [ ] Logs reviewed for errors
- [ ] Results documented

---

## Success Criteria

**Integration Tests Pass When:**
- ✅ All CRITICAL tests pass (100%)
- ✅ At least 90% of HIGH priority tests pass
- ✅ At least 80% of MEDIUM priority tests pass
- ✅ No data corruption or inconsistencies
- ✅ No security vulnerabilities found
- ✅ Performance acceptable (< 2s response time for most operations)
- ✅ Email notifications working (if configured)
- ✅ RBAC permissions enforced correctly

---

## Automated Testing

While these tests can be run manually, consider automating them using:

### Backend (API) Tests
```bash
npm test backend/src/tests/purchaseOrders.test.ts
```

### Frontend Tests
```bash
npm test client/src/tests/purchaseOrders.test.tsx
```

### End-to-End Tests
Use Cypress or Playwright for full integration testing

---

## Bug Reporting Template

**Bug ID:** BUG-PO-XXX  
**Test Case:** INT-PO-XXX  
**Severity:** Critical / High / Medium / Low  
**Description:** [What went wrong]  
**Steps to Reproduce:**  
1. [Step 1]
2. [Step 2]

**Expected Behavior:** [What should happen]  
**Actual Behavior:** [What actually happened]  
**Screenshots:** [If applicable]  
**Error Messages:** [Console errors, backend logs]  
**Environment:** [Browser, OS, versions]

---

**Last Updated:** 2026-02-12  
**Test Suite Version:** 1.0  
**Status:** Ready for Execution
