import './AdminDashboard.css'

function AdminDashboard({ statistics }) {
  return (
    <div className="admin-dashboard">
      <h2 className="dashboard-title">관리자 대시보드</h2>
      <div className="dashboard-stats">
        <div className="stat-item">
          <span className="stat-label">총 주문</span>
          <span className="stat-value">{statistics.totalOrders}</span>
        </div>
        <div className="stat-divider">/</div>
        <div className="stat-item">
          <span className="stat-label">대기 중</span>
          <span className="stat-value">{statistics.pendingOrders}</span>
        </div>
        <div className="stat-divider">/</div>
        <div className="stat-item">
          <span className="stat-label">주문 접수</span>
          <span className="stat-value">{statistics.receivedOrders}</span>
        </div>
        <div className="stat-divider">/</div>
        <div className="stat-item">
          <span className="stat-label">제조 중</span>
          <span className="stat-value">{statistics.inProductionOrders}</span>
        </div>
        <div className="stat-divider">/</div>
        <div className="stat-item">
          <span className="stat-label">제조 완료</span>
          <span className="stat-value">{statistics.completedOrders}</span>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard

