import React, { useState } from 'react';
import Header from './components/Header';
import ProductGrid from './components/ProductGrid';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import SellerModal from './components/SellerModal';
import CheckoutModal from './components/CheckoutModal';
import { useApp } from './context/AppContext';
import { Heart, Compass, ShieldAlert, Check } from 'lucide-react';

function AppContent() {
  const { loading } = useApp();
  
  // --- Состояния фильтрации и навигации ---
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('explore'); // 'explore' или 'wishlist'

  // --- Состояния модальных окон ---
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSellerOpen, setIsSellerOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);

  if (loading) {
    return (
      <div className="app-loading-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <div className="spinner" style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '16px' }}></div>
        <p style={{ fontFamily: 'var(--font-display)', fontWeight: '500', letterSpacing: '0.05em' }}>ЗАГРУЗКА AETHERIA...</p>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="app-wrapper">
      {/* Шапка */}
      <Header 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenSeller={() => setIsSellerOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Промо-баннер (Герой-секция) */}
      <section className="hero-banner" style={{ padding: '60px 0 20px 0', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '800px' }}>
          <div className="hero-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '20px', background: 'var(--glass-bg)', border: '1px solid var(--border-color)', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-primary)', marginBottom: '16px' }}>
            <Compass size={12} />
            Летняя Кибер-Распродажа
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '10px', lineHeight: '1.2' }}>
            Девайсы Будущего на <span style={{ color: 'transparent', WebkitBackgroundClip: 'text', backgroundImage: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))' }}>Aetheria Store</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', maxWidth: '600px', margin: '0 auto 16px auto', lineHeight: '1.6' }}>
            Премиальные смартфоны, ноутбуки и системы «умного дома» с интеграцией Netlify Serverless и Firebase. Используйте промокод <code style={{ color: 'var(--color-accent)', fontWeight: 'bold' }}>CYBER20</code> для скидки 20% или <code style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>NEON50</code> для скидки 50% на заказы от $500!
          </p>
        </div>
      </section>

      {/* Каталог товаров */}
      <ProductGrid 
        searchQuery={searchQuery}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDetail={setDetailProduct}
      />

      {/* Подвал */}
      <footer className="main-footer" style={{ borderTop: '1px solid var(--border-color)', background: 'var(--bg-secondary)', padding: '40px 0 20px 0', marginTop: '60px' }}>
        <div className="container footer-grid" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '30px', marginBottom: '30px' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '12px', fontSize: '18px' }}>
              <span style={{ color: 'var(--color-primary)' }}>AE</span>THERIA STORE
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6', maxWidth: '300px' }}>
              Инновационная основа для маркетплейса с адаптивным дизайном, бессерверной архитектурой и базой данных реального времени.
            </p>
          </div>
          <div>
            <h4 style={{ marginBottom: '12px', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Стек технологий</h4>
            <ul style={{ color: 'var(--text-secondary)', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>React 18 & Vite</li>
              <li>Node.js (Serverless API)</li>
              <li>Firebase DB & Auth</li>
              <li>Netlify Serverless</li>
            </ul>
          </div>
          <div>
            <h4 style={{ marginBottom: '12px', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Помощь и контакты</h4>
            <ul style={{ color: 'var(--text-secondary)', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li>Документация API</li>
              <li>Политика конфиденциальности</li>
              <li>Поддержка: support@aetheria.io</li>
            </ul>
          </div>
        </div>
        <div className="container" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
          © 2026 Aetheria Store. Создано для демонстрации высокопроизводительных веб-приложений. Все права защищены.
        </div>
      </footer>

      {/* Модалки и Боковые панели */}
      <CartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      <ProductDetailModal 
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
      />

      <AuthModal 
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <SellerModal 
        isOpen={isSellerOpen}
        onClose={() => setIsSellerOpen(false)}
      />

      <CheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </div>
  );
}

// Экспортируем компонент, обернутый в провайдер состояния
import { AppProvider } from './context/AppContext';
export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
