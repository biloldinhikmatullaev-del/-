import React, { useEffect, useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CartDrawer({ isOpen, onClose, onOpenCheckout, onOpenAuth }) {
  const { 
    cart, 
    removeFromCart, 
    updateCartQty, 
    activePromo, 
    applyPromoCode, 
    user 
  } = useApp();
  
  const [active, setActive] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');

  // Trigger CSS transition
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => setActive(true), 10);
      return () => clearTimeout(t);
    } else {
      setActive(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setActive(false);
    setTimeout(onClose, 300); // Wait for transition out
  };

  // Расчет стоимости
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  
  let discount = 0;
  if (activePromo) {
    if (activePromo.type === 'percent') {
      discount = (subtotal * activePromo.value) / 100;
    } else if (activePromo.type === 'fixed') {
      discount = activePromo.value;
    }
  }
  
  const total = Math.max(0, subtotal - discount);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError('');
    setPromoSuccess('');
    
    if (!promoInput.trim()) return;

    const res = applyPromoCode(promoInput, subtotal);
    if (res.success) {
      setPromoSuccess(res.message);
      setPromoInput('');
    } else {
      setPromoError(res.message);
    }
  };

  const handleCheckoutClick = () => {
    if (!user) {
      onOpenAuth();
    } else {
      handleClose();
      // Открываем модалку чекаута с небольшой задержкой после закрытия корзины
      setTimeout(onOpenCheckout, 350);
    }
  };

  return (
    <div 
      className={`cart-drawer-overlay ${active ? 'active' : ''}`}
      onClick={handleClose}
    >
      <div 
        className="cart-drawer" 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-drawer-header">
          <h3>
            <ShoppingBag size={18} />
            Корзина
          </h3>
          <button className="close-cart-btn" onClick={handleClose} title="Закрыть">
            <X size={20} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {cart.length === 0 ? (
            <div className="cart-empty-msg">
              <ShoppingBag size={48} className="empty-icon" />
              <p>Ваша корзина пуста</p>
              <button className="btn btn-secondary btn-sm" onClick={handleClose}>
                Вернуться к покупкам
              </button>
            </div>
          ) : (
            <div className="cart-items-container">
              {cart.map(item => (
                <div key={item.product.id} className="cart-item">
                  <img 
                    src={item.product.image} 
                    alt={item.product.title} 
                    className="cart-item-image" 
                  />
                  <div className="cart-item-info">
                    <h4 className="cart-item-title">{item.product.title}</h4>
                    <div className="cart-item-price">${item.product.price}</div>
                    
                    <div className="cart-item-bottom-row">
                      <div className="cart-item-qty">
                        <button 
                          className="qty-btn"
                          onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                        >
                          -
                        </button>
                        <input 
                          type="number" 
                          className="qty-input" 
                          value={item.quantity}
                          min="1"
                          onChange={(e) => updateCartQty(item.product.id, parseInt(e.target.value) || 1)}
                        />
                        <button 
                          className="qty-btn"
                          onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      
                      <button 
                        className="cart-item-remove"
                        onClick={() => removeFromCart(item.product.id)}
                        title="Удалить"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-drawer-footer">
            {/* Итоги */}
            <div className="cart-summary-row">
              <span>Сумма:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            {/* Промокоды */}
            <form className="promo-code-box" onSubmit={handleApplyPromo}>
              <input 
                type="text" 
                placeholder="Промокод (CYBER20, NEON50)" 
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                className="promo-input"
              />
              <button type="submit" className="btn btn-secondary btn-sm promo-btn">
                Применить
              </button>
            </form>
            
            {promoError && <div className="promo-msg error">{promoError}</div>}
            {promoSuccess && <div className="promo-msg success">{promoSuccess}</div>}

            {activePromo && (
              <div className="cart-summary-row promo-discount">
                <span>Скидка ({activePromo.code}):</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}

            <div className="cart-summary-row total">
              <span>Итого к оплате:</span>
              <span className="total-price">${total.toFixed(2)}</span>
            </div>

            <button 
              className="btn btn-accent btn-block proceed-btn"
              onClick={handleCheckoutClick}
            >
              Оформить заказ
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
