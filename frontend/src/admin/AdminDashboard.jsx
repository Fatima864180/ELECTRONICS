
import './AdminDashboard.css'
import { useState, useEffect } from 'react'

import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Users,
    ChartNoAxesColumn,
    Settings,
    FileText,
    LogOut,
    Search,
    Bell,
    MessageCircle,
    UserRound
} from 'lucide-react'



function AdminDashboard() {
    const [username, setUsername] = useState(
    () => localStorage.getItem('username') || 'Admin'
)

useEffect(() => {
    const updateUser = () => {
        setUsername(localStorage.getItem('username') || 'Admin')
    }

    window.addEventListener('authChange', updateUser)

    return () => {
        window.removeEventListener('authChange', updateUser)
    }
}, [])
    const [products, setProducts] = useState([])
    const [orders, setOrders] = useState([])
    const [payments, setPayments] = useState([])
    // Total sales: exclude cancelled orders
    const totalSales = orders
        .filter(order => order.status !== 'cancelled')
        .reduce((total, order) => total + Number(order.total_amount || 0), 0)

    // Revenue: completed orders only
    const revenue = orders
        .filter(order => order.status === 'completed')
        .reduce((total, order) => total + Number(order.total_amount || 0), 0)

    // Total number of orders
    const totalOrders = orders.length
    useEffect(() => {
        const token = localStorage.getItem('access_token')

fetch('http://127.0.0.1:8000/api/orders/all/', {
    headers: {
        Authorization: `Bearer ${token}`,
    },
})
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to fetch orders')
        }
        return response.json()
    })
    .then(data => {
        setOrders(Array.isArray(data) ? data : data.results || [])
    })
    .catch(error => {
        console.error('Orders error:', error)
    })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch orders')
                }
                return response.json()
            })
            .then(data => {
                setOrders(Array.isArray(data) ? data : data.results || [])
            })
            .catch(error => {
                console.error('Orders error:', error)
            })
        fetch('http://127.0.0.1:8000/api/products/')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch products')
                }
                return response.json()
            })
            .then(data => {
                setProducts(Array.isArray(data) ? data : data.results || [])
            })
            .catch(error => {
                console.error('Products error:', error)
            })
    }, [])
    const token = localStorage.getItem('access_token')

fetch('http://127.0.0.1:8000/api/orders/payments/', {
    headers: {
        Authorization: `Bearer ${token}`,
    },
})
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to fetch payments')
        }
        return response.json()
    })
    .then(data => {
        setPayments(Array.isArray(data) ? data : data.results || [])
    })
    .catch(error => {
        console.error('Payments error:', error)
    })
    return (
        <div className="admin-layout">

            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <div className="brand-symbol">
                        <span className="brand-stripe stripe-one"></span>
                        <span className="brand-stripe stripe-two"></span>
                        <span className="brand-stripe stripe-three"></span>
                    </div>

                    <h2 className="brand-name">ELECTRONICS</h2>

                </div>

                <nav className="admin-nav">
                    <a href="#" className="active">
                        <LayoutDashboard />
                        <span>Dashboard</span>
                    </a>

                    <a href="#">
                        <ShoppingBag />
                        <span>Orders</span>
                    </a>

                    <a href="#">
                        <Package />
                        <span>Products</span>
                    </a>

                    <a href="#">
                        <Users />
                        <span>Customers</span>
                    </a>

                    <a href="#">
                        <ChartNoAxesColumn />
                        <span>Reports</span>
                    </a>
                </nav>

                <p className="nav-label">HELP</p>

                <nav className="admin-nav">
                    <a href="#">
                        <FileText />
                        <span>Documentation</span>
                    </a>

                    <a href="#">
                        <Settings />
                        <span>Settings</span>
                    </a>
                </nav>

                <button className="admin-logout">
                    <LogOut />
                    <span>Log Out</span>
                </button>
            </aside>
            {/* Main area */}
            <main className="admin-main">

                {/* Topbar */}
                <header className="admin-topbar">
                    <input
                        type="text"
                        placeholder="⌕   Search..."
                        className="admin-search"
                    />

                    <div className="topbar-right">
                        <button className="topbar-icon">
                            <Bell />
                        </button>

                        <button className="topbar-icon">
                            <MessageCircle />
                        </button>

                        <div className="admin-user">
                          <div className="user-avatar">
    {username.charAt(0).toUpperCase()}
</div>

<div className="user-info">
    <strong>{username}</strong>
    <span>Store manager</span>
</div>
                        </div>
                    </div>
                </header>

                {/* Statistics */}
                <section className="stats-grid">
                    <div className="stat-card">
                        <p>Total Sales</p>
                        <h2>{totalSales.toLocaleString('fr-FR')} MRU</h2>
                    </div>

                    <div className="stat-card">
                        <p>Revenue</p>
                        <h2>{revenue.toLocaleString('fr-FR')} MRU</h2>
                    </div>

                    <div className="stat-card">
                        <p>Orders</p>
                        <h2>{totalOrders.toLocaleString('fr-FR')}</h2>
                    </div>
                </section>

                {/* Chart and Products */}
                <section className="dashboard-grid">

                    {/* Recent Orders */}
                    <div className="dashboard-card recent-orders">
                        <h3>Recent Orders</h3>

                        <table>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.slice(0, 5).map((order) => (
                                    <tr key={order.id}>
                                        <td>#{order.id}</td>

                                        <td>{order.customer_name}</td>

                                        <td>
                                            {Number(order.total_amount).toLocaleString()} MRU
                                        </td>

                                        <td>
                                            <span className={`order-status ${order.status}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
  
                    <div className="dashboard-card products-card">
                        <h3>Top Products</h3>

                        <div className="top-products-list">
                            {products.slice(0, 5).map((product) => (
                                <div className="top-product" key={product.id}>
                                    <div className="product-image">
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                        />
                                    </div>

                                    <div className="product-info">
                                        <strong>{product.name}</strong>
                                        <small>{Number(product.price).toLocaleString()} MRU</small>
                                    </div>

                                    <small className="product-sold">
                                        Stock: {product.stock}
                                    </small>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Payment summary */}
{/* Payment Overview */}
{/* Payment Overview */}
<div className="dashboard-card payment-card">
    <h3>Payment Overview</h3>

    <table>
        <thead>
            <tr>
                <th>Order ID</th>
                <th>Amount</th>
                <th>Currency</th>
                <th>Status</th>
            </tr>
        </thead>

        <tbody>
            {payments.slice(0, 5).map((payment) => (
                <tr key={payment.id}>
                    <td>#{payment.order_id}</td>
                    <td>
                        {Number(payment.amount).toLocaleString('fr-FR')}
                    </td>
                    <td>{payment.currency}</td>
                    <td>
                        <span className={`order-status ${payment.status}`}>
                            {payment.status}
                        </span>
                    </td>
                </tr>
            ))}
        </tbody>
    </table>
</div>
                </section>
            </main>
        </div>
    )
}

export default AdminDashboard
