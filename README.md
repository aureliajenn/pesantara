# Pesantara

> Pesantara turns free-form customer chats into draft orders that a distributor's sales team can check and approve.

---

## Table of Contents

- [Try It Now](#try-it-now)
- [About](#about)
- [Features](#features)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [How to Run](#how-to-run)
- [Team](#team)

---

## Try It Now

There's nothing to install. Open the link, pick a shop, and send an order the way you would in any chat.

| | |
|---|---|
| App | _Coming soon_ |
| Demo sales account | _Coming soon_ |
| Demo video | _Coming soon_ |

Every shop, product, and price is made up, so feel free to try anything.

---

## About

Imagine you work in sales at a bed sheet distributor. It's early, and a message comes in:

> _"Mba, kirim sprei bunga biru 20, sama bedcover gelap 10"_
>
> ("Please send 20 blue flower bed sheets and 10 dark bedcovers")

Which blue flower? What size? You ask, wait for a reply, check the stock, work out the price, and type the whole order again. By then, the next message is already waiting.

We heard this from a bedding distributor. They had tried asking customers to enter orders themselves, and it didn't work. Customers stuck with chat. Meanwhile, old stock kept sitting in the warehouse because nobody had time to offer it.

So we made Pesantara. Customers keep chatting as usual. AI reads the message, asks about anything unclear, and prepares a draft. Sales only has to check it and decide.

**Why not just use a chatbot?** A chatbot is great for answering questions. Orders are different, because a wrong guess means the wrong goods get shipped. In Pesantara, AI can't create an order or send a message it wrote on its own. Everything waits for sales to approve it.

---

## Features

There are five main features, and each one takes care of a part of the sales job.

- **Chats become draft orders:** AI matches the customer's words to the catalog. When something is unclear, it asks instead of guessing.
- **Stock and prices you can trust:** ordinary code works out stock, prices, and discounts, not AI. The same order always gives the same numbers.
- **Old stock finds a buyer:** AI looks at what each shop has bought before and suggests the items it's most likely to want.
- **Sales stays in control:** an order exists only after it's approved. The reply gets its own check before it's sent.
- **It learns each shop's words:** if "bunga biru" means Melati Biru to one shop, sales only has to save it once.

---

## How It Works

Every chat follows the same path, and it always stops at sales before an order is made.

```mermaid
flowchart LR
    A[Customer sends a chat] --> B[AI agent reads it]
    B -->|Unclear| C[Draft question]
    B -->|Clear| D[Check stock and price]
    D --> E[Draft order]
    C --> F{Sales checks}
    E --> F
    F -->|Approve question| G[Question sent]
    G --> A
    F -->|Approve order| H[Stock locked, order created]
    H --> I[Sales sends the reply]
```

1. **A chat comes in** from WhatsApp or the web chat.
2. **AI reads the message.** It matches products, variants, and quantities to the catalog.
3. **Code works out stock and price.** AI takes no part in the math.
4. **Sales checks the draft.** They can edit, approve, or reject it.
5. **The order is created and the stock is locked.** The reply to the customer is a separate step.

The code enforces this limit too. The agent module isn't allowed to import the module that creates orders and sends messages, and CI fails if anyone tries.

---

## Tech Stack

One app, one language, and one database, so every part is easy to explain.

| Part | Technology |
|---|---|
| Interface and backend | Next.js 16.5.3, React 19.3.1, TypeScript 5.9.3 |
| Styling | Tailwind CSS 4.3.3 |
| Database | PostgreSQL 17, Drizzle ORM 0.45.4 |
| Data validation | Zod 4.6.7 |
| Testing | Vitest 5.1.2, PGlite 0.6.4 |
| LLM | _Coming soon_ |

---

## How to Run

> [!NOTE]
> Before you start, make sure you have:
>
> - [**Node.js**](https://nodejs.org/) - `22` or later
> - [**Git**](https://git-scm.com/) - for cloning the repository
> - [**Docker Desktop**](https://www.docker.com/products/docker-desktop/) - for the local database (optional if you already have a PostgreSQL database)

> [!TIP]
> **No Docker? Use your own database.** Any [PostgreSQL](https://www.postgresql.org/) database works. In step 2, put its address in `.env.local`:
>
> ```bash
> DATABASE_URL=postgresql://user:password@host:5432/database
> ```
>
> Then skip `npm run db:up` in step 3.

1. **Clone the repository and install the dependencies**

   ```bash
   git clone https://github.com/aureliajenn/pesantara.git
   cd pesantara
   npm install
   ```

2. **Set up the environment**

   Copy `.env.example` to `.env.local`. It already matches the local Docker database, so you don't need to change anything if you use that.

3. **Start the database and the app**

   ```bash
   npm run db:up
   npm run db:migrate
   npm run dev
   ```

4. **Open http://localhost:3000**

   To check that the database is connected, open http://localhost:3000/api/health.

<details>
<summary>More commands</summary>

| Command | What it does |
|---|---|
| `npm run lint` | Checks code style and module boundaries |
| `npm run typecheck` | Checks TypeScript types |
| `npm test` | Runs the automated tests |
| `npm run build` | Builds the production version |
| `npm run db:generate` | Creates a migration from `src/db/schema.ts` |
| `npm run db:migrate` | Runs the migrations |

</details>

<details>
<summary>Folder structure</summary>

```text
pesantara/
├── .github/workflows/   # Checks that run on every push to main and pull request
├── docs/                # Product specification
├── src/
│   ├── agents/          # AI agents and their tools
│   ├── app/             # Screens and API
│   │   └── api/health/  # Database connection check
│   ├── db/              # Database schema and connection
│   ├── execution/       # Actions that run after approval
│   ├── lib/             # Shared code
│   └── pricing/         # Stock and price rules
├── .env.example         # Template for .env.local
├── compose.yaml         # Local PostgreSQL database
├── drizzle.config.ts    # Migration settings
└── package.json         # Dependencies and commands
```

</details>

---

## Team

Meet the people behind Pesantara.

| Name | Role | GitHub |
|---|---|---|
| _Coming soon_ | _Coming soon_ | [@aureliajenn](https://github.com/aureliajenn) |
