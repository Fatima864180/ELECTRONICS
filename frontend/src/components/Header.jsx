
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'

function Header() {
  const { cartItems } = useCart()
  const navigate = useNavigate()

  const [username, setUsername] = useState(
    localStorage.getItem('username')
  )

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  )

  useEffect(() => {
    const updateUser = () => {
      setUsername(localStorage.getItem('username'))
    }

    window.addEventListener('authChange', updateUser)

    return () => {
      window.removeEventListener('authChange', updateUser)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('username')

    setUsername(null)
    window.dispatchEvent(new Event('authChange'))
    navigate('/')
  }

  return (
    <header className="header">
        <div className="brand-symbol">
                        <span className="brand-stripe stripe-one"></span>
                        <span className="brand-stripe stripe-two"></span>
                        <span className="brand-stripe stripe-three"></span>
                    </div>

      <h2 className="brand-name">ELECTRONICS</h2>

      <nav>
        <Link to="/">Home</Link>
        <a href="#">Shop</a>
        <a href="#">About</a>
        <a href="#">Contact</a>

        <Link to="/cart">🛒 Cart ({cartCount})</Link>

        {username ? (
          <div className="user-menu">
           <div className="user-avatar">
  {username.substring(0, 2).toUpperCase()}
</div>

            

            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  )
}

export default Header
