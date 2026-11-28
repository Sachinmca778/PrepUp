# 🍔 System Design: Food Delivery Platform (Swiggy / Zomato)

> **Important Concepts:** 3-Sided Marketplace, 3-Stage ETA Prediction Engine, Delivery Partner Matching & Dispatch, Multi-Order Batching, Geofencing.

---

## 🏛️ High-Level Architecture

```
[ Customer App ]           [ Restaurant Partner Portal ]          [ Delivery Partner (Rider App) ]
       │                                  │                                       │
       │── 1. Place Order ───────────────>│ (Accepts Order & Starts Kitchen)      │
       │                                  │                                       │
       ▼                                  ▼                                       ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                CENTRAL DISPATCH CORE                                   │
│                                                                                        │
│  ┌──────────────────────┐     ┌───────────────────────┐     ┌───────────────────────┐  │
│  │    Order Service     │     │  Restaurant Inventory │     │  Live Location Engine │  │
│  │ (State Machine / DB) │     │ (Menu, Rush Mode, DB) │     │  (Redis GEO / Kafka)  │  │
│  └──────────┬───────────┘     └───────────┬───────────┘     └───────────┬───────────┘  │
│             │                             │                             │              │
│             └─────────────────────────────┼─────────────────────────────┘              │
│                                           ▼                                            │
│                              [ Rider Matching & Routing ]                              │
│                              (Batch dispatch, Nearest Rider)                           │
│                                           │                                            │
└───────────────────────────────────────────┼────────────────────────────────────────────┘
                                            │
                                            ▼
                           [ Send Delivery Invite to Rider ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Swiggy/Zomato ka 3-Sided Marketplace Model kya hota hai aur iska order lifecycle state machine kaise kaam karta hai?
**Answer:**
* **The 3 Entities:**
  1. **Customer:** Food browse aur order karta hai.
  2. **Restaurant Partner:** Order accept karta hai aur kitchen me food prepare karta hai (KPT - Kitchen Prep Time).
  3. **Delivery Partner (Rider):** Restaurant se pickup karke customer ke doorstep par drop karta hai.
* **Order Lifecycle State Machine:**
```
[ PLACED ] ──> [ RESTAURANT_ACCEPTED ] ──> [ FOOD_PREPARING ] ──> [ READY_FOR_PICKUP ]
                                                    │ (Rider arrives at restaurant)
                                                    ▼
                                            [ OUT_FOR_DELIVERY ]
                                                    │
                                                    ▼
                                              [ DELIVERED ]
