import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import type { LegacyColumnDef } from '@tanstack/react-table/legacy'
import { DataTable } from '../../components/data-table.tsx'
import { FilterChips, PageHeader } from '../../components/blocks.tsx'
import { StatusBadge } from '../../components/status-badge.tsx'
import { byId, pick } from '../../domain/derive.ts'
import type { QuotationStatus } from '../../domain/types.ts'
import { formatDate, formatMoney } from '../../lib/format.ts'
import { useI18n } from '../../i18n/language.tsx'
import { useDemo } from '../../store/demo-store.tsx'

type QuoteRow = {
  id: string
  number: string
  client: string
  status: QuotationStatus
  city: string
  price: string
  valid: string
}

export function QuotationsPage() {
  const { t, locale } = useI18n()
  const { state } = useDemo()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const status = params.get('status') ?? 'all'

  const rows = useMemo<QuoteRow[]>(() => {
    return state.quotations
      .filter((quotation) => status === 'all' || quotation.status === status)
      .map((quotation) => {
        const request = byId(state.requests, quotation.requestId)
        const client = byId(state.clients, request?.clientId)
        const city = byId(state.cities, request?.cityId)
        return {
          id: quotation.id,
          number: quotation.number,
          client: client ? pick(locale, client.name) : '',
          status: quotation.status,
          city: city ? pick(locale, city.name) : '',
          price: quotation.price == null ? t('common.none') : formatMoney(quotation.price, locale),
          valid: quotation.validUntil ? formatDate(quotation.validUntil, locale) : t('common.none'),
        }
      })
  }, [locale, state.cities, state.clients, state.quotations, state.requests, status, t])

  const columns = useMemo<LegacyColumnDef<QuoteRow>[]>(
    () => [
      { accessorKey: 'number', header: t('common.quotation') },
      {
        accessorKey: 'status',
        header: t('common.status'),
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      { accessorKey: 'client', header: t('common.client') },
      { accessorKey: 'city', header: t('common.city') },
      { accessorKey: 'price', header: t('common.price') },
      { accessorKey: 'valid', header: t('common.validUntil') },
    ],
    [t],
  )

  return (
    <div>
      <PageHeader title={t('quotations.title')} subtitle={t('quotations.subtitle')} />
      <FilterChips
        value={status}
        onChange={(next) => {
          const nextParams = new URLSearchParams(params)
          if (next === 'all') nextParams.delete('status')
          else nextParams.set('status', next)
          setParams(nextParams)
        }}
        options={[
          { value: 'all', label: t('common.all') },
          { value: 'draft', label: t('status.draft') },
          { value: 'sent', label: t('status.sent') },
          { value: 'rejected', label: t('status.rejected') },
          { value: 'approved', label: t('status.approved') },
        ]}
      />
      <DataTable
        data={rows}
        columns={columns}
        empty={t('common.empty')}
        onRowClick={(row) => navigate(`/quotations/${row.id}`)}
      />
    </div>
  )
}
