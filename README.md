# Full Stack TypeScript Boilerplate

A modern full-stack application boilerplate with React frontend and Node.js backend, featuring TypeScript throughout.

Design=https://excalidraw.com/#json=a03PKE-WwWYe5t86jeN_A,AZVTO9CSSql0gzLhKMJMeA

## 🏗️ Architecture

```
hackathon/
├── client/          # React + TypeScript + Vite + shadcn/ui + Tailwind
├── backend/         # Node.js + TypeScript + Express + Drizzle + Supabase
└── README.md        # This file
```

## ✨ Features

### Frontend (Client)
- ⚡ **Vite** - Fast build tool
- ⚛️ **React 18** with TypeScript
- 🎨 **Tailwind CSS** for styling
- 🧩 **shadcn/ui** component library
- 📡 **Axios** HTTP client with interceptors
- 🛣️ **Path aliases** (@/) configured
- 🔧 **Modern development experience**

### Backend
- 🚀 **Node.js** with TypeScript
- 🌐 **Express.js** web framework
- 🗃️ **Drizzle ORM** with PostgreSQL
- ☁️ **Supabase** integration
- 🔒 **CORS** configuration
- 📝 **Structured logging**
- ⚡ **Hot reload** with nodemon
- 🛡️ **Error handling** middleware

## 🚀 Quick Start

### Prerequisites
- Node.js (v20.18.0 or higher)
- npm or yarn
- Supabase account and project

### 1. Clone and Install

```bash
# Navigate to project directory
cd hackathon

# Install client dependencies
cd client
npm install

# Install backend dependencies
cd ../backend
npm install
```

### 2. Environment Configuration

#### Backend Setup
```bash
cd backend
cp env.example .env
```

Edit `.env` with your Supabase configuration:
```env
# Server Configuration
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Supabase Database URL (for Drizzle Kit migrations)
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
```

#### Client Setup
Create `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:3001
```

### 3. Database Setup

```bash
cd backend

# Generate database schema
npm run db:generate

# Push schema to database
npm run db:push

# Or run migrations
npm run db:migrate
```

### 4. Start Development Servers

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```
Backend will run on http://localhost:3001

#### Terminal 2 - Frontend
```bash
cd client
npm run dev
```
Frontend will run on http://localhost:5173

## 📝 API Endpoints

### Base URL: `http://localhost:3001/api`

- `GET /health` - Health check
- `GET /` - API information
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create new user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Example API Usage

```javascript
// Create a user
const response = await fetch('http://localhost:3001/api/users', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'John Doe',
    email: 'john@example.com',
    bio: 'Software developer'
  })
});
```

## 🧩 Available Scripts

### Client
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Backend
```bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Start production server
npm run db:generate  # Generate database schema
npm run db:push      # Push schema to database
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Drizzle Studio
```

## 📁 Project Structure

### Client Structure
```
client/
├── public/
├── src/
│   ├── api/           # Axios configuration and services
│   ├── components/    
│   │   └── ui/        # shadcn/ui components
│   ├── config/        # Environment configuration
│   ├── lib/           # Utility functions
│   ├── App.tsx        # Main application component
│   ├── main.tsx       # Application entry point
│   └── index.css      # Global styles with Tailwind
├── tailwind.config.js # Tailwind configuration
├── tsconfig.json      # TypeScript configuration
└── vite.config.ts     # Vite configuration
```

### Backend Structure
```
backend/
├── src/
│   ├── config/        # Environment configuration
│   ├── controllers/   # Route controllers
│   ├── db/           # Database configuration and schema
│   ├── middleware/   # Express middleware
│   ├── routes/       # API routes
│   ├── types/        # TypeScript type definitions
│   └── index.ts      # Application entry point
├── drizzle/          # Generated migrations
├── drizzle.config.ts # Drizzle configuration
├── tsconfig.json     # TypeScript configuration
└── env.example       # Environment variables template
```

## 🎨 Adding New Components

The project uses shadcn/ui components. To add a new component:

```bash
cd client
# Example: Add a dialog component
npx shadcn-ui@latest add dialog
```

Components will be added to `src/components/ui/` and can be imported as:
```typescript
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
```

## 🗃️ Database Operations

### Adding New Tables

1. Update `backend/src/db/schema.ts`:
```typescript
export const newTable = pgTable('new_table', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});
```

2. Generate and apply migration:
```bash
cd backend
npm run db:generate
npm run db:push
```

### Querying Data
```typescript
// In your controller
import { getDatabase } from '../db/connection';
import { newTable } from '../db/schema';

const db = getDatabase();
const results = await db.select().from(newTable);
```

## 🔧 Customization

### Styling
- Modify `client/tailwind.config.js` for Tailwind customization
- Edit `client/src/index.css` for global styles
- Use shadcn/ui theme variables for consistent theming

### API Routes
- Add new routes in `backend/src/routes/`
- Create controllers in `backend/src/controllers/`
- Update `backend/src/routes/index.ts` to include new routes

### Environment Variables
- Add new variables to `backend/env.example`
- Update `backend/src/config/env.ts` for validation
- Add client variables with `VITE_` prefix

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure DATABASE_URL is correctly set
   - Check Supabase credentials
   - Verify database is accessible

2. **CORS Issues**
   - Check CORS_ORIGIN in backend .env
   - Ensure client URL matches CORS configuration

3. **Build Errors**
   - Clear node_modules and reinstall dependencies
   - Check TypeScript configurations
   - Verify all imports are correct

4. **Port Conflicts**
   - Change PORT in backend .env
   - Update VITE_API_BASE_URL in client .env

## 📚 Additional Resources

- [React Documentation](https://reactjs.org/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [Supabase Documentation](https://supabase.com/docs)
- [Express.js](https://expressjs.com/)

## 📄 License

This project is licensed under the ISC License.

---

Happy coding! 🚀
