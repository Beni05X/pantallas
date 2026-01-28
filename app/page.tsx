'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
// Importaciones de iconos
import { Heart, ShoppingCart, User, Search, ChevronLeft, Star, Plus, Minus, X, Menu, Sparkles, CheckCircle } from 'lucide-react';
import Image from "next/image";
import Link from "next/link";


// --- INTERFACES DE TYPESCRIPT ---

// Tipos permitidos para las categorías de producto
type ProductCategory = 'esmaltes' | 'geles' | 'accesorios' | 'tratamientos';

// Interfaz principal para definir la estructura de un producto
interface Product {
    id: number;
    name: string;
    category: ProductCategory;
    price: number;
    rating: number;
    brand: string;
    description: string;
    image: string;
}

// NUEVA: Interfaz para un artículo en el carrito (incluye el producto completo y la cantidad)
interface CartItem extends Product {
    quantity: number;
}

// Interfaz para el objeto de categorías de filtro
interface CategoryOption {
    id: ProductCategory | 'todos';
    name: string;
}

// --- Datos Simulados con Tipado ---
const initialProducts: Product[] = [
    { id: 1, name: 'Esmalte Rosa Pastel', category: 'esmaltes', price: 15.00, rating: 4.5, brand: 'Nail Art', description: 'Un hermoso esmalte de color rosa pastel que aporta un toque de elegancia a tus uñas. Su fórmula de larga duración asegura un acabado brillante y duradero.', image: '/esmalte_rosa.webp' },
    { id: 2, name: 'Gel UV Permanente', category: 'geles', price: 25.00, rating: 5, brand: 'Gel Master', description: 'Gel UV de alta calidad para un acabado profesional. Duración de hasta 3 semanas sin descascararse. Fácil de aplicar y remover.', image: '/gel_uv.jpg' },
    { id: 3, name: 'Kit Manicura Profesional', category: 'accesorios', price: 45.00, rating: 4.8, brand: 'Salon Pro', description: 'Kit completo con todas las herramientas necesarias para una manicura perfecta. Incluye cortaúñas, limas, empujador de cutículas y más.', image: '/kit_manicura.webp' },
    { id: 4, name: 'Esmalte Glitter Dorado', category: 'esmaltes', price: 18.00, rating: 4.9, brand: 'Nail Art', description: 'Dale brillo a tus uñas con este espectacular esmalte con glitter dorado. Perfecto para ocasiones especiales.', image: '/gliter_dorado.webp' },
    { id: 5, name: 'Base Coat Fortalecedora', category: 'tratamientos', price: 12.00, rating: 4.7, brand: 'Salon Pro', description: 'Base coat que fortalece las uñas débiles y quebradizas. Protege y prepara la superficie para el esmalte.', image: '/base_coat.webp' },
    { id: 6, name: 'Top Coat Secado Rápido', category: 'tratamientos', price: 14.00, rating: 4.6, brand: 'Gel Master', description: 'Top coat de secado ultrarrápido que sella y protege tu manicura. Acabado ultra brillante y duradero.', image: '/capa_sup.jpg' },
    { id: 7, name: 'Removedor Sin Acetona', category: 'accesorios', price: 8.00, rating: 4.8, brand: 'Foot Care', description: 'Removedor de esmalte suave y efectivo sin acetona. No reseca las uñas ni la piel. Con aroma agradable.', image: '/removedor.webp' },
    { id: 8, name: 'Aceite de Cutículas', category: 'tratamientos', price: 10.00, rating: 4.5, brand: 'Salon Pro', description: 'Aceite nutritivo para cutículas con vitamina E. Hidrata y suaviza para unas manos perfectas.', image: '/aceite_cuticulas.jpeg' },
];

const categories: CategoryOption[] = [
    { id: 'todos', name: 'Todos' },
    { id: 'esmaltes', name: 'Esmaltes' },
    { id: 'geles', name: 'Geles' },
    { id: 'accesorios', name: 'Accesorios' },
    { id: 'tratamientos', name: 'Tratamientos' },
];

const brands: string[] = ['todas', 'Salon Pro', 'Gel Master', 'Nail Art', 'Foot Care'];


// --- COMPONENTE NOTIFICACIÓN DE ÉXITO ---

