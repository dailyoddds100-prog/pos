# Double Sam SmartPOS - Project Specifications

## PART 1 — PRODUCT SCOPE

**Description:** Double Sam SmartPOS is a modern, offline-first web application designed for supermarket operations. It unifies Point of Sale (POS), inventory management, and business intelligence into a single PWA.

**User Types:**
1.  **Owner:** Access to full dashboard, financial reports, AI insights, and staff management.
2.  **Manager:** Inventory control, stock alerts, void approvals.
3.  **Cashier:** Fast checkout interface, receipt generation, barcode scanning.

**Key Features:**
*   **Offline-First:** Critical operations (Sale, Cart, Product Search) work without internet using IndexedDB.
*   **AI-Powered Insights:** Uses Google Gemini to analyze sales trends.
*   **Multi-Device:** Responsive design for Laptop (POS), Tablet, and Phone.

---

## PART 2 — UI/UX Wireframes

### A. Low-Fidelity Wireframes

**1. Login Screen**
```
+-----------------------------------+
|          [Logo Icon]              |
|      Double Sam SmartPOS          |
|                                   |
|  Select User:                     |
|  [ Sam (Owner)        v ]         |
|                                   |
|  Enter PIN:                       |
|  [ * * * * ]                      |
|                                   |
|       [ ACCESS SYSTEM ]           |
+-----------------------------------+
```

**2. POS Screen**
```
+----------------+------------------+
| Search/Scan... |  Current Cart    |
+----------------+------------------+
| [Prod A] [Img] | 1x Milk   $2.50  |
| [Prod B] [Img] | 2x Bread  $6.00  |
| [Prod C] [Img] |                  |
| ...            | Subtotal: $8.50  |
|                | Tax:      $0.85  |
|                | Total:    $9.35  |
|                +------------------+
|                | [CASH]  [CARD]   |
+----------------+------------------+
```

### C. Branding
*   **Primary Color:** Ocean Blue (`#0ea5e9` - Tailwind `sky-500`)
*   **Secondary Color:** Slate (`#0f172a` - Tailwind `slate-900`)
*   **Vibe:** Professional, Clean, Trustworthy.

---

## PART 3 — SYSTEM ARCHITECTURE

**Client-Side PWA Flow:**
1.  **React App** mounts.
2.  **Service Worker** caches static assets (JS, CSS, Images).
3.  **AppContext** initializes `IndexedDB` connection.
4.  **Offline Check:** If offline, read/write to `IndexedDB`. If online, background sync to backend (simulated).

**Data Flow:**
UI Component -> Context Action -> Service (DB Wrapper) -> IndexedDB -> (Async Sync) -> Cloud API

---

## PART 4 — DATABASE DESIGN (Schema)

**Entities:**
*   **Users**: `id, name, role, pin`
*   **Products**: `id, name, barcode, price, cost, stock, category`
*   **Sales**: `id, timestamp, cashierId, totalAmount, paymentMethod`
*   **SaleItems**: `saleId, productId, quantity, price`

**ERD Relationship:**
*   `Sale` (1) ---- (N) `SaleItems`
*   `Product` (1) ---- (N) `SaleItems`
*   `User` (1) ---- (N) `Sales`

---

## PART 7 — OFFLINE MODE STRATEGY

**Logic:**
1.  **Add to Cart:** Operates entirely in React State (Memory).
2.  **Checkout:**
    *   Create `Sale` object.
    *   Write `Sale` to IndexedDB `sales` store with `synced: false`.
    *   Decrement stock in IndexedDB `products` store immediately for local consistency.
3.  **Sync:**
    *   `window.addEventListener('online')` triggers sync.
    *   Iterate `sales` where `synced: false`.
    *   POST to `/api/sync`.
    *   On success, mark `synced: true`.

---

## PART 8 — DEMO SCRIPT (Pitch)

**Time: 45 Seconds**

"Hi Sam! This is the new **Double Sam SmartPOS**.

(Show Login)
I'm logging in as a Cashier. Notice how fast it loads? It's installed directly on the device.

(Show POS)
Here is your checkout. I can tap items or scan barcodes. Let's ring up milk and bread. Total is calculated instantly. I hit 'Cash', and boom—transaction saved.

(Turn off Wifi)
Now, watch this. I'm turning off the internet. The system **doesn't even blink**. I can keep selling. When the internet comes back, it syncs automatically.

(Show Dashboard)
Finally, for you as the Owner—click 'Dashboard'. Here are your live sales. And check this 'Smart Assistant'—I can ask it 'How is profit today?' and it analyzes your data in real-time.

This saves you time, prevents downtime, and helps you buy better stock."
