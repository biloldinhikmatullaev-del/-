import React, { useState, useMemo } from 'react';
import { SlidersHorizontal, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import ProductCard from './ProductCard';

export default function ProductGrid({ searchQuery, activeTab, setActiveTab, onOpenDetail }) {
  const { products, wishlist, user } = useApp();

  // --- Внутренние фильтры ---
  const [category, setCategory] = useState('all');
  const [maxPrice, setMaxPrice] = useState(2500);
  const [sortBy, setSortBy] = useState('popular');
  const [showMyListings, setShowMyListings] = useState(false);

  // --- Сброс фильтров ---
  const handleClearFilters = () => {
    setCategory('all');
    setMaxPrice(2500);
    setSortBy('popular');
    setShowMyListings(false);
  };

  // --- Вычисление отфильтрованных и отсортированных товаров ---
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. Вкладка "Избранное"
    if (activeTab === 'wishlist') {
      result = result.filter(prod => wishlist.includes(prod.id));
    }

    // 2. Поиск по названию/описанию
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(prod => 
        prod.title.toLowerCase().includes(query) || 
        prod.category.toLowerCase().includes(query) ||
        prod.description.toLowerCase().includes(query)
      );
    }

    // 3. Фильтр по категории (если не вкладка "Избранное" или активна "все")
    if (activeTab !== 'wishlist' && category !== 'all') {
      result = result.filter(prod => prod.category === category);
    }

    // 4. Фильтр по максимальной цене
    result = result.filter(prod => prod.price <= maxPrice);

    // 5. Фильтр "Мои лоты" (только для авторизованных)
    if (showMyListings && user) {
      result = result.filter(prod => prod.authorEmail === user.email);
    }

    // 6. Сортировка
    if (sortBy === 'popular') {
      // Имитируем популярность по рейтингу + отзывам
      result.sort((a, b) => (b.rating * b.reviews) - (a.rating * a.reviews));
    } else if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, wishlist, activeTab, category, maxPrice, sortBy, showMyListings, searchQuery, user]);

  const categoriesList = ['all', 'Smartphones', 'Laptops', 'TVs', 'Audio', 'Smart Home'];

  const categoryNameRu = (cat) => {
    switch (cat) {
      case 'all': return 'Все категории';
      case 'Smartphones': return 'Смартфоны';
      case 'Laptops': return 'Ноутбуки';
      case 'TVs': return 'Телевизоры';
      case 'Audio': return 'Аудио';
      case 'Smart Home': return 'Умный дом';
      default: return cat;
    }
  };

  return (
    <div className="shop-layout container">
      {/* Боковой фильтр */}
      <aside className="sidebar-filters">
        <div className="filter-section-header">
          <h3 className="filter-title">
            <SlidersHorizontal size={16} />
            Фильтры
          </h3>
          <button 
            className="clear-btn" 
            onClick={handleClearFilters}
            title="Сбросить все фильтры"
          >
            <RefreshCw size={14} />
          </button>
        </div>

        {/* Категории */}
        <div className="filter-group">
          <h4>Категории</h4>
          <div className="category-list">
            {categoriesList.map(cat => (
              <label key={cat} className="radio-label">
                <input 
                  type="radio" 
                  name="category" 
                  checked={category === cat}
                  onChange={() => {
                    setCategory(cat);
                    if (activeTab === 'wishlist') {
                      setActiveTab('explore'); // переключаем на каталог при выборе категории
                    }
                  }}
                />
                <span className="radio-custom"></span>
                <span className="label-text">{categoryNameRu(cat)}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Цена */}
        <div className="filter-group">
          <div className="price-label-row">
            <h4>Цена</h4>
            <span className="price-value">до ${maxPrice}</span>
          </div>
          <input 
            type="range" 
            min="50" 
            max="2500" 
            step="50"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="price-slider"
          />
        </div>

        {/* Сортировка */}
        <div className="filter-group">
          <h4>Сортировка</h4>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="popular">Популярные</option>
            <option value="price-low">Цена: от дешевых</option>
            <option value="price-high">Цена: от дорогих</option>
            <option value="rating">Высокий рейтинг</option>
          </select>
        </div>

        {/* Мои лоты (только если вошел в систему) */}
        {user && (
          <div className="filter-group border-top">
            <label className="checkbox-label">
              <input 
                type="checkbox" 
                checked={showMyListings}
                onChange={(e) => setShowMyListings(e.target.checked)}
              />
              <span className="checkbox-custom"></span>
              <span className="label-text">Только мои объявления</span>
            </label>
          </div>
        )}
      </aside>

      {/* Каталог */}
      <main className="catalog-area">
        <div className="catalog-header">
          <div className="catalog-tabs">
            <button 
              className={`tab-btn ${activeTab === 'explore' ? 'active' : ''}`}
              onClick={() => setActiveTab('explore')}
            >
              Каталог
            </button>
            <button 
              className={`tab-btn ${activeTab === 'wishlist' ? 'active' : ''}`}
              onClick={() => setActiveTab('wishlist')}
            >
              Избранное
              {wishlist.length > 0 && <span className="tab-count">{wishlist.length}</span>}
            </button>
          </div>
          <div className="results-counter">
            Найдено: <span>{filteredProducts.length}</span> товаров
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map(prod => (
              <ProductCard 
                key={prod.id} 
                product={prod} 
                onOpenDetail={onOpenDetail} 
              />
            ))}
          </div>
        ) : (
          <div className="empty-catalog">
            <h3>Ничего не найдено</h3>
            <p>Попробуйте изменить настройки фильтров или сбросить их.</p>
            <button className="btn btn-secondary" onClick={handleClearFilters}>
              Сбросить фильтры
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
