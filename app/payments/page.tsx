'use client'

import { useState, useEffect } from 'react'
import { 
  Send, 
  Users, 
  QrCode, 
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  CreditCard
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { Input } from '@/app/components/ui/Input'
import { BottomNavigation } from '@/app/components/layout/BottomNavigation'
import { apiRequest, formatCurrency, formatDate } from '@/app/lib/utils'

interface Transaction {
  id: string
  userId: string
  txType: string
  method: string
  currency: string
  value: number
  status: string
  createdAt: string
}

interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  role: string
  paymentIdentifier: string
}

export default function PaymentsPage() {
  const [userRole, setUserRole] = useState<'ADMIN' | 'MEMBER' | 'EMPLOYEE' | 'CUSTOMER'>('EMPLOYEE')
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadPaymentsData()
  }, [])

  const loadPaymentsData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Load current user data to get role
      const userData = await apiRequest('/users/current')
      setUserRole(userData.user.role)
      
      // Load transactions
      const transactionsData = await apiRequest('/transactions')
      setTransactions(transactionsData.transactions || [])
    } catch (error) {
      console.error('Error loading payments data:', error)
      setError('Failed to load payments data')
    } finally {
      setLoading(false)
    }
  }

  const isBusinessOwner = userRole === 'ADMIN' || userRole === 'MEMBER'

  const businessActions = [
    {
      title: 'Pay Employee',
      description: 'Send LZAR to a single employee',
      icon: Send,
      href: '/payments/single',
      color: 'bg-blue-500'
    },
    {
      title: 'Bulk Payroll',
      description: 'Pay multiple employees at once',
      icon: Users,
      href: '/payments/bulk',
      color: 'bg-purple-500'
    },
    {
      title: 'Create Charge',
      description: 'Generate payment request for customers',
      icon: CreditCard,
      href: '/payments/charge',
      color: 'bg-green-500'
    }
  ]

  const employeeActions = [
    {
      title: 'Send Payment',
      description: 'Transfer LZAR to someone',
      icon: ArrowUpRight,
      href: '/payments/send',
      color: 'bg-blue-500'
    },
    {
      title: 'Request Payment',
      description: 'Ask someone to pay you',
      icon: ArrowDownLeft,
      href: '/payments/request',
      color: 'bg-green-500'
    },
    {
      title: 'Scan QR',
      description: 'Pay by scanning QR code',
      icon: QrCode,
      href: '/payments/scan',
      color: 'bg-purple-500'
    }
  ]

  const filteredTransactions = transactions.filter(transaction =>
    transaction.txType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.method.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded mb-4"></div>
            <div className="h-4 bg-slate-200 rounded mb-6"></div>
            <div className="grid grid-cols-1 gap-4 mb-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
        <BottomNavigation userRole={userRole} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={loadPaymentsData}>Retry</Button>
          </div>
        </div>
        <BottomNavigation userRole={userRole} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
          <p className="text-slate-600">
            {isBusinessOwner ? 'Manage employee payments and charges' : 'Send and receive LZAR payments'}
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Payment Actions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>
              {isBusinessOwner ? 'Business Actions' : 'Payment Actions'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(isBusinessOwner ? businessActions : employeeActions).map((action) => {
                const Icon = action.icon
                return (
                  <Button
                    key={action.title}
                    variant="outline"
                    className="w-full h-auto p-4 justify-start"
                    onClick={() => window.location.href = action.href}
                  >
                    <Icon className={`h-6 w-6 mr-3 ${action.color.replace('bg-', 'text-')}`} />
                    <div className="text-left">
                      <p className="font-medium text-slate-900">{action.title}</p>
                      <p className="text-sm text-slate-600">{action.description}</p>
                    </div>
                  </Button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredTransactions.slice(0, 10).map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center">
                    <div className={`p-2 rounded-full mr-3 ${
                      transaction.txType === 'TRANSFER' && transaction.value > 0
                        ? 'bg-green-100 text-green-600'
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {transaction.txType === 'TRANSFER' && transaction.value > 0 ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">
                        {transaction.txType}
                      </p>
                      <p className="text-sm text-slate-600">
                        {transaction.method} • {formatDate(transaction.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${
                      transaction.txType === 'TRANSFER' && transaction.value > 0
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}>
                      {transaction.txType === 'TRANSFER' && transaction.value > 0 ? '+' : '-'}
                      {formatCurrency(Math.abs(transaction.value))}
                    </p>
                    <p className={`text-sm ${
                      transaction.status === 'COMPLETE' ? 'text-green-600' : 'text-orange-600'
                    }`}>
                      {transaction.status}
                    </p>
                  </div>
                </div>
              ))}
              {filteredTransactions.length === 0 && (
                <p className="text-center text-slate-500 py-8">
                  {searchTerm ? 'No transactions found' : 'No transactions yet'}
                </p>
              )}
              {filteredTransactions.length > 10 && (
                <Button variant="ghost" className="w-full">
                  View all transactions
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <BottomNavigation userRole={userRole} />
    </div>
  )
} 