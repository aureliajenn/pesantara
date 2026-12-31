# Pesantara: Product Specification

| | |
|---|---|
| Version | 5 (draft, waiting for team approval); joins version 4, which follows the UI design page "Desain Ver Biru Baru", with the fixes from the 31 December review |
| Date | 1 January 2027 |
| Competition | Tech League 2026, Software Development track |
| Code freeze | 6 January 2027, 23:59 WIB |
| Indonesian version | `pesantara-design.id.md` |
| UI design | https://claude.ai/artifact/Lhgh2tH6V2isoHMmN37Lc1 |

"Pesantara" is the final product name, chosen by the team on 31 December 2026. Items marked **[Proposal]** were chosen by the document's author, not by the team, and can be changed during review. If the two language versions differ, fix both; neither one overrides the other. The reference design is the page "Desain Ver Biru Baru". If this document and that reference differ, treat it as a mistake and correct the one that is wrong.

### Changes from version 3 to version 4

| Topic | Version 3 | Version 4 |
|---|---|---|
| Channel | WhatsApp is the main channel, web chat is the fallback | The whole system runs on the web, including the chat for shops. WhatsApp is only an extra if its API can be connected (section 4, S06) |
| Sellers | One distributor | One shop can chat with several sellers from one account, and finds sellers with a search field (S02) |
| Automatic text in the web chat | Greeting, prompts and "message received" were sent by themselves | None; every message to a shop is approved or written by sales (section 5) |
| Customer discount | Levels Regular and Priority | A percentage for each shop, with no levels (F02) |
| Trying the app | Demo mode without sign-in | Demo accounts in the README, and "Buat akun" for shops (S01, S02) |
| Promotions | One item | Up to five items, each with its own discount (F03) |
| Stock | "Tambah stok" and "Ubah stok" with a reason; the price can't be edited | "Tambah produk" and "Ubah produk", including the price, without a reason (S07) |
| Replies | "Ubah lalu kirim" inside the card | The draft moves to the reply box to be edited and sent (section 5) |
| Settings | Terms, promotion template, demo reset | Shop terms, promotion consent, account (S09); the reset is a team-only command (S05) |

### Changes in version 5

Version 5 adds the six fixes from the 31 December review, adjusted to version 4. They are a **[Proposal]** until the team approves them.

| Gap | Fix |
|---|---|
| Visitors who use the same demo account would share one set of data | Each visitor's browser gets a separate copy (S02 rules 12–14, section 9) |
| Approvals had no account to point to | `approved_by`, `changed_by` and `created_by` refer to `sales_users` (section 9) |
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
- Run the full flow on the web, from the shop's chat to a shipped order, without depending on WhatsApp.
- Run reliably as a public web app for judging and the live demo.

**Not included in this version**

- WhatsApp for real customers on a company's own number, reading photos or voice notes, company ERP integration, demand prediction, recording payments, a directory of sellers that opens without signing in, more than one catalog per seller, and a native mobile app. The web app does work on phone screens.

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

The team chose the scope: four core features plus a small Learning Loop. Version 5 keeps the five features. Demand Insight moves to the roadmap.

## 4. Users and flow

| Role | Can do |
|---|---|
| Customer: a shop that orders from the distributor (fictional) | Chat on the web with one or more sellers; answer promotions; see delivery status |
| Sales | Handle chats; edit, approve or reject drafts; reply; manage orders, stock, prices, promotions and terms; record promotion consent; export orders |

### Everything runs on the web

The whole system is built on the web: the sales screens, the chat for shops, promotions, approval and order status. Shops don't need WhatsApp; they open the site, sign in and chat there (S02).

**The reason:** the WhatsApp API may not be connected in time. The connection depends on accounts, numbers and approval from Meta, which the team doesn't control. Meta's test number also reaches only registered phones, so judges can't try it themselves. If the product depended on WhatsApp and the connection failed, the whole flow would stop.

| | Web chat for shops (S02) | WhatsApp (S06) |
|---|---|---|
| Status | **Required.** The main channel for development, judging, the video and the live demo | **Optional.** Built only if the API can be connected and the other priorities are stable |
| Without it | The product can't be used | No main feature is lost |
| Agents, cards and approval | The same | The same; WhatsApp is only a way in and out for messages |

What this means for the design: F01–F05 must not depend on WhatsApp. The code that receives and sends messages sits behind one channel interface, so WhatsApp can be added without changing the agents, cards or approval. While WhatsApp isn't connected, the interface shows no WhatsApp options or labels.

