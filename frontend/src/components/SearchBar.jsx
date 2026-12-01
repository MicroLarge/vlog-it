import iconSearch from '../assets/icon-search.svg'

/**
 * Rounded pill search input used at the top of the vlogs discovery page.
 */
export function SearchBar({ value, onChange, placeholder = 'Search' }) {
  return (
    <div className="search-bar">
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <img src={iconSearch} alt="" className="search-bar-icon" aria-hidden="true" />
    </div>
  )
}
