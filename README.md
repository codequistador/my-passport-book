# My Passport Book

A virtual passport stamp collection application built with Next.js, TypeScript, and Prisma.

## Features

- **User Authentication**: Sign up and sign in with email/password
- **Role-based Access**: Separate interfaces for regular users and admin users
- **Stamp Management**: Admins can upload JPG/PNG stamp images
- **Virtual Passport**: Users can place stamps anywhere on their passport pages
- **PDF Export**: Generate and download passport pages as PDFs
- **Multi-page Support**: Navigate between different passport pages

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd my-passport-book
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npx prisma migrate dev
npm run db:seed
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Default Accounts

The seed script creates two default accounts for testing:

- **Admin User**: 
  - Email: `admin@passportbook.com`
  - Password: `admin123`
  - Role: Admin (can upload stamps)

- **Regular User**:
  - Email: `user@passportbook.com` 
  - Password: `user123`
  - Role: User (can create passport pages)

## Usage

### For Regular Users

1. Sign in with your account
2. Navigate to "My Passport" to access your passport book
3. Select stamps from the available stamps panel
4. Click on the passport page to place stamps
5. Save your page and export as PDF when ready

### For Admin Users

1. Sign in with an admin account
2. Navigate to "Admin Panel"
3. Upload new stamp images (JPG/PNG, max 5MB)
4. Manage existing stamps (view and delete)

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, NextAuth.js
- **Database**: SQLite with Prisma ORM
- **File Upload**: Multer for handling image uploads
- **PDF Generation**: jsPDF for creating downloadable PDFs
- **UI Components**: Radix UI primitives

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── admin/             # Admin panel
│   └── passport/          # Passport interface
├── components/            # Reusable components
├── lib/                   # Utilities and configurations
└── prisma/               # Database schema and migrations
```

## API Endpoints

- `POST /api/auth/register` - User registration
- `GET /api/admin/stamps` - Get all stamps (admin only)
- `POST /api/admin/stamps` - Upload new stamp (admin only)
- `DELETE /api/admin/stamps/[id]` - Delete stamp (admin only)
- `GET /api/stamps` - Get available stamps
- `GET /api/passport/page/[page]` - Get passport page data
- `POST /api/passport/page/[page]` - Save passport page data
- `POST /api/passport/pdf` - Generate PDF

## Database Schema

- **User**: User accounts with roles (USER/ADMIN)
- **Stamp**: Uploaded stamp images with metadata
- **PassportPage**: User's passport pages with placed stamps
- **Account/Session**: NextAuth.js authentication tables

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.