The shops are called "agen" in Indonesian. To avoid confusion, the interface calls the software "AI", with one exception chosen by the team: the button "Minta agent ulang" (ask the agent again). In this document, "agent" always means an AI agent.

```mermaid
flowchart TD
    A[Shop sends a chat message on the web] --> B[Coordinator reads and labels it]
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

A shop has **one chat** with each seller, which keeps the full history. A *request* is one piece of work inside that chat.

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
| Stock and Pricing | Ordinary code | Checks stock, other chats waiting for the same item, and prices |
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
| `get_facts` | Coordinator | No; reads stock, price or order status for a question |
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
5. There is no automatic text in the web chat, including a greeting or "message received". Shops know their message arrived from the Terkirim and Dibaca marks.
6. If a customer asks not to receive promotions, that is recorded at once without approval, because it only stops messages.
7. The server checks every approval. Hiding or disabling a button is not enough.
8. Every approval records who approved, when, and the final content.

### Choices on every AI draft

| Choice | Result |
|---|---|
| Approve | Orders: "Setujui". Questions and answers: the message is sent |
| "Ubah lalu kirim" | The whole draft moves to the reply box to be edited and sent; "Batal" puts it back. If the total in the text differs from the order total, a warning appears |
| "Ubah pesanan" | Order cards only; opens a form to edit the order lines |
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
| Pertanyaan (question) | Stock, price, order status, general questions, small talk | A draft answer with the data used and its source |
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
9. If the data isn't in the system, for example opening hours or an address, the card shows "Data tidak ditemukan" (data not found) without a draft answer. Sales writes the reply or uses "Minta agent ulang" with a note. The AI must not invent data.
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
4. If another shop's waiting draft needs the same item and there isn't enough free stock for both, the card shows a warning with that shop's name and quantity. Sales makes the final decision.
5. Sales can't approve a line whose quantity is above free stock.

Price rules:

1. Line price = quantity × unit price, minus the offer discount if the customer has a valid offer or promotion (see F03).
2. Each shop has its own percentage discount, applied to the total of all lines. There are no customer levels. Screens name the shop, for example "Potongan Toko Mawar 6%".
3. Each discount is rounded to the nearest whole rupiah, with halves rounded up.
4. Demo discounts are 3% or 6% and fictional. A new shop starts at 3% **[Proposal]**. They are stored as data, not written in the code.
5. If sales changes a unit price (S07), the new price applies to drafts that aren't approved yet and to later orders. Approved orders keep the old price.

```text
# Case 1: enough stock, shop discount 6%
20 x SPR-MLB-180 @ Rp200.000 = Rp4.000.000
10 x BDC-SNJ-180 @ Rp350.000 = Rp3.500.000
Subtotal                       Rp7.500.000
Toko Mawar discount 6%         Rp  450.000
Total                          Rp7.050.000

# Case 2: not enough stock
Requested 20, free 12
Card: "Only 12 of 20 available." Proposed quantity: 12

# Case 3: competing orders
Free 25. Toko Mawar's draft asks for 20.
Toko Kenanga's draft asks for 10.
Toko Mawar's card: "Toko Kenanga is also waiting for 10 of this item.
                    If its order is approved, 15 are left."
