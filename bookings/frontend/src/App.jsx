import { Routes, Route } from 'react-router-dom'
import MyMenu from './components/MyMenu.jsx'
import Home from './pages/Home.jsx'
import Bookings from './pages/Bookings.jsx'
import SearchResult from './pages/SearchResult.jsx'

export default function App() {
  return (
    <>
      <MyMenu />
      <main style={{ paddingTop: '60px' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/hotels/:id" element={<Bookings />} />
          <Route path="/search/:searchedWord" element={<SearchResult />} />
        </Routes>
      </main>
    </>
  )
}
