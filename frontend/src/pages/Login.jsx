
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Login.css'

function Login() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
    email: '',
    password: ''
})
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
        const response = await fetch(
            'http://127.0.0.1:8000/api/accounts/login/',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            }
        )

        const data = await response.json()

        if (!response.ok) {
            throw new Error('Email or password incorrect.')
        }

        localStorage.setItem('access_token', data.access)
        localStorage.setItem('refresh_token', data.refresh)

        const userResponse = await fetch(
            'http://127.0.0.1:8000/api/accounts/me/',
            {
                headers: {
                    Authorization: `Bearer ${data.access}`
                }
            }
        )

        if (!userResponse.ok) {
            throw new Error('Unable to retrieve user information.')
        }

        const user = await userResponse.json()

        localStorage.setItem('username', user.username)

        window.dispatchEvent(new Event('authChange'))

        if (user.is_staff) {
            navigate('/admin')
        } else {
            navigate('/')
        }

    } catch (err) {
        setError(err.message)
    } finally {
        setLoading(false)
    }
}

    return (
        <div className="login-page">
            <div className="login-form-section">
                <div className="login-form-container">

                    <Link to="/" className="login-back">
                        ← Back to store
                    </Link>

                    <div className="login-heading">
                        <p>WELCOME BACK</p>
                        <h2>Sign in to your account</h2>
                        <span>
                            Enter your details to continue shopping.
                        </span>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">
<div className="login-field">
    <label>Email Address</label>
    <input
        type="email"
        name="email"
        placeholder="Enter your email"
        value={formData.email}
        onChange={handleChange}
        required
    />
</div>
                        <div className="login-field">
                            <label>Password</label>
                            <div className="password-wrapper">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                                <button
                                    type="button"
                                    className="show-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        {error && <p className="login-error">{error}</p>}

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading ? 'Signing in...' : 'SIGN IN →'}
                        </button>
                    </form>

                    <div className="login-register">
                        Don't have an account?
                        <Link to="/register"> Create account</Link>
                    </div>

                    <div className="login-security">
                        🔒 Your account is protected with secure authentication.
                    </div>

                </div>
            </div>
        </div>
    )

}

export default Login