```

### F03 - Old-Stock Offers and Promotions

**Access:** offers are prepared by the coordinator after F02. Promotions are managed by sales in the Promosi menu.

There are two ways to offer old stock. An **offer** is added to the reply of an order that is being handled. A **promotion** is a separate message to a shop that isn't ordering at the moment, sent to the web chat. If WhatsApp is connected and the shop uses it, the promotion goes through WhatsApp.

Rules for both:

1. An item has old stock if some of its free stock comes from a batch that arrived more than 180 days ago (S07 rule 5). Its days in stock are counted from the oldest batch left. The limit is stored as data.
2. Code finds the candidates. The agent may choose only from that list.
3. The choice is based on what this customer has bought before. Assumptions about regional taste are not used.
4. The agent proposes the discount percentage. Code enforces the limit of 0–15% and calculates the amount in rupiah. Sales can change the percentage before approval. The demo examples use 10% above 180 days and 15% above 270 days **[Proposal]**.
5. It is valid for 7 days after it is successfully sent. If the customer orders that item in time, F02 applies the discount once. A promotion with several items becomes Dipakai once the first order with at least one of its items is approved **[Proposal]**.
6. It never enters an order automatically.
7. Customers who declined promotions get neither.

Offers in an order reply:

8. If an ordered item is short, the agent looks for a similar replacement: the same product type and required attributes. Otherwise, it may suggest an addition.
9. A card has at most two offers, each with its reason, days in stock, valid-until date and price. No suitable candidate means no offer. Code adds the offers to the draft reply as a separate part, which sales can remove. With "Ubah lalu kirim", the offers stay as a separate part of the reply box, so code always knows whether they are being sent. What happens next depends on the reply:
   - **Sent with the offer:** the offer is saved in `promotions` as `SENT` and its 7 days start.
   - **Sending fails:** it is saved as `SEND_FAILED`. The 7 days start only when "Kirim ulang" succeeds.
   - **Offer removed, or sales sends a different reply:** nothing is saved in `promotions` and the customer gets no discount. The agent may offer the item again later.

Promotions:

10. A promotion has one to five items **[Proposal]**, each with its own discount. The agent proposes a shop, items, percentages, a reason and a message. Before approving, sales can replace, add or remove items and change each discount. An item can't be in two active promotions for the same shop. Sales can also start one with "Buat promosi", for any item with free stock, including a new shop. Both always show a preview of the exact message.
11. Approving a proposal sends the message at once, with two buttons: "Mau" (yes) and "Tidak dulu" (not now). Rejecting needs a reason.
12. "Mau": if the quantity is unclear, a draft asks "Siap Kak, mau dikirim berapa pcs?" (how many pieces?). If the promotion has several items, the draft asks which item and how many. Then an order card labelled "Dari promosi" is prepared, and sales still approves it. If the shop already has an open request, the answer joins it and the card is prepared again (section 4, rule 2).
13. "Tidak dulu": a draft thanks the customer. Sales can approve it, edit it, or choose not to reply.
14. A free-text answer is handled as a normal question or order, and stays linked to the promotion.
15. No answer means the promotion expires. There is never an automatic follow-up.
16. Consent is recorded for each shop with its date and source. "Jangan kirim promo lagi" is recorded at once and blocks later promotions. Every shop counts as willing from the start, until it says otherwise or sales records a refusal. Before this is used with real customers, consent must be collected first; WhatsApp's rules also require it.
17. A promotion in the web chat needs no template and no outside approval. A Meta template is needed only for promotions sent through WhatsApp (S06).
18. The server runs the Old-Stock Finder to look for promotions in two cases: the first time each day (WIB) that sales opens Beranda or Promosi, and when sales presses "Cari usulan" in Promosi. No scheduled job is needed. Each seller has its own check, and only one runs at a time for that seller. If a check fails, existing promotions don't change and sales can press "Cari usulan" again.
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

In the Promosi menu, the filter shows only four groups: Perlu disetujui (Usulan), Menunggu jawaban (Terkirim, Gagal dikirim), Diterima (Diterima pelanggan, Dipakai) and Selesai (Ditolak sales, Ditolak pelanggan, Kedaluwarsa). Each row still shows its exact status.

```text
# Case 1: suitable promotion
History : blue Queen bed sheets are in 3 of the shop's 4 orders
Offer   : Sprei Laut Biru Queen, 10% off
Facts   : 240 days in stock, 24 in the warehouse

# Case 2: the customer accepts within 7 days (shop discount 6%)
5 x SPR-LTB-160 @ Rp180.000 = Rp900.000
Offer discount 10%          = Rp 90.000  -> Rp810.000
Toko Mawar discount 6%      = Rp 48.600  -> Rp761.400

# Case 3: no suitable candidate
The card has no offer section. This is not an error.

# Case 4: sales removes the offer from the reply
Order approved, offer removed, reply sent
Result   : nothing saved in promotions; a later order gets no offer discount

# Case 5: the customer opts out
Customer : jangan kirim promo lagi ya
Result   : consent changes to "Tidak menerima promosi" at once; open offers
           for this shop are removed; a reply is drafted for approval

# Case 6: a promotion with several items
Proposal : Sprei Laut Biru Queen, 10% off
Sales    : adds Sprei Laut Biru King, 5% off, then approves
Customer : [Mau]
Draft    : "Siap Kak, mau barang yang mana dan berapa pcs?"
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
9. Writing or sending a reply never approves an order. If sending fails, the order stays valid and the reply is marked "Gagal terkirim" with "Kirim ulang".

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

