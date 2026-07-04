import React, { useState, useEffect } from 'react';
import { X, CreditCard, Truck, Check, Loader2, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CheckoutModal({ isOpen, onClose }) {
  const { cart, clearCart, activePromo, user } = useApp();
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(1); // 1: Shipping, 2: Payment, 3: Processing, 4: Success
  
  // Данные доставки
  const [fullName, setFullName] = useState(user ? user.displayName : '');
  const [address, setAddress] = useState('');
  const [shippingMethod, setShippingMethod] = useState('standard');
  
  // Данные карты
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState(user ? user.displayName.toUpperCase() : '');

  // Процессинг
  const [processingMsg, setProcessingMsg] = useState('Подключение к платежному шлюзу...');
  const [orderId, setOrderId] = useState('');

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
    setStep(1);
    setAddress('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setTimeout(onClose, 300);
  };

  // Стоимость
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shippingCost = shippingMethod === 'express' ? 15 : 0;
  let discount = 0;
  if (activePromo) {
    if (activePromo.type === 'percent') {
      discount = (subtotal * activePromo.value) / 100;
    } else if (activePromo.type === 'fixed') {
      discount = activePromo.value;
    }
  }
  const total = Math.max(0, subtotal - discount + shippingCost);

  // Валидация доставки -> переход на оплату
  const handleGoToPayment = (e) => {
    e.preventDefault();
    if (!fullName || !address) return;
    setStep(2);
  };

  // Имитация оплаты
  const handlePay = async (e) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvv || !cardName) return;

    setStep(3);
    setProcessingMsg('Подключение к защищенному шлюзу Aetheria Pay...');

    // Тайминги процессинга
    const p1 = setTimeout(() => {
      setProcessingMsg('Авторизация транзакции банком-эмитентом...');
    }, 1000);

    const p2 = setTimeout(async () => {
      setProcessingMsg('Сохранение деталей заказа в базе данных...');
      
      const simulatedOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderId(simulatedOrderId);

      // Запись заказа (пытаемся отправить на серверную функцию Netlify)
      try {
        await fetch('/.netlify/functions/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: simulatedOrderId,
            userId: user ? user.uid : 'guest',
            userEmail: user ? user.email : 'guest@cybernet.net',
            fullName,
            address,
            shippingMethod,
            items: cart.map(item => ({ id: item.product.id, title: item.product.title, price: item.product.price, qty: item.quantity })),
            subtotal,
            discount,
            shippingCost,
            total
          })
        });
      } catch (err) {
        console.warn("Saving order offline fallback.");
      }

    }, 2000);

    const p3 = setTimeout(() => {
      // Очищаем корзину и переходим на экран успеха
      clearCart();
      setStep(4);
    }, 3200);

    return () => {
      clearTimeout(p1);
      clearTimeout(p2);
      clearTimeout(p3);
    };
  };

  return (
    <div 
      className={`checkout-modal-overlay modal-overlay ${active ? 'active' : ''}`}
      onClick={step === 3 || step === 4 ? undefined : handleClose}
    >
      <div 
        className="checkout-modal modal" 
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '580px', width: '100%' }}
      >
        {/* Скрываем крестик во время оплаты */}
        {step !== 3 && (
          <button className="close-btn" onClick={handleClose} title="Закрыть">
            <X size={20} />
          </button>
        )}

        {/* 1. Индикатор шагов */}
        {step !== 3 && step !== 4 && (
          <div className="checkout-steps">
            <div className={`checkout-step ${step >= 1 ? 'active' : ''}`}>
              <div className="step-num">1</div>
              <span>Доставка</span>
            </div>
            <div className="step-divider"></div>
            <div className={`checkout-step ${step >= 2 ? 'active' : ''}`}>
              <div className="step-num">2</div>
              <span>Оплата</span>
            </div>
          </div>
        )}

        {/* ШАГ 1: Адрес и доставка */}
        {step === 1 && (
          <div id="checkout-pane-1">
            <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Truck size={22} style={{ color: 'var(--color-primary)' }} />
              Адрес доставки
            </h2>
            
            <form onSubmit={handleGoToPayment}>
              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label>ФИО Получателя</label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Имя Фамилия"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label>Адрес доставки (Город, Улица, Дом, Кв)</label>
                <input 
                  type="text" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="г. Москва, ул. Тверская, д. 12, кв. 42"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label>Способ доставки</label>
                <div className="shipping-options" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label className="radio-label">
                    <input 
                      type="radio" 
                      name="shipping" 
                      checked={shippingMethod === 'standard'}
                      onChange={() => setShippingMethod('standard')}
                    />
                    <span className="radio-custom"></span>
                    <span className="label-text">Стандартная доставка (Бесплатно, 3-5 дней)</span>
                  </label>
                  <label className="radio-label">
                    <input 
                      type="radio" 
                      name="shipping" 
                      checked={shippingMethod === 'express'}
                      onChange={() => setShippingMethod('express')}
                    />
                    <span className="radio-custom"></span>
                    <span className="label-text">Экспресс-доставка (+$15, 1-2 дня)</span>
                  </label>
                </div>
              </div>

              {/* Итог */}
              <div className="checkout-summary-mini" style={{ padding: '12px', background: 'var(--bg-input)', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>Сумма товаров:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: 'var(--color-primary)' }}>
                    <span>Скидка:</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>Доставка:</span>
                  <span>{shippingCost > 0 ? `$${shippingCost}` : 'Бесплатно'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', borderTop: '1px solid var(--border-color)', paddingTop: '6px', fontSize: '15px' }}>
                  <span>Итого к оплате:</span>
                  <span style={{ color: 'var(--color-primary)' }}>${total.toFixed(2)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={handleClose}>
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Перейти к оплате
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ШАГ 2: Ввод карты */}
        {step === 2 && (
          <div id="checkout-pane-2">
            <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <CreditCard size={22} style={{ color: 'var(--color-accent)' }} />
              Детали платежа
            </h2>

            <form onSubmit={handlePay}>
              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label>Имя на карте</label>
                <input 
                  type="text" 
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value.toUpperCase())}
                  placeholder="ANAKIN SKYWALKER"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '14px' }}>
                <label>Номер банковской карты</label>
                <input 
                  type="text" 
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g,'').substring(0,16))}
                  placeholder="4000 1234 5678 9010"
                  required
                />
              </div>

              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div className="form-group">
                  <label>Срок действия</label>
                  <input 
                    type="text" 
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value.substring(0,5))}
                    placeholder="MM/YY"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>CVC / CVV</label>
                  <input 
                    type="password" 
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g,'').substring(0,3))}
                    placeholder="123"
                    required
                  />
                </div>
              </div>

              {/* Итог */}
              <div className="checkout-summary-mini" style={{ padding: '12px', background: 'var(--bg-input)', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                  <span>Сумма списания:</span>
                  <span style={{ color: 'var(--color-accent)' }}>${total.toFixed(2)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                  Назад
                </button>
                <button type="submit" className="btn btn-accent" style={{ gap: '6px' }}>
                  <Check size={16} />
                  Оплатить ${total.toFixed(2)}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ШАГ 3: Загрузка/Платеж обрабатывается */}
        {step === 3 && (
          <div id="checkout-pane-processing" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <Loader2 size={48} className="animate-spin" style={{ color: 'var(--color-primary)', display: 'inline-block', marginBottom: '20px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '10px' }}>Платеж обрабатывается</h3>
            <p style={{ color: 'var(--text-secondary)' }}>{processingMsg}</p>
          </div>
        )}

        {/* ШАГ 4: Успех! */}
        {step === 4 && (
          <div id="checkout-pane-3" style={{ textAlign: 'center', padding: '30px 10px' }}>
            <div className="success-icon-wrap" style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', border: '2px solid var(--color-success)', color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Check size={32} />
            </div>
            
            <h2 style={{ marginBottom: '10px' }}>Заказ успешно оформлен!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Ваша транзакция успешно подтверждена.
            </p>

            <div className="receipt-box" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', textAlign: 'left', marginBottom: '24px', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', fontWeight: 'bold' }}>
                <span>ID Заказа:</span>
                <span style={{ color: 'var(--color-primary)' }}>{orderId}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Получатель:</span>
                <span>{fullName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Адрес доставки:</span>
                <span style={{ maxWidth: '280px', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={address}>{address}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Способ доставки:</span>
                <span>{shippingMethod === 'express' ? 'Экспресс (1-2 дня)' : 'Стандарт (3-5 дней)'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', borderTop: '1px dotted var(--border-color)', paddingTop: '8px', fontWeight: 'bold', fontSize: '15px' }}>
                <span>Итого списано:</span>
                <span style={{ color: 'var(--color-success)' }}>${total.toFixed(2)}</span>
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleClose} style={{ width: '100%' }}>
              Отлично, продолжить шопинг
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
