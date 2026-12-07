import { useEffect, useMemo, useState } from 'react'
import iconChevronLeft from '../assets/icon-left.svg'
import iconChevronRight from '../assets/icon-right.svg'
import { BackgroundArt } from '../components/BackgroundArt'
import { FilterPopover } from '../components/FilterPopover'
import { SearchBar } from '../components/SearchBar'
import { TagPill } from '../components/TagPill'
import { VlogCard } from '../components/VlogCard'
import { VlogDetailModal } from '../components/VlogDetailModal'
import { useApp } from '../context/appContext'
import '../css/VlogsPage.css'

/**
 * Vlogs discovery page matching Figma 11023:548, 11041:9624, 11025:711, and 11025:931.
 */
export function VlogsPage() {
  const {
    vlogs,
    refreshVlogs,
    incrementViews,
    toggleLike,
    addComment,
    deleteComment,
  } = useApp()

  useEffect(() => {
    refreshVlogs().catch(() => {})
  }, [refreshVlogs])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState([])
  const [activeVlogId, setActiveVlogId] = useState(null)
  const [mostLikedIndex, setMostLikedIndex] = useState(0)
  const [feedIndex, setFeedIndex] = useState(0)

  const availableTags = useMemo(() => {
    const tagSet = new Set()
    vlogs.forEach((v) => v.tags?.forEach((t) => tagSet.add(t)))
    return Array.from(tagSet)
  }, [vlogs])

  const filteredVlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return vlogs.filter((vlog) => {
      const matchesSearch =
        !q ||
        vlog.title.toLowerCase().includes(q) ||
        vlog.description.toLowerCase().includes(q) ||
        vlog.tags?.some((t) => t.toLowerCase().includes(q))

      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every((tag) => vlog.tags?.includes(tag))

      return matchesSearch && matchesTags
    })
  }, [vlogs, searchQuery, selectedTags])

  const mostLikedVlogs = useMemo(
    () => [...filteredVlogs].sort((a, b) => b.likes - a.likes),
    [filteredVlogs]
  )

  const activeVlog = useMemo(
    () => vlogs.find((v) => v.id === activeVlogId) || null,
    [vlogs, activeVlogId]
  )

  const handleToggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
    setFeedIndex(0)
    setMostLikedIndex(0)
  }

  const handleClearTags = () => {
    setSelectedTags([])
    setFeedIndex(0)
    setMostLikedIndex(0)
  }

  const safeMostLikedIdx =
    mostLikedVlogs.length > 0 ? mostLikedIndex % mostLikedVlogs.length : 0
  const safeFeedIdx =
    filteredVlogs.length > 0 ? feedIndex % filteredVlogs.length : 0

  return (
    <main className="vlogs-page">
      <BackgroundArt variant="page" />

      <div className="vlogs-content">
        <SearchBar
          value={searchQuery}
          onChange={(val) => {
            setSearchQuery(val)
            setFeedIndex(0)
            setMostLikedIndex(0)
          }}
        />

        {/* Desktop & Tablet 2-Column Layout */}
        <div className="vlogs-columns">
          <section className="vlogs-main-panel" aria-label="Vloguri IT">
            <h1 className="vlogs-panel-title">VLOGURI IT</h1>

            <div className="vlogs-filter-row">
              {selectedTags.length > 0 && (
                <div className="vlogs-active-tags">
                  {selectedTags.map((tag) => (
                    <TagPill
                      key={tag}
                      label={`${tag} ×`}
                      active
                      onClick={() => handleToggleTag(tag)}
                    />
                  ))}
                </div>
              )}
              <FilterPopover
                availableTags={availableTags}
                selectedTags={selectedTags}
                onToggleTag={handleToggleTag}
                onClearTags={handleClearTags}
              />
            </div>

            <div className="vlogs-feed-grid">
              {filteredVlogs.length > 0 ? (
                filteredVlogs.map((vlog) => (
                  <VlogCard
                    key={vlog.id}
                    vlog={vlog}
                    variant="feed"
                    onOpen={(v) => setActiveVlogId(v.id)}
                    onLike={toggleLike}
                    onTagClick={handleToggleTag}
                  />
                ))
              ) : (
                <p className="vlogs-empty-msg">
                  Nu există vloguri care să corespundă căutării.
                </p>
              )}
            </div>
          </section>

          <aside className="vlogs-sidebar-panel" aria-label="Most Liked Vlogs">
            <h2 className="vlogs-sidebar-title">MOST LIKED</h2>
            <div className="vlogs-sidebar-list">
              {mostLikedVlogs.length > 0 ? (
                mostLikedVlogs.slice(0, 3).map((vlog) => (
                  <VlogCard
                    key={vlog.id}
                    vlog={vlog}
                    variant="mostLiked"
                    onOpen={(v) => setActiveVlogId(v.id)}
                    onLike={toggleLike}
                    onTagClick={handleToggleTag}
                  />
                ))
              ) : (
                <p className="vlogs-empty-msg">Niciun rezultat.</p>
              )}
            </div>
          </aside>
        </div>

        {/* Mobile Carousel Stack (Figma 11025:931) */}
        <div className="vlogs-mobile-stack">
          <div className="vlogs-filter-row">
            <FilterPopover
              availableTags={availableTags}
              selectedTags={selectedTags}
              onToggleTag={handleToggleTag}
              onClearTags={handleClearTags}
            />
          </div>

          <section
            className="vlogs-mobile-card vlogs-mobile-card--most-liked"
            aria-label="Most Liked Carousel"
          >
            <h2 className="vlogs-mobile-heading">MOST LIKED</h2>
            {mostLikedVlogs.length > 0 ? (
              <div className="vlogs-mobile-carousel">
                <button
                  type="button"
                  className="vlogs-carousel-btn"
                  aria-label="Vlogul anterior din Most Liked"
                  onClick={() =>
                    setMostLikedIndex(
                      (prev) =>
                        (prev - 1 + mostLikedVlogs.length) % mostLikedVlogs.length
                    )
                  }
                >
                  <img src={iconChevronLeft} alt="" />
                </button>
                <VlogCard
                  vlog={mostLikedVlogs[safeMostLikedIdx]}
                  variant="mostLiked"
                  onOpen={(v) => setActiveVlogId(v.id)}
                  onLike={toggleLike}
                  onTagClick={handleToggleTag}
                />
                <button
                  type="button"
                  className="vlogs-carousel-btn"
                  aria-label="Vlogul următor din Most Liked"
                  onClick={() =>
                    setMostLikedIndex(
                      (prev) => (prev + 1) % mostLikedVlogs.length
                    )
                  }
                >
                  <img src={iconChevronRight} alt="" />
                </button>
              </div>
            ) : (
              <p className="vlogs-empty-msg">Niciun rezultat.</p>
            )}
          </section>

          <section
            className="vlogs-mobile-card vlogs-mobile-card--feed"
            aria-label="Vloguri IT Carousel"
          >
            <h2 className="vlogs-mobile-heading">VLOGURI IT</h2>
            {filteredVlogs.length > 0 ? (
              <div className="vlogs-mobile-carousel">
                <button
                  type="button"
                  className="vlogs-carousel-btn"
                  aria-label="Vlogul anterior"
                  onClick={() =>
                    setFeedIndex(
                      (prev) =>
                        (prev - 1 + filteredVlogs.length) % filteredVlogs.length
                    )
                  }
                >
                  <img src={iconChevronLeft} alt="" />
                </button>
                <VlogCard
                  vlog={filteredVlogs[safeFeedIdx]}
                  variant="feed"
                  onOpen={(v) => setActiveVlogId(v.id)}
                  onLike={toggleLike}
                  onTagClick={handleToggleTag}
                />
                <button
                  type="button"
                  className="vlogs-carousel-btn"
                  aria-label="Vlogul următor"
                  onClick={() =>
                    setFeedIndex((prev) => (prev + 1) % filteredVlogs.length)
                  }
                >
                  <img src={iconChevronRight} alt="" />
                </button>
              </div>
            ) : (
              <p className="vlogs-empty-msg">
                Nu există vloguri care să corespundă căutării.
              </p>
            )}
          </section>
        </div>
      </div>

      <VlogDetailModal
        vlog={activeVlog}
        onClose={() => setActiveVlogId(null)}
        onLike={toggleLike}
        onAddComment={addComment}
        onDeleteComment={deleteComment}
        onPlay={incrementViews}
      />
    </main>
  )
}