# Case 5: the reply fails to send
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
6. In Pengaturan > Istilah, sales can view, add, edit and delete terms. The product and shop fields open a list of choices and also accept a new entry. A term for an item that isn't in Stok yet can be saved, but is ignored until the item exists. A term for an inactive product is also ignored.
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
| S01 | Accounts | Sales signs in with email and password, an email code, or Google, and can reset the password. For the competition only the password must work; options that don't work yet are not shown **[Proposal]**. The README lists one demo sales account and one demo shop account, which open the visitor's own demo copy (S02 rule 12). Private team accounts open the team's data. If S06 is built, only the team accounts can see and process WhatsApp chats. |
| S02 | Web chat for shops | The chat site for ordering shops and the main channel of this product. Rules are below. |
| S03 | Agent step log | Shows the plan, each tool call with its result, duration, errors and approval in time order. It updates while agents work. It is hidden behind "Lihat proses" in the chat, so it doesn't distract sales. A promotion proposed by AI has its own "Lihat proses" in Promosi. |
| S04 | Orders and export | Lists approved orders as all orders or per shop, with search, sorting, delivery status and a discount summary. Exports a CSV file that opens in Excel, with one row per order line. |
| S05 | Demo reset | The team's data is restored to its original state with a command that only the team can run. There is no button for it in the interface. Visitors don't need a reset, because each one has a separate copy (S02 rule 12). |
| S06 | WhatsApp channel (optional) | Receives and sends real WhatsApp messages through Meta's official WhatsApp Cloud API. Built only if the API can be connected. Rules are below. |
| S07 | Stock | Lists items with unit price, stock on hand, locked and free stock, and days in stock. Sales can add products and change stock and prices. Rules are below. |
| S08 | Customers | Shows each shop's discount, purchase history, characteristics taken from that history, active offers, shop account, and promotion consent. |
| S09 | Settings | Three tabs: Istilah toko (F05), Promosi (consent per shop) and Akun. |

### S02 - Rules for the web chat for shops

1. A shop signs in with a phone number and password. The account can be made in two ways: the shop presses "Buat akun" and enters its name, phone number and password; or sales makes it in the Pelanggan menu with "Buat akun" or "Tambah toko". A password has at least 8 characters. A password made by sales is shown once, with "Salin info masuk". A forgotten password is reset by sales. An account that a shop makes itself works at once without a check by sales, because sales still checks and can change every chat and order from it.
2. **One shop can chat with several sellers** that use this app. The list of sellers is on the left; on a phone it is its own screen. Each seller has its own chat, orders, prices, discount, promotions and terms.
3. Data is separate for each seller. A seller can't see that its shop also orders from another seller. A shop sees only its own discount, prices and promotions.
4. **A shop finds sellers with the "Cari penjual" (find a seller) field** above the chat list. It matches name, city and type of goods. Results are split into "Chat Anda" (your chats) and "Penjual lain" (other sellers), and show only name, type of goods and city, never prices or stock. The field is available only after signing in.
5. Choosing a seller from the results opens an empty chat. The new shop appears on that seller's sales screens after it sends its first message, with the starting discount for new shops **[Proposal]**. A new account starts without chats. An account made by sales is linked at once to the seller that made it.
6. The web chat never shows an automatic reply, including a greeting or a typing indicator. The quick choices Pesan barang, Tanya stok and Tanya harga only change the example text in the message field. Status pesanan sends a question in the shop's name.
7. After choosing a seller there is only the chat. Quick choices: Pesan barang, Tanya stok, Tanya harga, Status pesanan. The shop can always type freely.
8. The shop sees Terkirim or Dibaca on its messages, an order card with delivery status, and promotions with the buttons "Mau" and "Tidak dulu".
9. Messages reach the sales screens labelled "Web agen", also in the export.
10. A message that failed to send stays visible in the chat with a button to send it again.
11. In the demo, Griya Senja has full data and sales screens, Linen Awan and Rumah Kapas have a short chat history, and five other fictional sellers appear only in the search.
12. **Each visitor's browser gets a separate copy of the demo data [Proposal].** It is created the first time someone in that browser signs in with a demo account from the README or presses "Buat akun". Messages, stock, orders and settings in one copy never affect another copy or the team's data. The interface doesn't mention the copy.
13. One browser can be signed in as sales and as a shop at the same time, and both use the same copy. The README tells visitors to try the two sides in two tabs of one browser. A demo account opened on another device uses a different copy, and an account made in a copy works only in that browser. A private window starts with a fresh copy.
14. The video and the live demo use the private team accounts and the team's data. A copy that hasn't been used for 24 hours is deleted the next time a new copy is created.

