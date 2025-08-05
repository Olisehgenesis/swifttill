'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  Home, 
  CreditCard, 
  Users, 
  User, 
  Wallet,
  BarChart3
} from 'lucide-react'
import { cn } from '@/app/lib/utils'

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  businessOnly?: boolean
  employeeOnly?: boolean
}

const businessNavItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: Home },
  { href: '/payments', label: 'Payments', icon: CreditCard },
  { href: '/staff', label: 'Staff', icon: Users },
  { href: '/profile', label: 'Profile', icon: User }
]

const employeeNavItems: NavItem[] = [
  { href: '/wallet', label: 'Wallet', icon: Wallet },
  { href: '/payments', label: 'Payments', icon: CreditCard },
  { href: '/transactions', label: 'History', icon: BarChart3 },
  { href: '/profile', label: 'Profile', icon: User }
]

interface BottomNavigationProps {
  userRole?: 'ADMIN' | 'MEMBER' | 'EMPLOYEE' | 'CUSTOMER'
}

export function BottomNavigation({ userRole }: BottomNavigationProps) {
  const pathname = usePathname()
  
  // Determine which nav items to show based on user role
  const isBusinessOwner = userRole === 'ADMIN' || userRole === 'MEMBER'
  const navItems = isBusinessOwner ? businessNavItems : employeeNavItems

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 safe-area">
      <div className="flex items-center justify-around px-4 py-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center w-full py-2 px-3 rounded-lg transition-colors',
                isActive
                  ? 'text-slate-900 bg-slate-100'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              <Icon className={cn('h-5 w-5 mb-1', isActive ? 'text-slate-900' : 'text-slate-600')} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
} 