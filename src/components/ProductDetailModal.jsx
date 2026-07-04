import React, { useEffect, useState } from 'react';
import { X, Heart, Star, ShoppingCart, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProductDetailModal({ product, onClose }) {
  const { wishlist, addToCart, toggleWishlist } = useApp();
  const [active, setActive] = useState(false);

  // Trigger CSS transition
  useEffect(() => {
    if (product) {
      const t = setTimeout(() => setActive(true), 10);
      return () => clearTimeout(t);
    } else {
      setActive(false);
    }
  }, [product]);

  if (!product) return null;

  const isWishlisted = wishlist.includes(product.id);

  const handleClose = () => {
    setActive(false);
    setTimeout(onClose, 300); // Wait for transition out
  };

  const handleAddToCart = () => {
    addToCart(product);
  };

  return (
    <div 
      className={`detail-modal-overlay modal-overlay ${active ? 'active' : ''}`}
      onClick={handleClose}
    >
      <div 
        className="detail-modal modal" 
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close-btn" onClick={handleClose} title="Закрыть">
          <X size={20} />
        </button>

        <div className="detail-modal-grid">
          {/* Левая часть - Фото */}
          <div className="modal-left">
            <div className="detail-image-container">
              <img src={product.image} alt={product.title} />
              <span className="detail-category-badge">{product.category}</span>
            </div>
          </div>

          {/* Правая часть - Информация */}
          <div className="modal-right">
            <span className="modal-category">{product.category}</span>
            <h2 className="modal-title">{product.title}</h2>
            
            <div className="modal-rating-row">
              <div className="modal-rating">
                <Star size={16} className="star-icon" />
                <span>{product.rating}</span>
              </div>
              <span className="modal-reviews-count">({product.reviews} отзывов)</span>
            </div>

            <div className="modal-price">${product.price}</div>

            <p className="modal-description">{product.description}</p>

            {/* Спецификации */}
            <div className="detail-specs-box">
              <div className="spec-item">
                <span className="spec-label">Характеристика:</span>
                <span className="spec-val">{product.format}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Параметры:</span>
                <span className="spec-val">{product.size}</span>
              </div>
            </div>

            {/* Продавец */}
            <div className="detail-seller-info">
              <div className="seller-avatar">
                {product.author.substring(0, 2).toUpperCase()}
              </div>
              <div className="seller-text">
                <div className="seller-name">Продавец: {product.author}</div>
                <div className="seller-email">{product.authorEmail}</div>
              </div>
            </div>

            {/* Защита покупателя */}
            <div className="secure-badge-box">
              <ShieldCheck size={16} className="secure-icon" />
              <span>Официальная гарантия и безопасная сделка Aetheria</span>
            </div>

            {/* Кнопки действий */}
            <div className="detail-actions">
              <button 
                className="btn btn-primary detail-add-btn"
                onClick={handleAddToCart}
              >
                <ShoppingCart size={18} />
                Добавить в корзину
              </button>
              
              <button 
                className={`btn btn-secondary detail-wish-btn ${isWishlisted ? 'wishlisted' : ''}`}
                onClick={() => toggleWishlist(product.id)}
                title={isWishlisted ? "Удалить из избранного" : "В избранное"}
              >
                <Heart size={18} className={isWishlisted ? 'filled' : ''} />
                <span>{isWishlisted ? 'В избранном' : 'В избранное'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
