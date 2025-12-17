# Beat Tracker - Customer Management

A minimal, responsive Next.js application for tracking your beat-selling customers. Track DM outreach, iMessage availability, offer status, and more.

## Features

- **Customer Tracking**: Store customer names, Instagram URLs, and notes
- **Status Tracking**: Track DM sent, iMessage availability, and offer status with one-click toggles
- **Date Tracking**: Record when you first reached out to each customer
- **Dark/Light Theme**: Toggle between dark and light modes
- **Responsive Design**: Table view for desktop, card view for mobile
- **Secure Authentication**: User accounts with email/password login
- **Quick Stats**: Dashboard showing total customers and status counts

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js v5
- **Styling**: Tailwind CSS + shadcn/ui
- **Theme**: next-themes

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database

### Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the root directory (copy from the example below):

```env
# Database URL - Update with your PostgreSQL connection string
DATABASE_URL="postgresql://username:password@localhost:5432/beat_tracker?schema=public"

# NextAuth Configuration
NEXTAUTH_SECRET="generate-a-secure-secret-here"
NEXTAUTH_URL="http://localhost:3000"
```

**Generate a secure secret:**

```bash
openssl rand -base64 32
```

3. Generate Prisma client and push the schema to your database:

```bash
npx prisma generate
npx prisma db push
```

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Database Setup Options

#### Option A: Local PostgreSQL

Install PostgreSQL locally and create a database named `beat_tracker`.

#### Option B: Cloud Database (Recommended for beginners)

Use a cloud PostgreSQL provider with free tiers:

- [Supabase](https://supabase.com) - Free tier available
- [Neon](https://neon.tech) - Free tier available
- [Railway](https://railway.app) - $5 free credits
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres) - Hobby tier free

## Usage

1. **Create an account** on the registration page
2. **Log in** to access your dashboard
3. **Add customers** using the "Add Customer" button
4. **Track status** by clicking the badges in the table (DM, iMessage, Offer)
5. **Edit or delete** customers using the dropdown menu (...)
6. **Search** customers by name or Instagram handle
7. **Switch views** between table and grid layout
8. **Toggle theme** using the sun/moon icon in the navbar

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/
│   │   └── dashboard/page.tsx
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth]/route.ts
│   │   │   └── register/route.ts
│   │   └── customers/
│   │       ├── route.ts
│   │       └── [id]/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/ (shadcn components)
│   ├── add-customer-dialog.tsx
│   ├── customer-card.tsx
│   ├── customer-form.tsx
│   ├── customer-table.tsx
│   ├── delete-customer-dialog.tsx
│   ├── edit-customer-dialog.tsx
│   ├── navbar.tsx
│   ├── providers.tsx
│   └── theme-toggle.tsx
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   └── utils.ts
├── proxy.ts
└── types/
    └── next-auth.d.ts
```

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository on [Vercel](https://vercel.com)
3. Add environment variables in the Vercel dashboard
4. Deploy!

Remember to set up a production PostgreSQL database and update `DATABASE_URL`.

## License

MIT
