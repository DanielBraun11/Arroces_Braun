import { createBrowserRouter } from 'react-router-dom'
import { Home } from '../pages/public/Home'
import { OrderFlow } from '../pages/public/OrderFlow'
import { PrivacyPolicy } from '../pages/public/PrivacyPolicy'
import { NotFound } from '../pages/public/NotFound'
import { Login } from '../pages/admin/Login'
import { ResetPassword } from '../pages/admin/ResetPassword'
import { AdminDashboard } from '../pages/admin/AdminDashboard'
import { RequireAdmin } from '../domains/auth/components/RequireAdmin'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/pedido',
    element: <OrderFlow />,
  },
  {
    path: '/privacidad',
    element: <PrivacyPolicy />,
  },
  {
    path: '/auth',
    element: <Login />,
  },
  {
    path: '/reset-password',
    element: <ResetPassword />,
  },
  {
    path: '/admin',
    element: (
      <RequireAdmin>
        <AdminDashboard />
      </RequireAdmin>
    ),
  },
  {
    path: '*',
    element: <NotFound />,
  },
])
