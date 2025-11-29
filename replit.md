# HealthGuard AI Plus

AI-powered health monitoring and disease risk prediction system aligned with UN SDG-3 (Good Health and Well-being).

## Overview

HealthGuard AI Plus is a comprehensive health monitoring application that helps users track symptoms, analyze health risks, and receive personalized recommendations. The system uses AI-powered algorithms to predict disease risks based on symptom patterns, lifestyle factors, and health profiles.

## Key Features

- **70+ Symptom Tracking**: Track symptoms across 9 categories (general, respiratory, cardiac, digestive, neurological, eye, ear, skin, endocrine)
- **30+ Disease Analysis**: Risk assessment for chronic, respiratory, digestive, neurological, skin, and hormonal conditions
- **AI Risk Prediction**: Advanced algorithms analyze symptoms and lifestyle to predict disease risks with 0-100 scores
- **Health Score**: Overall health score calculated from symptoms, predictions, and lifestyle factors
- **Trend Analysis**: Weekly and monthly trends with beautiful charts
- **Smart Alerts**: Automated health alerts based on symptom patterns
- **Personalized Recommendations**: AI-generated health recommendations based on user profile

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Shadcn/UI
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Replit Auth (OIDC)
- **State Management**: TanStack Query
- **Charts**: Recharts
- **Routing**: Wouter

## Project Structure

```
├── client/src/
│   ├── components/       # Reusable UI components
│   ├── pages/           # Page components
│   ├── hooks/           # Custom React hooks
│   └── lib/             # Utility functions and constants
├── server/
│   ├── routes.ts        # API endpoints
│   ├── storage.ts       # Database operations
│   ├── aiEngine.ts      # AI risk prediction engine
│   └── replitAuth.ts    # Authentication setup
└── shared/
    └── schema.ts        # Database schema and types
```

## Database Schema

- **users**: User profiles with health information
- **symptoms**: Catalog of 70+ symptoms
- **diseases**: Catalog of 30+ diseases with risk factors
- **symptom_logs**: User symptom entries
- **risk_predictions**: AI-generated disease risk predictions
- **health_alerts**: Automated health alerts
- **health_recommendations**: Personalized health recommendations

## API Endpoints

### Authentication
- `GET /api/login` - Initiate Replit Auth login
- `GET /api/callback` - OAuth callback
- `GET /api/logout` - Logout user
- `GET /api/auth/user` - Get current user

### Health Data
- `GET /api/dashboard` - Dashboard data with health score, symptoms, predictions
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update health profile
- `GET /api/symptoms` - Get symptom logs and catalog
- `POST /api/symptoms/log` - Log a symptom
- `DELETE /api/symptoms/log/:id` - Delete symptom log
- `GET /api/predictions` - Get risk predictions
- `POST /api/ai/predict` - Run AI analysis
- `GET /api/trends` - Get health trends
- `GET /api/alerts` - Get health alerts
- `PATCH /api/alerts/:id/dismiss` - Dismiss an alert
- `GET /api/recommendations` - Get health recommendations
- `PATCH /api/recommendations/:id` - Toggle recommendation complete
- `GET /api/diseases` - Get disease catalog

## Development

```bash
# Install dependencies
npm install

# Push database schema
npm run db:push

# Start development server
npm run dev
```

## Design Tokens

The application uses Inter and Poppins fonts with a health-focused color palette. See `design_guidelines.md` for detailed design specifications.

## Recent Changes

- Initial implementation of all MVP features
- 70+ symptoms across 9 categories
- 30+ diseases with risk factors
- AI risk prediction engine with rule-based scoring
- Full CRUD operations for symptom tracking
- Dashboard with health score and trends
- Replit Auth integration
