import { useState } from 'react'
import { formatPrice } from '../data/menus'
import { getImageUrl } from '../api/client'

function MenuCard({ menu, onAdd, remainingStock }) {
  const [selectedOptionIds, setSelectedOptionIds] = useState([])
  const isSoldOut = remainingStock <= 0

  function toggleOption(optionId) {
    setSelectedOptionIds((prev) =>
      prev.includes(optionId)
        ? prev.filter((id) => id !== optionId)
        : [...prev, optionId],
    )
  }

  function handleAdd() {
    if (isSoldOut) return

    const selectedOptions = menu.options.filter((option) =>
      selectedOptionIds.includes(option.id),
    )
    const optionExtra = selectedOptions.reduce(
      (sum, option) => sum + option.price,
      0,
    )

    onAdd({
      menuId: menu.id,
      name: menu.name,
      options: selectedOptions.map((option) => option.name).sort(),
      optionIds: [...selectedOptionIds].sort((a, b) => a - b),
      unitPrice: menu.price + optionExtra,
      quantity: 1,
    })
    setSelectedOptionIds([])
  }

  return (
    <article className={`menu-card${isSoldOut ? ' sold-out' : ''}`}>
      <div className="menu-image-wrap">
        <img
          className="menu-image"
          src={getImageUrl(menu.imageUrl || menu.image)}
          alt={menu.name}
        />
        {isSoldOut && <span className="sold-out-badge">품절</span>}
      </div>
      <h3 className="menu-name">{menu.name}</h3>
      <p className="menu-price">{formatPrice(menu.price)}</p>
      <p className="menu-description">{menu.description}</p>
      <div className="menu-options">
        {menu.options.map((option) => (
          <label key={option.id} className="option-label">
            <input
              type="checkbox"
              checked={selectedOptionIds.includes(option.id)}
              onChange={() => toggleOption(option.id)}
              disabled={isSoldOut}
            />
            <span>
              {option.name} (+{formatPrice(option.price)})
            </span>
          </label>
        ))}
      </div>
      <button
        type="button"
        className="btn-primary"
        onClick={handleAdd}
        disabled={isSoldOut}
      >
        {isSoldOut ? '품절' : '담기'}
      </button>
    </article>
  )
}

export default MenuCard
