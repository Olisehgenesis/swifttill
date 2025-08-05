'use client'

import { useState, useEffect } from 'react'
import { 
  DollarSign, 
  Clock, 
  Users, 
  TrendingUp,
  Plus,
  Send,
  Settings
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { BottomNavigation } from '@/app/components/layout/BottomNavigation'
import { apiRequest, formatCurrency, formatDate, getUserSession, removeUserSession, removeApiToken } from '@/app/lib/utils'

interface FloatBalance {
  tokens: Array<{
    name: string
    balance: string
  }>
}

interface PendingTransaction {
  id: string
  userId: string
  txType: string
  method: string
  creditCurrency: string
  creditValue: number
  status: string
  createdAt: string
  updatedAt: string
  user?: {
    id: string
    firstName: string
    lastName: string
    email: string
  }
}

interface DashboardStats {
  floatBalance: number
  pendingTransactions: number
  staffCount: number
  todayActivity: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    floatBalance: 0,
    pendingTransactions: 0,
    staffCount: 0,
    todayActivity: 0
  })
  const [pendingTransactions, setPendingTransactions] = useState<PendingTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const handleLogout = () => {
    // Remove user session and API token
    removeUserSession()
    removeApiToken()
    // Redirect to login page
    window.location.href = '/login'
  }

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Get current user session to get user ID
      const userSession = getUserSession()
      const userId = userSession?.user?.id || 'current'
      
      console.log('🔍 DEBUG: User session:', userSession)
      console.log('🔍 DEBUG: User ID:', userId)
      
      // Check if user is logged in
      if (!userSession) {
        setError('Please log in to access the dashboard')
        setLoading(false)
        // Redirect to login page
        window.location.href = '/login'
        return
      }
      
      // Load user balance (token balances)
      const balanceData = await apiRequest(`/float?userId=${userId}`)
      const lzarBalance = balanceData.tokens?.find((t: any) => t.name === 'LZAR')?.balance || '0'
      
      // Load pending transactions
      const pendingData = await apiRequest('/transactions/pending?page=1&pageSize=5')
      
      // Load staff count from staff endpoint - skip for now due to 403 error
      // const staffData = await apiRequest(`/staff/current?userId=${userId}`) // Get staff for current user
      // const staffCount = Array.isArray(staffData) ? staffData.length : 0
      const staffCount = 0 // Temporarily set to 0
      
      // Load today's activity from user transactions
      const today = new Date()
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      let todayActivity = 0
      
      try {
        const transactionsData = await apiRequest(`/transactions?userId=${userId}`)
        const todayTransactions = transactionsData.transactions?.filter((tx: any) => 
          new Date(tx.createdAt) >= todayStart
        ) || []
        todayActivity = todayTransactions.length
      } catch (error) {
        console.error('Error loading user transactions:', error)
        // If user transactions fail, set activity to 0
        todayActivity = 0
      }
      
      setStats({
        floatBalance: parseFloat(lzarBalance),
        pendingTransactions: pendingData.total || 0,
        staffCount,
        todayActivity
      })
      
      setPendingTransactions(pendingData.transactions || [])
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    {
      title: 'Mint Tokens',
      icon: Plus,
      href: '/mint',
      color: 'bg-green-500'
    },
    {
      title: 'Pay Employee',
      icon: Send,
      href: '/payments/single',
      color: 'bg-blue-500'
    },
    {
      title: 'Bulk Payroll',
      icon: Users,
      href: '/payments/bulk',
      color: 'bg-purple-500'
    },
    {
      title: 'Settings',
      icon: Settings,
      href: '/settings',
      color: 'bg-gray-500'
    }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded mb-4"></div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
        <BottomNavigation userRole="ADMIN" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={loadDashboardData}>Retry</Button>
          </div>
        </div>
        <BottomNavigation userRole="ADMIN" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
            <p className="text-slate-600">Welcome back! Here's your business overview.</p>
          </div>
          <Button 
            variant="outline" 
            onClick={handleLogout}
            className="text-red-600 border-red-200 hover:bg-red-50"
          >
            Logout
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Float Balance</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {formatCurrency(stats.floatBalance)}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Pending</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.pendingTransactions}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Staff</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.staffCount}
                  </p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Today</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats.todayActivity}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action) => {
                const Icon = action.icon
                return (
                  <Button
                    key={action.title}
                    variant="outline"
                    className="h-20 flex-col justify-center"
                    onClick={() => window.location.href = action.href}
                  >
                    <Icon className={`h-6 w-6 mb-2 ${action.color.replace('bg-', 'text-')}`} />
                    <span className="text-sm font-medium">{action.title}</span>
                  </Button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Pending Transactions */}
        {pendingTransactions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Pending Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingTransactions.slice(0, 3).map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {transaction.user?.firstName} {transaction.user?.lastName}
                      </p>
                      <p className="text-sm text-slate-600">
                        {transaction.txType} • {formatDate(transaction.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-slate-900">
                        {formatCurrency(transaction.creditValue)}
                      </p>
                      <p className="text-sm text-orange-600">Pending</p>
                    </div>
                  </div>
                ))}
                {pendingTransactions.length > 3 && (
                  <Button variant="ghost" className="w-full">
                    View all {pendingTransactions.length} pending
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      
      <BottomNavigation userRole="ADMIN" />
    </div>
  )
} 