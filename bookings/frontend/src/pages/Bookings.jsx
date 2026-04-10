import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function formatDate(dateStr) {
  if (!dateStr) return ''
  return dateStr.replace('T', ' ').replace('.000Z', '')
}

export default function Bookings() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/bookings/by-hotel/${id}`)
      .then(r => r.json())
      .then(data => { setBookings(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  return (
    <div style={styles.page}>
      <div style={styles.panel}>
        <h1 style={styles.title}>Foglalások – Hotel #{id}</h1>

        {loading ? (
          <p style={styles.info}>Betöltés...</p>
        ) : bookings.length === 0 ? (
          <p style={styles.info}>Ehhez a hotelhez nincs foglalás.</p>
        ) : (
          <div style={styles.grid}>
            {bookings.map((b, i) => (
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
                      <span style={{ fontSize: '36px' }}>👤</span>
                    )}
                  </div>
                  <div style={styles.info}>
                    <strong>{b.first_name} {b.last_name}</strong>
                    <div style={styles.dates}>
                      {formatDate(b.start_date)} → {formatDate(b.end_date)}
                    </div>
                    <div style={styles.badges}>
                      <span style={styles.badge}>Felnőttek: {b.adults}</span>
                      <span style={styles.badge}>Gyerekek: {b.children}</span>
                      <span style={styles.badge}>Fiúszeretők: {b.boylovers}</span>
                    </div>
                    <div style={styles.email}>Vendég: {b.customer_email}</div>
                  </div>
                </div>
                <button onClick={() => navigate(-1)} style={styles.backBtn}>Vissza</button>
              </div>
            ))}
          </div>
        )}

        <button onClick={() => navigate('/')} style={styles.mainBackBtn}>← Vissza a főoldalra</button>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: 'calc(100vh - 60px)',
    background: '#f5f6fa',
    padding: '32px 16px',
    display: 'flex',
    justifyContent: 'center',
  },
  panel: {
    width: '100%',
    maxWidth: '1100px',
  },
  title: {
    fontSize: '1.6rem',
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
    width: '340px',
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
    width: '64px',
    height: '64px',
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
  dates: {
    fontSize: '13px',
    color: '#555',
    margin: '4px 0',
  },
  badges: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    margin: '6px 0',
  },
  badge: {
    background: '#1a73e8',
    color: '#fff',
    borderRadius: '4px',
    padding: '2px 8px',
    fontSize: '12px',
    fontWeight: 600,
  },
  email: {
    fontSize: '12px',
    color: '#888',
  },
  backBtn: {
    background: '#e8f0fe',
    border: 'none',
    borderRadius: '6px',
    padding: '6px 16px',
    fontSize: '13px',
    cursor: 'pointer',
    color: '#1a73e8',
    fontWeight: 600,
    alignSelf: 'flex-start',
  },
  mainBackBtn: {
    marginTop: '28px',
    background: '#1a73e8',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '9px 20px',
    fontSize: '14px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  info2: {
    textAlign: 'center',
    color: '#888',
    padding: '40px 0',
  },
  info: {
    textAlign: 'center',
    color: '#888',
    padding: '40px 0',
    fontSize: '1rem',
  },
}
