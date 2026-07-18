import { useState } from 'react'
import { formatPrice } from '../data/menus'

function MenuCard({ menu, onAdd, remainingStock }) {
  const [selectedOptions, setSelectedOptions] = useState([])
  const isSoldOut = remainingStock <= 0

  function toggleOption(optionName) {
    setSelectedOptions((prev) =>
      prev.includes(optionName)
        ? prev.filter((name) => name !== optionName)
        : [...prev, optionName],
    )
  }

  function handleAdd() {
    if (isSoldOut) return

    const optionExtra = menu.options
      .filter((option) => selectedOptions.includes(option.name))
      .reduce((sum, option) => sum + option.price, 0)

    onAdd({
      menuId: menu.id,
      name: menu.name,
      options: [...selectedOptions].sort(),
      unitPrice: menu.price + optionExtra,
      quantity: 1,
    })
    setSelectedOptions([])
  }

  return (
    <article className={`menu-card${isSoldOut ? ' sold-out' : ''}`}>
      <div className="menu-image-wrap">
        <img className="menu-image" src={menu.image} alt={menu.name} />
        {isSoldOut && <span className="sold-out-badge">품절</span>}
      </div>
      <h3 className="menu-name">{menu.name}</h3>
      <p className="menu-price">{formatPrice(menu.price)}</p>
      <p className="menu-description">{menu.description}</p>
      <div className="menu-options">
        {menu.options.map((option) => (
          <label key={option.name} className="option-label">
            <input
              type="checkbox"
              checked={selectedOptions.includes(option.name)}
              onChange={() => toggleOption(option.name)}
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
