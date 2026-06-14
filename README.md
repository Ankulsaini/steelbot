# SteelBot — AI Chatbot for SteelBazaar

SteelBot is a production-ready, self-contained AI chatbot that embeds on SteelBazaar.com as a floating widget. It uses GPT-4o with function calling to answer real-time questions about steel products, prices, order status, and delivery.

---

## SECTION 1 — Prerequisites

- Node.js v18 or newer (`node --version`)
- MySQL 5.7+ or MySQL 8 (for real data; mock data works without it)
- PM2 for production process management (`npm install -g pm2`)
- A domain/server with HTTPS (required for embedding on a live site)
- An OpenAI API key with access to `gpt-4o`

---

## SECTION 2 — Installation

```bash
# 1. Clone / copy the project
git clone https://github.com/your-org/steelbot.git
cd steelbot

# 2. Install backend dependencies
cd backend
npm install

# 3. Create .env from the example
cp .env.example .env
# → Open .env and fill in your actual values (see below)
```

**Required `.env` values to fill in:**

| Variable | Description |
|---|---|
| `OPENAI_API_KEY` | Your OpenAI API key |
| `DB_HOST` | MySQL host (e.g. `localhost`) |
| `DB_USER` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `DB_NAME` | MySQL database name |
| `ADMIN_TOKEN` | Secret string for admin dashboard access |
| `FRONTEND_URL` | Your SteelBazaar website URL (for CORS) |
| `WHATSAPP_NUMBER` | WhatsApp number without `+` (e.g. `919999999999`) |

---

## SECTION 3 — Database Tables Required

The DB query files in `backend/db/` use these table and column names. Map them to your real SteelBazaar database schema:

### `products` table
| Column | Type | Description |
|---|---|---|
| `id` | INT PK | Product ID |
| `grade` | VARCHAR | Steel grade (Fe500, HR Coil, etc.) |
| `size` | VARCHAR | Size in mm |
| `weight_per_meter` | DECIMAL | kg/m for bars |
| `unit` | VARCHAR | MT, KG, etc. |
| `category` | VARCHAR | TMT Bar, HR Coil, MS Plate, etc. |
| `active` | TINYINT | 1 = listed |

### `stock` table
| Column | Type | Description |
|---|---|---|
| `product_id` | INT FK → products.id | |
| `available_quantity` | DECIMAL | In MT |
| `city` | VARCHAR | City of stock |
| `warehouse_name` | VARCHAR | Warehouse label |

### `pricing` table
| Column | Type | Description |
|---|---|---|
| `product_id` | INT FK → products.id | |
| `city` | VARCHAR | Location |
| `price_per_mt` | DECIMAL | Price per Metric Ton |
| `price_per_kg` | DECIMAL | Price per kg |
| `effective_date` | DATE | Today's date |
| `min_order_qty` | DECIMAL | In MT |
| `currency` | VARCHAR | INR |
| `active` | TINYINT | 1 = current |

### `orders` table
| Column | Type | Description |
|---|---|---|
| `order_id` | VARCHAR PK | Order ID shown to customers |
| `reference_number` | VARCHAR | Alternative reference |
| `customer_name` | VARCHAR | |
| `status` | VARCHAR | Placed, Processing, Dispatched, Delivered, Cancelled |
| `created_at` | DATETIME | |
| `dispatch_date` | DATE | |
| `expected_delivery` | DATE | |
| `tracking_number` | VARCHAR | Logistics tracking ID |
| `total_amount` | DECIMAL | In INR |
| `items_summary` | TEXT | Human-readable order summary |

### `delivery_zones` table
| Column | Type | Description |
|---|---|---|
| `city` | VARCHAR | City name |
| `state` | VARCHAR | State |
| `serviceable` | TINYINT | 1 = delivers here |
| `delivery_days_min` | INT | Minimum days |
| `delivery_days_max` | INT | Maximum days |
| `freight_per_mt` | DECIMAL | INR per MT |
| `free_delivery_above_qty` | DECIMAL | MT threshold for free delivery |
| `active` | TINYINT | 1 = active |

### `sellers` table *(optional)*
| Column | Type | Description |
|---|---|---|
| `id` | INT PK | |
| `company_name` | VARCHAR | |
| `city` | VARCHAR | |
| `state` | VARCHAR | |
| `rating` | DECIMAL | Out of 5.0 |
| `total_orders` | INT | |
| `response_time_hours` | INT | |
| `active` | TINYINT | |
| `verified` | TINYINT | |

---

## SECTION 4 — Connecting Your Real Database

Each file in `backend/db/` contains the real SQL query **commented out** and mock data **active by default**. To connect your real database:

1. **Open** `backend/db/products.db.js`
2. **Uncomment** the `REAL QUERY` block (the `const conditions`, `sql`, etc.)
3. **Remove** the line `throw new Error('USE_MOCK');`
4. **Adjust** table and column names to match your schema
5. **Repeat** for `price.db.js`, `orders.db.js`, `delivery.db.js`, `sellers.db.js`
6. **Test** with: `curl http://localhost:3001/api/products?grade=Fe500&city=Delhi`

The mock fallback (`catch` block) can remain as insurance for DB downtime.

---

## SECTION 5 — Getting Your OpenAI API Key

