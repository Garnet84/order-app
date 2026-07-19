export function formatPrice(amount) {
  return `${Number(amount || 0).toLocaleString('ko-KR')}원`
}
