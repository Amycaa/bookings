import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Stars({ count }) {
  return (
    <span>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ color: i <= count ? '#f5a623' : '#ccc', fontSize: '18px' }}>★</span>
      ))}
    </span>
  )
}

function OwnerModal({ owner, onClose }) {
  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={styles.closeBtn}>✕</button>
        {owner.owner_image && (
          <img
            src={owner.owner_image}
            alt={`${owner.first_name} ${owner.last_name}`}
            style={styles.ownerImg}
            onError={e => { e.target.style.display = 'none' }}
          />
        )}
        <h3 style={{ marginBottom: '8px' }}>{owner.first_name} {owner.last_name}</h3>
        <p style={{ color: '#666', fontSize: '14px' }}>{owner.owner_email}</p>
      </div>
    </div>
  )
}

export default function Home() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedOwner, setSelectedOwner] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetch('/api/hotels')
      .then(r => r.json())
      .then(data => { setHotels(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div style={styles.page}>
      {selectedOwner && (
        <OwnerModal owner={selectedOwner} onClose={() => setSelectedOwner(null)} />
      )}

      <div style={styles.panel}>
        <h1 style={styles.title}>Szállodák</h1>

        {loading ? (
          <p style={styles.info}>Betöltés...</p>
        ) : (
          <div style={styles.grid}>
            {hotels.map(hotel => (
              <div
                key={hotel.id}
                style={styles.card}
                onClick={() => navigate(`/hotels/${hotel.id}`)}
              >
                <div style={styles.imgWrapper}>
                  {hotel.hotel_image ? (
                    <img
                      src={hotel.hotel_image}
                      alt={hotel.name}
                      style={styles.img}
                      onError={e => { e.target.style.display = 'none' }}
                    />
                  ) : (
                    <div style={styles.imgPlaceholder}>🏨</div>
                  )}
                </div>

                <div style={styles.cardBody}>
                  <h2 style={styles.hotelName}>{hotel.name}</h2>

                  <div style={styles.starsRow}>
                    <Stars count={hotel.stars} />
                    <button
                      style={styles.ownerBtn}
                      onClick={e => {
                        e.stopPropagation()
                        setSelectedOwner(hotel)
                      }}
                    >
                      Tulajdonos
                    </button>
                  </div>

                  {hotel.description && (
                    <p style={styles.desc}>{hotel.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: 'calc(100vh - 60px)',
    backgroundImage: 'url(/backgroundImage.jpg)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start',
    padding: '40px 16px',
  },
  panel: {
    width: '100%',
    maxWidth: '1100px',
    background: 'rgba(255,255,255,0.88)',
    backdropFilter: 'blur(8px)',
    borderRadius: '12px',
    padding: '36px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
  },
  title: {
    fontSize: '2rem',
    fontWeight: 700,
    textAlign: 'center',
    marginBottom: '28px',
    color: '#111',
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    justifyContent: 'center',
  },
  card: {
    background: '#fff',
    borderRadius: '10px',
    overflow: 'hidden',
    width: '300px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.10)',
    cursor: 'pointer',
    border: '1px solid #eee',
    transition: 'transform 0.15s, box-shadow 0.15s',
  },
  imgWrapper: {
    width: '100%',
    height: '180px',
    overflow: 'hidden',
    background: '#f0f0f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  imgPlaceholder: { fontSize: '56px' },
  cardBody: { padding: '14px' },
  hotelName: {
    fontSize: '1rem',
    fontWeight: 700,
    marginBottom: '8px',
    color: '#111',
  },
  starsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '8px',
  },
  ownerBtn: {
    background: 'none',
    border: '1px solid #aaa',
    borderRadius: '4px',
    padding: '3px 10px',
    fontSize: '12px',
    cursor: 'pointer',
    color: '#333',
  },
  desc: {
    fontSize: '13px',
    color: '#555',
    marginTop: '6px',
  },
  info: {
    textAlign: 'center',
    color: '#888',
    padding: '40px 0',
  },
  // Owner modal
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.45)',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modal: {
    background: '#fff',
    borderRadius: '12px',
    padding: '32px',
    minWidth: '260px',
    maxWidth: '340px',
    textAlign: 'center',
    position: 'relative',
    boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
  },
  closeBtn: {
    position: 'absolute',
    top: '10px',
    right: '14px',
    background: 'none',
    border: 'none',
    fontSize: '18px',
    cursor: 'pointer',
    color: '#888',
  },
  ownerImg: {
    width: '90px',
    height: '90px',
    objectFit: 'cover',
    borderRadius: '50%',
    marginBottom: '14px',
    border: '3px solid #eee',
  },
}
