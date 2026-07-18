import { useState } from 'react'
import { formatPrice } from '../data/menus'

function MenuCard({ menu, onAdd }) {
  const [selectedOptions, setSelectedOptions] = useState([])

  function toggleOption(optionName) {
    setSelectedOptions((prev) =>
      prev.includes(optionName)
        ? prev.filter((name) => name !== optionName)
        : [...prev, optionName],
    )
  }

  function handleAdd() {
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
    <article className="menu-card">
      <img className="menu-image" src={menu.image} alt={menu.name} />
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
            />
            <span>
              {option.name} (+{formatPrice(option.price)})
            </span>
          </label>
        ))}
      </div>
      <button type="button" className="btn-primary" onClick={handleAdd}>
        담기
      </button>
    </article>
  )
}

export default MenuCard
