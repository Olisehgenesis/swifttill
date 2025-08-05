# SwiftTill - Business Payment PWA

A minimal mobile Progressive Web App (PWA) for businesses using the Rapyd Money Stablecoin API. SwiftTill enables businesses to manage employee payments, handle payroll, and process LZAR stablecoin transactions.

## Features

### 👨‍💼 Business Owner Features
- **Dashboard**: Float balance, pending transactions, staff count, activity overview
- **Staff Management**: View, add, and remove employees
- **Payments**: Single employee payments and bulk payroll
- **Business Tools**: Mint tokens, transaction history, settings

### 👨‍💻 Employee Features
- **Wallet Dashboard**: LZAR balance, recent transactions, payment requests
- **Receive Payments**: QR codes, payment identifiers, request payments
- **Send Payments**: Transfer to colleagues, pay charges, scan QR codes
- **Profile**: Personal info, bank account, notification settings

## Authentication

SwiftTill uses email-based authentication:

1. Users enter their email address to sign in
2. If the user doesn't exist, a new account is created automatically
3. The system uses an API key (configured in environment) for user creation
4. User sessions are stored locally for seamless access

## Setup

### 1. Install Dependencies

```bash
npm install
# or
pnpm install
```

### 2. Environment Configuration

Create a `.env.local` file in the root directory:

```env
# API Configuration (Public - safe to expose)
NEXT_PUBLIC_API_URL=https://seal-app-qp9cc.ondigitalocean.app/api/v1

# API Configuration (Private - server-side only)
API_URL=https://seal-app-qp9cc.ondigitalocean.app/api/v1
API_KEY=your_api_key_here
```

### 3. Run Development Server

```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## PWA Features

- **Installable**: Add to home screen on mobile devices
- **Offline Support**: Basic offline functionality with service worker
- **Push Notifications**: Real-time payment alerts
- **Responsive Design**: Optimized for mobile devices

## API Integration

The app integrates with the Rapyd Money Stablecoin API:

- **User Management**: Create and manage users with email authentication
- **Token Operations**: Mint, transfer, and redeem LZAR stablecoins
- **Staff Management**: Assign employees to businesses
- **Transaction History**: Track all payment activities
- **Bank Integration**: Link bank accounts for withdrawals

## Project Structure

```
app/
├── components/
│   ├── ui/           # Reusable UI components
│   └── layout/       # Layout components
├── dashboard/        # Business owner dashboard
├── wallet/          # Employee wallet
├── payments/        # Payment management
├── staff/           # Staff management
├── profile/         # User profile
├── login/           # Authentication
└── lib/             # Utilities and API helpers
```

## Technologies Used

- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Icon library
- **QR Code**: Payment QR code generation
- **PWA**: Progressive Web App features

## Deployment

The app can be deployed to any platform that supports Next.js:

- **Vercel**: Recommended for easy deployment
- **Netlify**: Alternative hosting option
- **Self-hosted**: Deploy to your own server

## Security

- API key is stored securely on the server-side only (not exposed to client)
- User sessions are managed locally
- All API requests are authenticated through server-side API routes
- HTTPS required for PWA features
- Private environment variables are never bundled with client code

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.
