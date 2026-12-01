import { useEffect, useRef, useState } from 'react'
import iconFilter from '../assets/icon-filter.png'
import '../css/FilterPopover.css'
import { TagPill } from './TagPill'

/**
 * Filters button and #688fd0 "FILTER BY TAGS" popover matching Figma 11041:9624.
 */
export function FilterPopover({
  availableTags,
  selectedTags,
  onToggleTag,
  onClearTags,
}) {
  const [open, setOpen] = useState(false)
  const [tagQuery, setTagQuery] = useState('')
  const wrapperRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handleOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  const filteredTags = availableTags.filter((tag) =>
    tag.toLowerCase().includes(tagQuery.trim().toLowerCase())
  )

  return (
    <div className="filter-wrapper" ref={wrapperRef}>
      <button
        type="button"
        className="filter-trigger-btn"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <img src={iconFilter} alt="" aria-hidden="true" />
        <span>Filters</span>
        {selectedTags.length > 0 && (
          <span className="filter-badge">{selectedTags.length}</span>
        )}
      </button>

      {open && (
        <div className="filter-popover" role="dialog" aria-label="Filter by tags">
          <h3 className="filter-popover-title">FILTER BY TAGS</h3>
          <input
            type="text"
            className="filter-popover-search"
            placeholder="Search..."
            value={tagQuery}
            onChange={(e) => setTagQuery(e.target.value)}
            aria-label="Search tags"
          />
          <div className="filter-popover-tags">
            {filteredTags.length > 0 ? (
              filteredTags.map((tag) => (
                <TagPill
                  key={tag}
                  label={tag}
                  active={selectedTags.includes(tag)}
                  onClick={() => onToggleTag(tag)}
                />
              ))
            ) : (
              <p className="filter-popover-empty">Niciun tag găsit.</p>
            )}
          </div>
          {selectedTags.length > 0 && (
            <button
              type="button"
              className="filter-popover-clear"
              onClick={onClearTags}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  )
}