interface ToastProps {
    message: string;
    onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000); // Ocultar después de 3 segundos
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="fixed top-20 right-5 z-[100] bg-green-500 text-white p-4 rounded-lg shadow-xl flex items-center space-x-2 animate-bounce-in">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">{message}</span>
            <button onClick={onClose} className="ml-2 text-white/80 hover:text-white">
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};


// --- COMPONENTE HEADER INTEGRADO ---

interface HeaderProps {
    favoritesCount: number;
    cartItemsCount: number; // NUEVO: Contador total de productos en el carrito
    onCartClick: () => void; // NUEVO: Función para abrir/cerrar el carrito
}

const Header: React.FC<HeaderProps> = ({ favoritesCount, cartItemsCount, onCartClick }) => {
    const [menuOpen, setMenuOpen] = useState(false);

    const FavoritesIcon = ({ count }: { count: number }) => (
        <button className="p-2 hover:bg-pink-50 rounded-full transition-colors relative">
            <Heart className="w-5 h-5 text-gray-600 cursor-pointer hover:text-pink-600 transition" />
            {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {count}
                </span>
            )}
        </button>
    );

    const CartIcon = ({ count, onClick }: { count: number, onClick: () => void }) => (
        <button 
            className="p-2 hover:bg-pink-50 rounded-full transition-colors relative"
            onClick={onClick} // Usa la función onCartClick del header
        >
            <ShoppingCart className="w-5 h-5 text-gray-600 cursor-pointer hover:text-pink-600 transition" />
            {count > 0 && (
                <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {count}
                </span>
            )}
        </button>
    );

    return (
        <header className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-4">
                    {/* Logo */}
                    <div className="flex items-center space-x-3">
                        <div className="w-14 h-14 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center shadow-lg overflow-hidden">
                            <Image
                                src="/logo.jpeg"
                                alt="Logo Brenn's"
                                width={60}
                                height={60}
                                className="object-cover"
                            />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Brenn's</h1>
                            <p className="text-xs text-pink-600">Academia • Distribuidora • Salón</p>
                        </div>
                    </div>

                    {/* Navigation Desktop */}
                    <nav className="hidden md:flex items-center space-x-8">
                        <Link href="/error400" className="text-gray-700 hover:text-pink-600 transition font-medium">
                            Error
                        </Link>
                        <a href="#servicios" className="text-gray-700 hover:text-pink-600 transition font-medium">Servicios</a>
                        <a href="#cursos" className="text-gray-700 hover:text-pink-600 transition font-medium">Cursos</a>
                        <button onClick={() => onCartClick()} className="text-gray-700 hover:text-pink-600 transition font-medium">Catálogo</button>
                        <button className="bg-gradient-to-r from-pink-500 to-pink-600 text-white px-6 py-2 rounded-full hover:shadow-lg transition transform hover:scale-105">
                            Agendar Cita
                        </button>
                    </nav>

                    {/* Icons */}
                    <div className="flex items-center space-x-4">
                        <Search className="w-5 h-5 text-gray-600 cursor-pointer hover:text-pink-600 transition hidden md:block" />
                        <User className="w-5 h-5 text-gray-600 cursor-pointer hover:text-pink-600 transition hidden md:block" />
                        <FavoritesIcon count={favoritesCount} />
                        <CartIcon count={cartItemsCount} onClick={onCartClick} /> {/* MODIFICADO */}
                    </div>

                    {/* Mobile Menu Button */}
                    <button className="md:hidden ml-4" onClick={() => setMenuOpen(!menuOpen)}>
                        {menuOpen ? <X className="w-6 h-6 text-gray-800" /> : <Menu className="w-6 h-6 text-gray-800" />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {menuOpen && (
                    <div className="md:hidden pb-4 space-y-3">
                        <Link href="/error" className="block text-gray-700 hover:text-pink-600 transition py-2" onClick={() => setMenuOpen(false)}>
                            Error
                        </Link>
                        <a href="#servicios" className="block text-gray-700 hover:text-pink-600 transition py-2" onClick={() => setMenuOpen(false)}>Servicios</a>
                        <a href="#cursos" className="block text-gray-700 hover:text-pink-600 transition py-2" onClick={() => setMenuOpen(false)}>Cursos</a>
                        <button onClick={() => { setMenuOpen(false); onCartClick(); }} className="block text-gray-700 hover:text-pink-600 transition py-2">Catálogo</button>
                        <button className="w-full bg-gradient-to-r from-pink-500 to-pink-600 text-white px-6 py-2 rounded-full">
                            Agendar Cita
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}

// --- Componente ProductDetail (con lógica de añadir al carrito) ---

interface ProductDetailProps {
    product: Product;
    setSelectedProduct: (product: Product | null) => void;
    addToCart: (product: Product, quantity: number) => void; // NUEVO: Función para añadir
    setToastMessage: (msg: string) => void; // NUEVO: Para mostrar la notificación
}
const ProductDetail: React.FC<ProductDetailProps> = ({ product, setSelectedProduct, addToCart, setToastMessage }) => {
    const [quantity, setQuantity] = useState<number>(1);
    
    const handleAddToCart = () => {
        addToCart(product, quantity);
        setToastMessage(`${quantity}x ${product.name} agregado(s) con éxito!`);
    };

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 bg-white shadow-xl rounded-xl mt-8">
            <button
                onClick={() => setSelectedProduct(null)}
                className="flex items-center space-x-1 text-pink-600 hover:text-pink-800 mb-6 transition-colors text-sm font-medium"
            >
                <ChevronLeft className="w-4 h-4" />
                <span>Volver al Catálogo</span>
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Product Image */}
                <div className="bg-gradient-to-br from-pink-100 to-rose-100 rounded-lg overflow-hidden aspect-square flex items-center justify-center h-60 w-full max-w-xs md:max-w-none mx-auto">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-contain"
                    />
                </div>

                {/* Product Info */}
                <div className="flex flex-col justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 mb-2">{product.name}</h1>
                        
                        <div className="text-pink-500 text-3xl font-extrabold mb-4">
                            $ {product.price.toFixed(2)} 
                        </div>
                        
                        <p className="text-gray-600 text-sm mb-4">
                            {product.description}
                        </p>

                        <div className="flex items-center space-x-1 mb-4">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                        i < Math.floor(product.rating)
                                            ? 'fill-yellow-400 text-yellow-400'
                                            : 'text-gray-300'
                                    }`}
                                />
                            ))}
                            <span className="text-gray-500 text-xs ml-1">({product.rating.toFixed(1)})</span>
                            <span className="text-gray-400">|</span>
                            <span className="text-xs text-gray-500 font-medium">{product.brand}</span>
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-gray-700 font-semibold mb-2 text-sm">Cantidad</label>
                        <div className="flex items-center space-x-3 mb-4">
                            <button
                                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                            >
                                <Minus className="w-4 h-4 text-gray-600" />
                            </button>
                            <span className="text-lg font-semibold text-gray-800 w-8 text-center">
                                {quantity}
                            </span>
                            <button
                                onClick={() => setQuantity(prev => prev + 1)}
                                className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                            >
                                <Plus className="w-4 h-4 text-gray-600" />
                            </button>
                        </div>

                        <button 
                            onClick={handleAddToCart} // MODIFICADO
                            className="w-full bg-pink-500 text-white py-3 rounded-lg font-semibold text-base hover:bg-pink-600 transition-colors shadow-lg shadow-pink-200"
                        >
                            Agregar al Carrito
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- Componente CartPage (La nueva vista del carrito) ---

interface CartPageProps {
    cartItems: CartItem[];
    setCartItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
    onCloseCart: () => void;
}

const CartPage: React.FC<CartPageProps> = ({ cartItems, setCartItems, onCloseCart }) => {
    
    // Función para actualizar la cantidad de un producto
    const updateQuantity = (id: number, newQuantity: number) => {
        if (newQuantity < 1) {
            removeItem(id);
            return;
        }
        setCartItems(prevItems => 
            prevItems.map(item =>
                item.id === id ? { ...item, quantity: newQuantity } : item
            )
        );
    };

    // Función para eliminar un producto
    const removeItem = (id: number) => {
        setCartItems(prevItems => prevItems.filter(item => item.id !== id));
    };

    // Cálculo del subtotal y total usando useMemo
    const { subtotal, totalItems } = useMemo(() => {
        const sub = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        return { subtotal: sub, totalItems: count };
    }, [cartItems]);
    
    const shippingCost = 10.00; // Costo de envío simulado
    const total = subtotal + shippingCost;


    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 mt-8">
            <button
                onClick={onCloseCart}
                className="flex items-center space-x-1 text-pink-600 hover:text-pink-800 mb-6 transition-colors text-sm font-medium"
            >
                <ChevronLeft className="w-4 h-4" />
                <span>Volver al Catálogo</span>
            </button>
            
            <h1 className="text-3xl font-extrabold text-gray-800 mb-8 flex items-center">
                <ShoppingCart className="w-7 h-7 mr-3 text-pink-500" />
                Tu Carrito de Compras ({totalItems} {totalItems === 1 ? 'Artículo' : 'Artículos'})
            </h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Lista de Artículos */}
                <div className="lg:col-span-2 space-y-4">
                    {cartItems.length === 0 ? (
                        <div className="text-center py-16 bg-white rounded-xl shadow-lg border border-gray-100">
                            <div className="text-6xl mb-4">🥺</div>
                            <h3 className="text-xl font-bold text-gray-700 mb-2">Tu carrito está vacío</h3>
                            <p className="text-gray-500">¡Explora nuestro catálogo y añade algo hermoso a tus uñas!</p>
                            <button 
                                onClick={onCloseCart}
                                className="mt-4 bg-pink-500 text-white px-4 py-2 rounded-full hover:bg-pink-600 transition-colors"
                            >
                                Ir al Catálogo
                            </button>
                        </div>
                    ) : (
                        cartItems.map(item => (
                            <div key={item.id} className="flex items-center bg-white p-4 rounded-xl shadow-md border border-gray-100">
                                <div className="w-20 h-20 flex-shrink-0 bg-pink-50 rounded-lg overflow-hidden mr-4">
                                    <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                                </div>
                                <div className="flex-grow">
                                    <h3 className="font-semibold text-gray-800 line-clamp-2">{item.name}</h3>
                                    <p className="text-xs text-gray-500">{item.brand}</p>
                                    <p className="text-lg font-bold text-pink-600 mt-1">${(item.price * item.quantity).toFixed(2)}</p>
                                </div>
                                
                                <div className="flex items-center space-x-2 flex-shrink-0 ml-4">
                                    <div className="flex items-center border border-gray-300 rounded-full">
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                            className="p-2 hover:bg-gray-100 rounded-full"
                                        >
                                            <Minus className="w-4 h-4 text-gray-600" />
                                        </button>
                                        <span className="text-base font-semibold text-gray-800 px-2">
                                            {item.quantity}
                                        </span>
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            className="p-2 hover:bg-gray-100 rounded-full"
                                        >
                                            <Plus className="w-4 h-4 text-gray-600" />
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        className="p-2 hover:bg-red-100 rounded-full transition-colors"
                                        title="Eliminar producto"
                                    >
                                        <X className="w-4 h-4 text-red-500" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Resumen de Compra */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 sticky top-24">
                        <h2 className="text-xl font-bold text-gray-800 mb-4 border-b pb-3">Resumen del Pedido</h2>
                        
                        <div className="space-y-3 text-gray-600">
                            <div className="flex justify-between">
                                <span>Subtotal ({totalItems} {totalItems === 1 ? 'Artículo' : 'Artículos'}):</span>
                                <span className="font-semibold">${subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Envío:</span>
                                <span className="font-semibold">${shippingCost.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-lg font-extrabold text-gray-900 pt-4 border-t border-dashed">
                                <span>Total:</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                        </div>

                        <button 
                            disabled={cartItems.length === 0}
                            className={`w-full mt-6 py-3 rounded-lg font-semibold text-base transition-colors shadow-lg ${
                                cartItems.length === 0
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-pink-500 text-white hover:bg-pink-600 shadow-pink-200'
                            }`}
                        >
                            Proceder al Pago
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};


// --- Componente Principal (App) ---

export const App: React.FC = () => {
    // ESTADOS DEL CATÁLOGO
    const [selectedCategory, setSelectedCategory] = useState<CategoryOption['id']>('todos');
    const [selectedBrand, setSelectedBrand] = useState<string>('todas');
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [favorites, setFavorites] = useState<number[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    // NUEVOS ESTADOS DEL CARRITO
    const [cartItems, setCartItems] = useState<CartItem[]>([]); // Lista de productos en el carrito
    const [isCartOpen, setIsCartOpen] = useState<boolean>(false); // Controla si se muestra la vista del carrito
    const [toastMessage, setToastMessage] = useState<string | null>(null); // Mensaje de notificación

    // CÁLCULO DEL TOTAL DE ARTÍCULOS EN EL CARRITO
    const cartItemsCount = useMemo(() => {
        return cartItems.reduce((total, item) => total + item.quantity, 0);
    }, [cartItems]);


    // FUNCIÓN PARA AÑADIR AL CARRITO
    const addToCart = useCallback((product: Product, quantity: number) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => item.id === product.id);

            if (existingItem) {
                // Si existe, actualiza la cantidad
                return prevItems.map(item =>
                    item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
                );
            } else {
                // Si no existe, añade el nuevo artículo
                return [...prevItems, { ...product, quantity }];
            }
        });
    }, []);

    // FUNCIÓN PARA ALTERNAR LA VISTA DEL CARRITO
    const toggleCart = () => {
        // Al abrir el carrito, reinicia la vista de detalle
        if (!isCartOpen) {
            setSelectedProduct(null); 
        }
        setIsCartOpen(prev => !prev);
    };

    // Lógica de favoritos (se mantiene)
    const toggleFavorite = (id: number): void => {
        setFavorites(prev => 
            prev.includes(id) ? prev.filter(fav => fav !== id) : [...prev, id]
        );
    };

    // Lógica de filtrado (se mantiene)
    const filteredProducts = useMemo(() => {
        return initialProducts.filter(product => {
            const matchCategory = selectedCategory === 'todos' || product.category === selectedCategory;
            const matchBrand = selectedBrand === 'todas' || product.brand === selectedBrand;
            const matchSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchCategory && matchBrand && matchSearch;
        });
    }, [selectedCategory, selectedBrand, searchTerm]);

    const handleCategoryChange = (id: CategoryOption['id']) => {
        setSelectedCategory(id);
    };


    // --- RENDERIZADO PRINCIPAL ---

    // 1. VISTA DE CARRITO (prioridad alta)
    if (isCartOpen) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 pb-12 font-sans">
                <Header 
                    favoritesCount={favorites.length} 
                    cartItemsCount={cartItemsCount}
                    onCartClick={toggleCart} // Botón en el header para volver al catálogo/cerrar carrito
                />
                <CartPage 
                    cartItems={cartItems} 
                    setCartItems={setCartItems} 
                    onCloseCart={toggleCart} 
                />
            </div>
        );
    }

    // 2. VISTA DE DETALLE DE PRODUCTO
    if (selectedProduct) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 pb-12 font-sans">
                <Header 
                    favoritesCount={favorites.length} 
                    cartItemsCount={cartItemsCount}
                    onCartClick={toggleCart} 
                />
                <ProductDetail 
                    product={selectedProduct} 
                    setSelectedProduct={setSelectedProduct}
                    addToCart={addToCart} // PASANDO LA FUNCIÓN DE AGREGAR AL CARRITO
                    setToastMessage={setToastMessage} // PASANDO LA FUNCIÓN DE NOTIFICACIÓN
                />
                {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
            </div>
        );
    }
    
    // 3. VISTA DE CATÁLOGO (Default)
    const currentCategoryName = selectedCategory === 'todos' 
        ? 'Todos los Productos' 
        : categories.find(c => c.id === selectedCategory)?.name || 'Productos';

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 pb-12 font-sans">
            <Header 
                favoritesCount={favorites.length} 
                cartItemsCount={cartItemsCount}
                onCartClick={toggleCart} // Botón en el header para abrir el carrito
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Sidebar Filters (Mantenido) */}
                    <aside className="w-full lg:w-64 flex-shrink-0">
                        <div className="bg-white rounded-xl shadow-lg p-6 lg:sticky lg:top-24 border border-gray-100">
                            <h2 className="text-xl font-bold text-pink-600 mb-6">Filtrar Productos</h2>
                            
                            {/* Search */}
                            <div className="mb-6">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <input
                                        type="text"
                                        placeholder="Buscar por nombre..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 border border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm transition-all text-gray-900"

                                    />
                                </div>
                            </div>

                            {/* Categories */}
                            <div className="mb-6 border-b pb-4">
                                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
                                    Categoría
                                    <button
                                        onClick={() => handleCategoryChange('todos')}
                                        className="text-xs text-pink-500 hover:text-pink-600 font-medium"
                                    >
                                        Limpiar
                                    </button>
                                </h3>
                                <div className="space-y-2">
                                    {categories.map(category => (
                                        <button
                                            key={category.id}
                                            onClick={() => handleCategoryChange(category.id)}
                                            className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                                                selectedCategory === category.id
                                                    ? 'bg-pink-100 text-pink-700 font-bold border border-pink-300'
                                                    : 'text-gray-600 hover:bg-gray-50'
                                            }`}
                                        >
                                            {category.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Brands */}
                            <div className='pt-4'>
                                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                                    Marcas
                                </h3>
                                <select
                                    value={selectedBrand}
                                    onChange={(e) => setSelectedBrand(e.target.value)}
                                    className="w-full px-3 py-2 border border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm bg-white text-gray-800"
                                >
                                    {brands.map(brand => (
                                        <option key={brand} value={brand}>
                                            {brand.charAt(0).toUpperCase() + brand.slice(1)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </aside>

                    {/* Products Grid (Mantenido) */}
                    <main className="flex-1">
                        <h2 className="text-2xl font-extrabold text-gray-800 mb-6">
                            {currentCategoryName} ({filteredProducts.length})
                        </h2>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                            {filteredProducts.map(product => (
                                <ProductCard 
                                    key={product.id}
                                    product={product}
                                    toggleFavorite={toggleFavorite}
                                    isFavorite={favorites.includes(product.id)}
                                    setSelectedProduct={setSelectedProduct as (p: Product) => void}
                                />
                            ))}
                        </div>

                        {filteredProducts.length === 0 && (
                            <div className="text-center py-16 bg-white rounded-xl shadow-lg border border-gray-100">
                                <div className="text-6xl mb-4">💅</div>
                                <h3 className="text-xl font-bold text-gray-700 mb-2">No encontramos productos</h3>
                                <p className="text-gray-500">Intenta con otros filtros o busca por un nombre diferente.</p>
                            </div>
                        )}
                    </main>
                </div>
            </div>
            {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
        </div>
    );
};

// --- Componente ProductCard (Mantenido) ---

interface ProductCardProps {
    product: Product;
    toggleFavorite: (id: number) => void;
    isFavorite: boolean;
    setSelectedProduct: (product: Product) => void;
}
const ProductCard: React.FC<ProductCardProps> = ({ product, toggleFavorite, isFavorite, setSelectedProduct }) => (
    <div
        key={product.id}
        className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer border border-gray-100"
    >
        <div 
            className="relative overflow-hidden aspect-square bg-gradient-to-br from-pink-100 to-rose-100"
            onClick={() => setSelectedProduct(product)}
        >
            <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => 
                    e.currentTarget.src = `https://placehold.co/600x600/cccccc/333333?text=${product.name.split(' ').slice(0, 2).join('+')}`
                }
            />
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(product.id);
                }}
                className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-pink-50 transition-colors shadow-sm"
            >
                <Heart
                    className={`w-4 h-4 ${
                        isFavorite
                            ? 'fill-pink-500 text-pink-500'
                            : 'text-gray-400 hover:text-pink-500'
                    }`}
                />
            </button>
        </div>
        <div className="p-4">
            <span className="text-xs text-pink-600 font-semibold uppercase tracking-wider block mb-1">
                {product.brand}
            </span>
            <h3 className="text-base font-bold text-gray-800 mb-2 line-clamp-2 min-h-[40px]">
                {product.name}
            </h3>
            
            <div className="flex items-center justify-between mt-3">
                <span className="text-2xl font-extrabold text-gray-900">
                    $ {product.price.toFixed(2)} 
                </span>
                <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        setSelectedProduct(product);
                    }}
                    className="px-3 py-1 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors text-sm font-medium shadow-md"
                >
                    Ver detalle
                </button>
            </div>
        </div>
    </div>
);


export default App;