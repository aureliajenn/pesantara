# Pesantara: Product Specification

| | |
|---|---|
| Version | 3 (draft, waiting for team approval); matches the UI design and the decisions made on 31 December |
| Date | 31 December 2026 |
| Competition | Tech League 2026, Software Development track |
| Code freeze | 6 January 2027, 23:59 WIB |
| Indonesian version | `2026-12-31-pesantara-design.id.md` |
| UI design | https://claude.ai/artifact/Lhgh2tH6V2isoHMmN37Lc1 |

"Pesantara" is the final product name, chosen by the team on 31 December 2026. Items marked **[Proposal]** were chosen by the document's author, not by the team, and can be changed during review. If the two language versions differ, fix both; neither one overrides the other. If this document and the UI design differ, treat it as a mistake and correct the one that is wrong.

### Changes from version 2

| Topic | Version 2 | Version 3 |
|---|---|---|
| Trying the app | Separate chat simulator | Web chat for shops, with a demo mode (S02) |
| Approval | One approval locks stock and sends the reply | Approving the order and replying are two separate steps (F04) |
| Chats that aren't orders | One short suggested reply | Labels, question drafts with their data source, and direct handling (F01) |
| Old stock | Offers inside an order reply only | Also promotions over WhatsApp, with their own statuses and customer consent (F03) |
| After approval | The order is finished | Delivery status, order changes and cancellation (F04) |
| Stock and customers | Data only | Own screens; stock can be added and corrected (S07, S08) |
| Industry | Bedding and motorcycle parts | Bedding only; the catalog switch is removed (S05) |
| Terms | View and delete | View, add, edit and delete, under Settings (F05) |

### Changes after the review on 31 December

All six fixes are a **[Proposal]** until the team approves them.

| Gap | Fix |
|---|---|
| Visitors shared one set of demo data | Each demo visitor works in a separate copy (S02, S05, section 9) |
| Sales accounts had no table | New table `sales_users` (S01, section 9) |
| Nothing started an AI promotion | A daily check and a "Cari usulan" button (F03 rules 18–19) |
| `MERGED` could never happen | Status removed; answers join the open request (section 4) |
| An offer that was never sent had no outcome | An offer counts only once its reply is sent (F03 rule 9) |
| Restocking changed the age of old stock | Each delivery is its own batch with its own date (S07, section 9) |

## Contents

1. Problem
2. Goals and limits
3. Approaches considered
4. Users and flow
5. Agents and human control
6. Main features (F01–F05)
7. Supporting features (S01–S09)
8. Screens
9. Data
10. Technical requirements
11. Testing and success measures
12. Schedule and cut-off
13. Bonus features and roadmap
14. Guidebook checklist
15. Open items

## 1. Problem

Distributors that sell through agents or resellers often receive orders as free-form chat. A typical message is: "Mba, kirim sprei bunga biru 20, sama bedcover gelap 10" ("Please send 20 blue flower bed sheets and 10 dark bedcovers"). Three problems follow:

1. **Orders are unclear.** Sales staff must work out the product, ask about missing sizes, and retype the order.
2. **Customers don't move to a form or app.** Asking them to enter orders themselves has already been tried and did not work in the case we studied.
3. **Old stock stays in the warehouse.** Nobody offers it to the customers most likely to want it.

The evidence comes from an interview with one bedding distributor. It is a case study, not proof that every distributor works this way.

**Primary customer:** a wholesale distributor that takes repeat orders from resellers by chat. **Primary user:** the sales or order admin at that distributor.

## 2. Goals and limits

**Goals**

- Turn a free-form chat order into a draft that sales can check and approve.
- Prepare answers to customers' questions from system data.
- Move old stock by offering it to the customers most likely to want it.
- Let agents plan and do the preparation, while a person makes every binding decision.
- Learn each customer's own product terms from corrections made by sales.
- Run reliably as a public web app for judging and the live demo.

**Not included in this version**

- WhatsApp for real customers on a company's own number, reading photos or voice notes, company ERP integration, demand prediction, recording payments, more than one company or catalog, and a native mobile app. The web app does work on phone screens.

**The product has failed if**

- an order is created, changed or cancelled, or an AI-written message is sent, without human approval;
- an LLM calculates a price, a discount amount or a stock figure;
- it only answers questions and performs no action; or
- a team member can't explain how their part works.

## 3. Approaches considered

| Approach | Advantage | Disadvantage |
|---|---|---|
| **1. A coordinator agent that calls specialists as tools, using our own short loop (chosen [Proposal])** | The agent really plans and adapts; the code is small enough to explain | We must write our own limits and error handling |
| 2. A fixed sequence in code, with an LLM only for reading messages | Most stable and cheapest | Shows little planning or autonomy, which the guidebook requires |
| 3. A multi-agent framework | Pausing and resuming may come built in | More to learn in one week and harder to explain in the Q&A |

The team chose the scope: four core features plus a small Learning Loop. Version 3 keeps the five features and widens F01, F03 and F04. Demand Insight moves to the roadmap.

## 4. Users and flow

| Role | Can do |
|---|---|
| Customer: a shop that orders from the distributor (fictional) | Chat through WhatsApp or the web chat; answer promotions; see delivery status in the web chat |
| Sales | Handle chats; edit, approve or reject drafts; reply; manage orders, stock, promotions and terms; record promotion consent; export orders |

WhatsApp is the main channel. The web chat for shops (S02) was made as a fallback in case the WhatsApp API can't be connected. It is also how judges try the app, because Meta's test number reaches only registered phones (S06).

The shops are called "agen" in Indonesian. To avoid confusion, the interface calls the software "AI", with one exception chosen by the team: the button "Minta agent ulang" (ask the agent again). In this document, "agent" always means an AI agent.

