import { useEffect, useRef, useState } from 'react'
import iconClose from '../assets/icon-close.svg'
import iconLikeTurtle from '../assets/icon-like-turtle.png'
import iconPlay from '../assets/icon-play.png'
import '../css/Modals.css'
import { TagPill } from './TagPill'

/**
 * Interactive vlog detail overlay matching Figma 11023:137 / 11025:134 / 11025:1047.
 */
export function VlogDetailModal({
  vlog,
  onClose,
  onLike,
  onAddComment,
  onDeleteComment,
  onPlay,
}) {
  const [commentText, setCommentText] = useState('')
  const [commentErrorState, setCommentErrorState] = useState({ vlogId: null, message: '' })
  const [isPlaying, setIsPlaying] = useState(false)
  const viewedVlogIdRef = useRef(null)
  const commentError = commentErrorState.vlogId === vlog?.id ? commentErrorState.message : ''

  useEffect(() => {
    if (!vlog) {
      viewedVlogIdRef.current = null
    }
  }, [vlog])

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  if (!vlog) return null

  const handleVideoPlay = () => {
    if (!vlog || viewedVlogIdRef.current === vlog.id) return
    viewedVlogIdRef.current = vlog.id
    onPlay?.(vlog.id)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!commentText.trim()) return
    setCommentErrorState({ vlogId: vlog.id, message: '' })
    try {
      await onAddComment(vlog.id, commentText)
      setCommentText('')
    } catch (err) {
      setCommentErrorState({ vlogId: vlog.id, message: err.message || 'Failed to post comment' })
    }
  }

  const handleDeleteComment = async (commentId) => {
    setCommentErrorState({ vlogId: vlog.id, message: '' })
    try {
      await onDeleteComment?.(vlog.id, commentId)
    } catch (err) {
      setCommentErrorState({ vlogId: vlog.id, message: err.message || 'Failed to delete comment' })
    }
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className="modal-card vlog-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vlog-detail-title"
      >
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Închide fereastra"
          onClick={onClose}
        >
          <img src={iconClose} alt="" />
        </button>

        <div className="vlog-detail-player">
          {vlog.videoUrl ? (
            <video
              src={vlog.videoUrl}
              controls
              autoPlay={false}
              onPlay={handleVideoPlay}
            />
          ) : (
            <>
              {vlog.thumbnail && (
                <img
                  src={vlog.thumbnail}
                  alt={vlog.title}
                  className="vlog-detail-player-img"
                />
              )}
              <button
                type="button"
                className="vlog-detail-play-overlay"
                onClick={() => {
                  if (!isPlaying) {
                    handleVideoPlay()
                  }
                  setIsPlaying((prev) => !prev)
                }}
                aria-label={isPlaying ? 'Pauză video' : 'Redă video'}
              >
                <img src={iconPlay} alt="" aria-hidden="true" />
                {isPlaying && (
                  <span className="vlog-detail-playing-badge">
                    Redare preview (conectează backend-ul pentru stream video)
                  </span>
                )}
              </button>
            </>
          )}
        </div>

        <div className="vlog-detail-head">
          <h2 id="vlog-detail-title" className="vlog-detail-title">
            {vlog.title}
          </h2>
          <button
            type="button"
            className={`vlog-detail-like-btn ${vlog.liked ? 'is-liked' : ''}`}
            onClick={() => onLike(vlog.id)}
            aria-label={`Apreciază ${vlog.title}`}
            aria-pressed={vlog.liked}
          >
            <img src={iconLikeTurtle} alt="" aria-hidden="true" />
            <span>{vlog.likes}</span>
          </button>
        </div>

        <div className="vlog-detail-meta">
          <span>{vlog.views} views</span>
          <span>{vlog.createdAt}</span>
          {vlog.tags && vlog.tags.length > 0 && (
            <>
              <span>Tags:</span>
              {vlog.tags.map((tag) => (
                <TagPill key={tag} label={tag} />
              ))}
            </>
          )}
        </div>

        <p className="vlog-detail-description">{vlog.description}</p>

        <h3 className="vlog-detail-comments-title">
          {vlog.comments?.length || 0} Comments
        </h3>

        <form className="vlog-detail-comment-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={commentText}
            onChange={(e) => {
              setCommentText(e.target.value)
              if (commentError) setCommentErrorState({ vlogId: null, message: '' })
            }}
            placeholder="Leave a comment..."
            aria-label="Leave a comment"
          />
          {commentText.trim() && (
            <button type="submit" className="vlog-detail-comment-submit">
              Post
            </button>
          )}
        </form>

        {commentError && (
          <p className="auth-error" role="alert">
            {commentError}
          </p>
        )}

        {vlog.comments && vlog.comments.length > 0 && (
          <div className="vlog-detail-comments-list">
            {vlog.comments.map((comment) => (
              <div key={comment.id} className="vlog-detail-comment-item">
                <div className="vlog-detail-comment-header">
                  <div>
                    <span className="vlog-detail-comment-author">
                      {comment.author}
                    </span>
                    <span className="vlog-detail-comment-time">
                      {comment.createdAt}
                    </span>
                  </div>
                  {(comment.canDelete || vlog.isMine) && onDeleteComment && (
                    <button
                      type="button"
                      className="vlog-detail-comment-delete"
                      onClick={() => handleDeleteComment(comment.id)}
                      aria-label={`Șterge comentariul lui ${comment.author}`}
                    >
                      Delete
                    </button>
                  )}
                </div>
                <p className="vlog-detail-comment-text">{comment.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
