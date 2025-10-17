# My Passport Book - Deployment Guide

This guide covers different deployment options for the My Passport Book application.

## 🚀 Deployment Options

### Option 1: GitHub Pages (Static Demo)
**Best for**: Showcasing the UI/UX without backend features

**Features Available**:
- ✅ Interactive passport interface
- ✅ Stamp placement and removal
- ✅ Page navigation
- ✅ Mock data and admin panel UI
- ❌ Authentication (login/signup)
- ❌ Database storage
- ❌ File uploads
- ❌ PDF generation

**Setup**:
1. Push code to GitHub repository
2. Enable GitHub Pages in repository settings
3. The GitHub Action will automatically deploy the static demo

### Option 2: Vercel (Full App - Recommended)
**Best for**: Complete application with all features

**Features Available**:
- ✅ All features including authentication
- ✅ Database storage
- ✅ File uploads
- ✅ PDF generation
- ✅ User management

**Setup**:
1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Option 3: Netlify (Full App)
**Best for**: Alternative to Vercel with similar features

**Setup**:
1. Push code to GitHub
2. Connect repository to Netlify
3. Configure build settings
4. Add environment variables
5. Deploy

## 🔧 Environment Variables

For full deployment, you'll need these environment variables:

```env
# Database
DATABASE_URL="your-database-url"

# NextAuth
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-secret-key"

# File Upload
UPLOAD_DIR="./public/uploads"
MAX_FILE_SIZE=5242880
```

## 📁 File Structure

```
├── .github/workflows/     # GitHub Actions for deployment
├── src/app/
│   ├── static-demo/       # Static version for GitHub Pages
│   ├── admin/             # Admin panel (requires backend)
│   ├── passport/          # Passport interface (requires backend)
│   └── api/               # API routes (requires backend)
├── next.config.js         # Next.js configuration
└── package.json           # Dependencies and scripts
```

## 🎯 Quick Start

### For GitHub Pages (Static Demo):
```bash
npm run deploy
```

### For Full App (Vercel/Netlify):
```bash
npm run build
npm start
```

## 🔍 What Works Where

| Feature | GitHub Pages | Vercel/Netlify |
|---------|-------------|----------------|
| UI/UX | ✅ | ✅ |
| Interactive Demo | ✅ | ✅ |
| Authentication | ❌ | ✅ |
| Database | ❌ | ✅ |
| File Uploads | ❌ | ✅ |
| PDF Export | ❌ | ✅ |
| User Management | ❌ | ✅ |

## 📝 Notes

- GitHub Pages is free but limited to static sites
- Vercel/Netlify offer free tiers with backend support
- For production use, consider upgrading to paid plans
- Database options: Vercel Postgres, PlanetScale, Supabase