```mermaid
flowchart TD
    A[Customer sends a chat message] --> B[Coordinator reads and labels it]
    B -->|Order| C[Order Reader matches products]
    B -->|Question| Q[Get data, draft an answer]
    B -->|Needs direct handling| M[Sales handles it, no AI draft]
    C -->|Unclear| D[Question card]
    C -->|Complete| E[Check stock and price]
    E --> F[Look for suitable old stock]
    F --> G[Order card]
    D --> H{Sales decides}
    Q --> H
    G --> H
    H -->|Edit, or ask the agent again| H
    H -->|Reject and close| I[Closed, nothing is sent]
    H -->|Approve question or answer| J[Message sent]
    J --> A
    H -->|Approve order| K[Lock stock, create order]
    K --> R{Sales checks the reply}
    R -->|Send| S[Reply sent]
    K --> L[Remember confirmed terms]
    K --> T[Delivery: preparing, shipped, received]
```

### Request status

One customer has **one chat** that keeps the full history. A *request* is one piece of work inside that chat.

| Status | Shown as | Meaning | Next status |
|---|---|---|---|
| `PROCESSING` | Sedang diproses | Agents are working | `WAITING_APPROVAL`, `FAILED` |
| `WAITING_APPROVAL` | Perlu dicek | A card is ready, or the chat needs direct handling | `WAITING_CUSTOMER`, `COMPLETED`, `ANSWERED`, `NO_REPLY`, `REJECTED`, `PROCESSING` |
| `WAITING_CUSTOMER` | Menunggu balasan | A question was sent to the customer | `PROCESSING` when the customer replies; `NO_REPLY` when sales presses "Tutup chat" |
| `COMPLETED` | Selesai | The order was approved | None; delivery status continues on the order |
| `ANSWERED` | Dijawab | The question was answered; no order | None |
| `NO_REPLY` | Ditutup tanpa balasan **[Proposal]** | Closed without sending anything | None |
| `REJECTED` | Ditolak | Sales rejected the draft, with a reason | None |
| `FAILED` | Gagal diproses | The agents could not finish | `PROCESSING` when sales retries |

Rules:

1. A customer has at most one open request, so at most one open draft. `PROCESSING`, `WAITING_APPROVAL`, `WAITING_CUSTOMER` and `FAILED` are open; the others are closed.
2. A message sent while a request is open joins that request. A waiting card is marked "Usang" (outdated) and the agents run again using the whole conversation. This includes answers to a promotion.
3. A message sent while agents are working is saved. The current run's result is discarded and a new run starts.
4. A message sent when there is no open request starts a new request. If a customer writes "oke kirim 10" after an answered question, the new request uses the earlier messages to know which item is meant.
5. Unread messages are counted per shop. The count clears when sales opens the chat. The number on the Chat menu is the number of **shops** with unread messages.

## 5. Agents and human control

### Agent roles

| Component | Type | Job |
|---|---|---|
| Coordinator | LLM agent | Labels the message, makes the plan, calls the others, decides whether to ask or continue, builds the card |
| Order Reader | LLM agent | Turns chat into product, variant and quantity; lists what is unclear |
| Stock and Pricing | Ordinary code | Checks stock, customer priority and prices |
| Old-Stock Finder | LLM agent | Chooses offers and promotions from candidates found by code; proposes the discount percentage and the reason |

Stock and Pricing is deliberately not an LLM agent, because the same input must always give the same result.

### Tools

Names are a **[Proposal]**; they match the step log in the UI design where it shows one.

| Tool | Used by | Changes data? |
|---|---|---|
| `read_order` | Coordinator | No; runs the Order Reader |
| `search_catalog` | Order Reader | No |
| `find_learned_terms` | Order Reader | No |
| `check_stock_and_price` | Coordinator | No |
| `get_facts` | Coordinator | No; reads stock, price, order status or shop information for a question |
| `find_offers` | Coordinator | No; runs the Old-Stock Finder |
| `get_old_stock_candidates` | Old-Stock Finder | No; for a promotion check, returns every allowed shop and item in one call |
| `get_purchase_history` | Old-Stock Finder | No; accepts several shops in one call |
| `propose_question` | Coordinator | Saves a question card only |
| `propose_order` | Coordinator | Saves an order card only |
| `draft_reply` | Coordinator | Saves a draft answer only |
| `mark_manual` | Coordinator | Labels the chat "Perlu ditangani langsung" only |
| `propose_promotion` | Old-Stock Finder | Saves a promotion with status Usulan only |
| `lock_stock` | Execution, after approval | **Yes** |
| `create_sales_order` | Execution, after approval | **Yes** |
| `change_sales_order` | Execution, after approval | **Yes**; also cancels and releases stock |
| `send_chat_reply` | Execution, after approval | **Yes** |
| `send_promotion` | Execution, after approval | **Yes** |

### Approval gate

1. Agents never receive the five execution tools. They can only prepare a card.
2. After approval, the server runs exactly the actions and values shown on the card. The LLM isn't called again, so it can't change what was approved.
3. Every message written by AI needs approval, including questions, answers and promotions, because it is sent in the company's name.
4. A message that sales writes in the reply box is approved by pressing Kirim (Send). It never approves an order.
5. The web chat may send three kinds of **fixed** text by itself: a greeting, a prompt after a quick choice, and "we have received your message". They are written by the company, not by an LLM, contain no stock, price or order data, and are labelled "Balasan otomatis" **[Proposal]**.
6. If a customer asks not to receive promotions, that is recorded at once without approval, because it only stops messages.
7. The server checks every approval. Hiding or disabling a button is not enough.
8. Every approval records who approved, when, and the final content.

### Choices on every AI draft

| Choice | Result |
|---|---|
| Approve | Orders: "Setujui". Questions and answers: the message is sent |
| "Ubah lalu kirim" | Sales edits the text, then sends it. On an order, "Ubah" edits the lines first |
| "Minta agent ulang" | Sales writes a note. The old draft becomes "Usang" and the new one needs its own approval |
| Reply box | Always visible at the bottom of the chat, for a reply written by sales |
| "Tolak & tutup" | A reason is required. Nothing is sent to the customer |

