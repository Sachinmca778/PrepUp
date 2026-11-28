# 📈 System Design: Stock Trading Platform (Matching Engine, Order Book & WebSockets)

> **Important Concepts:** Central Limit Order Book (CLOB), Low-Latency Order Matching Engine, LMAX Disruptor Pattern, Price-Time Priority, Level 2 / Level 3 Market Data Ticker, Pre-Trade Risk Management (RMS), FIX Protocol.

---

## 🏛️ High-Level Architecture

```
[ Trading Client / Pro Terminal ]
               │
               ├── 1. POST /order/new ────────> [ Pre-Trade RMS Gateway ]
               │                                      │ (Margin & Balance Check)
               │                                      ▼
               │                          [ Ring Buffer (LMAX Disruptor) ]
               │                                      │ (Single-Threaded CPU Core)
               │                                      ▼
               │                          [ Order Matching Engine ]
               │                          ├── Bids (Max-Heap / Red-Black Tree)
               │                          └── Asks (Min-Heap / Red-Black Tree)
               │                                      │
               │                                      ▼ (Matches: Trades executed)
               │                          [ Journal / WAL (NVMe SSD) ]
               │
               └── 2. Live Ticker Feed ───────> [ Market Data Fanout (WebSockets) ]
```

---

## 🎯 Top 10 System Design Interview Questions & Deep Answers

### Q1: Stock Trading Platform ka high-level architecture aur low-latency flow kya hai?
**Answer:**
Trading platforms (Zerodha, Robinhood, NYSE, NASDAQ) microsecond / sub-millisecond latencies par operate karte hain:
* **Core Components:**
  1. **Order Management System (OMS):** Order validation, authentication, and state management.
  2. **Risk Management System (RMS):** Pre-trade margin checks (Kya user ke account me share khareedne ke liye paise hain?).
  3. **Order Matching Engine:** Core algorithmic book jahan buyers aur sellers match hote hain.
  4. **Market Data Feed (Ticker):** Real-time price updates (LTP, bid/ask spread) broadcasted via WebSockets.
  5. **Clearing & Settlement:** Post-trade ownership transfer via clearing corporation (e.g. CDSL/NSDL).

---

### Q2: Order Matching Engine: Central Limit Order Book (CLOB) data structures kaise design hoti hain?
**Answer:**
CLOB **Price-Time Priority (FIFO)** par kaam karta hai: Best price gets matched first; at same price, older order gets priority.
```
Bids (Buy Orders - Descending)           Asks (Sell Orders - Ascending)
Price: ₹100.50 ──> [Order A (10)] ──> [Order B (5)]  Price: ₹100.60 ──> [Order X (20)]
Price: ₹100.40 ──> [Order C (50)]                    Price: ₹100.70 ──> [Order Y (15)]
```
* **Optimal Data Structures:**
  - **Red-Black Tree / B-Tree of Price Levels:**
    - Bids: Max-ordered tree (Highest bid at root).
    - Asks: Min-ordered tree (Lowest ask at root).
    - Price lookup / insertion: $O(\log P)$ where $P$ is distinct price levels.
  - **Doubly Linked List at Each Price Level:**
    - Same price par multiple orders ko FIFO order me link kiya jaata hai.
    - Adding order at end: $O(1)$.
    - Canceling order anywhere in list: $O(1)$ (Pointer-based removal).

---

### Q3: Why standard multithreading and queues fail at microsecond scale? LMAX Disruptor Pattern kya hai?
**Answer:**
* **The Multithreading Trap:**
  - Traditional architecture: Thread pool + `BlockingQueue` + Mutex locks.
  - Contention: Thread context switching, CPU cache line invalidation (**False Sharing**), aur lock contention microsecond-level latency me massive jitter add kar dete hain.
* **LMAX Disruptor Pattern:**
  - **Single-Threaded Matching Core:** Ek dedicated CPU core par single thread chalti hai jo bina kisi lock ke pure matching engine ko run karti hai (Zero lock overhead!).
  - **Pre-Allocated Circular Ring Buffer:** Memory allocation dynamically heap par nahi hoti (Zero JVM GC pauses). Array contiguous memory me pre-allocated rehta hai.
  - **Throughput:** A single Disruptor-based Java thread can process **6 Million+ orders per second** with < 1 microsecond latency.

---