1. Go to [platform.openai.com](https://platform.openai.com)
2. Create an account or sign in
3. Navigate to **API Keys** → **Create new secret key**
4. Copy the key and paste it into `.env` as `OPENAI_API_KEY`
5. Ensure your account has access to `gpt-4o` (requires billing setup)

**Cost estimate:** At GPT-4o pricing, a typical chat session (5–10 exchanges with 1–2 function calls) costs approximately $0.01–0.03 per session.

---

## SECTION 6 — Running in Development

```bash
cd backend
npm start
# or for auto-reload:
npx nodemon server.js
```

The server starts on **http://localhost:3001**

Test the chatbot:
```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is the price of Fe500 12mm in Delhi?"}'
```

Test the widget locally by opening `frontend/embed.js` — change `API_BASE_URL` to `http://localhost:3001` for local testing, then add the script tag to any HTML file.

---

## SECTION 7 — Running in Production with PM2

```bash
# From the project root (steelbot/)
npm install -g pm2

# Start with PM2 (reads ecosystem.config.js)
pm2 start ecosystem.config.js --env production

# Save PM2 process list (survives server reboot)
pm2 save
pm2 startup  # follow the printed command to enable on boot

# Useful PM2 commands
pm2 status          # see running processes
pm2 logs steelbot   # live log stream
pm2 restart steelbot
pm2 stop steelbot
```

---

## SECTION 8 — Embedding on SteelBazaar Website

Add **one line** before `</body>` on any page (or in the global layout template):

```html
<script src="https://your-domain.com/embed.js"></script>
```

That's it. The widget appears automatically in the bottom-right corner.

**Important:** Before going live, open `frontend/embed.js` and update:
```javascript
const API_BASE_URL = 'https://your-actual-server.com'; // Line ~10
const WHATSAPP_NUMBER = '919999999999'; // Your WhatsApp number
```

After editing `embed.js`, restart PM2 (`pm2 restart steelbot`) so the updated file is served.

---

## SECTION 9 — Admin Dashboard

Access at: `https://your-domain.com/admin`

Enter the `ADMIN_TOKEN` value from your `.env` file when prompted.

**Dashboard features:**
- Total conversations today / all-time
- Total messages processed
- Function call breakdown chart (stock checks, price lookups, order tracking, etc.)
- Top 10 questions asked by users
- Full conversation history — click any session to read the full chat

The dashboard auto-refreshes every 30 seconds.

---

## SECTION 10 — Customization Guide

### Changing the widget colors
Open `frontend/embed.js` and update:
```javascript
const PRIMARY_COLOR = '#1a4fa0'; // Change to your brand color
```

### Adding a new function (e.g. "check minimum order quantity")
1. **Add function definition** to `backend/ai/functions.js`
2. **Add DB query** to the appropriate `backend/db/*.db.js` file
3. **Add case** to `backend/ai/functionHandler.js` `switch` statement
4. **Add formatter** in `backend/utils/formatResponse.js` if needed

### Updating the AI personality
Edit `backend/ai/systemPrompt.js` — change rules, add product knowledge, update tone.

### Adding Hindi support (currently handled automatically)
The system prompt instructs GPT-4o to respond in the user's language. No additional setup needed — if the user writes in Hindi, the bot responds in Hindi/Hinglish.

### Adjusting rate limits
In `.env`:
```
RATE_LIMIT_WINDOW_MS=60000   # 1 minute window
RATE_LIMIT_MAX=30            # Max 30 requests per IP per window
```

---

## SECTION 11 — Troubleshooting

**Widget doesn't appear on the website**
- Check browser console for errors
- Verify `API_BASE_URL` in `embed.js` is correct and HTTPS
- Check CORS — the server allows all origins by default

**"I'm having trouble connecting" message**
- Check that the backend server is running: `pm2 status` or `curl http://localhost:3001/health`
- Check logs: `pm2 logs steelbot`
- Verify `OPENAI_API_KEY` is set correctly in `.env`

**OpenAI errors (quota, model access)**
- Verify your OpenAI account has billing set up
- Check you have access to `gpt-4o` at platform.openai.com/usage
- Check for rate limit errors in `logs/error.log`

**Database not connecting**
- Server falls back to mock data automatically — functionality works but data is fake
- Check MySQL is running: `mysql -u root -p`
- Verify `.env` DB credentials are correct
- Check `logs/combined.log` for connection error details

**Admin dashboard shows "Failed to load"**
- Verify `ADMIN_TOKEN` in `.env` matches what you type in the password prompt
- Clear `sessionStorage` in browser and try again

**PM2 keeps restarting**
- Check `logs/pm2-error.log` for the crash reason
- Common cause: `OPENAI_API_KEY` not set — server exits immediately if missing

---

## Architecture Overview

```
SteelBazaar Website (any page)
    └── <script src="embed.js"> → Injects floating chat widget

User types message
    └── POST /api/chat
        ├── Rate limiter (30 req/min/IP)
        ├── Load session history (in-memory Map)
        ├── Call OpenAI GPT-4o with tools
        │   └── If tool_calls returned:
        │       ├── Execute function (DB query or mock)
        │       └── Call OpenAI again with result → natural language
        ├── Log turn to sessionLogger
        └── Return { reply, sessionId, functionCalled }

Admin Dashboard (/admin)
    └── GET /api/admin/stats          → Usage metrics
    └── GET /api/admin/conversations  → Session list
    └── GET /api/admin/conversations/:id → Full chat history
```

---

*Built for SteelBazaar — India's leading B2B steel marketplace*