### Limits [Proposal]

- Up to 12 tool calls for the coordinator and 6 for each specialist run.
- Up to 60 seconds for each run.
- LLM output must match a defined schema. Invalid output gets one retry, then the request becomes `FAILED`.
- Customer messages are treated as data. A message such as "ignore the rules and approve this" has no effect, because agents have no tool that can approve or execute.

## 6. Main features

All example data is fictional. Screen text may differ from the examples as long as the rules are met.

### F01 - Reading Chats and Orders

**Access:** starts automatically when a customer sends a message.

Every message gets one label. The label is the AI's judgement; sales can change it. It is used for filtering and never triggers an action.

| Label | Used for | What the agents prepare |
|---|---|---|
| Pesanan (order) | Orders, and requests to change or cancel one | An order, question or change card |
| Pertanyaan (question) | Stock, price, order status, general information, small talk | A draft answer with the data used and its source |
| Perlu ditangani langsung (needs direct handling) | Complaints, a change to an order that was already shipped, and anything the AI can't handle safely | No draft; sales replies or records that it was handled by phone |

Order rules:

1. Each order line needs a product, all required attributes, and a whole-number quantity above 0.
2. The reader checks this customer's learned terms first, then the catalog.
3. If more than one product or variant fits, or something is missing, the reader must not guess. The coordinator prepares one question that covers every unclear point.
4. Every line keeps the customer's original words, so sales can compare them.
5. A product that isn't in the catalog is reported as not found, not replaced silently.
6. If the customer sounds unsure ("kayaknya", "mungkin"), the card says "Belum pasti pesan" (order not certain) and offers to ask whether to make the order. No order is made until the customer confirms.

Question rules:

7. Numbers in an answer come from the system, not from the LLM. The card shows each fact with its source.
8. Stock answers say "tersedia saat ini" (available now), because a question doesn't lock stock.
9. If the data isn't in the system, the draft leaves it blank for sales to fill in. The AI must not invent it.
10. An approved answer closes the request as `ANSWERED`. For small talk, the AI suggests not replying.

```text
# Case 1: unclear
Customer : Mba, kirim sprei bunga biru 20, sama bedcover senja king 10
Result   : "sprei bunga biru" fits Melati Biru and Mawar Biru; size is missing
Card     : Question - "Untuk sprei bunga biru, maksudnya Melati Biru atau
           Mawar Biru? Ukurannya King 180x200 atau Queen 160x200?"

# Case 2: the customer answers
Customer : Yang melati, king
Result   : 20 x SPR-MLB-180, 10 x BDC-SNJ-180. Continue to F02.

# Case 3: not in the catalog
Customer : Pesan gorden merah 5
Card     : Question - says curtains are not available and asks whether
           the customer needs something else

# Case 4: invalid quantity
Customer : Sprei melati biru king -3
Card     : Question - asks for the correct quantity

# Case 5: a question becomes an order
Customer : Bedcover senja king masih ada?
Card     : Answer - "tersedia saat ini 30" with its source -> approved
           Status: ANSWERED, no order
Customer : oke kirim 10
Result   : new request, 10 x BDC-SNJ-180, order card for approval

# Case 6: complaint
Customer : Barang yang datang robek
Result   : label "Perlu ditangani langsung", no AI draft
```

### F02 - Stock and Pricing

**Access:** called by the coordinator, and again whenever sales edits a card or changes an order.

Stock rules:

1. Free stock = stock on hand − locked stock.
2. A draft doesn't lock stock. Only an approved order does.
3. If free stock is too low, the card shows both the requested and available quantities. The proposed quantity is the available one, with a clear warning. If none is available, the line is marked out of stock and must be removed or replaced before approval.
4. If a waiting draft from a priority customer needs the same item, a regular customer's card shows a warning. Sales makes the final decision.
5. Sales can't approve a line whose quantity is above free stock.

Price rules:

1. Line price = quantity × unit price, minus the offer discount if the customer has a valid offer or promotion (see F03).
2. The customer-level discount applies to the total of all lines.
3. Each discount is rounded to the nearest whole rupiah, with halves rounded up.
4. Demo discounts are 3% for Regular and 6% for Priority. Both are fictional and stored as data, not written in the code.

```text
# Case 1: enough stock, Priority customer
20 x SPR-MLB-180 @ Rp200.000 = Rp4.000.000
10 x BDC-SNJ-180 @ Rp350.000 = Rp3.500.000
Subtotal                       Rp7.500.000
Priority discount 6%           Rp  450.000
Total                          Rp7.050.000

# Case 2: not enough stock
Requested 20, free 12
Card: "Only 12 of 20 available." Proposed quantity: 12

# Case 3: competing orders
Free 25. A Priority draft needs 20. A Regular customer asks for 10.
Regular card: "A Priority customer's draft needs 20 of this item.
              Only 5 would be left."
```

### F03 - Old-Stock Offers and Promotions

**Access:** offers are prepared by the coordinator after F02. Promotions are managed by sales in the Promosi menu.

There are two ways to offer old stock. An **offer** is added to the reply of an order that is being handled. A **promotion** is a separate message to a shop that isn't ordering at the moment.

Rules for both:

1. An item has old stock if some of its free stock comes from a batch that arrived more than 180 days ago (S07 rule 5). Its days in stock are counted from the oldest batch left. The limit is stored as data.
2. Code finds the candidates. The agent may choose only from that list.
3. The choice is based on what this customer has bought before. Assumptions about regional taste are not used.
4. The agent proposes the discount percentage. Code enforces the limit of 0–15% and calculates the amount in rupiah. Sales can change the percentage before approval. The demo examples use 10% above 180 days and 15% above 270 days **[Proposal]**.
5. It is valid for 7 days after it is successfully sent. If the customer orders that item in time, F02 applies the discount once.
6. It never enters an order automatically.
7. Customers who declined promotions get neither.

