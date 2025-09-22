# VN E-Commerce

A full-stack e-commerce platform built with Go (Gin) backend and Next.js frontend.

## Features

### Customer Features
- 🛍️ Product browsing and search
- 🛒 Shopping cart management
- 📦 Order placement and tracking
- 👤 User authentication and profile
- 📰 News and articles
- 📞 Consultation requests

### Admin Features
- 📊 Dashboard with analytics
- 👥 User management
- 📦 Product management
- 📰 News management
- 🛒 Order management
- 🏷️ Category and brand management

## Tech Stack

### Backend
- **Go 1.20+** with Gin framework
- **MySQL** database
- **Redis** for caching
- **JWT** authentication
- **GORM** ORM

### Frontend
- **Next.js 14** with TypeScript
- **Tailwind CSS** for styling
- **Shadcn/ui** components
- **ApexCharts** for analytics
- **Lucide React** icons

## Prerequisites

- Go 1.20+
- Node.js 18+
- Docker & Docker Compose
- MySQL 8.0+
- Redis 6.0+

## Development Setup

### Quick Start (Recommended)

1. **Start development environment:**
   ```bash
   dev-start.bat
   ```
   This will:
   - Start MySQL and Redis in Docker
   - Start Go API server locally
   - Start Next.js frontend locally

2. **Access the application:**
   - Frontend: http://localhost:3000
   - API: http://localhost:8081
   - Admin: http://localhost:3000/admin

3. **Stop development environment:**
   ```bash
   dev-stop.bat
   ```

### Manual Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd vnecommerce
   ```

2. **Backend setup:**
   ```bash
   cd services/user
   go mod download
   cp .env.example .env
   # Configure your database settings in .env
   go run main.go
   ```

3. **Frontend setup:**
   ```bash
   cd front-end
   npm install
   cp .env.local.example .env.local
   # Configure your API URL in .env.local
   npm run dev
   ```

## Production Deployment

1. **Build and deploy all services:**
   ```bash
   docker-compose up --build -d
   ```

2. **Stop production:**
   ```bash
   docker-compose down
   ```

## Project Structure

```
vnecommerce/
├── services/user/              # Go API service
│   ├── config/                 # Database configuration
│   ├── handlers/               # API handlers
│   ├── middleware/             # Authentication middleware
│   ├── models/                 # Database models
│   ├── routes/                 # API routes
│   ├── services/               # Business logic
│   ├── utils/                  # Utility functions
│   └── main.go                 # Entry point
├── front-end/                  # Next.js frontend
│   ├── src/
│   │   ├── app/                # App router pages
│   │   ├── components/         # Reusable components
│   │   ├── contexts/           # React contexts
│   │   ├── lib/                # Utilities and API client
│   │   └── playout/            # Layout components
│   ├── public/                 # Static assets
│   └── package.json
├── docker-compose.yml          # Production setup
├── docker-compose.dev.yml      # Development setup
├── dev-start.bat              # Development start script
├── dev-stop.bat               # Development stop script
└── README.md
```

## API Endpoints

### Public Endpoints
- `POST /register` - User registration
- `POST /login` - User login
- `GET /products` - Get products
- `GET /news` - Get news articles
- `POST /consultation` - Submit consultation
- `POST /checkout-order` - Place order (authenticated)

### Admin Endpoints (Authentication + Admin Role Required)
- `GET /dashboard/stats` - Dashboard statistics
- `GET /users` - User management
- `GET /products` - Product management
- `GET /orders` - Order management
- `GET /news` - News management

## Environment Variables

### Backend (.env)
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=vnecommerce
JWT_SECRET=your-jwt-secret
REDIS_HOST=localhost
REDIS_PORT=6379
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8081
```

## Development Workflow

1. Use `dev-start.bat` for daily development
2. Code changes in Go/Next.js are automatically reloaded
3. Use the admin panel at `/admin` for content management
4. API documentation available at `/docs` (if implemented)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.