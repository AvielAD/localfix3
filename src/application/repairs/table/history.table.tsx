'use client'
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DateTime } from "luxon"
import { RepairByFilters, RepairResumeDto } from "../dto/repair.dto"
import { FormatMedDate } from "@/Utilities/DateTimeHelpers/FormattingDate"
import { AssingStateColor, TreeStates } from "@/UtilitiesLocal/StateChange"

const stateChips: Array<{ label: string, states: number[] }> = [
    { label: "Aceptadas", states: [1] },
    { label: "Activas", states: [1, 2, 3, 5, 7] },
    { label: "Iniciadas", states: [2] },
    { label: "Pausadas", states: [3] },
    { label: "Terminadas", states: [5] },
    { label: "Entregadas", states: [6] },
    { label: "Canceladas", states: [4] },
    { label: "Todas", states: [0] },
]

const dateTypes = [
    { value: 0, label: "Sin fecha" },
    { value: 1, label: "Recepcion" },
    { value: 2, label: "Entrega" },
    { value: 3, label: "Estado reciente" },
]

const inputClass = "border border-secondary-300 text-secondary-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2"

const ToIsoStart = (date: string) => DateTime.fromISO(date).startOf("day").toUTC().toISO()
const ToIsoEnd = (date: string) => DateTime.fromISO(date).endOf("day").toUTC().toISO()

const StateBadge = ({ code }: { code: string }) => (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${AssingStateColor(code) ?? "bg-secondary-200 text-secondary-800"}`}>
        {TreeStates.find(x => x.name === code)?.trad ?? code}
    </span>
)

const HistoryTable = (props: {
    data: Array<RepairResumeDto>,
    filters: RepairByFilters,
    onChange: (changes: Partial<RepairByFilters>) => void
}) => {
    const router = useRouter()
    const [search, setSearch] = useState(props.filters.name ?? "")
    const [dateType, setDateType] = useState(props.filters.typeDateSearch ?? 0)
    const [dateStart, setDateStart] = useState(DateTime.now().startOf("month").toISODate()!)
    const [dateEnd, setDateEnd] = useState(DateTime.now().endOf("month").toISODate()!)

    useEffect(() => {
        const t = setTimeout(() => {
            if ((props.filters.name ?? "") !== search) props.onChange({ name: search || null })
        }, 400)
        return () => clearTimeout(t)
    }, [search])

    const applyDates = (type: number, start: string, end: string) => {
        setDateType(type)
        props.onChange({
            typeDateSearch: type,
            dateStart: type > 0 && start ? ToIsoStart(start) : null,
            dateEnd: type > 0 && end ? ToIsoEnd(end) : null
        })
    }

    const isChipActive = (states: number[]) =>
        JSON.stringify([...(props.filters.states ?? [])].sort()) === JSON.stringify([...states].sort())

    const open = (uuid: string) => router.push(`/dashboard/reparaciones/details/${uuid}`)

    return (
        <div className="mt-3 space-y-3">
            <div className="rounded-xl border border-secondary-200 bg-white shadow-xs p-4 space-y-3">
                <div className="relative">
                    <i className="bi bi-search absolute start-3 top-1/2 -translate-y-1/2 text-secondary-400"></i>
                    <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por cliente, marca o modelo..."
                        className={`${inputClass} ps-9 p-2.5`} />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                    {stateChips.map(chip => (
                        <button key={chip.label} type="button" onClick={() => props.onChange({ states: chip.states })}
                            className={`shrink-0 px-3 py-1 rounded-full text-sm font-medium border transition ${isChipActive(chip.states) ? "bg-primary-500 border-primary-500 text-white" : "bg-white border-secondary-300 text-secondary-700 hover:bg-secondary-100"}`}>
                            {chip.label}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
                    <label className="text-xs text-secondary-500">Filtrar por fecha de
                        <select value={dateType} onChange={(e) => applyDates(Number(e.target.value), dateStart, dateEnd)} className={inputClass}>
                            {dateTypes.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                        </select>
                    </label>
                    <label className="text-xs text-secondary-500">Desde
                        <input type="date" value={dateStart} disabled={dateType === 0} className={`${inputClass} disabled:opacity-50`}
                            onChange={(e) => { setDateStart(e.target.value); applyDates(dateType, e.target.value, dateEnd) }} />
                    </label>
                    <label className="text-xs text-secondary-500">Hasta
                        <input type="date" value={dateEnd} disabled={dateType === 0} className={`${inputClass} disabled:opacity-50`}
                            onChange={(e) => { setDateEnd(e.target.value); applyDates(dateType, dateStart, e.target.value) }} />
                    </label>
                </div>
            </div>

            <p className="text-sm text-secondary-500 px-1">{props.data.length} reparacion{props.data.length === 1 ? "" : "es"}</p>

            {props.data.length === 0
                ? <div className="rounded-xl border border-dashed border-secondary-300 bg-white p-10 text-center text-secondary-500">
                    <i className="bi bi-inbox text-3xl"></i>
                    <p className="mt-2">No se encontraron reparaciones con estos filtros</p>
                </div>
                : <>
                    <div className="hidden md:block rounded-xl border border-secondary-200 bg-white shadow-xs overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-secondary-50 text-secondary-500 text-xs uppercase">
                                <tr>
                                    <th className="px-4 py-3">Equipo</th>
                                    <th className="px-4 py-3">Estado</th>
                                    <th className="px-4 py-3">Recepcion</th>
                                    <th className="px-4 py-3">Entrega</th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-secondary-100">
                                {props.data.map(item => (
                                    <tr key={item.uuid} onClick={() => open(item.uuid)} className="cursor-pointer hover:bg-primary-50">
                                        <td className="px-4 py-3 font-medium">{item.brand} {item.model}</td>
                                        <td className="px-4 py-3"><StateBadge code={item.state.nombre} /></td>
                                        <td className="px-4 py-3 text-secondary-600">{FormatMedDate(item.dateReception)}</td>
                                        <td className="px-4 py-3 text-secondary-600">{FormatMedDate(item.dateDelivery)}</td>
                                        <td className="px-4 py-3 text-end text-primary-500"><i className="bi bi-chevron-right"></i></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <ul className="md:hidden space-y-2">
                        {props.data.map(item => (
                            <li key={item.uuid} onClick={() => open(item.uuid)} className="rounded-xl border border-secondary-200 bg-white shadow-xs p-4 active:bg-primary-50">
                                <div className="flex items-start justify-between gap-2">
                                    <h4 className="font-semibold">{item.brand} {item.model}</h4>
                                    <StateBadge code={item.state.nombre} />
                                </div>
                                <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-secondary-500">
                                    <span><i className="bi bi-calendar-check"></i> {FormatMedDate(item.dateReception)}</span>
                                    <span><i className="bi bi-calendar-event"></i> {FormatMedDate(item.dateDelivery)}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </>}
        </div>
    )
}

export default HistoryTable