### Q4: Pre-Trade Risk Management (RMS): Margin checking high-frequency trading me kaise hoti hai?
**Answer:**
Matching engine me order bhejne se pehle ensure karna hota hai ki trader ke paas sufficient capital hai:
* **In-Memory Ledger Check:**
  - RMS trader ke cash balance aur existing holdings ko high-speed in-memory store me hold karta hai.
  - Calculation: $\text{Required Margin} = \text{Order Qty} \times \text{Price} \times \text{Margin Multiplier}$.
  - Agar margin sufficient hai, amount ko immediate `BLOCKED / RESERVED` mark kiya jata hai aur order matching engine ko dispatch hota hai.
  - Pure RMS check sub-50 microseconds me finish ho jata hai.

---

### Q5: Market Data Broadcast (Ticker): Level 1, Level 2, aur Level 3 market depth streaming kaise design hoti hai?
**Answer:**
* **Market Data Levels:**
  - **Level 1 (L1):** Sirf Best Bid, Best Ask, aur Last Traded Price (LTP).
  - **Level 2 (L2):** Top 5 ya Top 20 Price Levels (Market Depth) with quantities. (Used by retail traders).
  - **Level 3 (L3):** Complete raw order book with every individual order ID. (Used by HFTs / Market Makers).
* **Streaming Architecture:**
  - Internal exchange: UDP Multicast with binary protocols (Nasdaq ITCH).
  - Web/Mobile clients: WebSocket servers running epoll/kqueue event loops.
  - **Throttling:** Exchange 100,000 price changes/sec generate kar sakta hai. Retail clients ko network bandwidth bachaane ke liye 100ms ya 200ms snapshots me aggregated L2 data stream kiya jata hai.

---

### Q6: Order Types State Machine: Market, Limit, Stop-Loss (SL), aur GTT execution:
**Answer:**
```
[ NEW ] ──> [ VALIDATED BY RMS ] ──> [ QUEUED IN ENGINE ]
                                             │
                       ┌─────────────────────┼─────────────────────┐
                       ▼                     ▼                     ▼
                [ FILLED ]           [ PARTIALLY FILLED ]     [ CANCELLED ]
```
* **Stop-Loss (SL) Trigger:**
  - Order active matching book me nahi baithta. Wo separate **Trigger Book** me hold hota hai.
  - Jab LTP trigger price cross karta hai, order automatically Limit ya Market order me transform hokar active order book me inject ho jata hai.

---

### Q7: Regulatory Trade Reporting & Compliance: Audit Trail guarantees:
**Answer:**
* **Deterministic Write-Ahead Log (WAL):**
  - Har incoming order match hone se pehle fast NVMe SSD storage par append-only binary journal me write hota hai.
  - Crash recovery ke waqt engine memory state ko disk se reload karke replay karta hai.
* **Audit Trail (SEBI / SEC Rules):**
  - Har trade execution par unique Trade ID generate hoti hai with nanosecond timestamp. Reports midnight batch me regulatory clearing corporation ko dispatch hoti hain.

---

### Q8: Exchange Connectivity Protocols: FIX Protocol vs REST/JSON:
**Answer:**
* **Why REST/JSON is NOT used for institutional trading:**
  - JSON parsing text-based hoti hai (High CPU cost).
  - TCP connection setup latency heavy hoti hai.
* **FIX (Financial Information eXchange) Protocol:**
  - Tag-value binary/compact string protocol (e.g. `35=D|49=CLIENT|56=EXCHANGE|55=INFY|38=100|44=1500.00`).
  - Ultra-fast serialization, standardized message structure across all global exchanges.

---

### Q9: Flash Crashes & Volatility Halts: Circuit breakers dynamically kaise enforce hote hain?
**Answer:**
* **Price Bands (Circuit Limits):**
  - Har stock par daily upper circuit (e.g. $+10\%$) aur lower circuit ($-10\%$) define hota hai based on previous day's closing price.
  - Engine matching ke waqt validate karta hai:
    `if (order_price < lower_band || order_price > upper_band) -> REJECT_ORDER`.
* **Market-Wide Circuit Breakers:**
  - Agar Nifty / S&P 500 index 10%, 15%, 20% drop karta hai, automated emergency event trigger hota hai jo pure trading engine ko 45 minutes ke liye HALT kar deta hai.

---

### Q10: High Availability & Zero-Data-Loss Failover: Hot-Standby Architecture:
**Answer:**
* **Active-Passive Lockstep Replication:**
  - Primary Matching Engine aur Hot-Standby Engine identical deterministic code run karte hain.
  - Saare incoming orders dono engines ko simultaneously multicast hote hain via sequenced network bus.
  - Dono engines exact same state calculate karte hain, lekin sirf Primary engine output publish karta hai.
  - Agar Primary engine ka heartbeat 50ms miss ho jaye, Standby engine immediately takeover kar leta hai with **Zero Data Loss and Zero State Recomputation**!