Offers in an order reply:

8. If an ordered item is short, the agent looks for a similar replacement: the same product type and required attributes. Otherwise, it may suggest an addition.
9. A card has at most two offers, each with its reason, days in stock, valid-until date and price. No suitable candidate means no offer. Code adds the offers to the draft reply as a separate part, which sales can remove. What happens next depends on the reply:
   - **Sent with the offer:** the offer is saved in `promotions` as `SENT` and its 7 days start.
   - **Sending fails:** it is saved as `SEND_FAILED`. The 7 days start only when "Kirim ulang" succeeds.
   - **Offer removed, or sales sends a different reply:** nothing is saved in `promotions` and the customer gets no discount. The agent may offer the item again later.

Promotions:

10. The agent proposes a shop, item, percentage, reason and message. Sales can also start one with "Buat promosi", for any item with free stock, including a new shop. Both always show a preview of the exact message.
11. Approving a proposal sends the message at once, with two buttons: "Mau" (yes) and "Tidak dulu" (not now). Rejecting needs a reason.
12. "Mau": if the quantity is unclear, a draft asks "Siap Kak, mau dikirim berapa pcs?". Then an order card labelled "Dari promosi" is prepared, and sales still approves it. If the shop already has an open request, the answer joins it and the card is prepared again (section 4, rule 2).
13. "Tidak dulu": a draft thanks the customer. Sales can approve it, edit it, or choose not to reply.
14. A free-text answer is handled as a normal question or order, and stays linked to the promotion.
15. No answer means the promotion expires. There is never an automatic follow-up.
16. Consent is recorded for each shop with its date and source. "Jangan kirim promo lagi" is recorded at once and blocks later promotions. Every shop counts as willing from the start, until it says otherwise or sales records a refusal. Before this is used with real customers, consent must be collected first, because WhatsApp's rules require it; the demo uses only team phones, whose owners give written consent (S06).
17. Outside the 24-hour window, WhatsApp accepts only a template approved by Meta. Until it is approved, those promotions show "Menunggu persetujuan templat" and can't be sent.
18. The server runs the Old-Stock Finder to look for promotions in two cases: the first time each day (WIB) that sales opens Beranda or Promosi, and when sales presses "Cari usulan" in Promosi. No scheduled job is needed. Only one check runs at a time for each copy of the data. If a check fails, existing promotions don't change and sales can press "Cari usulan" again.
19. One check proposes at most 3 promotions, which fits the limit of 6 tool calls. Code leaves out shops that declined promotions or have an open request. It also leaves out an item for a shop that already has a proposal for it, or had a promotion for it in the last 30 days.

| Promotion status | Shown as | Meaning |
|---|---|---|
| `PROPOSED` | Usulan | Waiting for sales |
| `REJECTED_BY_SALES` | Ditolak sales | Rejected with a reason; can be returned to Usulan |
| `SENT` | Terkirim | Sent; delivery shows Mengirim, Terkirim or Dibaca |
| `SEND_FAILED` | Gagal dikirim | Sending failed; "Kirim ulang" is available |
| `ACCEPTED` | Diterima pelanggan | The customer chose "Mau" |
| `DECLINED` | Ditolak pelanggan | The customer chose "Tidak dulu" |
| `USED` | Dipakai | The order was approved with this discount |
| `EXPIRED` | Kedaluwarsa | 7 days passed without use |

```text
# Case 1: suitable promotion
History : blue Queen bed sheets are in 3 of the shop's 4 orders
Offer   : Sprei Laut Biru Queen, 10% off
Facts   : 240 days in stock, 24 in the warehouse

# Case 2: the customer accepts within 7 days (Priority customer)
5 x SPR-LTB-160 @ Rp180.000 = Rp900.000
Offer discount 10%          = Rp 90.000  -> Rp810.000
Priority discount 6%        = Rp 48.600  -> Rp761.400

# Case 3: no suitable candidate
The card has no offer section. This is not an error.

# Case 4: sales removes the offer from the reply
Order approved, offer removed, reply sent
Result   : nothing saved in promotions; a later order gets no offer discount

# Case 5: the customer opts out
Customer : jangan kirim promo lagi ya
Result   : consent changes to "Tidak menerima promosi" at once; open offers
           for this shop are removed; a reply is drafted for approval
```

### F04 - Approval, Reply and Order Follow-up

**Access:** Sales.

Approving an order:

1. The chat stays visible beside the card. The card shows order lines, stock, price breakdown, warnings, offers and the order note.
2. Sales can change the product, variant, quantity and offers, add an item, and write an order note ("Catatan pesanan"). Code recalculates the price after every change.
3. When sales approves, the server checks status, stock and price again. It then locks stock and creates the order as one operation: both succeed or neither does.
4. If stock or price changed since the card was displayed, approval stops and the card is updated for another check.
5. A card can be approved only once, even if the button is pressed twice.
6. Rejecting requires a short reason. Nothing is sent to the customer.

Replying to the customer:

7. **Approval does not send a message.** After approval, a separate "Balasan untuk pelanggan" card shows a draft reply. Sales sends it, edits it first, or writes another reply.
8. The LLM writes only the wording. The item list and prices are inserted by code from the approved order.
9. Writing or sending a reply never approves an order. If sending fails, the order stays valid and the reply is marked "Gagal terkirim" with "Kirim ulang" (see S06).

After approval:

10. Sales sets the delivery status: Disiapkan → Dikirim → Diterima. Payment is not recorded in the system.
11. When an order becomes Dikirim, its quantity leaves both locked stock and stock on hand.
12. While an order is Disiapkan, it can be changed or cancelled, from the order's details or because the customer asked by chat. Changing it checks free stock again and adjusts the lock. Cancelling requires a reason and releases the stock. Sales sees the message to the customer before it is sent.
13. If the customer asks to change or cancel an order that was already shipped, the chat is labelled "Perlu ditangani langsung".

