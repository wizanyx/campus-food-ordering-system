# Frontend

React + TypeScript frontend for the Wooster Late Night Food Ordering System.

## 🏗️ Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **TailwindCSS** - Utility-first CSS
- **React Router** - Client-side routing
- **React Query** - Server state management
- **Zustand** - Client state management
- **React Hook Form + Zod** - Form handling and validation
- **Socket.IO Client** - Real-time WebSocket
- **Axios** - HTTP client
- **Vitest** - Unit testing
- **Playwright** - E2E testing

## 📁 Project Structure
```
frontend/
├── src/
│   ├── components/       # Reusable components
│   │   ├── common/       # Shared UI (Button, Input)
│   │   ├── layout/       # Layout components (Header, Footer)
│   │   └── features/     # Feature-specific components
│   ├── pages/            # Route components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and configs
│   │   ├── api.ts        # Axios instance
│   │   ├── queryClient.ts # React Query config
│   │   └── utils.ts      # Helper functions
│   ├── services/         # API service functions
│   ├── stores/           # Zustand stores
│   ├── types/            # TypeScript types
│   ├── App.tsx           # Main component
│   ├── main.tsx          # Entry point
│   └── index.css         # Global styles + Tailwind
├── tests/                # Test files
│   ├── setup.ts          # Test setup
│   └── e2e/              # Playwright E2E tests
├── public/               # Static assets
├── package.json          # Dependencies
├── vite.config.ts        # Vite configuration
├── tsconfig.json         # TypeScript config
├── tailwind.config.js    # Tailwind config
└── .env.example          # Environment template
```

## 🚀 Setup

### Prerequisites
- Node.js 20+
- npm

### Installation
```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

## 🛠️ Development

### Running the App
```bash
# Development server (with hot reload)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Testing
```bash
# Unit tests
npm run test

# Unit tests with coverage
npm run test:coverage

# Unit tests with UI
npm run test:ui

# E2E tests
npm run test:e2e

# E2E tests with UI
npm run test:e2e:ui
```

### Code Quality
```bash
# Lint
npm run lint

# Lint and auto-fix
npm run lint:fix

# Format
npm run format

# Format check
npm run format:check

# Type check
npm run type-check
```

## 🎨 Styling

This project uses **TailwindCSS** for styling.

### Utility Function
```tsx
import { cn } from '@/lib/utils'

<button className={cn(
  'px-4 py-2 rounded',
  isActive && 'bg-blue-500',
  disabled && 'opacity-50'
)}>
  Click me
</button>
```

## 🔌 API Integration

### Axios Instance
```tsx
import { api } from '@/lib/api'

// GET request
const { data } = await api.get('/users/me')

// POST request
const { data } = await api.post('/orders', orderData)
```

The Axios instance automatically:
- Adds JWT token to requests
- Redirects to login on 401 errors
- Handles base URL configuration

### React Query
```tsx
import { useQuery } from '@tanstack/react-query'

function RestaurantsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['restaurants'],
    queryFn: () => api.get('/restaurants').then(res => res.data)
  })
}
```

## 🔄 Real-time Updates

WebSocket connection for order notifications:
```tsx
import { useEffect } from 'react'

function useOrderNotifications() {
  useEffect(() => {
    const ws = new WebSocket(`ws://localhost:8000/ws/${userId}`)

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)
      if (data.type === 'order_ready') {
        // Show notification
      }
    }

    return () => ws.close()
  }, [userId])
}
```

## 📱 Responsive Design

All components are mobile-first and responsive:
```tsx
<div className="
  p-4
  md:p-6
  lg:p-8
  grid
  grid-cols-1
  md:grid-cols-2
  lg:grid-cols-3
">
```

## 🧪 Testing

### Unit Tests (Vitest)
```tsx
import { render, screen } from '@testing-library/react'
import { Button } from './Button'

test('renders button', () => {
  render(<Button>Click me</Button>)
  expect(screen.getByRole('button')).toHaveTextContent('Click me')
})
```

### E2E Tests (Playwright)
```tsx
test('user can place order', async ({ page }) => {
  await page.goto('http://localhost:5173')
  await page.click('text=Restaurants')
  await page.click('text=Pizza Place')
  await page.click('button:has-text("Add to Cart")')
  await page.click('text=Checkout')
  await page.fill('input[name="notes"]', 'Extra cheese')
  await page.click('button:has-text("Place Order")')

  await expect(page.locator('text=Order placed!')).toBeVisible()
})
```

## 🔐 Authentication

Authentication state is managed with Zustand:
```tsx
import { useAuthStore } from '@/stores/authStore'

function Component() {
  const user = useAuthStore(state => state.user)
  const login = useAuthStore(state => state.login)
  const logout = useAuthStore(state => state.logout)

  if (!user) return <LoginPage />
  return <HomePage />
}
```

## 🚀 Deployment

### Vercel (Recommended)

1. Connect GitHub repository
2. Configure:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Add environment variables:
```
   VITE_API_URL=https://your-backend.railway.app
   VITE_WS_URL=https://your-backend.railway.app
```

## 📄 License

MIT License - see [LICENSE](../LICENSE) file for details.
