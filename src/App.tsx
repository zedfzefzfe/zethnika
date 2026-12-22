import { lazy, Suspense, useState, useCallback, useEffect, useRef } from 'react';
import type { ComponentType } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { siteConfig } from './config';
import type { Product } from './config';
import Navigation from './sections/Navigation';
import Footer from './sections/Footer';

// Chaque page se charge seulement quand on l'ouvre
const HomePage = lazy(() => import('./pages/Home'));
const CollectionPage = lazy(() => import('./pages/Collection'));
const DecorationsPage = lazy(() => import('./pages/DecorationsCollection'));
const AirDiffuserPage = lazy(() => import('./pages/AirDiffuserCollection'));
const LazyReservation = lazy(() => import('./pages/Reservation'));

// La page de l'atelier est déjà écrite dans le HTML au build (vite.config.ts) : son code est
// chargé d'abord (main.tsx), puis React s'attache à la page affichée sans la redessiner.
let LoadedReservation: ComponentType | null = null;
// eslint-disable-next-line react-refresh/only-export-components
export const loadReservation = async () => {
  LoadedReservation = (await import('./pages/Reservation')).default;
};
const ReservationPage = () => (LoadedReservation ? <LoadedReservation /> : <LazyReservation />);
const Checkout = lazy(() => import('./sections/Checkout'));

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

// Meta Pixel: the base code in index.html counts the first page view; this counts the
// next ones, since the site changes page without reloading.
function PixelPageView() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
    if (typeof fbq === 'function') fbq('track', 'PageView');
  }, [pathname]);
  return null;
}

export function AppContent() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutUsed, setCheckoutUsed] = useState(false);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const handleAddToCart = useCallback((product: Product) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      if (existingItem) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prevItems,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.image,
        },
      ];
    });
  }, []);

  const handleRemoveFromCart = useCallback((id: number) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
  }, []);

  const handleUpdateQuantity = useCallback((id: number, quantity: number) => {
    if (quantity === 0) {
      setCartItems((prevItems) => prevItems.filter((item) => item.id !== id));
    } else {
      setCartItems((prevItems) =>
        prevItems.map((item) =>
          item.id === id ? { ...item, quantity } : item
        )
      );
    }
  }, []);

  return (
    <>
      <PixelPageView />
      <div className="min-h-screen bg-white" lang={siteConfig.language || undefined}>
        <Navigation
          cartItems={cartItems}
          onRemoveFromCart={handleRemoveFromCart}
          onUpdateQuantity={handleUpdateQuantity}
          isCheckoutOpen={isCheckoutOpen}
          onCheckout={() => {
            setCheckoutUsed(true);
            setIsCheckoutOpen(true);
          }}
        />
        {checkoutUsed && (
          <Suspense fallback={null}>
            <Checkout
              isOpen={isCheckoutOpen}
              onClose={() => setIsCheckoutOpen(false)}
              onClearCart={clearCart}
              cartItems={cartItems}
              totalPrice={cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)}
            />
          </Suspense>
        )}

        <Suspense fallback={<div className="min-h-screen" />}>
        <Routes>
          <Route
            path="/"
            element={
              <main>
                <HomePage onAddToCart={handleAddToCart} />
              </main>
            }
          />
          <Route
            path="/collection"
            element={
              <main>
                <CollectionPage onAddToCart={handleAddToCart} />
              </main>
            }
          />
          <Route
            path="/decorations"
            element={
              <main>
                <DecorationsPage onAddToCart={handleAddToCart} />
              </main>
            }
          />
          <Route
            path="/air-diffusers"
            element={
              <main>
                <AirDiffuserPage onAddToCart={handleAddToCart} />
              </main>
            }
          />
          <Route
            path="/atelier-bouquet"
            element={
              <main>
                <ReservationPage />
              </main>
            }
          />
          <Route
            path="/reservation"
            element={
              <main>
                <ReservationPage />
              </main>
            }
          />
        </Routes>
        </Suspense>

        <Footer />
      </div>
    </>
  );
}

const App = () => (
  <BrowserRouter>
    <AppContent />
  </BrowserRouter>
);

export default App;
