'use client'

import { useState, useEffect } from 'react'
import { 
  QrCode, 
  Copy, 
  ArrowUpRight, 
  ArrowDownLeft,
  Share2,
  Download
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { BottomNavigation } from '@/app/components/layout/BottomNavigation'
import { apiRequest, formatCurrency, formatDate, generatePaymentQR } from '@/app/lib/utils'
import QRCode from 'qrcode.react'

interface WalletBalance {
  tokens: Array<{
    name: string
    balance: string
  }>
}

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
  paymentIdentifier: string
  publicKey: string
}

export default function WalletPage() {
  const [balance, setBalance] = useState<number>(0)
  const [user, setUser] = useState<User | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [showQR, setShowQR] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadWalletData()
  }, [])

  const loadWalletData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Load current user data
      const userData = await apiRequest('/users/current')
      setUser(userData.user)
      
      // Load balance
      const balanceData = await apiRequest('/float')
      const lzarBalance = balanceData.tokens?.find((t: any) => t.name === 'LZAR')?.balance || '0'
      setBalance(parseFloat(lzarBalance))
      
      // Load transactions for current user
      const transactionsData = await apiRequest('/transactions')
      setTransactions(transactionsData.transactions || [])
    } catch (error) {
      console.error('Error loading wallet data:', error)
      setError('Failed to load wallet data')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const sharePaymentLink = async () => {
    if (!user?.paymentIdentifier) return
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Pay me with SwiftTill',
          text: `Send me LZAR using my payment identifier: ${user.paymentIdentifier}`,
          url: `swifttill://pay/${user.paymentIdentifier}`
        })
      } catch (error) {
        console.error('Error sharing:', error)
      }
    } else {
      // Fallback to copying
      copyToClipboard(`swifttill://pay/${user.paymentIdentifier}`)
    }
  }

  const downloadQR = () => {
    const canvas = document.querySelector('canvas') as HTMLCanvasElement
    if (canvas) {
      const link = document.createElement('a')
      link.download = 'payment-qr.png'
      link.href = canvas.toDataURL()
      link.click()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="animate-pulse">
            <div className="h-32 bg-slate-200 rounded mb-4"></div>
            <div className="h-48 bg-slate-200 rounded mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
        <BottomNavigation userRole="EMPLOYEE" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={loadWalletData}>Retry</Button>
          </div>
        </div>
        <BottomNavigation userRole="EMPLOYEE" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center py-8">
            <p className="text-slate-600 mb-4">User data not available</p>
            <Button onClick={loadWalletData}>Retry</Button>
          </div>
        </div>
        <BottomNavigation userRole="EMPLOYEE" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Wallet</h1>
          <p className="text-slate-600">Your LZAR balance and payment info</p>
        </div>

        {/* Balance Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm text-slate-600 mb-2">Available Balance</p>
              <p className="text-4xl font-bold text-slate-900 mb-4">
                {formatCurrency(balance)}
              </p>
              <div className="flex justify-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowQR(!showQR)}
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  {showQR ? 'Hide QR' : 'Show QR'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={sharePaymentLink}
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* QR Code */}
        {showQR && user && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Payment QR Code</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="inline-block p-4 bg-white rounded-lg border">
                  <QRCode
                    value={generatePaymentQR(user.paymentIdentifier)}
                    size={200}
                    level="M"
                    includeMargin={true}
                  />
                </div>
                <div className="mt-4">
                  <p className="text-sm text-slate-600 mb-2">Payment Identifier</p>
                  <div className="flex items-center justify-center space-x-2">
                    <code className="px-3 py-1 bg-slate-100 rounded text-sm font-mono">
                      {user.paymentIdentifier}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(user.paymentIdentifier)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={downloadQR}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download QR
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="h-16 flex-col justify-center"
                onClick={() => window.location.href = '/payments/send'}
              >
                <ArrowUpRight className="h-6 w-6 mb-2 text-blue-500" />
                <span className="text-sm font-medium">Send Payment</span>
              </Button>
              <Button
                variant="outline"
                className="h-16 flex-col justify-center"
                onClick={() => window.location.href = '/payments/request'}
              >
                <ArrowDownLeft className="h-6 w-6 mb-2 text-green-500" />
                <span className="text-sm font-medium">Request Payment</span>
              </Button>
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
              {transactions.slice(0, 5).map((transaction) => (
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
                        {formatDate(transaction.createdAt)}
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
              {transactions.length === 0 && (
                <p className="text-center text-slate-500 py-8">
                  No transactions yet
                </p>
              )}
              {transactions.length > 5 && (
                <Button variant="ghost" className="w-full">
                  View all transactions
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <BottomNavigation userRole="EMPLOYEE" />
    </div>
  )
} 