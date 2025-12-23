import { useState } from 'react'
import './MenuCard.css'

function MenuCard({ menuItem, onAddToCart }) {
  const [selectedOptions, setSelectedOptions] = useState([])

  const handleOptionChange = (option) => {
    setSelectedOptions(prev => {
      const isSelected = prev.find(opt => opt.id === option.id)
      if (isSelected) {
        return prev.filter(opt => opt.id !== option.id)
      } else {
        return [...prev, option]
      }
    })
  }

  const handleAddToCart = () => {
    onAddToCart(menuItem, selectedOptions)
    // 담기 후 옵션 초기화
    setSelectedOptions([])
  }

  const calculatePrice = () => {
    const optionPrice = selectedOptions.reduce((sum, opt) => sum + opt.price, 0)
    return menuItem.price + optionPrice
  }

  return (
    <div className="menu-card">
      <div className="menu-image">
        {menuItem.imageUrl ? (
          <img src={menuItem.imageUrl} alt={menuItem.name} className="menu-image-img" />
        ) : (
          <div className="image-placeholder">이미지</div>
        )}
      </div>
      <div className="menu-info">
        <h3 className="menu-name">{menuItem.name}</h3>
        <p className="menu-price">{menuItem.price.toLocaleString()}원</p>
        <p className="menu-description">{menuItem.description}</p>
        <div className="menu-options">
          {menuItem.options.map(option => (
            <label key={option.id} className="option-label">
              <input
                type="checkbox"
                checked={selectedOptions.some(opt => opt.id === option.id)}
                onChange={() => handleOptionChange(option)}
              />
              <span>
                {option.name} {option.price > 0 && `(+${option.price.toLocaleString()}원)`}
                {option.price === 0 && '(+0원)'}
              </span>
            </label>
          ))}
        </div>
        <button className="add-to-cart-button" onClick={handleAddToCart}>
          담기
        </button>
      </div>
    </div>
  )
}

export default MenuCard

