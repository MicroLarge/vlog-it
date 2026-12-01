/**
 * Reusable dark-gray rounded tag pill.
 */
export function TagPill({ label, active = false, onClick }) {
  if (onClick) {
    return (
      <button
        type="button"
        className={`tag-pill tag-pill--interactive ${active ? 'is-active' : ''}`}
        onClick={onClick}
      >
        {label}
      </button>
    )
  }

  return <span className="tag-pill">{label}</span>
}
