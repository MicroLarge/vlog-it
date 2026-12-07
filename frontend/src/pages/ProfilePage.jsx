import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import iconCamera from '../assets/icon-camera.png'
import { BackgroundArt } from '../components/BackgroundArt'
import { CreateVlogModal } from '../components/CreateVlogModal'
import { EditProfileModal } from '../components/EditProfileModal'
import { FilterPopover } from '../components/FilterPopover'
import { ManageVlogModal } from '../components/ManageVlogModal'
import { VlogCard } from '../components/VlogCard'
import { VlogDetailModal } from '../components/VlogDetailModal'
import { useApp } from '../context/appContext'
import '../css/ProfilePage.css'

/**
 * User profile page matching Figma 11017:805, 11017:1119, and 5146:930.
 */
export function ProfilePage() {
  const {
    isLoggedIn,
    loading,
    user,
    vlogs,
    refreshVlogs,
    updateProfile,
    incrementViews,
    toggleLike,
    addComment,
    deleteComment,
    createVlog,
    updateVlog,
    deleteVlog,
  } = useApp()

  useEffect(() => {
    refreshVlogs().catch(() => {})
  }, [refreshVlogs])

  const [selectedTags, setSelectedTags] = useState([])
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false)
  const [manageVlogId, setManageVlogId] = useState(null)
  const [detailVlogId, setDetailVlogId] = useState(null)

  const myVlogs = useMemo(() => vlogs.filter((v) => v.isMine), [vlogs])

  const availableTags = useMemo(() => {
    const tagSet = new Set()
    myVlogs.forEach((v) => v.tags?.forEach((t) => tagSet.add(t)))
    return Array.from(tagSet)
  }, [myVlogs])

  const visibleVlogs = useMemo(() => {
    if (selectedTags.length === 0) return myVlogs
    return myVlogs.filter((vlog) =>
      selectedTags.every((tag) => vlog.tags?.includes(tag))
    )
  }, [myVlogs, selectedTags])

  const activeDetailVlog = useMemo(
    () => vlogs.find((v) => v.id === detailVlogId) || null,
    [vlogs, detailVlogId]
  )

  const activeManageVlog = useMemo(
    () => vlogs.find((v) => v.id === manageVlogId) || null,
    [vlogs, manageVlogId]
  )

  const handleToggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  if (loading) return null
  if (!isLoggedIn || !user) return <Navigate to="/login" replace />

  return (
    <main className="profile-page">
      <BackgroundArt variant="page" />

      <section className="profile-card" aria-label="Profil utilizator">
        <div className="profile-header">
          <button
            type="button"
            className="profile-avatar-btn"
            aria-label="Editează fotografia de profil"
            onClick={() => setIsEditProfileOpen(true)}
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="profile-avatar-img"
              />
            ) : (
              <img
                src={iconCamera}
                alt=""
                className="profile-avatar-camera"
                aria-hidden="true"
              />
            )}
          </button>

          <div className="profile-info">
            <h1 className="profile-username">{user.username}</h1>
            <div className="profile-sub-row">
              <span className="profile-subscribers">
                Subscribers : {user.subscribers}
              </span>
              <button
                type="button"
                className="profile-action-btn"
                onClick={() => setIsEditProfileOpen(true)}
              >
                Edit Profile
              </button>
            </div>
          </div>
        </div>

        <div className="profile-toolbar">
          <div className="profile-toolbar-left">
            <button
              type="button"
              className="profile-action-btn"
              onClick={() => setIsCreateOpen(true)}
            >
              Create Post
            </button>
          </div>

          <h2 className="profile-toolbar-title">My Vlogs</h2>

          <div className="profile-toolbar-right">
            <FilterPopover
              availableTags={availableTags}
              selectedTags={selectedTags}
              onToggleTag={handleToggleTag}
              onClearTags={() => setSelectedTags([])}
            />
          </div>
        </div>

        <div className="profile-vlogs-grid">
          {visibleVlogs.length > 0 ? (
            visibleVlogs.map((vlog) => (
              <VlogCard
                key={vlog.id}
                vlog={vlog}
                variant="profile"
                onOpen={(v) => setDetailVlogId(v.id)}
                onOpenManage={(v) => setManageVlogId(v.id)}
              />
            ))
          ) : (
            <p className="profile-empty">
              Nu ai niciun vlog pentru filtrele selectate.
            </p>
          )}
        </div>
      </section>

      <CreateVlogModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={createVlog}
      />

      <ManageVlogModal
        vlog={activeManageVlog}
        onClose={() => setManageVlogId(null)}
        onSave={updateVlog}
        onDelete={deleteVlog}
      />

      <VlogDetailModal
        vlog={activeDetailVlog}
        onClose={() => setDetailVlogId(null)}
        onLike={toggleLike}
        onAddComment={addComment}
        onDeleteComment={deleteComment}
        onPlay={incrementViews}
      />

      <EditProfileModal
        isOpen={isEditProfileOpen}
        user={user}
        onClose={() => setIsEditProfileOpen(false)}
        onSave={updateProfile}
      />
    </main>
  )
}
