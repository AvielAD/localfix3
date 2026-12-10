'use client'
import { EconomicStats, GroupStats } from "@/application/stats/dto/diagnosticstats.dto"
import VerticalBarChartRepairs from "@/components/charts/bar.chart"
import VerticalBarChartDiagnostics from "@/components/charts/bar.chart"
import { fetcher } from "@/Utilities/FetchHelper/Fetch.helper"
import { BarBanner, CardBaner, SkeletonTable } from "@avielad/componentspublish"
import { DateTime } from "luxon"
import { useEffect, useEffectEvent, useState } from "react"
import useSWR from "swr"
import CustomDropdown from "@/components/dropdown/custom.dropdown"

interface DateState {
    year: number,
    month: number
}
interface StructBarGraph {
    title: string,
    labels: Array<string>,
    data: Array<number>
}
interface LabelData {
    repair: StructBarGraph,
    diagnostic: StructBarGraph
}

const Months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]
const YearOptions = Array.from({ length: DateTime.now().year - 2023 + 1 }, (_, i) => ({ value: DateTime.now().year - i, label: String(DateTime.now().year - i) }))
const MonthOptions = [{ value: 0, label: "Todo el año" }, ...Months.map((m, i) => ({ value: i + 1, label: m }))]

const Dashboard = () => {
    const NowDate = DateTime.now()
    const [dateContable, setDateContable] = useState<DateState>({ year: NowDate.year, month: 0 })

    const { data: StatsContable, mutate: mutateContable } = useSWR<EconomicStats>(`/api/stats/contable/${dateContable.year}/${dateContable.month}`, fetcher)

    useEffect(() => {
        mutateContable()
    }, [dateContable])

    if (!StatsContable) return <SkeletonTable></SkeletonTable>
    const ProfitValue = StatsContable.totalRepairs > 0 ? ((((StatsContable.totalRepairs - StatsContable.totalRefaccionesCompra)/StatsContable.totalRepairs)) *100) : 0
    const Difference = StatsContable.totalRepairs - StatsContable.totalRefaccionesCompra
    const CostPct = StatsContable.totalRepairs > 0 ? Math.min(100, Math.max(0, (StatsContable.totalRefaccionesCompra / StatsContable.totalRepairs) * 100)) : 0
    const isPositive = Difference >= 0
    const Money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
    return (<>
        <div className=''>
            <BarBanner title={{ message: "Estadisticas Contables", icon: "bi bi-file-bar-graph-fill" }}></BarBanner>

            <div className="w-full grid grid-cols-1 gap-2">
                <div className="grid grid-cols-1 shadow-md rounded-2xl my-5">
                    <div className="flex flex-wrap items-end justify-center gap-4 p-4">
                        <CustomDropdown label="Año" icon="bi bi-calendar3" value={dateContable.year} options={YearOptions} className="min-w-36"
                            onChange={v => setDateContable({ ...dateContable, year: v })} />
                        <CustomDropdown label="Mes" icon="bi bi-calendar-month" value={dateContable.month} options={MonthOptions} columns={2} className="min-w-44"
                            onChange={v => setDateContable({ ...dateContable, month: v })} />
                    </div>
                    <div className="w-full px-4 pb-6 space-y-6">
                        <div className="rounded-2xl border border-secondary-200 p-6">
                            <div className="flex flex-wrap items-end justify-between gap-2">
                                <div>
                                    <p className="text-sm text-secondary-500">Diferencia (Flujo − Compra)</p>
                                    <p className={`text-4xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                                        {isPositive ? '+' : ''}{Money.format(Difference)}
                                    </p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${isPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    <i className={`bi ${isPositive ? 'bi-graph-up-arrow' : 'bi-graph-down-arrow'} mr-1`}></i>
                                    Profit {ProfitValue.toFixed(1)}%
                                </span>
                            </div>
                            <div className="mt-5">
                                <div className="flex h-4 w-full overflow-hidden rounded-full bg-secondary-100">
                                    <div className="bg-red-400" style={{ width: `${CostPct}%` }} title="Refacciones Compra"></div>
                                    <div className="bg-green-500" style={{ width: `${100 - CostPct}%` }} title="Ganancia"></div>
                                </div>
                                <div className="mt-2 flex justify-between text-xs text-secondary-600">
                                    <span><span className="inline-block w-2 h-2 rounded-full bg-red-400 mr-1"></span>Compra {Money.format(StatsContable.totalRefaccionesCompra)} ({CostPct.toFixed(0)}%)</span>
                                    <span><span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-1"></span>Ganancia ({(100 - CostPct).toFixed(0)}%)</span>
                                </div>
                                <p className="mt-1 text-right text-xs text-secondary-500">Total Flujo: {Money.format(StatsContable.totalRepairs)}</p>
                            </div>
                        </div>
                        <div className='grid gap-6 grid-cols-1 sm:grid-cols-3'>
                            <CardBaner value={StatsContable?.counterRepairs?.toString()} title="Reparaciones Counter" icon="bi bi-wallet"></CardBaner>
                            <CardBaner value={StatsContable?.totalConsult?.toString()} title="Consultas Presupuesto" icon="bi bi-wallet"></CardBaner>
                            <CardBaner value={Money.format(StatsContable.totalRepairs)} title="Reparaciones Flujo" icon="bi bi-wallet"></CardBaner>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </>)
}

export default Dashboard

/**
 * Estadisticas por año y mes 
 * diagnosticos
 * reparaciones
 * contabilidad
 */

