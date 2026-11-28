import { useState, useMemo } from 'react';
import { getCartTotal, getTotalItems } from '@/utils/saleUtils';
import { calcDiscountPreview } from '@/utils/discountUtils';

export default function useCart() {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = sessionStorage.getItem('sales_cart');
      if (saved) {
        sessionStorage.removeItem('sales_cart');
        return JSON.parse(saved);
      }
    } catch {
      // sessionStorage may not be available
    }
    return [];
  });

  const [discountType,  setDiscountType]  = useState('none');
  const [discountValue, setDiscountValue] = useState('');

  const subtotalAmount = useMemo(() => getCartTotal(cartItems), [cartItems]);
  const totalItems     = useMemo(() => getTotalItems(cartItems), [cartItems]);

  const discountAmount = useMemo(
    () => calcDiscountPreview(subtotalAmount, discountType, discountValue),
    [discountType, discountValue, subtotalAmount]
  );

  const cartTotal = useMemo(
    () => Math.max(0, Math.round((subtotalAmount - discountAmount) * 100) / 100),
    [subtotalAmount, discountAmount]
  );

  function handleDiscountTypeChange(type) {
    setDiscountType(type);
    setDiscountValue('');
  }

  function getAvailableStock(products, productId) {
    const product = products.find(item => item._id === productId);
    if (!product) return 0;
    const alreadyInCart = cartItems
      .filter(item => item.productId === productId)
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    return Number(product.stock || 0) - alreadyInCart;
  }

  function addToCart(product, quantity) {
    const numericQuantity = Number(quantity);
    const existingItem = cartItems.find(item => item.productId === product._id);
    if (existingItem) {
      setCartItems(prev =>
        prev.map(item => {
          if (item.productId !== product._id) return item;
          const newQty = Number(item.quantity) + numericQuantity;
          return { ...item, quantity: newQty, lineTotal: newQty * Number(item.unitPrice || 0) };
        })
      );
    } else {
      setCartItems(prev => [
        ...prev,
        {
          productId:   product._id,
          productName: product.name,
          unit:        product.unit || '',
          stock:       Number(product.stock || 0),
          quantity:    numericQuantity,
          unitPrice:   Number(product.salePrice || 0),
          lineTotal:   Number(product.salePrice || 0) * numericQuantity,
        },
      ]);
    }
  }

  function updateQuantity(productId, newQty) {
    if (newQty <= 0) return false;
    const item = cartItems.find(i => i.productId === productId);
    if (item && newQty > Number(item.stock || 0)) return false;
    setCartItems(prev =>
      prev.map(i =>
        i.productId === productId
          ? { ...i, quantity: newQty, lineTotal: newQty * Number(i.unitPrice || 0) }
          : i
      )
    );
    return true;
  }

  function removeFromCart(productId) {
    setCartItems(prev => prev.filter(item => item.productId !== productId));
  }

  function clearCart() {
    setCartItems([]);
    setDiscountType('none');
    setDiscountValue('');
  }

  return {
    cartItems, cartTotal, subtotalAmount, totalItems,
    discountType, discountValue, discountAmount,
    setDiscountValue, handleDiscountTypeChange,
    getAvailableStock, addToCart, updateQuantity,
    removeFromCart, clearCart,
  };
}
