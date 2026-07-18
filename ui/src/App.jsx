import { useState } from 'react'
import Header from './components/Header'
import OrderPage from './pages/OrderPage'
import AdminPage from './pages/AdminPage'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState('order')

  return (
    <div className="app">
      <Header activePage={activePage} onNavigate={setActivePage} />
      {activePage === 'order' ? <OrderPage /> : <AdminPage />}
    </div>
  )
}

export default App
