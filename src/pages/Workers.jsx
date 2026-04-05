import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import WorkerCard from '../components/WorkerCard'
import { API_URL } from '../config'
import './Workers.css'

function Workers() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [workers, setWorkers] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    availability: searchParams.get('availability') || ''
  })

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchWorkers()
  }, [filters])

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/categories`)
      setCategories(res.data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchWorkers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.category) params.append('category', filters.category)
      if (filters.availability) params.append('availability', filters.availability)
      
      const res = await axios.get(`${API_URL}/api/workers?${params}`)
      setWorkers(res.data)
    } catch (error) {
      console.error('Error fetching workers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value })
    if (key === 'category') {
      if (value) {
        setSearchParams({ category: value })
      } else {
        setSearchParams({})
      }
    }
  }

  const clearFilters = () => {
    setFilters({ category: '', availability: '' })
    setSearchParams({})
  }

  return (
    <div className="workers-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">Find Skilled Workers</h1>
          <p className="page-subtitle">
            Browse through our list of verified and skilled workers
          </p>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filters-grid">
            <div className="filter-group">
              <label>Category</label>
              <select 
                value={filters.category} 
                onChange={(e) => handleFilterChange('category', e.target.value)}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id || cat.id} value={cat.name}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Availability</label>
              <select 
                value={filters.availability} 
                onChange={(e) => handleFilterChange('availability', e.target.value)}
              >
                <option value="">All</option>
                <option value="available">Available Now</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </select>
            </div>

            <button className="btn btn-secondary clear-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>

          <div className="results-count">
            Found <span>{workers.length}</span> workers
            {filters.category && ` in ${filters.category}`}
          </div>
        </div>

        {/* Workers Grid */}
        {loading ? (
          <div className="loader">
            <div className="spinner"></div>
          </div>
        ) : workers.length > 0 ? (
          <div className="workers-grid grid grid-4">
            {workers.map((worker) => (
              <WorkerCard key={worker._id || worker.id} worker={worker} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="icon">🔍</div>
            <h3>No workers found</h3>
            <p>Try adjusting your filters or check back later</p>
            <button className="btn btn-primary" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Workers



