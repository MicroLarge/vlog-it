import iconLikeTurtle from '../assets/icon-like-turtle.png'
import iconPlay from '../assets/icon-play.png'
import '../css/VlogCard.css'
import { TagPill } from './TagPill'

/**
 * Reusable vlog card supporting feed, mostLiked sidebar, and profile grid variants.
 */
export function VlogCard({
  vlog,
  variant = 'feed',
  onOpen,
  onLike,
  onOpenManage,
  onTagClick,
}) {
  const isProfile = variant === 'profile'

  return (
    <article className={`vlog-card vlog-card--${variant}`}>
      <button
        type="button"
        className="vlog-card-thumb-btn"
        onClick={() => onOpen(vlog)}
        aria-label={`Deschide ${vlog.title}`}
      >
        {vlog.thumbnail && (
          <img
            src={vlog.thumbnail}
            alt={vlog.title}
            className="vlog-card-thumb-img"
          />
        )}
        <img src={iconPlay} alt="" className="vlog-card-play-icon" aria-hidden="true" />
      </button>

      <div className="vlog-card-header">
        <button
          type="button"
          className="vlog-card-title-btn"
          onClick={() => onOpen(vlog)}
        >
          {vlog.title}
        </button>

        {isProfile ? (
          <button
            type="button"
            className="vlog-card-dots-btn"
            aria-label={`Opțiuni pentru ${vlog.title}`}
            onClick={() => onOpenManage?.(vlog)}
          >
            <span className="vlog-card-dot" />
            <span className="vlog-card-dot" />
            <span className="vlog-card-dot" />
          </button>
        ) : (
          <button
            type="button"
            className={`vlog-card-like-btn ${vlog.liked ? 'is-liked' : ''}`}
            onClick={() => onLike?.(vlog.id)}
            aria-label={`Apreciază ${vlog.title}`}
            aria-pressed={vlog.liked}
          >
            <img src={iconLikeTurtle} alt="" aria-hidden="true" />
            <span>{vlog.likes}</span>
          </button>
        )}
      </div>

      {isProfile ? (
        <div className="vlog-card-profile-views">
          <span className="vlog-card-mini-triangle" aria-hidden="true" />
          <span>{vlog.views}</span>
        </div>
      ) : (
        <>
          <div className="vlog-card-views">{vlog.views} views</div>
          {vlog.tags && vlog.tags.length > 0 && (
            <div className="vlog-card-tags-row">
              <span className="vlog-card-tags-label">Tags:</span>
              {vlog.tags.map((tag) => (
                <TagPill
                  key={tag}
                  label={tag}
                  onClick={onTagClick ? () => onTagClick(tag) : undefined}
                />
              ))}
            </div>
          )}
        </>
      )}
    </article>
  )
}
