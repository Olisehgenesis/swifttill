'use client'

import { useState, useEffect } from 'react'
import { 
  Users, 
  Plus, 
  Search, 
  Mail,
  UserPlus,
  UserMinus,
  DollarSign,
  MoreVertical
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/Card'
import { Button } from '@/app/components/ui/Button'
import { Input } from '@/app/components/ui/Input'
import { BottomNavigation } from '@/app/components/layout/BottomNavigation'
import { apiRequest, formatCurrency } from '@/app/lib/utils'

interface Employee {
  id: string
  firstName: string
  lastName: string
  email: string
  role: string
  paymentIdentifier?: string
  publicKey?: string
}

interface StaffStats {
  totalEmployees: number
  activeEmployees: number
  totalPayroll: number
}

export default function StaffPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [stats, setStats] = useState<StaffStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    totalPayroll: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [showAddEmployee, setShowAddEmployee] = useState(false)
  const [newEmployeeEmail, setNewEmployeeEmail] = useState('')
  const [addingEmployee, setAddingEmployee] = useState(false)

  useEffect(() => {
    loadStaffData()
  }, [])

  const loadStaffData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Load current user to get business ID
      const userData = await apiRequest('/users/current')
      const businessId = userData.user.id
      
      // Load staff list
      const staffData = await apiRequest(`/staff/${businessId}`)
      setEmployees(staffData || [])
      
      // Calculate stats
      setStats({
        totalEmployees: staffData?.length || 0,
        activeEmployees: staffData?.length || 0,
        totalPayroll: 0 // This would be calculated from recent payments
      })
    } catch (error) {
      console.error('Error loading staff data:', error)
      setError('Failed to load staff data')
    } finally {
      setLoading(false)
    }
  }

  const addEmployee = async () => {
    if (!newEmployeeEmail.trim()) return
    
    try {
      setAddingEmployee(true)
      
      // Get current user ID for business
      const userData = await apiRequest('/users/current')
      const businessId = userData.user.id
      
      // Add employee using staff endpoint
      await apiRequest(`/staff/${businessId}`, {
        method: 'POST',
        body: JSON.stringify({
          input: newEmployeeEmail
        })
      })
      
      // Reload staff data
      await loadStaffData()
      setNewEmployeeEmail('')
      setShowAddEmployee(false)
    } catch (error) {
      console.error('Error adding employee:', error)
      setError('Failed to add employee')
    } finally {
      setAddingEmployee(false)
    }
  }

  const removeEmployee = async (employeeId: string) => {
    try {
      // Get current user ID for business
      const userData = await apiRequest('/users/current')
      const businessId = userData.user.id
      
      // Remove employee
      await apiRequest(`/staff/${businessId}/${employeeId}`, {
        method: 'DELETE'
      })
      
      // Reload staff data
      await loadStaffData()
    } catch (error) {
      console.error('Error removing employee:', error)
      setError('Failed to remove employee')
    }
  }

  const payEmployee = async (employeeId: string) => {
    try {
      // Navigate to single payment page with employee pre-selected
      window.location.href = `/payments/single?employee=${employeeId}`
    } catch (error) {
      console.error('Error navigating to payment:', error)
    }
  }

  const filteredEmployees = employees.filter(employee =>
    employee.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <div className="container mx-auto px-4 py-6">
          <div className="animate-pulse">
            <div className="h-8 bg-slate-200 rounded mb-4"></div>
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-slate-200 rounded"></div>
              ))}
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-200 rounded"></div>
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
            <Button onClick={loadStaffData}>Retry</Button>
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
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Staff Management</h1>
          <p className="text-slate-600">Manage your employees and payroll</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-slate-600">Total Staff</p>
                <p className="text-2xl font-bold text-slate-900">{stats.totalEmployees}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-slate-600">Active</p>
                <p className="text-2xl font-bold text-slate-900">{stats.activeEmployees}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-slate-600">This Month</p>
                <p className="text-2xl font-bold text-slate-900">{formatCurrency(stats.totalPayroll)}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Add */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            onClick={() => setShowAddEmployee(true)}
            className="flex items-center"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </div>

        {/* Add Employee Modal */}
        {showAddEmployee && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Add Employee</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  label="Employee Email or Payment Identifier"
                  placeholder="Enter email or payment identifier"
                  value={newEmployeeEmail}
                  onChange={(e) => setNewEmployeeEmail(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button
                    onClick={addEmployee}
                    loading={addingEmployee}
                    className="flex-1"
                  >
                    Add Employee
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowAddEmployee(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Staff List */}
        <Card>
          <CardHeader>
            <CardTitle>Employees ({filteredEmployees.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredEmployees.map((employee) => (
                <div
                  key={employee.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center mr-3">
                      <span className="text-sm font-medium text-slate-600">
                        {employee.firstName?.[0]}{employee.lastName?.[0]}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">
                        {employee.firstName} {employee.lastName}
                      </p>
                      <p className="text-sm text-slate-600">{employee.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => payEmployee(employee.id)}
                    >
                      <DollarSign className="h-4 w-4 mr-1" />
                      Pay
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeEmployee(employee.id)}
                    >
                      <UserMinus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {filteredEmployees.length === 0 && (
                <p className="text-center text-slate-500 py-8">
                  {searchTerm ? 'No employees found' : 'No employees yet'}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <BottomNavigation userRole="ADMIN" />
    </div>
  )
} 