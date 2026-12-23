import { useState } from 'react'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import Print from '@mui/icons-material/Print'
import WhatsApp from '@mui/icons-material/WhatsApp'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import {
  formatDateTime,
  formatMoney,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
} from '../../utils/format.js'
import { isWholesale } from '../../utils/invoiceGenerator.js'

export function BillingHistoryTable({ bills, onView, onReprint, onShare, onDelete }) {
  const [page, setPage] = useState(0)
  const [size, setSize] = useState(25)
  // Filtering or deleting can leave the chosen page past the end.
  const current = Math.min(page, Math.ceil(bills.length / size) - 1)

  const actions = [
    { label: 'View bill', Icon: VisibilityOutlined, run: onView },
    { label: 'Reprint bill', Icon: Print, run: onReprint },
    { label: 'Send via WhatsApp', Icon: WhatsApp, run: onShare },
    { label: 'Delete bill', Icon: DeleteOutlined, run: onDelete, color: 'error' },
  ]
  return (
    <>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Bill number</TableCell>
              <TableCell>Date and time</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell align="right">Items</TableCell>
              <TableCell align="right">Total amount</TableCell>
              <TableCell>Payment method</TableCell>
              <TableCell>Payment status</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bills.slice(current * size, (current + 1) * size).map((bill) => {
              const status = PAYMENT_STATUS[bill.paymentStatus]
              return (
                <TableRow key={bill.billNumber} hover>
                  <TableCell sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {bill.billNumber}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {formatDateTime(bill.createdAt)}
                  </TableCell>
                  <TableCell className="bill-buyer">
                    {bill.customer?.name || bill.customer?.mobile || 'Walk-in'}
                    <small>{isWholesale(bill) ? 'Wholesale' : 'Retail'}</small>
                  </TableCell>
                  <TableCell align="right">{bill.itemCount}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    {formatMoney(bill.grandTotal)}
                  </TableCell>
                  <TableCell>{PAYMENT_METHODS[bill.paymentMethod]}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      variant="outlined"
                      color={status.color}
                      label={
                        bill.balance > 0
                          ? `${status.label}, ${formatMoney(bill.balance)} due`
                          : status.label
                      }
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    {actions.map(({ label, Icon, run, color }) => (
                      <Tooltip key={label} title={label}>
                        <IconButton
                          color={color}
                          aria-label={`${label}: ${bill.billNumber}`}
                          onClick={() => run(bill)}
                        >
                          <Icon />
                        </IconButton>
                      </Tooltip>
                    ))}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={bills.length}
        page={current}
        rowsPerPage={size}
        rowsPerPageOptions={[25, 50, 100]}
        labelRowsPerPage="Bills per page"
        onPageChange={(_, next) => setPage(next)}
        onRowsPerPageChange={(event) => {
          setSize(Number(event.target.value))
          setPage(0)
        }}
      />
    </>
  )
}
