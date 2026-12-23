import { useRef } from 'react'
import dayjs from 'dayjs'
import Button from '@mui/material/Button'
import FileDownload from '@mui/icons-material/FileDownloadOutlined'
import FileUpload from '@mui/icons-material/FileUploadOutlined'
import { createBackup, parseBackup } from '../../utils/backup.js'
import { downloadFile } from '../../utils/download.js'

export function BackupButtons({ shop, confirm, notify, report }) {
  const input = useRef(null)

  const exportBackup = () => {
    const { products, customers, bills, payments, invoiceCounter } = shop
    const backup = createBackup(
      { products, customers, bills, payments, invoiceCounter },
      Date.now(),
    )
    const name = `mahakal-backup-${dayjs().format('YYYY-MM-DD-HHmm')}.json`
    downloadFile(new Blob([JSON.stringify(backup)], { type: 'application/json' }), name)
    notify({ message: `Backup downloaded as ${name}` })
  }

  const importBackup = async (event) => {
    const [file] = event.target.files
    // Lets the same file be chosen again.
    event.target.value = ''
    if (!file) return
    const text = await file.text().catch(() => '')
    const { data, error } = parseBackup(text)
    if (error) {
      notify({ message: error, severity: 'error' })
      return
    }
    confirm({
      title: 'Replace everything with this backup?',
      message: `The backup has ${data.bills.length} bills, ${data.customers.length} customers, ${data.payments.length} payments and ${data.products.length} products. You now have ${shop.bills.length} bills, ${shop.customers.length} customers, ${shop.payments.length} payments and ${shop.products.length} products, which will be replaced. Export a backup first if you may need them.`,
      confirmLabel: 'Replace all data',
      onConfirm: () => report(shop.restore(data), 'Backup restored'),
    })
  }

  return (
    <div className="page__actions no-print">
      <Button variant="outlined" startIcon={<FileDownload />} onClick={exportBackup}>
        Export backup
      </Button>
      <Button
        variant="outlined"
        startIcon={<FileUpload />}
        onClick={() => input.current.click()}
      >
        Import backup
      </Button>
      <input
        ref={input}
        hidden
        type="file"
        accept=".json,application/json"
        aria-label="Backup file"
        onChange={importBackup}
      />
    </div>
  )
}
