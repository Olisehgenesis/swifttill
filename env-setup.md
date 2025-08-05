# Environment Variables Setup

Add these variables to your `.env` file:

```env
# API Configuration
API_URL=https://seal-app-qp9cc.ondigitalocean.app/api/v1
RAPYD_API_TOKEN=your_rapyd_api_token_here

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Supabase Setup Steps:

1. **Create a Supabase project** at https://supabase.com
2. **Get your project URL and anon key** from the API settings
3. **Run the SQL schema** from `supabase-schema.sql` in your Supabase SQL editor
4. **Add the environment variables** to your `.env` file

## Database Schema:

The `users` table will store:
- User ID (from Rapyd API)
- Email
- First/Last name
- Role
- Public key
- Payment identifier
- Business ID
- Created/Updated timestamps
- Password hash (for local authentication) 