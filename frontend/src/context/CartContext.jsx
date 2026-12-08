
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
const CartContext = createContext()

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('cart')
    return savedCart ? JSON.parse(savedCart) : []
  })

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems))
  }, [cartItems])

  // Add product to cart
  const addToCart = (product, quantity = 1, color = null) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(
        item => item.id === product.id && item.color === color
      )

      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id && item.color === color
            ? { ...item, quantity }
            : item
        )
      }

      return [...prevItems, { ...product, quantity, color }]
    })
  }

  // Remove product from cart
  const removeFromCart = (id, color) => {
    setCartItems(prevItems =>
      prevItems.filter(
        item => !(item.id === id && item.color === color)
      )
    )
  }

  // Update product quantity
  const updateQuantity = (id, color, quantity) => {
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === id && item.color === color
          ? { ...item, quantity }
          : item
      )
    )
  }

  // Clear the entire cart
 const clearCart = useCallback(() => {
  setCartItems([])
}, [])

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
