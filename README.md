# 📚 Library Management System

A full-stack library management system built with React, TypeScript, Tailwind CSS, and Supabase. Manage books, movies, memberships, transactions, and fines.

---

## 🌟 Features

- **Inventory**: Manage books and movies with availability tracking
- **Memberships**: Create and manage library memberships with expiry validation
- **Transactions**: Issue/return items with automated fine calculation (Rs. 10/day)
- **Reports**: View active issues, overdue returns, and membership status
- **Security**: bcrypt password hashing, role-based access control
- **Admin Tools**: User management, maintenance operations, full reporting

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Supabase account

### Installation

1. **Clone and install**
   ```bash
   git clone <repository-url>
   cd library-management
   npm install
   ```

2. **Set up environment variables**
   
   Create `.env` file:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. **Set up database**
   
   Run SQL migration in Supabase SQL Editor:
   ```
   supabase/migrations/20260212120230_create_library_management_system.sql
   ```

4. **Start development**
   ```bash
   npm run dev
   ```

5. **Access application**
   ```
   http://localhost:5173
   ```

---

## 📁 Project Structure

```
src/
├── components/      # Reusable UI components
├── pages/          # Application pages
│   ├── Login.tsx
│   ├── SignUp.tsx
│   ├── maintenance/  # Admin features
│   ├── reports/      # Reporting pages
│   └── transactions/ # Issue/return operations
├── lib/            # Utilities (Supabase, password hashing)
├── context/        # React context (Auth)
└── types/          # TypeScript definitions
```

---

## 🎯 Usage

### For Users
- **Login** → View available books/movies → Request items

### For Admins
- **Issue Items**: Transactions → Issue Book/Movie → Select item & member
- **Return Items**: Transactions → Return → Process return + fines
- **Manage Users**: Maintenance → User Management
- **Manage Memberships**: Maintenance → Membership Management
- **View Reports**: Reports → Select report type

---

## 📊 Database Schema

**Main Tables:**
- `users` - Authentication, roles, status
- `memberships` - Member information, dates, fines
- `books` / `movies` - Inventory with availability status
- `issues` - Tracking borrowed items
- `fines` - Late return penalties
- `issue_requests` - Member requests

---

## � Security

### Current Implementation
- ✅ bcrypt password hashing (10 salt rounds)
- ✅ Role-based access control (Admin/User)
- ✅ Session management with localStorage
- ✅ Input validation

### ⚠️ Security Limitations
- ❌ **Row Level Security (RLS) NOT implemented**
- ❌ Anyone with Supabase URL can access data
- ⚠️ **DO NOT deploy to production without implementing RLS**

**Recommendation**: See `RLS_IMPLEMENTATION_PLAN.md` for security upgrade guide.

---

## 👨‍💻 Tech Stack

**Frontend:** React 18, TypeScript, Tailwind CSS, Vite  
**Backend:** Supabase (PostgreSQL)  
**Security:** bcryptjs  
**Icons:** Lucide React

---

## ⚠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| Can't login | Clear browser cache and localStorage |
| Database errors | Run SQL migration in Supabase |
| Module errors | Restart dev server (`npm run dev`) |
| Build errors | Run `npm install` and `npm run typecheck` |

---

## 🚧 Roadmap

- [ ] Implement Row Level Security (RLS)
- [ ] Migrate to Supabase Auth
- [ ] Mobile responsive design
- [ ] Email notifications
- [ ] Advanced search and filters
- [ ] Export reports (PDF/Excel)

---

## � License

MIT License

---

## � Production Deployment Checklist

Before deploying to production:

1. ✅ Implement Supabase Row Level Security (RLS)
2. ✅ Migrate to Supabase Auth
3. ✅ Enable HTTPS/SSL
4. ✅ Add rate limiting
5. ✅ Set up error monitoring
6. ✅ Configure proper backup strategy

---

**Built with ❤️ using React and Supabase**  
**Last Updated: February 13, 2026**
