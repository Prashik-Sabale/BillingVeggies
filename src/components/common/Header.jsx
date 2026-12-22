import { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import Inventory from '@mui/icons-material/Inventory2Outlined'
import PointOfSale from '@mui/icons-material/PointOfSale'
import ReceiptLong from '@mui/icons-material/ReceiptLong'
import { STORE } from '../../data/storeInfo.js'

const LINKS = [
  { page: 'billing', label: 'Billing', Icon: PointOfSale },
  { page: 'products', label: 'Products', Icon: Inventory },
  { page: 'history', label: 'History', Icon: ReceiptLong },
]

function Clock() {
  const [now, setNow] = useState(() => dayjs())
  useEffect(() => {
    const timer = setInterval(() => setNow(dayjs()), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="header__clock">
      {now.format('hh:mm A')}
      <span>{now.format('ddd, DD MMM YYYY')}</span>
    </div>
  )
}

export function Header({ page }) {
  return (
    <header className="header">
      <div className="header__brand">
        <img src="/favicon.svg" alt="" />
        <span>{STORE.name}</span>
      </div>
      <nav className="header__nav" aria-label="Main">
        {LINKS.map(({ page: target, label, Icon }) => (
          <a
            key={target}
            href={`#/${target}`}
            aria-current={page === target ? 'page' : undefined}
          >
            <Icon fontSize="small" />
            {label}
          </a>
        ))}
      </nav>
      <Clock />
    </header>
  )
}
