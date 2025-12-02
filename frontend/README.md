# Frontend

React + TypeScript frontend for the Wooster Late Night Food Ordering System.

## 🏗️ Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite 7** - Build tool and dev server
- **Tailwind CSS 4** - Utility-first CSS framework
- **React Router 7** - Client-side routing
- **TanStack Query (React Query)** - Server state management
- **Zustand** - Client state management
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Socket.IO Client** - Real-time WebSocket
- **Axios** - HTTP client
- **Lucide React** - Icon library
- **Vitest** - Unit testing
- **Playwright** - E2E testing
- **Testing Library** - React component testing

## 📁 Project Structure
```
frontend/
├── src/
│   ├── main.tsx            # App entry point
│   ├── App.tsx             # Root component with routing
│   ├── index.css           # Global styles + Tailwind
│   ├── components/         # Reusable components
│   │   ├── common/         # UI primitives (Button, Input, Card)
│   │   ├── layout/         # Layout components (Header, Footer, Sidebar)
│   │   └── features/       # Feature-specific components
│   │       ├── auth/       # Login, Register forms
│   │       ├── orders/     # Order list, Order card
│   │       └── menu/       # Menu items, Cart
│   ├── pages/              # Route page components
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Orders.tsx
│   │   └── Admin.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useAuth.ts
│   │   └── useOrders.ts
│   ├── lib/                # Utilities and configs
│   │   ├── api.ts          # Axios instance with interceptors
│   │   ├── queryClient.ts  # React Query configuration
│   │   └── utils.ts        # Helper functions (cn, formatters)
│   ├── services/           # API service functions
│   │   ├── authService.ts
│   │   └── orderService.ts
│   ├── stores/             # Zustand stores
│   │   ├── authStore.ts
│   │   └── cartStore.ts
│   └── types/              # TypeScript type definitions
│       ├── user.ts
│       └── order.ts
├── tests/                  # Test files
│   ├── setup.ts           # Vitest setup
│   └── e2e/               # Playwright E2E tests
├── public/                 # Static assets
├── package.json           # npm dependencies
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript config
├── tailwind.config.js     # Tailwind CSS config
├── playwright.config.ts   # Playwright config
├── Dockerfile             # Production container
└── .env.example           # Environment template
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
# Runs at http://localhost:5173

# Build for production
npm run build

# Preview production build
npm run preview
```

### Testing
```bash
# Unit tests (Vitest)
npm run test

# Unit tests with coverage
npm run test:coverage

# Unit tests with UI
npm run test:ui

# E2E tests (Playwright)
npm run test:e2e

# E2E tests with UI
npm run test:e2e:ui

# E2E tests in headed mode (see browser)
npm run test:e2e -- --headed
```

### Code Quality
```bash
# Lint (ESLint)
npm run lint

# Lint and auto-fix
npm run lint:fix

# Format (Prettier)
npm run format

# Format check
npm run format:check

# Type check (TypeScript)
npm run type-check
```

## 🎨 Styling

This project uses **Tailwind CSS 4** for styling.

### Utility Function

Use the `cn` utility to conditionally apply classes:
```tsx
import { cn } from '@/lib/utils'

<button className={cn(
  'px-4 py-2 rounded',
  isActive && 'bg-blue-500',
  disabled && 'opacity-50 cursor-not-allowed'
)}>
  Click me
</button>
```

### Responsive Design

All components are mobile-first:
```tsx
<div className="
  p-4              // mobile
  md:p-6           // tablet
  lg:p-8           // desktop
  grid
  grid-cols-1      // mobile: 1 column
  md:grid-cols-2   // tablet: 2 columns
  lg:grid-cols-3   // desktop: 3 columns
">
  {/* Content */}
</div>
```

## 🔌 API Integration

### Axios Instance

The Axios instance automatically handles:
- Base URL configuration
- JWT token injection
- 401 redirect to login
- Error handling
```tsx
import { api } from '@/lib/api'

// GET request
const { data } = await api.get('/users/me')

// POST request
const { data } = await api.post('/orders', orderData)

// With query params
const { data } = await api.get('/menu-items', {
  params: { restaurant_id: 1 }
})
```

### React Query

Server state management with automatic caching and refetching:
```tsx
import { useQuery, useMutation } from '@tanstack/react-query'
import { api } from '@/lib/api'

function RestaurantsPage() {
  // Fetch data
  const { data, isLoading, error } = useQuery({
    queryKey: ['restaurants'],
    queryFn: () => api.get('/restaurants').then(res => res.data)
  })

  // Mutate data
  const createOrder = useMutation({
    mutationFn: (orderData) => api.post('/orders', orderData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    }
  })

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return <div>{/* Render restaurants */}</div>
}
```