```text
# Case 1: approved
[Approve]    -> stock locked + order SO-0008 created; request COMPLETED
Reply card   -> draft shown, not sent
[Send reply] -> reply sent

# Case 2: another order used the stock first
[Approve] -> "Stock changed: 15 left, 20 needed. Check the card again."
Nothing is locked or created.

# Case 3: the card is outdated
The customer sent a new message -> the draft is marked "Usang".
Approval is refused.

# Case 4: rejected
[Reject] Reason: "Customer cancelled by phone"
Status: REJECTED. Stock does not change.

# Case 5: WhatsApp fails when the reply is sent
Card: "Order saved. Reply not sent."  [Resend]
Resend sends only the reply. It never creates a second order.

# Case 6: the customer cancels before shipping
Customer: "SO-0008 batal ya"
Card shows the order and the stock to release -> sales approves with a reason
Order: CANCELLED. The locked stock is free again.
```

### F05 - Learning Loop

**Access:** Sales. Built last; see the cut-off in section 12.

Rules:

1. The system can suggest remembering a term in two cases: sales changed the product on a line, or the customer answered a question about an unclear product.
2. The card shows an "Ingat" (remember) option, for example: "Remember 'bunga biru' as Melati Biru for this customer". It is off by default and saved only when the order is approved.
3. A term points to a product, not a size. A missing size must still be asked for.
4. A term applies only to the customer it came from.
5. Terms ignore letter case and extra spaces. A newer confirmed meaning replaces the old one.
6. In Pengaturan > Istilah, sales can view, add, edit and delete terms. A term for an inactive product is ignored.
7. A learned term never skips approval. The card shows when one was used.

```text
# Case 1: learn
Request 1: "sprei bunga biru king 20" -> question -> "yang melati"
Sales turns on "Ingat" and approves.

# Case 2: use it
Request 2: "bunga biru king 10 lagi ya"
Result: 10 x SPR-MLB-180, no question
Card label: "From learned term: bunga biru"

# Case 3: the size is still missing
Request 3: "bunga biru 5"
Result: asks only for the size

# Case 4: a different customer
Another customer writes "bunga biru" -> the system still asks which one
```

## 7. Supporting features

| Code | Feature | Requirement |
|---|---|---|
| S01 | Accounts | A public demo sales account, with its details in the README, and a private team account. Both are stored in `sales_users`. The team account opens the team's data; the public account opens the visitor's own demo copy (S02). Only the team account can see and process WhatsApp chats, so visitors can't read or send WhatsApp messages. Shops sign in to the web chat separately (S02). |
| S02 | Web chat for shops | A chat-only website for shops, and the fallback if WhatsApp can't be connected. It includes a demo mode without sign-in. Rules are below. |
| S03 | Agent step log | Shows the plan, each tool call with its result, duration, errors and approval in time order. It updates while agents work. It is hidden behind "Lihat proses" in the chat, so it doesn't distract sales. A promotion proposed by AI has its own "Lihat proses" in Promosi. |
| S04 | Orders and export | Lists approved orders as all orders or per shop, with search, sorting, delivery status and a discount summary. Exports a CSV file that opens in Excel, with one row per order line. |
| S05 | Demo reset | "Reset data demo" restores the original demo data after a confirmation. It resets only the copy in use: visitors reset their own, and only the team account can reset the team's data. A visitor therefore can't interrupt the live demo. |
| S06 | WhatsApp channel | Receives and sends real WhatsApp messages through Meta's official WhatsApp Cloud API. Rules are below. |
| S07 | Stock | Lists items with price, stock on hand, locked and free stock, and days in stock. Sales can add and correct stock. Rules are below. |
| S08 | Customers | Shows each shop's level, purchase history, characteristics taken from that history, active offers, web chat account, and promotion consent. |
| S09 | Settings | Istilah (F05) and Promosi WhatsApp: the message template with its Meta approval status, and consent per shop. Shop information such as opening hours and address, used to answer questions, is also kept here **[Proposal]**. |

### S02 - Web chat rules

1. A shop signs in with a phone number and password. Sales creates the account in the Pelanggan menu: "Buat akun" for an existing shop, or "Tambah toko" for a new one, which starts at level Biasa. One phone number can be used by only one shop. A password has at least 8 characters and is shown once, with "Salin info masuk" to copy it. A forgotten password is reset there too.
2. After signing in there is only the chat. Quick choices: Pesan barang, Tanya stok, Tanya harga, Status pesanan. The shop can always type freely.
3. The shop sees Terkirim or Dibaca on its messages, an order card with delivery status, and promotions with the same two buttons as on WhatsApp.
4. The web chat uses the same agents, cards and approval as WhatsApp. Sales screens and the export label these chats "Web agen".
5. **Demo mode** replaces the simulator from version 2. It needs no sign-in: the visitor picks a fictional shop, uses sample messages, and presses "Lihat di sisi sales" to see the sales side. It can also force two conditions: a promotion that expires, and a message that fails to send.
6. Demo mode is opened from the first page ("Coba sebagai agen") or from the shop sign-in page. It never shows WhatsApp chats.
7. **Each visitor gets a separate copy of the demo data.** It is created when a browser first opens demo mode or signs in with the public sales account, and both use the same copy in that browser. Messages, stock, orders and settings in one copy never affect another copy or the team's data.
8. A shop account created in a demo copy works only in that browser, while demo mode is open. Every other shop sign-in uses the team's data.
9. A copy that hasn't been used for 24 hours is deleted the next time a new copy is created. A visitor who returns later gets a fresh one.

### S06 - WhatsApp rules

Demo mode is for judges and is the backup. WhatsApp is for the video and live demo, using team members' phones.

