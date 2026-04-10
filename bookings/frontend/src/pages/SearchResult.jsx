import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function formatDate(dateStr) {
  if (!dateStr) return ''
  return dateStr.replace('T', ' ').replace('.000Z', '')
}

export default function SearchResult() {
  const { searchedWord } = useParams()
  const navigate = useNavigate()
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!searchedWord || searchedWord.length < 3) {
      setLoading(false)
      return
    }
    setLoading(true)
    fetch(`/api/bookings/by-search/${encodeURIComponent(searchedWord)}`)
      .then(r => r.json())
      .then(data => { setResults(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [searchedWord])

  if (!searchedWord || searchedWord.length < 3) {
    return (
      <div style={styles.page}>
        <p style={styles.warn}>A kereséshez legalább 3 karakter szükséges.</p>
      </div>
    )
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Keresés: {searchedWord}</h1>

      {loading ? (
        <p style={styles.info}>Keresés folyamatban...</p>
      ) : results.length === 0 ? (
        <div style={styles.noResult}>Nincs találat a keresésre.</div>
      ) : (
        <div style={styles.grid}>
          {results.map((b, i) => (
            <div key={i} style={styles.card}>
              <div style={styles.cardTop}>
                <div style={styles.imgWrapper}>
                  {b.customer_image ? (
                    <img
                      src={b.customer_image}
                      alt={`${b.first_name} ${b.last_name}`}
                      style={styles.img}
                      onError={e => { e.target.style.display = 'none' }}
                    />
                  ) : (
                    <span style={{ fontSize: '32px' }}>👤</span>
                  )}
                </div>
                <div style={styles.info}>
                  <strong style={styles.name}>{b.first_name} {b.last_name}</strong>
                  <div style={styles.hotelName}>{b.name}</div>
                  <div style={styles.dates}>
                    {formatDate(b.start_date)} –<br />{formatDate(b.end_date)}
                  </div>
                </div>
              </div>
              <button
                style={styles.hotelBtn}
                onClick={() => navigate(`/hotels/${b.hotel_id}`)}
              >
                Hotel megtekintése
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  page: {
    minHeight: 'calc(100vh - 60px)',
    background: '#f5f6fa',
    padding: '32px 20px',
    maxWidth: '1100px',
    margin: '0 auto',
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: 700,
    marginBottom: '24px',
    color: '#111',
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '16px',
  },
  card: {
    background: '#fff',
    borderRadius: '10px',
    padding: '16px',
    width: '320px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    border: '1px solid #eee',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  cardTop: {
    display: 'flex',
    gap: '14px',
    alignItems: 'flex-start',
  },
  imgWrapper: {
    width: '60px',
    height: '60px',
    borderRadius: '6px',
    overflow: 'hidden',
    background: '#f0f0f0',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  info: { flex: 1 },
  name: {
    fontSize: '1rem',
    fontWeight: 700,
    display: 'block',
    marginBottom: '2px',
  },
  hotelName: {
    fontSize: '13px',
    color: '#555',
    marginBottom: '4px',
  },
  dates: {
    fontSize: '13px',
    color: '#777',
    lineHeight: 1.5,
  },
  hotelBtn: {
    background: '#1a73e8',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 16px',
    fontSize: '13px',
    cursor: 'pointer',
    fontWeight: 600,
    alignSelf: 'flex-start',
  },
  noResult: {
    background: '#fffbe6',
    border: '1px solid #ffe58f',
    borderRadius: '8px',
    padding: '16px 20px',
    color: '#ad8b00',
    fontSize: '15px',
  },
  info: {
    color: '#888',
    padding: '40px 0',
  },
  warn: {
    color: '#888',
    padding: '40px 0',
    textAlign: 'center',
  },
}