## 🔄 Real-time Updates

WebSocket connection for order notifications:
```tsx
import { useEffect } from 'react'
import { io } from 'socket.io-client'

function useOrderNotifications(userId: string) {
  useEffect(() => {
    const socket = io(`${import.meta.env.VITE_WS_URL}`, {
      auth: { token: localStorage.getItem('token') }
    })

    socket.on('order_ready', (data) => {
      // Show notification
      toast.success(`Order #${data.order_id} is ready!`)
    })

    return () => socket.disconnect()
  }, [userId])
}
```

## 🔐 Authentication

Authentication state is managed with Zustand:
```tsx
// stores/authStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      login: async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password })
        set({ user: data.user, token: data.access_token })
      },
      logout: () => set({ user: null, token: null })
    }),
    { name: 'auth-storage' }
  )
)

// Usage in components
function Component() {
  const { user, login, logout } = useAuthStore()

  if (!user) return <LoginPage />
  return <HomePage />
}
```

## 🧪 Testing

### Unit Tests (Vitest)
```tsx
// src/components/Button.test.tsx
import { render, screen } from '@testing-library/react'
import { Button } from './Button'

test('renders button with text', () => {
  render(<Button>Click me</Button>)
  expect(screen.getByRole('button')).toHaveTextContent('Click me')
})

test('calls onClick when clicked', async () => {
  const handleClick = vi.fn()
  render(<Button onClick={handleClick}>Click</Button>)
  
  await userEvent.click(screen.getByRole('button'))
  expect(handleClick).toHaveBeenCalledTimes(1)
})
```

### E2E Tests (Playwright)
```tsx
// tests/e2e/order-flow.spec.ts
import { test, expect } from '@playwright/test'

test('user can place order', async ({ page }) => {
  // Navigate to app
  await page.goto('http://localhost:5173')
  
  // Login
  await page.click('text=Login')
  await page.fill('input[name="email"]', 'test@example.com')
  await page.fill('input[name="password"]', 'password123')
  await page.click('button:has-text("Sign In")')
  
  // Browse menu
  await page.click('text=Menu')
  await page.click('text=Pizza')
  
  // Add to cart
  await page.click('button:has-text("Add to Cart")')
  
  // Checkout
  await page.click('text=Cart')
  await page.fill('input[name="notes"]', 'Extra cheese')
  await page.click('button:has-text("Place Order")')
  
  // Verify success
  await expect(page.locator('text=Order placed successfully!')).toBeVisible()
})
```

## 🚀 Deployment

### Vercel (Recommended)

1. Connect GitHub repository to Vercel
2. Configure:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Node.js Version**: 20.x
3. Add environment variables:
```
   VITE_API_URL=https://your-backend.railway.app
   VITE_WS_URL=wss://your-backend.railway.app
   VITE_APP_NAME=Late Night Food Ordering
```
4. Deploy!

### Docker
```bash
# Build production image
docker build -t food-ordering-frontend .

# Run container
docker run -p 80:80 food-ordering-frontend
```

## 📝 Component Examples

### Button Component
```tsx
// src/components/common/Button.tsx
import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'rounded font-medium transition-colors',
          {
            'bg-blue-500 text-white hover:bg-blue-600': variant === 'primary',
            'bg-gray-200 text-gray-900 hover:bg-gray-300': variant === 'secondary',
            'bg-red-500 text-white hover:bg-red-600': variant === 'danger',
          },
          {
            'px-3 py-1.5 text-sm': size === 'sm',
            'px-4 py-2': size === 'md',
            'px-6 py-3 text-lg': size === 'lg',
          },
          className
        )}
        {...props}
      />
    )
  }
)
```

### Form with React Hook Form + Zod
```tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters')
})

type LoginFormData = z.infer<typeof loginSchema>

function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data: LoginFormData) => {
    await login(data.email, data.password)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('email')} placeholder="Email" />
      {errors.email && <span>{errors.email.message}</span>}
      
      <input {...register('password')} type="password" placeholder="Password" />
      {errors.password && <span>{errors.password.message}</span>}
      
      <button type="submit">Login</button>
    </form>
  )
}
```

## 📄 License

MIT License - see [LICENSE](../LICENSE) file for details.