1. Use the official Cloud API with Meta's test number. Meta's documentation gives a limit of 5 registered recipient numbers, so judges can't use this channel directly. Unofficial WhatsApp libraries are not allowed because the number may be blocked.
2. Each registered phone is linked to one fictional customer in the team's data. Messages from other numbers are ignored and don't run the agents.
3. The server checks that each incoming message really comes from Meta. The same message received twice is processed once.
4. The server confirms receipt immediately, then runs the agents.
5. Only text and the two promotion buttons are read. A photo or voice note produces a question card asking the customer to type the order.
6. A reply goes to the channel the message came from, and only after approval.
7. Free-form replies are possible only within 24 hours of the customer's last message. After that, the card says the reply can't be sent until the customer writes again. An order can still be approved.
8. Real phone numbers are stored only in the server settings, not in the database, step log, screen or repository. Phone numbers shown in the app or used to sign in to the web chat are fictional **[Proposal]**. Each phone owner gives written consent.
9. Use a long-lived access token. The temporary token from Meta expires quickly.

```text
# Case 1: normal
Phone  : "sprei melati biru king 20"
Screen : new chat, labelled "WhatsApp"
Sales approves the order, then sends the reply -> it arrives on the phone

# Case 2: WhatsApp is unavailable during the demo
Send the same message in demo mode and continue
```

### S07 - Stock rules

1. Stock status: Habis (none free), Stok lama (some free stock is more than 180 days old), Menipis (12 or fewer free **[Proposal]**), otherwise Aman. The first one that fits is shown.
2. "Tambah stok" adds quantity to an item, or creates a new one. A new item needs an SKU, a variant, a price and a quantity.
3. "Ubah stok" corrects the quantity. It needs a reason and can't go below the locked quantity. The price can't be edited there.
4. Shop and product fields open a list of choices and also accept a new name.
5. Each delivery is a separate batch with its own arrival date. "Tambah stok" always creates a batch dated today and never changes the date of older batches.
6. The oldest batch is used first. Locked stock is counted against the oldest batches, and shipping takes from them first. Free old stock is therefore the old batches' quantity minus locked stock, never below 0.
7. "Ubah stok" removes from the oldest batch first and adds to the newest one. If no batch is left, it creates one dated today.

```text
# Restocking an old item
Before : 24 in stock, arrived 240 days ago, none locked
Action : "Tambah stok" 50
After  : 74 free, of which 24 are old. Status stays Stok lama.
An order for 30 is approved and shipped -> 44 left, none old. Status: Aman.
```

The demo uses one fictional bedding distributor with one catalog. Products and rules are stored as data, but this version doesn't demonstrate a second industry.

## 8. Screens

The UI design linked at the top is the reference for layout and wording. This sketch shows the main screen, Chat.

```text
+-----------+------------------+---------------------------------------+
| Pesantara | CHAT             | Toko Mawar      Prioritas, WhatsApp   |
|           | [Search]         |---------------------------------------|
| Beranda   | Semua | Pesanan  | "sprei bunga biru king 20"            |
| Chat    3 | Pertanyaan | ... |                                       |
| Pesanan   |                  | +-----------------------------------+ |
| Pelanggan | Toko Mawar     2 | | Order draft          Perlu dicek  | |
| Stok      |  Perlu dicek     | | 20 x Sprei Melati Biru King       | |
| Promosi   | Toko Anggrek     | | Stock: 25 free                    | |
| Pengaturan|  Sedang diproses | | Total: Rp3.760.000                | |
|           | Toko Kenanga     | | Offer: Laut Biru Queen, 10% off   | |
|           |  Menunggu balasan| | ( ) Ingat "bunga biru"            | |
|           |                  | | [Tolak & tutup] [Ubah] [Setujui]  | |
|           |                  | +-----------------------------------+ |
|           |                  | Lihat proses                          |
| Keluar    |                  | [Write a reply ................] (>)  |
+-----------+------------------+---------------------------------------+
```

| Screen | Must contain |
|---|---|
| Start | Short explanation, sales sign-in, "Coba sebagai agen" |
| Beranda (home) | Chats that need checking, several old-stock items with days in stock and promotion potential, "Buat promosi" |
| Chat | One chat per shop with history, unread count, label and status filters, search, the card, the reply box, "Lihat proses" |
| Pesanan (orders) | All orders or per shop, search, sorting, delivery status, details, change and cancel, discount summary, export |
| Pelanggan (customers) | Level, purchase history, characteristics, active offers, web chat account, promotion consent, "Tambah toko" |
| Stok (stock) | Search, status filter, add and correct stock |
| Promosi (promotions) | Table per customer or per product, status filter, message preview, approve, change discount, reject, resend, "Buat promosi", "Cari usulan", "Lihat proses" for AI proposals |
| Pengaturan (settings) | Istilah; Promosi WhatsApp |
| Web chat for shops | Sign-in, chat, quick choices, order card, promotion, demo mode |

Requirements for every screen:

1. Loading, empty and error states.
2. Status is written as text, never shown by colour alone.
3. The main flow works with a keyboard.
4. Every screen has a phone layout.
5. Screens don't explain how the system works inside; that belongs in the step log.
6. The interface language is Indonesian **[Proposal]**.

Look: Apple-style, in black, white and blue (`#0071e3`), with SF Pro on Apple devices and Inter elsewhere.

## 9. Data

All money is stored as whole rupiah. All times are stored in UTC and shown in WIB.

