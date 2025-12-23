import './Header.css'

function Header({ currentPage = 'order' }) {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">COZY</div>
        <nav className="nav-buttons">
          <button 
            className={`nav-button ${currentPage === 'order' ? 'active' : ''}`}
            onClick={() => window.location.href = '/'}
          >
            주문하기
          </button>
          <button 
            className={`nav-button ${currentPage === 'admin' ? 'active' : ''}`}
            onClick={() => window.location.href = '/admin'}
          >
            관리자
          </button>
        </nav>
      </div>
    </header>
  )
}

export default Header

