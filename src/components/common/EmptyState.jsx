import { VegetableIcon } from './VegetableIcon.jsx'

export function EmptyState({ title, children, action }) {
  return (
    <div className="empty">
      <VegetableIcon name="generic" size={72} />
      <strong>{title}</strong>
      <span>{children}</span>
      {action}
    </div>
  )
}
