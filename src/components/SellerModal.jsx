import React, { useState, useEffect } from 'react';
import { X, PlusCircle, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ELECTRONICS_CATEGORIES } from '../services/mockProducts';

const DEFAULT_CATEGORY_IMAGES = {
  "Smartphones": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop",
  "Laptops": "https://images.unsplash.com/photo-1496181130204-755241524eab?q=80&w=600&auto=format&fit=crop",
  "TVs": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?q=80&w=600&auto=format&fit=crop",
  "Audio": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop",
  "Smart Home": "https://images.unsplash.com/photo-1546054454-aa26e2b734c7?q=80&w=600&auto=format&fit=crop"
};

const DEFAULT_SPECS = {
  "Smartphones": { format: "OS: Android / iOS", size: "RAM: 8/12 GB, Storage: 256GB" },
  "Laptops": { format: "CPU: Intel Core i7 / Apple M3", size: "SSD: 512GB / 1TB, RAM: 16GB" },
  "TVs": { format: "Resolution: 4K Ultra HD", size: "Screen Size: 55 inches" },
  "Audio": { format: "Connection: Wireless / Bluetooth", size: "Battery Life: up to 24h" },
  "Smart Home": { format: "Protocol: Wi-Fi / Zigbee", size: "Control: App / Voice (Alice)" }
};

export default function SellerModal({ isOpen, onClose }) {
  const { addProduct } = useApp();
  const [active, setActive] = useState(false);
  
  // Поля формы
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Smartphones');
  const [price, setPrice] = useState('');
  const [format, setFormat] = useState(DEFAULT_SPECS['Smartphones'].format);
  const [size, setSize] = useState(DEFAULT_SPECS['Smartphones'].size);
  const [image, setImage] = useState(DEFAULT_CATEGORY_IMAGES['Smartphones']);
  const [description, setDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Trigger CSS transition
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => setActive(true), 10);
      return () => clearTimeout(t);
    } else {
      setActive(false);
    }
  }, [isOpen]);

  // Обновление шаблонов при смене категории
  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setFormat(DEFAULT_SPECS[cat].format);
    setSize(DEFAULT_SPECS[cat].size);
    setImage(DEFAULT_CATEGORY_IMAGES[cat]);
  };

  if (!isOpen) return null;

  const handleClose = () => {
    setActive(false);
    setSuccess(false);
    setTitle('');
    setCategory('Smartphones');
    setPrice('');
    setFormat(DEFAULT_SPECS['Smartphones'].format);
    setSize(DEFAULT_SPECS['Smartphones'].size);
    setImage(DEFAULT_CATEGORY_IMAGES['Smartphones']);
    setDescription('');
    setTimeout(onClose, 300); // Wait for transition out
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !price || !description) return;

    setLoading(true);
    const res = await addProduct({
      title,
      category,
      price: parseFloat(price) || 0,
      format,
      size,
      image,
      description
    });
    setLoading(false);

    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        handleClose();
      }, 1500);
    }
  };

  return (
    <div 
      className={`modal-overlay ${active ? 'active' : ''}`}
      onClick={handleClose}
    >
      <div 
        className="modal" 
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '600px', width: '100%' }}
      >
        <button className="close-btn" onClick={handleClose} title="Закрыть">
          <X size={20} />
        </button>

        {success ? (
          <div className="seller-success-view" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div className="success-icon-wrap" style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', border: '2px solid var(--color-success)', color: 'var(--color-success)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <Check size={32} />
            </div>
            <h2>Объявление опубликовано!</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
              Ваш товар был успешно добавлен в общий каталог.
            </p>
          </div>
        ) : (
          <>
            <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <PlusCircle size={24} style={{ color: 'var(--color-primary)' }} />
              Разместить товар в магазине
            </h2>

            <form onSubmit={handleSubmit} id="sell-asset-form">
              <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                {/* Title */}
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Название товара</label>
                  <input 
                    type="text" 
                    placeholder="Например, ASUS ROG Ally X или iPhone 15 Pro"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Category */}
                <div className="form-group">
                  <label>Категория</label>
                  <select 
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-input)', color: 'var(--text-primary)' }}
                  >
                    {ELECTRONICS_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>
                        {cat === 'Smartphones' ? 'Смартфоны' : 
                         cat === 'Laptops' ? 'Ноутбуки' : 
                         cat === 'TVs' ? 'Телевизоры' : 
                         cat === 'Audio' ? 'Аудио' : 'Умный дом'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div className="form-group">
                  <label>Цена ($)</label>
                  <input 
                    type="number" 
                    placeholder="799"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    min="1"
                    required
                  />
                </div>

                {/* Format */}
                <div className="form-group">
                  <label>Характеристика (формат/ОС)</label>
                  <input 
                    type="text" 
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    placeholder="OS: Android 14"
                    required
                  />
                </div>

                {/* Size */}
                <div className="form-group">
                  <label>Параметры (память/экран)</label>
                  <input 
                    type="text" 
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    placeholder="RAM: 12GB, SSD: 256GB"
                    required
                  />
                </div>

                {/* Image */}
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Ссылка на фото товара</label>
                  <input 
                    type="url" 
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    required
                  />
                </div>

                {/* Description */}
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>Описание товара</label>
                  <textarea 
                    placeholder="Подробно расскажите о состоянии девайса, комплектации и характеристиках..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows="4"
                    required
                  ></textarea>
                </div>
              </div>

              <div className="form-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={handleClose}>
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Публикация...' : 'Опубликовать товар'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
