# Quick Start Guide

Get up and running with this Next.js CRUD application in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (or use a cloud provider)
- Basic understanding of React and TypeScript

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and update these values:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/dbname?schema=public"
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
```

### Quick Database Setup Options

**Option A: Local PostgreSQL**
```bash
# Install PostgreSQL if not installed
# macOS
brew install postgresql
brew services start postgresql

# Create database
createdb nextjs_crud
```

**Option B: Cloud Database (Recommended for Quick Start)**
- [Neon](https://neon.tech) - Free PostgreSQL, instant setup
- [Supabase](https://supabase.com) - Free tier with GUI
- [Railway](https://railway.app) - Easy deployment

## Step 3: Initialize Database

Generate Prisma Client and push schema:

```bash
npx prisma generate
npx prisma db push
```

## Step 4: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 5: Create Your First User

1. Click "Sign Up" in the navigation
2. Fill out the registration form:
   - Name: Your name
   - Email: your@email.com
   - Password: Must include uppercase, lowercase, and number (min 8 chars)
3. Click "Sign Up"
4. Sign in with your credentials

## Step 6: Create Your First Product

1. Navigate to "Products" or "Dashboard"
2. Click "Add Product"
3. Fill in the product details:
   - Name: MacBook Pro
   - Description: Latest M3 chip
   - Price: 1999.99
   - Quantity: 5
   - Category: Electronics
   - Image URL: (optional)
4. Click "Create Product"

## What You Just Built

- Full authentication system with NextAuth.js
- Complete CRUD operations for products
- Protected routes and middleware
- Form validation with Zod
- Database integration with Prisma
- Responsive UI with Tailwind CSS

## Key Features to Explore

### 1. Dashboard
View statistics and quick actions

### 2. Products List
See all your products with edit/delete options

### 3. Product Details
Click any product to view full details

### 4. Edit Products
Update product information

### 5. Delete Products
Remove products with confirmation

## Project Structure

```
app/                    # Next.js App Router
├── auth/              # Authentication pages
├── dashboard/         # Dashboard page
├── products/          # Product pages
└── api/              # API routes

lib/                   # Business logic
├── actions/          # Server Actions
├── validations/      # Zod schemas
└── utils/            # Utility functions

components/           # React components
├── ui/              # Reusable UI components
├── forms/           # Form components
└── layouts/         # Layout components

prisma/              # Database schema
```

## Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm start                # Start production server

# Database
npx prisma studio        # Open database GUI
npx prisma generate      # Generate Prisma Client
npx prisma db push       # Push schema changes
npx prisma migrate dev   # Create migration

# Code Quality
npm run lint             # Run ESLint
```

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

### Database Connection Error
- Check DATABASE_URL in .env
- Ensure PostgreSQL is running
- Verify database exists
- Check username/password

### Prisma Client Error
```bash
# Regenerate Prisma Client
npx prisma generate
```

### Auth Error
```bash
# Generate new secret
openssl rand -base64 32
# Update NEXTAUTH_SECRET in .env
```

## Next Steps

### Learn by Exploring Code

1. **Authentication Flow**
   - [lib/config/auth.ts](lib/config/auth.ts) - NextAuth configuration
   - [lib/actions/auth.ts](lib/actions/auth.ts) - Auth Server Actions
   - [middleware.ts](middleware.ts) - Route protection

2. **CRUD Operations**
   - [lib/actions/products.ts](lib/actions/products.ts) - Product Server Actions
   - [components/forms/product-form.tsx](components/forms/product-form.tsx) - Form component
   - [app/products/page.tsx](app/products/page.tsx) - Products list

3. **Database**
   - [prisma/schema.prisma](prisma/schema.prisma) - Database schema
   - [lib/db/prisma.ts](lib/db/prisma.ts) - Prisma client

4. **Validation**
   - [lib/validations/product.ts](lib/validations/product.ts) - Product validation
   - [lib/validations/auth.ts](lib/validations/auth.ts) - Auth validation

### Read Documentation

- [README.md](README.md) - Full documentation
- [DOCS.md](DOCS.md) - Next.js mastery guide
- [Official Next.js Docs](https://nextjs.org/docs)

### Extend the Application

Ideas to practice:
- Add product categories with filtering
- Implement search functionality
- Add user profile management
- Create product reviews
- Add image upload
- Implement pagination
- Add data export (CSV/PDF)
- Create admin dashboard
- Add email notifications
- Implement product favorites

## Support

- Check [README.md](README.md) for detailed documentation
- Read [DOCS.md](DOCS.md) for Next.js concepts
- Visit [Next.js Documentation](https://nextjs.org/docs)
- Join [Next.js Discord](https://nextjs.org/discord)

## Summary

You now have a working production-level CRUD application with:

✅ Authentication & Authorization
✅ Full CRUD operations
✅ Database integration
✅ Form validation
✅ Protected routes
✅ Responsive design
✅ Type safety

Start exploring the code and building features!
