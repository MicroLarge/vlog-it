import '../css/AuthPage.css'

/**
 * Reusable centered blue authentication card matching Login, Register, and Forgot Password.
 */
export function AuthCard({ title, children, footer }) {
  return (
    <section className="auth-card" aria-labelledby="auth-card-heading">
      <h1 id="auth-card-heading" className="auth-card-title">
        {title}
      </h1>
      {children}
      {footer && <div className="auth-links">{footer}</div>}
    </section>
  )
}
