import React from 'react';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProductCard({ product, onOpenDetail }) {
  const { wishlist, addToCart, toggleWishlist } = useApp();
  const isWishlisted = wishlist.includes(product.id);

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleAddToCartClick = (e) => {
    e.stopPropagation();
    addToCart(product);
  };

  return (
    <div className="product-card" onClick={() => onOpenDetail(product)}>
      <div className="card-image-wrap">
        <img src={product.image} alt={product.title} loading="lazy" />
        <span className="card-badge">{product.category}</span>
        <button 
          className={`card-wishlist-btn ${isWishlisted ? 'active' : ''}`}
          onClick={handleWishlistClick}
          title={isWishlisted ? "Удалить из избранного" : "Добавить в избранное"}
        >
          <Heart size={16} className={isWishlisted ? 'filled' : ''} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-rating">
          <Star size={14} className="star-icon" />
          <span>{product.rating} ({product.reviews})</span>
        </div>
        <h3 className="card-title">{product.title}</h3>
        <div className="card-author">
          Продавец: <span>{product.author}</span>
        </div>
      </div>

      <div className="card-footer">
        <div className="card-price">${product.price}</div>
        <button 
          className="btn btn-primary btn-sm add-cart-btn"
          onClick={handleAddToCartClick}
        >
          <ShoppingCart size={14} />
          Купить
        </button>
      </div>
    </div>
  );
}
