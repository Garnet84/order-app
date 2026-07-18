import americanoIce from '../assets/menus/americano-ice.jpg'
import americanoHot from '../assets/menus/americano-hot.jpg'
import cafeLatte from '../assets/menus/cafe-latte.jpg'

export const MENUS = [
  {
    id: 1,
    name: '아메리카노(ICE)',
    price: 4000,
    description: '시원하고 깔끔한 아이스 아메리카노',
    image: americanoIce,
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 2,
    name: '아메리카노(HOT)',
    price: 4000,
    description: '따뜻하고 진한 핫 아메리카노',
    image: americanoHot,
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 3,
    name: '카페라떼',
    price: 5000,
    description: '부드러운 우유와 에스프레소의 조화',
    image: cafeLatte,
    options: [
      { name: '샷 추가', price: 500 },
      { name: '시럽 추가', price: 0 },
    ],
  },
]

export function formatPrice(amount) {
  return `${amount.toLocaleString('ko-KR')}원`
}

export function sameOptions(a, b) {
  const left = [...a].sort().join('|')
  const right = [...b].sort().join('|')
  return left === right
}
