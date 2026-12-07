import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import iconLock from '../assets/icon-lock.svg'
import iconMail from '../assets/icon-mail.svg'
import iconPerson from '../assets/icon-person.svg'
import iconPhone from '../assets/icon-phone.svg'
import { AuthCard } from '../components/AuthCard'
import { BackgroundArt } from '../components/BackgroundArt'
import { useApp } from '../context/appContext'

/**
 * Sign-up page matching Figma 11016:552 ("Pregatit sa devii influencer IT?").
 */
export function RegisterPage() {
  const { register } = useApp()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [telephone, setTelephone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (password !== confirmPassword) {
      setError('Parolele nu coincid.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await register({ fullName, telephone, email, password })
      navigate('/')
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <BackgroundArt variant="page" />

      <AuthCard title="Pregatit sa devii influencer IT?">
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <img src={iconPerson} alt="" className="auth-field-icon" aria-hidden="true" />
            <input
              type="text"
              placeholder="Full name"
              aria-label="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <img src={iconPhone} alt="" className="auth-field-icon" aria-hidden="true" />
            <input
              type="tel"
              placeholder="Telephone"
              aria-label="Telephone"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <img src={iconMail} alt="" className="auth-field-icon" aria-hidden="true" />
            <input
              type="email"
              placeholder="E-mail"
              aria-label="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <img src={iconLock} alt="" className="auth-field-icon" aria-hidden="true" />
            <input
              type="password"
              placeholder="Password"
              aria-label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <img src={iconLock} alt="" className="auth-field-icon" aria-hidden="true" />
            <input
              type="password"
              placeholder="Confirm Password"
              aria-label="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit-btn" disabled={submitting}>
            Sign up
          </button>
        </form>
      </AuthCard>
    </main>
  )
}