| Table | Main fields |
|---|---|
| `workspaces` | id, type, created_at, last_used_at |
| `sales_users` | id, username, password_hash, role, active |
| `settings` | required_attributes, old_stock_days, low_stock_limit, max_offer_discount, offer_valid_days, opening_hours, address, promo_template_status |
| `customer_levels` | id, name, discount_percent, priority |
| `customers` | id, level_id, name, promo_consent, consent_at, consent_source |
| `customer_accounts` | id, customer_id, phone, password_hash |
| `products` | id, name, type, description, active |
| `variants` | sku, product_id, attributes, unit_price |
| `stock` | sku, on_hand, locked |
| `stock_batches` | id, sku, quantity_left, arrived_at |
| `stock_changes` | id, sku, type, quantity, reason, changed_by, created_at |
| `requests` | id, customer_id, channel, label, status, version, unsure, promotion_id, created_at |
| `messages` | id, customer_id, request_id, sender, text, external_id, delivery_status, read_by_sales_at, created_at |
| `cards` | id, request_id, request_version, type, content, status, approved_by, approved_at, reject_reason |
| `promotions` | id, customer_id, sku, source, run_id, card_id, discount_percent, reason, message, status, delivery_status, approved_by, sent_at, valid_until, order_id |
| `orders` | id, request_id, customer_id, subtotal, discount, total, note, delivery_status, shipped_at, received_at, cancel_reason, created_at |
| `order_lines` | id, order_id, sku, quantity, unit_price, offer_discount, line_total |
| `learned_terms` | id, customer_id, term, product_id, created_by, created_at |
| `agent_runs` | id, type, request_id, status, started_at, finished_at |
| `agent_steps` | id, run_id, agent, type, tool, input, output, duration_ms, created_at |

Data rules:

1. `requests.version` goes up with every new customer message. A card is outdated if its `request_version` is lower.
2. `locked` can't be below 0 or above `on_hand`. The database enforces this.
3. Each customer has at most one open request, each request has at most one order, and each customer has at most one meaning for a term. The database enforces all three.
4. Old orders keep the price they were approved with.
5. `external_id` is the WhatsApp message ID and must be unique. `messages.delivery_status` is `PENDING`, `SENT`, `READ` or `FAILED`.
6. `requests.channel` is `WHATSAPP` or `WEB`. `requests.label` is `ORDER`, `QUESTION` or `MANUAL`.
7. `orders.delivery_status` is `PREPARING`, `SHIPPED`, `RECEIVED` or `CANCELLED`.
8. `promotions` holds both kinds from F03. `source` is `ORDER_REPLY`, `AI` or `SALES`. `promo_consent` is `YES` (default) or `NO`. `customer_accounts.phone` is unique.
9. A *workspace* is one copy of the data. `workspaces.type` is `TEAM` (exactly one) or `DEMO` (one per visitor). Every table except `workspaces` and `sales_users` also has a `workspace_id`, and the server filters every query by it. SKUs, order numbers, phone numbers and the limits in rule 3 are unique within one workspace. `external_id` is unique across all of them.
10. `sales_users.role` is `TEAM` or `PUBLIC`. `approved_by`, `changed_by` and `created_by` refer to `sales_users.id`. In demo mode they refer to the public account.
11. `agent_runs.type` is `CHAT` or `PROMOTION`. `request_id` is required for `CHAT` and empty for `PROMOTION`. A promotion proposed by AI points to its run through `run_id`.
12. `stock.on_hand` always equals the sum of `quantity_left` for that SKU. Both change in the same transaction.

**Demo data [Proposal]:** about 10 products, 25–30 variants and 13 shops with purchase history; the UI design currently shows 6 products, 10 variants and 13 shops. The data must cover all the cases in section 6. Real company, customer or price data must not be used.

## 10. Technical requirements

| Part | Choice [Proposal] | Reason |
|---|---|---|
| Interface and backend | Next.js with TypeScript, in one application | One language and one deployment |
| Database | PostgreSQL | Safe transactions for stock and approval |
| Schema checks | Zod | Checks LLM output and user input |
| LLM | One provider that supports tool calling and structured output | Chosen by the team based on available credit and test results |
| WhatsApp | Meta's official WhatsApp Cloud API with a test number | Supported route; ordering bots for a business's own customers are allowed |
| Live updates | The page asks for new messages and steps every 1–2 seconds | Simpler than a permanent connection |
| Hosting | Must allow a 60-second agent run and stay available until at least 19 January 2027 | The guidebook requires active links |

Record exact versions when the project is created, because the proposal must list them.

```mermaid
flowchart LR
    UI[Sales screens] --> API[Backend]
    WEB[Web chat for shops and demo mode] --> API
    WA[WhatsApp Cloud API] -->|incoming message| API
    API --> CO[Coordinator]
    CO --> OR[Order Reader]
    CO --> SP[Stock and Pricing code]
    CO --> OF[Old-Stock Finder]
    CO --> LLM[LLM API]
    OR --> LLM
    OF --> LLM
    OR --> DB[(PostgreSQL)]
    SP --> DB
    OF --> DB
    CO -->|saves card| DB
    API -->|after approval| EX[Execution]
    EX --> DB
    EX -->|approved message| WA
    EX -->|approved message| WEB
```

Other requirements:

1. Agents, pricing rules, execution and interface are in separate modules, so each has a clear owner.
2. API keys stay on the server. The repository contains only an example environment file.
3. The public demo limits how often agents can run, so visitors can't use up the LLM credit. One limit applies to each demo copy and another to all copies together, so opening a new copy doesn't avoid it.
4. If the LLM fails, the user sees a clear message and a button to process again. Orders already made remain available.
5. Sales and web chat passwords are stored only as hashes. A shop can read only its own chat and orders, and a visitor only their own demo copy; the server checks both.
6. Expired promotions are found by comparing `valid_until` with the current time, so no scheduled job is needed.
7. The README contains all nine sections required by the guidebook.

## 11. Testing and success measures

