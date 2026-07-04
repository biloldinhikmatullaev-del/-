import React from 'react';
import { Sun, Moon, Heart, ShoppingBag, LogOut, User, PlusCircle, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Header({ 
  searchQuery, 
  setSearchQuery, 
  onOpenCart, 
  onOpenAuth, 
  onOpenSeller,
  activeTab,
  setActiveTab
}) {
  const { theme, toggleTheme, cart, wishlist, user, logoutUser } = useApp();

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalWishlistItems = wishlist.length;

  const handleSellClick = () => {
    if (!user) {
      onOpenAuth();
    } else {
      onOpenSeller();
    }
  };

  return (
    <header className="app-header">
      <div className="header-container container">
        <a 
          href="#" 
          className="brand-logo" 
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('explore');
            setSearchQuery('');
          }}
        >
          <span className="logo-accent">AE</span>THERIA
        </a>

        <div className="search-bar">
          <Search className="search-icon" size={18} />
          <input 
            type="text" 
            placeholder="Поиск девайсов..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="nav-actions">
          {/* Theme Toggle */}
          <button 
            className="action-btn theme-toggle" 
            onClick={toggleTheme} 
            title="Сменить тему"
          >
            {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {/* Wishlist Button */}
          <button 
            className={`action-btn wishlist-toggle ${activeTab === 'wishlist' ? 'active' : ''}`} 
            onClick={() => setActiveTab(prev => prev === 'wishlist' ? 'explore' : 'wishlist')}
            title="Избранное"
          >
            <Heart size={20} className={activeTab === 'wishlist' ? 'filled' : ''} />
            {totalWishlistItems > 0 && (
              <span className="badge badge-accent">{totalWishlistItems}</span>
            )}
          </button>

          {/* Cart Button */}
          <button 
            className="action-btn cart-toggle" 
            onClick={onOpenCart}
            title="Корзина"
          >
            <ShoppingBag size={20} />
            {totalCartItems > 0 && (
              <span className="badge badge-primary">{totalCartItems}</span>
            )}
          </button>

          {/* Sell Button */}
          <button 
            className="btn btn-primary sell-btn" 
            onClick={handleSellClick}
          >
            <PlusCircle size={16} />
            <span>Продать</span>
          </button>

          {/* Auth Area */}
          <div className="auth-area">
            {user ? (
              <div className="user-profile-chip">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="user-avatar" />
                ) : (
                  <div className="user-avatar-placeholder">
                    <User size={14} />
                  </div>
                )}
                <span className="user-name" title={user.email}>{user.displayName}</span>
                <button className="logout-btn" onClick={logoutUser} title="Выйти">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button className="btn btn-secondary login-btn" onClick={onOpenAuth}>
                Войти
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
