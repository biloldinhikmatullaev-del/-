import React, { createContext, useState, useEffect, useContext } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  updateProfile
} from 'firebase/auth';
import { auth, db, googleProvider } from '../services/firebase';
import { GENERATED_100_PRODUCTS } from '../services/mockProducts';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // --- Состояния ---
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('aetheria_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [wishlist, setWishlist] = useState(() => {
    const savedWish = localStorage.getItem('aetheria_wishlist');
    return savedWish ? JSON.parse(savedWish) : [];
  });
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('aetheria_theme');
    return savedTheme || 'dark';
  });
  const [activePromo, setActivePromo] = useState(null);

  // --- Эффекты ---
  // Применение темы к HTML
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('aetheria_theme', theme);
  }, [theme]);

  // Синхронизация корзины с LocalStorage
  useEffect(() => {
    localStorage.setItem('aetheria_cart', JSON.stringify(cart));
  }, [cart]);

  // Синхронизация избранного с LocalStorage
  useEffect(() => {
    localStorage.setItem('aetheria_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Загрузка товаров и аутентификация
  useEffect(() => {
    // 1. Загрузка товаров (пытаемся через Netlify API, иначе берем LocalStorage / Mock)
    const loadProducts = async () => {
      try {
        const response = await fetch('/.netlify/functions/products');
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
          localStorage.setItem('aetheria_products', JSON.stringify(data));
        } else {
          throw new Error('Failed to fetch from API');
        }
      } catch (err) {
        console.log("Using LocalStorage fallback for products.");
        const localData = localStorage.getItem('aetheria_products');
        if (localData) {
          setProducts(JSON.parse(localData));
        } else {
          setProducts(GENERATED_100_PRODUCTS);
          localStorage.setItem('aetheria_products', JSON.stringify(GENERATED_100_PRODUCTS));
        }
      }
    };
    loadProducts();

    // 2. Слушатель авторизации (Firebase или симуляция)
    if (auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
            photoURL: firebaseUser.photoURL || null
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Симуляция авторизации из LocalStorage
      const savedUser = localStorage.getItem('aetheria_simulated_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      setLoading(false);
    }
  }, []);

  // --- Управление темой ---
  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // --- Управление корзиной ---
  const addToCart = (product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.product.id === product.id);
      if (existing) {
        return prevCart.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const updateCartQty = (productId, qty) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart => prevCart.map(item => 
      item.product.id === productId ? { ...item, quantity: qty } : item
    ));
  };

  const clearCart = () => {
    setCart([]);
    setActivePromo(null);
  };

  // --- Избранное (Wishlist) ---
  const toggleWishlist = (productId) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  // --- Промокоды ---
  const applyPromoCode = (code, subtotal) => {
    const cleanCode = code.trim().toUpperCase();
    if (cleanCode === 'CYBER20') {
      setActivePromo({ code: 'CYBER20', type: 'percent', value: 20 });
      return { success: true, message: 'Промокод CYBER20 применен: скидка 20%!' };
    }
    if (cleanCode === 'NEON50') {
      if (subtotal < 500) {
        return { success: false, message: 'Промокод NEON50 требует минимальную сумму заказа $500.' };
      }
      setActivePromo({ code: 'NEON50', type: 'percent', value: 50 });
      return { success: true, message: 'Промокод NEON50 применен: скидка 50%!' };
    }
    if (cleanCode === 'SAVE10') {
      if (subtotal < 50) {
        return { success: false, message: 'Промокод SAVE10 требует минимальную сумму заказа $50.' };
      }
      setActivePromo({ code: 'SAVE10', type: 'fixed', value: 10 });
      return { success: true, message: 'Промокод SAVE10 применен: скидка $10!' };
    }
    return { success: false, message: 'Неверный или недействительный промокод.' };
  };

  // --- Аутентификация ---
  const registerUser = async (email, password, name) => {
    if (auth) {
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        setUser({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: name
        });
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    } else {
      // Локальная симуляция
      const simulatedUser = { uid: `sim-${Date.now()}`, email, displayName: name };
      localStorage.setItem('aetheria_simulated_user', JSON.stringify(simulatedUser));
      setUser(simulatedUser);
      return { success: true };
    }
  };

  const loginUser = async (email, password) => {
    if (auth) {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        setUser({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName || userCredential.user.email.split('@')[0]
        });
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    } else {
      // Локальная симуляция
      const simulatedUser = { uid: `sim-${Date.now()}`, email, displayName: email.split('@')[0] };
      localStorage.setItem('aetheria_simulated_user', JSON.stringify(simulatedUser));
      setUser(simulatedUser);
      return { success: true };
    }
  };

  const loginWithGoogle = async () => {
    if (auth && googleProvider) {
      try {
        const userCredential = await signInWithPopup(auth, googleProvider);
        setUser({
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName,
          photoURL: userCredential.user.photoURL
        });
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    } else {
      // Локальная симуляция Google входа
      const simulatedUser = { uid: 'sim-google-1337', email: 'cyber.punk@gmail.com', displayName: 'Cyber Punk' };
      localStorage.setItem('aetheria_simulated_user', JSON.stringify(simulatedUser));
      setUser(simulatedUser);
      return { success: true };
    }
  };

  const logoutUser = async () => {
    if (auth) {
      await signOut(auth);
    } else {
      localStorage.removeItem('aetheria_simulated_user');
    }
    setUser(null);
    setActivePromo(null);
  };

  // --- Добавление товара (Портал продавца) ---
  const addProduct = async (productData) => {
    const newProduct = {
      ...productData,
      id: `prod-${Date.now()}`,
      rating: 5.0,
      reviews: 0,
      author: user ? user.displayName : 'Гость',
      authorEmail: user ? user.email : 'guest@cybernet.net'
    };

    // 1. Попытка загрузить на сервер/базу
    try {
      const response = await fetch('/.netlify/functions/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      });
      if (response.ok) {
        const savedProd = await response.json();
        setProducts(prev => [savedProd, ...prev]);
        // Обновляем локальную копию
        const updatedProds = [savedProd, ...products];
        localStorage.setItem('aetheria_products', JSON.stringify(updatedProds));
        return { success: true };
      }
    } catch (e) {
      console.warn("Adding product locally (Offline fallback).");
    }

    // 2. Локальный фоллбек
    const updatedProds = [newProduct, ...products];
    setProducts(updatedProds);
    localStorage.setItem('aetheria_products', JSON.stringify(updatedProds));
    return { success: true };
  };

  // --- Возвращаемый контекст ---
  return (
    <AppContext.Provider value={{
      products,
      cart,
      wishlist,
      user,
      loading,
      theme,
      activePromo,
      toggleTheme,
      addToCart,
      removeFromCart,
      updateCartQty,
      clearCart,
      toggleWishlist,
      applyPromoCode,
      registerUser,
      loginUser,
      loginWithGoogle,
      logoutUser,
      addProduct
    }}>
      {children}
    </AppContext.Provider>
  );
};