```text
# Case 1: one shop, several sellers
Toko Mawar signs in -> list: Griya Senja, Linen Awan, Rumah Kapas
Toko Mawar orders from Griya Senja -> only sales at Griya Senja sees it

# Case 2: WhatsApp can't be connected
Nothing changes: all messages, promotions and replies stay on the web
```

### S06 - WhatsApp rules

This part is **optional** and no other feature needs it (see section 4). The rules below apply only if WhatsApp is connected. If it isn't, S06 moves to the roadmap and doesn't appear in the interface, proposal or video.

1. Use the official Cloud API with Meta's test number. Meta's documentation gives a limit of 5 registered recipient numbers, so judges can't use this channel directly. Unofficial WhatsApp libraries are not allowed because the number may be blocked.
2. Each registered phone is linked to one fictional customer in the team's data. Messages from other numbers are ignored and don't run the agents.
3. The server checks that each incoming message really comes from Meta. The same message received twice is processed once.
4. The server confirms receipt immediately, then runs the agents.
5. Only text and the two promotion buttons are read. A photo or voice note produces a question card asking the customer to type the order.
6. A reply goes to the channel the message came from, and only after approval.
7. Free-form replies are possible only within 24 hours of the customer's last message. After that, the card says the reply can't be sent until the customer writes again. An order can still be approved.
8. Real phone numbers are stored only in the server settings, not in the database, step log, screen or repository. Phone numbers shown in the app or used to sign in to the web chat are fictional **[Proposal]**. Each phone owner gives written consent.
9. Use a long-lived access token. The temporary token from Meta expires quickly.
10. Outside the 24-hour window, a promotion needs a template approved by Meta. Until it is approved, promotions can't be sent through WhatsApp. The team checks the template status at Meta; it isn't shown in Settings.

```text
# Case 1: normal
Phone  : "sprei melati biru king 20"
Screen : new chat, labelled "WhatsApp"
Sales approves the order, then sends the reply -> it arrives on the phone

# Case 2: WhatsApp is unavailable during the demo
Send the same message from the web chat and continue
```

### S07 - Stock rules

1. Stock status: Habis (none free), Stok lama (some free stock is more than 180 days old), Menipis (12 or fewer free **[Proposal]**), otherwise Aman. The first one that fits is shown.
2. "Tambah produk" adds quantity to an existing item or creates a new product. The unit price is always in the form and is filled in for an existing item. A new product needs an SKU, a variant, a price and a quantity.
3. "Ubah produk" changes the stock quantity and unit price, without a reason. The quantity can't go below the locked quantity and the price must be above 0. The system still records who changed it, when, and the old and new values.
4. Shop and product fields open a list of choices and also accept a new name.
5. Each delivery is a separate batch with its own arrival date. "Tambah produk" for an existing item always creates a batch dated today and never changes the date of older batches.
6. The oldest batch is used first. Locked stock is counted against the oldest batches, and shipping takes from them first. Free old stock is therefore the old batches' quantity minus locked stock, never below 0.
7. "Ubah produk" removes from the oldest batch first and adds to the newest one. If no batch is left, it creates one dated today.

```text
# Restocking an old item
Before : 24 in stock, arrived 240 days ago, none locked
Action : "Tambah produk" 50
After  : 74 free, of which 24 are old. Status stays Stok lama.
An order for 30 is approved and shipped -> 44 left, none old. Status: Aman.
```

The demo data uses a fictional bedding distributor. Products and rules are stored as data, and the pictures in the interface don't point to one industry, but this version doesn't demonstrate a second industry.

## 8. Screens

The UI design linked at the top is the reference for layout and wording. This sketch shows the main screen, Chat.