| What is checked | How | Target [Proposal] |
|---|---|---|
| Price, stock, rounding and offers | Automated tests using the cases in F02 and F03 | All pass |
| Approval | Automated tests: no approval, double approval, changed stock, outdated card, a reply sent without approving the order | No change without a valid approval |
| Order changes | Automated tests: change, cancel, and ship an order; request a change after shipping | Locked stock and stock on hand always correct |
| Promotions | Automated tests: a shop that refused, discount above 15%, expired, used twice, template not approved | None can be sent or used wrongly |
| Offers in a reply | Automated tests: reply sent with the offer, offer removed, different reply sent, sending fails then succeeds | A discount exists only for an offer that was sent |
| Promotion check | Automated tests: opened twice in one day, shop with an open request, shop that refused, item promoted in the last 30 days | One daily check; no proposal that breaks F03 rule 19 |
| Stock batches | Automated tests: restock an old item, lock, ship, correct | Older batches keep their date; the batch total always equals stock on hand |
| Demo copies | Automated tests: two visitors use the same shop at once; one resets; one tries to read the other's data | Neither affects the other or the team's data |
| Order reading | 20 fictional messages with known answers, including unclear ones | At least 18 correct |
| Unclear orders | Unclear messages in the same set | Always asks, never guesses |
| Labels | 15 fictional messages: orders, questions, complaints, small talk | At least 13 correct; every complaint goes to sales |
| WhatsApp | Automated tests: repeated message, unknown number, failed sending, resend | One request and at most one order per message |
| Web chat | Automated tests: one shop tries to read another shop's chat; an old password after a reset; one number for two shops | Always refused |
| Speed | Time from message to card | Under 30 seconds for most messages |
| Full flow | F01–F05 run on the public link | 5 successful runs in a row before recording |

For the proposal, also compare the time a person needs to process the same sample messages by hand and with Pesantara. Report the measured result, whatever it is. Don't present the targets above as results.

## 12. Schedule and cut-off

**[Proposal]** Adjust this once the number of team members is known. Version 3 has more work than version 2, but the dates have not moved, so build in this order.

| Priority | Contents |
|---|---|
| 1. Must work | Orders in F01, F02, F04 up to sending the reply, sales accounts (S01), web chat with demo mode and separate copies (S02), step log (S03), order list (S04) |
| 2. Next | Questions and labels in F01, delivery status, offers in an order reply, promotions proposed by the agent |
| 3. If stable | F05, WhatsApp (S06), changing and cancelling orders, "Buat promosi", stock editing (S07) |
| 4. Can be view-only | Customers (S08), Settings (S09), Beranda |

| Date | Result |
|---|---|
| 31 December | Specification approved, project created, database and demo data ready, first deployment; Meta account, test number and team phones registered |
| 1 January | Orders in F01, F02, web chat with demo mode |
| 2 January | F04 and step log; first full flow working on the public link |
| 3 January | F03, questions and labels, error handling, reading tests, WhatsApp connection |
| 4 January | F05, order changes. **Registration closes; confirm the team is registered.** |
| 5 January | Fixes only; video, screenshots, poster, proposal |
| 6 January | Final check and submission by 18:00, leaving time before the 23:59 limit |

**Cut-off:** if priority 1 doesn't work end to end on the public link by 4 January at 12:00, everything in priority 3 moves to the roadmap. If WhatsApp isn't stable by the same time, the video and live demo use the web chat and S06 moves to the roadmap. Remove any feature that was cut from the interface, proposal and video.

**Division of work:** each area needs one owner who can explain it: (a) agents and tools, (b) pricing, stock and execution, (c) interface, (d) data, testing and documents. With fewer than four people, combine areas.

## 13. Bonus features and roadmap

Bonus, only after F01–F05 are stable:

- **B01:** delivery note as a PDF.

Roadmap after the competition:

- Demand Insight: a summary of demand by product, customer and time.
- WhatsApp on a company's own number for real customers, and an ERP connection.
- Reading photos and voice notes.
- Credit limits and minimum orders.
- More than one company, and catalogs for other industries.
- Units such as dozens (lusin, kodi), repeating an earlier order, and orders taken by phone.

## 14. Guidebook checklist

| Requirement | Covered by |
|---|---|
| More than text answers | F04 creates, changes and cancels orders and locks stock; F03 sends promotions |
| Tool calling | Section 5; visible in S03 |
| Planning and adapting | The coordinator labels, asks, continues or looks for a replacement as needed |
| Human approval before critical actions | F04 and the approval gate |
| 3–5 main features | F01–F05 |
| Working app with an interface and backend | Sections 8 and 10 |
| App can be tried without barriers | Demo mode (S02) without sign-in, and the public demo sales account (S01) |
| Synthetic data | Section 9; WhatsApp phones belong to consenting team members (S06) |
| Demo video, 90 seconds to 3 minutes, in one take | Unclear order → question → order card → approval → reply → learned term |

The guidebook requires AI tools to be declared in the originality statement, including the use of Claude for this document and the UI design. It lists AI tools for brainstorming, documentation, debugging and refactoring, but does not list writing core logic. The team should write the core logic or ask the committee before using AI for it. The clickable UI design uses scripted examples and is not product code.

## 15. Open items

| Item | Who decides | Needed by |
|---|---|---|
| Logo and mascot | Team | 5 January |
| Number of members, skills and owners | Team | 31 December |
| Technology and LLM provider | Team | 31 December |
| Owner of the Meta account, and which phones are registered | Team | 31 December |
| Whether AI may be used to write core logic | Committee | Before core logic is written |
| Fixed automatic texts in the web chat (section 5, approval rule 5) | Team | 1 January |
| Shop information in Settings (S09). It is not in the UI design yet | Team | 2 January |
| Update the UI design to match the review: "Cari usulan" and "Lihat proses" in Promosi, no "Digabung" status, old and new stock shown per item | Team | 2 January |
| Permission to use the interview and company name in the proposal | Company and original interview group | Before the proposal is final |
| Whether any earlier coursework is reused and must be declared | Team | 5 January |

Until permission is given, the company is described only as "a bedding distributor". The interview file and `context.pdf` must not be included in the public repository.
