# 🛒 System Design: Shopping Cart (Guest Sessions, Cart Merge & Persistence)

> **Important Concepts:** Guest Cart Session Architecture, Cart Merge on Authentication, Real-Time Price & Inventory Sync, Cart Expiration TTL & Abandonment Pipelines, Optimistic Quantity Updates.

---

## 🏛️ High-Level Architecture

```
[ User (Guest or Logged In) ]
              │
              ▼
    [ API Gateway / CDN ]
              │
              ├── 1. Guest Cart Request ──────> [ Cart Service ] ──> [ Redis Session Store ]
              │   (Header: `X-Guest-Cart-Token`)                         (Key: `cart:guest:{token}`)
              │
              ├── 2. Login Event ─────────────> [ Cart Merge Worker ]
              │                                          │
              │                                          ├── Reads Guest Cart from Redis
              │                                          ├── Reads User Cart from Document DB
              │                                          └── Merges & Writes to [ Primary Cart DB ]
              │
              └── 3. View Cart / Checkout ────> [ Price & Stock Hydration Engine ]
                                                         │
                                                         ├──> [ Product Catalog Service ] (Prices)
                                                         └──> [ Inventory Service ] (Live Stock Status)
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Shopping Cart service ka high-level system architecture aur core requirements kya hoti hain?
**Answer:**
Shopping cart checkout funnel ka sabse critical conversion step hota hai:
* **Core Functional Requirements:**
  1. **Add / Update / Remove Items:** Fast latency (< 20ms).
  2. **Guest Cart Support:** User ko bina login kiye shopping allow karna.
  3. **Cart Merge on Login:** Login hone par guest items aur user ke existing account items smoothly combine hona.
  4. **Price & Stock Validation:** Item price change hone ya out-of-stock hone par user ko alert dikhana.
* **Non-Functional Requirements:**
  - High Availability over Strict Consistency (AP in CAP Theorem). Cart me rakha item kabhi gayab nahi hona chahiye!

---

### Q2: Storage Choices: Guest Cart vs Logged-in Cart ke liye kaun sa database best hai?
**Answer:**
* **Guest Cart Storage:**
  - **Redis / In-Memory Key-Value Store:**
    - Key: `cart:guest:{uuid_token}`.
    - Data format: JSON hash of items.
    - TTL: 30 days. Fast, lightweight, auto-expires if abandoned.
* **Authenticated User Cart Storage:**
  - **NoSQL Document Store (Amazon DynamoDB / MongoDB):**
    - Partition Key: `user_id`.
    - Document format: List of items with `sku_id`, `qty`, `added_at`.
    - *Why NoSQL?* Cart ka access pattern hamesha by `user_id` hota hai. Zero table joins required. DynamoDB provides single-digit millisecond latency at any scale.

---

### Q3: Guest-to-Logged-In Cart Merge Algorithm: Jab guest login karta hai toh items merge kaise hote hain?
**Answer:**
User ne guest mode me 2 T-shirts cart me daali. Fir usne login kiya, jahan uske account cart me pehle se 1 T-shirt aur 1 Shoes the:
* **The Merge Algorithm:**
```java
public Cart mergeCarts(String guestToken, Long userId) {
    Cart guestCart = cartRepo.getGuestCart(guestToken);
    Cart userCart = cartRepo.getUserCart(userId);

    Map<Long, CartItem> mergedItems = new HashMap<>();

    // 1. Seed with user's existing items
    for (CartItem item : userCart.getItems()) {
        mergedItems.put(item.getSkuId(), item);
    }

    // 2. Merge guest items
    for (CartItem guestItem : guestCart.getItems()) {
        if (mergedItems.containsKey(guestItem.getSkuId())) {
            // Conflict: Item exists in both! Sum quantity up to Max Purchase Limit
            CartItem existing = mergedItems.get(guestItem.getSkuId());
            int newQty = Math.min(existing.getQuantity() + guestItem.getQuantity(), MAX_LIMIT_PER_ITEM);
            existing.setQuantity(newQty);
        } else {
            mergedItems.put(guestItem.getSkuId(), guestItem);
        }
    }

    // 3. Save merged cart, delete guest session, return response
    userCart.setItems(new ArrayList<>(mergedItems.values()));
    cartRepo.saveUserCart(userCart);
    cartRepo.deleteGuestCart(guestToken);
    return userCart;
}
```

---

### Q4: Real-Time Price & Inventory Hydration: Cart me price snapshot store karna anti-pattern kyun hai?
**Answer:**
Agar cart me item add karte waqt price ₹500 tha, aur agle din price ₹700 ho gaya:
* **Why Cart DB doesn't store active price:**
  - Cart database sirf `(sku_id, quantity, added_at)` store karta hai.
  - Jab user Cart Page open karta hai, Cart Service **Product Catalog** se live price aur active discounts fetch karke dynamically cart total calculate karti hai (**Hydration Pattern**).
* **Price Change Alert:**
  - Agar live price snapshot price se alag hai, UI par banner trigger hota hai: *"Price of Item X has changed from ₹500 to ₹700"*.

---

### Q5: Cart Expiration & Abandoned Cart Recovery Pipeline:
**Answer:**
70%+ shopping carts abandon ho jaate hain without purchase:
* **Abandoned Cart Event Flow:**
  1. Cart me modification hone par timestamp update hota hai: `updated_at = NOW()`.
  2. Scheduled worker har ghante un carts ko scan karta hai jinka `updated_at` 2 hours purana hai aur order place nahi hua.
  3. Marketing Automation Service ko event push hota hai:
     - 2 Hours: Push notification *"You left items in your cart!"*.
     - 24 Hours: Email with a 5% discount coupon code.
     - 30 Days: Cart auto-purged from Redis.

---

### Q6: High-Frequency Quantity Changes: Debouncing aur Optimistic UI updates.
**Answer:**
User jab cart me quantity button `[+]` ko fast 5 baar tap karta hai:
* **Client-Side Debouncing:**
  - Frontend client 300ms ka debounce lagata hai. UI par quantity turant change hoti hai (**Optimistic Update**), aur backend ko sirf final quantity (`qty = 5`) ki single API request jaati hai.
* **Server-Side Protection:**
  - Version number ya timestamp comparison use hota hai taaki late network packet previous high count ko overwrite na kare.

---

### Q7: Cross-Device Real-Time Sync: Laptop aur Mobile me Cart sync kaise hoti hai?
**Answer:**
User laptop par cart me item add karta hai; phone par cart badge instant update hona chahiye:
* **Architecture:**
  - Client app open hone par Cart Gateway ke sath persistent WebSocket / SSE (Server-Sent Events) connection maintain rakhti hai.
  - Cart Service write event ke baad Redis Pub/Sub topic `user:cart_events:{user_id}` me publish karti hai.
  - Gateway listener user ke sabhi open device sockets par `{ event: "CART_UPDATED", count: 3 }` broadcast kar deta hai.

---

### Q8: B2B Wholesale / Large Cart Performance (100+ items):
**Answer:**
B2C me average cart size 3-5 items hota hai, lekin B2B portals me ek cart me 200+ distinct SKUs ho sakte hain:
* **Batch Fetch Optimization:**
  - Catalog aur Inventory services ko 200 alag calls bhejne ke bajaye single bulk API call bhejte hain:
    `POST /catalog/items/batch_lookup { sku_ids: [1, 2, ... 200] }`.
  - In-memory pricing engine multi-threading se sub-50ms me total bill compute kar leta hai.

---

### Q9: Cart Availability vs Reservation: Cart me item add karne se stock block kyun nahi hota?
**Answer:**
* **Dos Attack Vulnerability:** Agar cart me add karte hi inventory reserve ho jaye, malicious bots saare popular items cart me daalkar pura inventory lock kar denge bina pay kiye.
* **The Industry Standard:** Cart me item rakhna sirf ek "Wishlist" ki tarah hota hai. Stock reservation sirf aur sirf tab trigger hota hai jab user **"Proceed to Checkout" / "Pay Now"** button dabata hai.

---

### Q10: Cart Data Resilience & Disaster Recovery:
**Answer:**
* **DynamoDB Global Tables:**
  - Cart database multiple AWS regions (e.g. Mumbai and Singapore) me active-active replicate hota hai.
  - Agar primary datacenter completely fail ho jaye, DNS failover customer traffic ko secondary datacenter divert kar deta hai without cart items loss.