```

---

### Q2: Real-Time ETA Prediction Engine: "Food arriving in 32 minutes" kaise calculate hota hai?
**Answer:**
Total ETA ek single estimate nahi hota; yeh **3 independent variables ka sum** hota hai:
$$\text{Total ETA} = T_{\text{prep}} + T_{\text{rider\_to\_rest}} + T_{\text{rest\_to\_cust}}$$

1. **$T_{\text{prep}}$ (Kitchen Prep Time - KPT):**
   - Sabse unpredictable variable! Ek biryani banne me 15 min lagte hain, pizza me 25 min.
   - Machine Learning model historical restaurant data, current active kitchen load aur item complexity ke basis par predict karta hai.
2. **$T_{\text{rider\_to\_rest}}$ (Rider Travel to Restaurant):**
   - Available delivery partner se restaurant tak ka driving distance + real-time traffic overlay.
3. **$T_{\text{rest\_to\_cust}}$ (Restaurant to Customer Travel Time):**
   - Shortest road path routing (using OpenStreetMap / Google Distance Matrix API).
* **Syncing Rider with Food Ready Event:** Rider ko restaurant par tab pahunchna chahiye jab khana pack hone wala ho (Zero rider idle waiting time).

---

### Q3: Delivery Partner Matching & Dispatch Engine: Greedy vs Batch Dispatch Algorithm:
**Answer:**
* **Greedy Approach (Nearest Rider):**
  - Jaise hi order aaya, jo rider restaurant ke 200m paas hai use throw kar do.
  - *Problem:* Agar woh rider kisi doosre high-value multi-order ke liye better suited tha, toh global delivery efficiency drop ho jati hai.
* **Batch Dispatching (Swiggy Standard):**
  - City ko **Geohash cells** me baant kar 15-30 second ke batch windows run karte hain.
  - Sabhi active unassigned orders aur idle riders ka matrix solve hota hai to minimize **Overall Platform Wait Time** and **Fuel Cost**.

---

### Q4: Restaurant Menu & Rush Mode: Real-time Item Out-of-Stock aur Auto-Shutoff kaise handle karein?
**Answer:**
* **Item Stockout:**
  - Restaurant owner tablet par "Tandoori Chicken SOLD OUT" toggle karta hai.
  - Event WebSocket / REST call se **Catalog Service** ko hit karta hai.
  - Redis cache me restaurant menu key invalidate hoti hai:
    ```bash
    HSET restaurant:101:menu "item:tandoori_chicken" "OUT_OF_STOCK"
    ```
  - Agle 10 millisecond ke andar browsing customers ko item disabled dikhta hai.
* **Restaurant Rush Mode (Auto-Shutoff):**
  - Agar restaurant ke kitchen me 15 active orders pending hain aur KPT 45 minutes cross kar raha hai:
  - System automatically restaurant ko temporarily customer app me "Currently Unserviceable" mark kar deta hai taaki negative customer reviews na aayein.

---

### Q5: Live Delivery Tracking: Rider moving icon on map battery aur network efficient kaise banayein?
**Answer:**
* Rider ka phone battery-constrained hota hai. Har 1 second me HTTP POST call bhejna phone ko overheat aur discharge kar dega.
* **MQTT / WebSockets over Cellular Network:**
  - Rider app **MQTT protocol** (Lightweight IoT messaging protocol) use karti hai.
  - Har 3-5 seconds me GPS coordinates Gateway ko transmit hote hain.
* **Dead Reckoning on Customer UI:**
  - Customer app pichhle do points ke road vector par animation interpolate karti hai.
  - Server har coordinate par direct DB write nahi karta; coordinate Redis me live rehta hai aur trip end par trace Cassandra me archive hota hai.

---

### Q6: Order Cancellation & Compensation Matrix:
**Answer:**
* **Timeline Based Cancellation Rules:**
  1. *Within 60 seconds of placing (Restaurant not accepted):* 100% Full Refund.
  2. *Restaurant Accepted & Food In-Preparation:* Cancellation blocked ya cancellation fee charged (Kyunki restaurant ne raw material use kar liya).
  3. *Food Ready & Rider Dispatched:* 100% Penalty fee.
* **Compensation Logic:**
  - Agar customer cancel karta hai food prepare hone ke baad: Swiggy restaurant partner ko KPT compensation pay karti hai from penalty charges.

---

### Q7: Multi-Order Batching: Ek hi rider ko 2 nearby orders kaise assign karein?
**Answer:**
Rider economics maximize karne ke liye Swiggy ek rider se ek trip me 2 orders deliver karwati hai (**Batching**).
* **Batching Constraints:**
  1. Dono restaurants physically paas hone chahiye (< 1 km distance).
  2. Dono customers same route / geographical corridor me hone chahiye.
  3. Pehle customer ka food cold nahi hona chahiye (Max total trip duration SLA < 40 minutes).
* **Route Solver:**
  $$\text{Route: } \text{Pickup A} \longrightarrow \text{Pickup B} \longrightarrow \text{Deliver A} \longrightarrow \text{Deliver B}$$
  Order sequencing Traveling Salesperson Problem (TSP) algorithm se calculate hota hai.

---

### Q8: Geofencing & Delivery Radius Management:
**Answer:**
* Har restaurant ka ek delivery boundary polygon hota hai (Aamtaur par 5-7 km radius).
* **Spatial Polygon Check:**
  - Customer app open karte waqt GPS coordinate bhejta hai: `(lat, lon)`.
  - Backend PostgreSQL PostGIS / Uber H3 library use karke check karta hai:
    ```sql
    SELECT restaurant_id FROM restaurants 
    WHERE ST_Contains(delivery_zone_polygon, ST_SetSRID(ST_Point(77.59, 12.97), 4326));
    ```
  - Sirf wahi restaurants user ke feed par show hote hain jinke delivery polygon me customer fall karta hai.

---

### Q9: Database Architecture: Active Orders vs Historical Invoices:
**Answer:**
* **Active Orders Engine (High Velocity In-Memory):**
  - Redis + MongoDB for live state machine, rider assignments, and coordinates.
* **Core Accounting & Settlements (PostgreSQL):**
  - Daily restaurant payouts, GST taxation compliance, rider salary credits.
  - Strict ACID transactions.
* **Historical Data Warehouse (Amazon Redshift / Snowflake):**
  - Machine learning food recommendation, churn prediction, restaurant rating aggregation.

---

### Q10: Extreme Weather (Heavy Mumbai Rain Mode) me system kaise adapt karta hai?
**Answer:**
Barish me accidents aur delivery delay ka risk badh jata hai:
1. **Dynamic Radius Shrinking:** System delivery radius ko 7 km se ghata kar **3 km** kar deta hai taaki riders ko long travel na karna pade.
2. **Rain Surge Surcharge:** Delivery fee me ₹30-50 surge add hota hai jo 100% rider ko incentive ke roop me transfer hota hai.
3. **Dynamic Prep Time Padding:** Sabhi ETAs me automated +15 minutes buffer add ho jata hai customer expectations set karne ke liye.
