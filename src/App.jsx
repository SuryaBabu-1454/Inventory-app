import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AnimatePresence, motion as Motion, useReducedMotion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell.jsx'
import { ROUTES } from './constants/routes.js'
import { Loader } from './components/ui/Loader.jsx'

const HomeScreen = lazy(() =>
  import('./screens/HomeScreen.jsx').then((module) => ({ default: module.HomeScreen })),
)
const AddProductScreen = lazy(() =>
  import('./screens/AddProductScreen.jsx').then((module) => ({
    default: module.AddProductScreen,
  })),
)
const ProductsScreen = lazy(() =>
  import('./screens/ProductsScreen.jsx').then((module) => ({
    default: module.ProductsScreen,
  })),
)
const ScanScreen = lazy(() =>
  import('./screens/ScanScreen.jsx').then((module) => ({ default: module.ScanScreen })),
)
const CartScreen = lazy(() =>
  import('./screens/CartScreen.jsx').then((module) => ({ default: module.CartScreen })),
)
const OrdersScreen = lazy(() =>
  import('./screens/OrdersScreen.jsx').then((module) => ({ default: module.OrdersScreen })),
)

function App() {
  const location = useLocation()
  const reducedMotion = useReducedMotion()

  return (
    <AppShell>
      <Suspense fallback={<Loader label="Loading screen..." />}>
        <AnimatePresence mode="wait">
          <Motion.div
            key={location.pathname}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
            exit={reducedMotion ? {} : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <Routes location={location}>
              <Route path={ROUTES.home} element={<HomeScreen />} />
              <Route path={ROUTES.addProduct} element={<AddProductScreen />} />
              <Route path={ROUTES.products} element={<ProductsScreen />} />
              <Route path={ROUTES.scan} element={<ScanScreen />} />
              <Route path={ROUTES.cart} element={<CartScreen />} />
              <Route path={ROUTES.orders} element={<OrdersScreen />} />
              <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
            </Routes>
          </Motion.div>
        </AnimatePresence>
      </Suspense>
    </AppShell>
  )
}

export default App
