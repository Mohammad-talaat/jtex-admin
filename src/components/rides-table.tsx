import { pick } from '../domain/derive.ts'
import type { RequestRecord } from '../domain/types.ts'
import { formatDate } from '../lib/format.ts'
import { useI18n } from '../i18n/language.tsx'

export function RidesTable({ request }: { request: RequestRecord }) {
  const { t, locale } = useI18n()

  function guestNames(ids: string[]) {
    return request.guests
      .filter((guest) => ids.includes(guest.id))
      .map((guest) => pick(locale, guest.name))
      .join(', ')
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-start text-slate-500">
          <tr>
            <th className="px-3 py-2 font-medium">{t('common.rides')}</th>
            <th className="px-3 py-2 font-medium">{t('common.when')}</th>
            <th className="px-3 py-2 font-medium">{t('common.from')}</th>
            <th className="px-3 py-2 font-medium">{t('common.to')}</th>
            <th className="px-3 py-2 font-medium">{t('common.guests')}</th>
            <th className="px-3 py-2 font-medium">{t('common.carsNeeded')}</th>
          </tr>
        </thead>
        <tbody>
          {request.rides.map((ride) => (
            <tr key={ride.id} className="border-t">
              <td className="px-3 py-2 font-medium">{pick(locale, ride.label)}</td>
              <td className="px-3 py-2 whitespace-nowrap">
                {formatDate(ride.date, locale)}
                {ride.time ? ` ${ride.time}` : ''}
              </td>
              <td className="px-3 py-2">{pick(locale, ride.from)}</td>
              <td className="px-3 py-2">{pick(locale, ride.to)}</td>
              <td className="px-3 py-2">{guestNames(ride.guestIds)}</td>
              <td className="px-3 py-2">{ride.vehiclesNeeded}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