```text
+-----------+------------------+---------------------------------------+
| Pesantara | CHAT             | Toko Mawar             Potongan 6%    |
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
| Start | Headline, the problem and how it works, a part for shops, questions and answers, a contact form (name, business name, WhatsApp number; display only in this version, nothing is sent or stored), sign-in as sales or shop |
| Beranda (home) | Summary of chats that need checking, number of chats by status, latest chats and orders, several old-stock items with days in stock and promotion potential, "Buat promosi" |
| Chat | One chat per shop with history, unread count, label and status filters, search, the card, the reply box, "Lihat proses" |
| Pesanan (orders) | All orders (the first view) or per shop, search, sorting, delivery status, details, change and cancel, discount summary, export |
| Pelanggan (customers) | Discount, purchase history, characteristics, active offers, shop account, promotion consent, "Tambah toko" |
| Stok (stock) | Unit price, search, status filter, "Tambah produk", "Ubah produk" |
| Promosi (promotions) | Table per customer, or a product list that opens the shops for that product; status filter, message preview, approve, change items and discounts, reject, resend, "Buat promosi", "Cari usulan", "Lihat proses" for AI proposals |
| Pengaturan (settings) | Istilah toko, Promosi, Akun |
| Web chat for shops | Sign-in, "Buat akun", list of sellers, chat, quick choices, order card, promotion |

Requirements for every screen:

1. Loading, empty and error states.
2. Status is written as text, never shown by colour alone.
3. The main flow works with a keyboard.
4. Every screen has a phone layout.
5. Screens don't explain how the system works inside; that belongs in the step log.
6. The interface language is Indonesian **[Proposal]**.

Look: Apple-style, with a white and pale blue background, dark text `#16233a`, and blue `#3473df` for the main button. The logo and elephant mascot follow the UI design. The font is SF Pro on Apple devices and Inter elsewhere.

## 9. Data

All money is stored as whole rupiah. All times are stored in UTC and shown in WIB.

| Table | Main fields |
|---|---|
| `workspaces` | id, type, created_at, last_used_at |
| `settings` | required_attributes, old_stock_days, low_stock_limit, max_offer_discount, offer_valid_days; one row per seller |
| `companies` | id, name, logo, city, goods_type; one row per seller |
| `sales_users` | id, company_id, name, email, password_hash |
| `agents` | id, shop_name, phone, password_hash; one account per shop |
| `customers` | id, company_id, agent_id, name, discount_percent, promo_consent, consent_at, consent_source; links one shop to one seller |
| `products` | id, company_id, name, type, description, active |
| `variants` | sku, product_id, attributes, unit_price |
| `stock` | sku, on_hand, locked |
| `stock_batches` | id, sku, quantity_left, arrived_at |
| `product_changes` | id, sku, type, old_quantity, new_quantity, old_price, new_price, changed_by, created_at |
| `requests` | id, customer_id, channel, label, status, version, unsure, promotion_id, created_at |
| `messages` | id, customer_id, request_id, sender, text, external_id, delivery_status, read_by_sales_at, created_at |
| `cards` | id, request_id, request_version, type, content, status, approved_by, approved_at, reject_reason |
| `promotion_items` | id, promotion_id, sku, discount_percent |
| `promotions` | id, customer_id, source, run_id, card_id, reason, message, status, delivery_status, approved_by, sent_at, valid_until, order_id |
| `orders` | id, request_id, customer_id, subtotal, discount, total, note, delivery_status, shipped_at, received_at, cancel_reason, created_at |
| `order_lines` | id, order_id, sku, quantity, unit_price, offer_discount, line_total |
| `learned_terms` | id, customer_id, term, product_id, created_by, created_at |
| `agent_runs` | id, company_id, type, request_id, status, started_at, finished_at |
| `agent_steps` | id, run_id, agent, type, tool, input, output, duration_ms, created_at |

Data rules:

1. `requests.version` goes up with every new customer message. A card is outdated if its `request_version` is lower.
2. `locked` can't be below 0 or above `on_hand`. The database enforces this.
3. Each customer has at most one open request, each request has at most one order, and each customer has at most one meaning for a term. The database enforces all three.
4. Old orders keep the price they were approved with.
5. `external_id` is filled only for WhatsApp messages and must be unique. `messages.delivery_status` is `PENDING`, `SENT`, `READ` or `FAILED`.
6. `requests.channel` is `WEB`, or `WHATSAPP` if S06 is built. `requests.label` is `ORDER`, `QUESTION` or `MANUAL`.
7. `orders.delivery_status` is `PREPARING`, `SHIPPED`, `RECEIVED` or `CANCELLED`.
8. `promotions` holds both kinds from F03. `source` is `ORDER_REPLY`, `AI` or `SALES`. `promo_consent` is `YES` (default) or `NO`. `agents.phone` is unique within one workspace, and so is the pair `company_id` and `agent_id` in `customers`.
9. All data owned by a seller can be traced to one `company_id`, and the server always filters by the seller being viewed.
10. A promotion has one to five `promotion_items`, with no item twice.
11. A *workspace* is one copy of the data. `workspaces.type` is `TEAM` (exactly one) or `DEMO` (one per visitor's browser). Every table except `workspaces` also has a `workspace_id`, and the server filters every query by it as well as by seller. SKUs, order numbers, sales emails and the limits in rule 3 are unique within one workspace. `external_id` is unique across all of them.
12. At sign-in, the server looks for the account in the browser's demo copy first, then in the team's data. The demo accounts in the README exist only in demo copies. WhatsApp chats exist only in the team's data.
13. `approved_by`, `changed_by` and `created_by` refer to `sales_users.id`.
14. `agent_runs.type` is `CHAT` or `PROMOTION`. `request_id` is required for `CHAT` and empty for `PROMOTION`. A promotion proposed by AI points to its run through `run_id`.
15. `stock.on_hand` always equals the sum of `quantity_left` for that SKU. Both change in the same transaction.

**Demo data [Proposal]:** about 10 products, 25–30 variants, 3 sellers and 13 shops with purchase history; the UI design currently shows 6 products, 10 variants and 13 shops. The data must cover all the cases in section 6. Real company, customer or price data must not be used.

## 10. Technical requirements

| Part | Choice [Proposal] | Reason |
|---|---|---|
| Interface and backend | Next.js with TypeScript, in one application | One language and one deployment |
| Database | PostgreSQL | Safe transactions for stock and approval |
| Schema checks | Zod | Checks LLM output and user input |
| LLM | One provider that supports tool calling and structured output | Chosen by the team based on available credit and test results |
| Message channel | Web chat for shops, behind one channel interface | Doesn't depend on anyone else; judges can try it directly |
| WhatsApp (optional) | Meta's official WhatsApp Cloud API with a test number | The official route; added as a second channel without changing the agents |
| Live updates | The page asks for new messages and steps every 1–2 seconds | Simpler than a permanent connection |
| Hosting | Must allow a 60-second agent run and stay available until at least 19 January 2027 | The guidebook requires active links |

Record exact versions when the project is created, because the proposal must list them.

```mermaid
flowchart LR
    UI[Sales screens] --> API[Backend]
    WEB[Web chat for shops] --> API
    WA[WhatsApp Cloud API, optional] -.->|incoming message| API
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
    EX -.->|approved message| WA
    EX -->|approved message| WEB
```

Other requirements:

1. Agents, pricing rules, execution and interface are in separate modules, so each has a clear owner.
2. API keys stay on the server. The repository contains only an example environment file.
3. The public demo limits how often agents can run, so visitors can't use up the LLM credit. One limit applies to each demo copy and another to all copies together, so opening a new copy doesn't avoid it.
4. If the LLM fails, the user sees a clear message and a button to process again. Orders already made remain available.
5. Passwords are stored only as hashes. A shop can read only its own chats and orders, sales can read only its own company's data, and a visitor can read only their own demo copy; the server checks all three.
6. Expired promotions are found by comparing `valid_until` with the current time, so no scheduled job is needed.
7. The README contains all nine sections required by the guidebook.

## 11. Testing and success measures

| What is checked | How | Target [Proposal] |
|---|---|---|
| Price, stock, rounding and offers | Automated tests using the cases in F02 and F03 | All pass |
| Approval | Automated tests: no approval, double approval, changed stock, outdated card, a reply sent without approving the order | No change without a valid approval |
| Order changes | Automated tests: change, cancel, and ship an order; request a change after shipping | Locked stock and stock on hand always correct |
| Promotions | Automated tests: a shop that refused, discount above 15%, expired, used twice, several items with different discounts, the same item in two promotions | None can be sent or used wrongly |
| Offers in a reply | Automated tests: reply sent with the offer, offer removed, different reply sent, sending fails then succeeds | A discount exists only for an offer that was sent |
| Promotion check | Automated tests: opened twice in one day, shop with an open request, shop that refused, item promoted in the last 30 days | One daily check; no proposal that breaks F03 rule 19 |
| Stock batches | Automated tests: restock an old item, lock, ship, correct | Older batches keep their date; the batch total always equals stock on hand |
| Demo copies | Automated tests: two visitors use the same demo account at once; one browser is signed in as sales and as a shop; one visitor tries to read another's data | Visitors never affect each other or the team's data; both sides in one browser see the same data |
| Order reading | 20 fictional messages with known answers, including unclear ones | At least 18 correct |
| Unclear orders | Unclear messages in the same set | Always asks, never guesses |
| Labels | 15 fictional messages: orders, questions, complaints, small talk | At least 13 correct; every complaint goes to sales |
| Price changes | Automated tests: change a price while there are drafts and orders | Drafts use the new price; approved orders don't change |
| WhatsApp, if S06 is built | Automated tests: repeated message, unknown number, failed sending, resend | One request and at most one order per message |
| Web chat | Automated tests: one shop tries to read another shop's chat; a seller tries to read another seller's data; an old password after a reset; one number for two shops | Always refused |
| Speed | Time from message to card | Under 30 seconds for most messages |
| Full flow | F01–F05 run on the public link | 5 successful runs in a row before recording |

For the proposal, also compare the time a person needs to process the same sample messages by hand and with Pesantara. Report the measured result, whatever it is. Don't present the targets above as results.

## 12. Schedule and cut-off

**[Proposal]** Adjust this once the number of team members is known. Version 5 is wider than version 3, mainly because of several sellers and separate demo copies, but the dates have not moved, so build in this order.

| Priority | Contents |
|---|---|
| 1. Must work | Orders in F01, F02, F04 up to sending the reply, sales accounts (S01), web chat for shops with one seller and separate demo copies (S02), step log (S03), order list (S04) |
| 2. Next | Questions and labels in F01, delivery status, offers in an order reply, promotions proposed by the agent |
| 3. If stable | F05, several sellers for one shop, changing and cancelling orders, "Buat promosi", promotions with several items, adding and changing products (S07) |
| 4. Can be view-only | Customers (S08), Settings (S09), Beranda |
| 5. Optional | WhatsApp (S06) |

| Date | Result |
|---|---|
| 31 December | Specification approved, project created, database and demo data ready, first deployment |
| 1 January | Orders in F01, F02, web chat for shops |
| 2 January | F04 and step log; first full flow working on the public link |
| 3 January | F03, questions and labels, error handling, reading tests |
| 4 January | F05, order changes, several sellers. **Registration closes; confirm the team is registered.** |
| 5 January | Fixes only; video, screenshots, poster, proposal |
| 6 January | Final check and submission by 18:00, leaving time before the 23:59 limit |

**Cut-off:** if priority 1 doesn't work end to end on the public link by 4 January at 12:00, everything in priority 3 moves to the roadmap. WhatsApp (S06) is worked on only if priorities 1 to 3 are stable before that time. The video and live demo use the web chat, with or without WhatsApp. Remove any feature that was cut from the interface, proposal and video.

**Division of work:** each area needs one owner who can explain it: (a) agents and tools, (b) pricing, stock and execution, (c) interface, (d) data, testing and documents. With fewer than four people, combine areas.

## 13. Bonus features and roadmap

Bonus, only after F01–F05 are stable:

- **B01:** delivery note as a PDF.

Roadmap after the competition:

- Demand Insight: a summary of demand by product, customer and time.
- WhatsApp on a company's own number for real customers, and an ERP connection.
- Reading photos and voice notes.
- Credit limits and minimum orders.
- Catalogs for other industries, and sending contact form data to the team.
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
| App can be tried without barriers | Everything runs on the web: demo sales and shop accounts in the README (S01), or "Buat akun" for shops (S02) |
| Synthetic data | Section 9; if S06 is built, its phones belong to consenting team members |
| Demo video, 90 seconds to 3 minutes, in one take | Unclear order → question → order card → approval → reply → learned term |

The guidebook requires AI tools to be declared in the originality statement, including the use of Claude for this document and the UI design. It lists AI tools for brainstorming, documentation, debugging and refactoring, but does not list writing core logic. The team should write the core logic or ask the committee before using AI for it. The clickable UI design uses scripted examples and is not product code.

## 15. Open items

| Item | Who decides | Needed by |
|---|---|---|
| Logo and mascot | Team | 5 January |
| Number of members, skills and owners | Team | 31 December |
| Technology and LLM provider | Team | 31 December |
| Whether to try WhatsApp (S06), and who owns the Meta account and phones | Team | 4 January |
| Whether AI may be used to write core logic | Committee | Before core logic is written |
| Update the UI design to match this version: "Cari usulan" and "Lihat proses" in Promosi, no "Digabung" status, old and new stock shown per item, offers kept as a removable part of the reply box | Team | 2 January |
| Permission to use the interview and company name in the proposal | Company and original interview group | Before the proposal is final |
| Whether any earlier coursework is reused and must be declared | Team | 5 January |

Until permission is given, the company is described only as "a bedding distributor". The interview file and `context.pdf` must not be included in the public repository.
