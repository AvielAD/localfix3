'use client'
import { GroupStats } from "@/application/stats/dto/diagnosticstats.dto"
import { StatsGeneral } from "@/DTOS/stats/stats.dto"
import VerticalBarChart from "@/components/charts/bar.chart"
import CustomDropdown from "@/components/dropdown/custom.dropdown"
import { fetcher } from "@/Utilities/FetchHelper/Fetch.helper"
import { DateTime } from "luxon"
import { useState } from "react"
import useSWR from "swr"

interface DateState {
    year: number
    month: number
}

const Months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]
const MonthOptions = [{ value: 0, label: "Todo el año" }, ...Months.map((label, index) => ({ value: index + 1, label }))]
const ChartTitles = ["Reparaciones", "Diagnósticos"]

const Dashboard = () => {
    const now = DateTime.now()
    const initialYear = now.minus({ months: 1 }).year
    const [dateRepair, setDateRepair] = useState<DateState>({ year: initialYear, month: 0 })
    const [dateDiagnostic, setDateDiagnostic] = useState<DateState>({ year: initialYear, month: 0 })
    const [activeChart, setActiveChart] = useState(0)
    const yearOptions = Array.from({ length: now.year - 2023 + 1 }, (_, index) => ({
        value: now.year - index,
        label: String(now.year - index)
    }))

    const infoStatsGeneral = useSWR<StatsGeneral>('/api/stats', fetcher)
    const repairStats = useSWR<Array<GroupStats>>(`/api/stats/repair/${dateRepair.year}/${dateRepair.month}`, fetcher)
    const diagnosticStats = useSWR<Array<GroupStats>>(`/api/stats/diagnostic/${dateDiagnostic.year}/${dateDiagnostic.month}`, fetcher)
    const stats = activeChart === 0 ? repairStats : diagnosticStats
    const date = activeChart === 0 ? dateRepair : dateDiagnostic
    const setDate = activeChart === 0 ? setDateRepair : setDateDiagnostic
    const title = ChartTitles[activeChart]
    const period = `${MonthOptions[date.month].label} · ${date.year}`
    const metrics = [
        { title: "En proceso", value: infoStatsGeneral.data?.starts, icon: "bi-bar-chart-fill" },
        { title: "Pausadas", value: infoStatsGeneral.data?.paused, icon: "bi-alarm-fill" },
        { title: "Terminadas", value: infoStatsGeneral.data?.doneMounthCurrent, icon: "bi-clipboard-data-fill" },
        { title: "Entregadas", value: infoStatsGeneral.data?.deliveredMounthCurrent, icon: "bi-box2-heart-fill" },
        { title: "Reparaciones", value: infoStatsGeneral.data?.repairsMounthCurrent, icon: "bi-bar-chart-steps" },
        { title: "Diagnósticos", value: infoStatsGeneral.data?.diagnosticsMounthCurrent, icon: "bi-diagram-3-fill" }
    ]

    const changeChart = (direction: number) => {
        setActiveChart(current => (current + direction + ChartTitles.length) % ChartTitles.length)
    }

    return (
        <div className="min-w-0 space-y-4">
            <header className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h1 className="text-xl font-semibold text-secondary-900">Resumen del taller</h1>
                    <p className="text-sm text-secondary-500">Estado de las reparaciones y actividad por servicio.</p>
                </div>
                <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">
                    Indicadores · {now.setLocale('es').toFormat("LLLL yyyy")}
                </span>
            </header>

            {infoStatsGeneral.error ? (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-danger-200 bg-danger-50 p-3 text-sm text-danger-700">
                    <span>No se pudieron cargar los indicadores.</span>
                    <button type="button" onClick={() => infoStatsGeneral.mutate()} className="rounded px-2 py-1 font-semibold underline focus-visible:outline-2 focus-visible:outline-primary-500">Reintentar</button>
                </div>
            ) : (
                <section aria-label="Indicadores del taller" aria-busy={infoStatsGeneral.isLoading} className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
                    {metrics.map(item => (
                        <article key={item.title} className="min-w-0 rounded-xl border border-secondary-200 bg-white p-3 shadow-sm">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-secondary-600">{item.title}</span>
                                <i aria-hidden="true" className={`bi ${item.icon} text-primary-500`}></i>
                            </div>
                            <p className="mt-1 text-2xl font-semibold tabular-nums text-secondary-900">
                                {item.value ?? (infoStatsGeneral.isLoading ? "…" : "0")}
                            </p>
                        </article>
                    ))}
                </section>
            )}

            <section aria-label="Gráficas de actividad" aria-roledescription="carrusel" className="min-w-0 rounded-2xl border border-secondary-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-secondary-200 p-3 sm:px-4">
                    <div>
                        <p className="text-xs font-medium text-secondary-500">Actividad por servicio</p>
                        <h2 className="text-lg font-semibold text-secondary-900">{title}</h2>
                    </div>
                    <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
                        <CustomDropdown label="Año" icon="bi bi-calendar3" value={date.year} options={yearOptions}
                            onChange={year => setDate(current => ({ ...current, year }))} className="min-w-0 sm:w-28" />
                        <CustomDropdown label="Mes" icon="bi bi-calendar-month" value={date.month} options={MonthOptions} columns={2}
                            onChange={month => setDate(current => ({ ...current, month }))} className="min-w-0 sm:w-44 [&_[role=listbox]]:right-0" />
                    </div>
                </div>

                <div role="group" aria-roledescription="diapositiva" aria-label={`${activeChart + 1} de ${ChartTitles.length}: ${title}`} aria-busy={stats.isLoading} id="activity-chart" className="p-3 sm:px-4">
                    <div className="relative h-[clamp(220px,calc(100dvh-27rem),380px)] w-full min-w-0">
                        {stats.error ? (
                            <div role="alert" className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-danger-700">
                                <p>No se pudo cargar la gráfica de {title.toLocaleLowerCase('es')}.</p>
                                <button type="button" onClick={() => stats.mutate()} className="rounded-lg border border-danger-200 px-4 py-2 font-medium hover:bg-danger-50 focus-visible:outline-2 focus-visible:outline-primary-500">Reintentar</button>
                            </div>
                        ) : !stats.data ? (
                            <div role="status" className="flex h-full animate-pulse items-center justify-center rounded-xl bg-secondary-50 text-sm text-secondary-500">Cargando gráfica…</div>
                        ) : stats.data.length === 0 ? (
                            <div role="status" className="flex h-full flex-col items-center justify-center gap-2 text-center text-secondary-500">
                                <i aria-hidden="true" className="bi bi-bar-chart text-3xl"></i>
                                <p className="text-sm">No hay {title.toLocaleLowerCase('es')} para este periodo.</p>
                            </div>
                        ) : (
                            <VerticalBarChart key={activeChart} title={title}
                                data={stats.data.map(item => item.counter)}
                                labels={stats.data.map(item => item.name)} />
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-secondary-200 px-3 py-2 sm:px-4">
                    <p aria-live="polite" aria-atomic="true" className="text-xs text-secondary-500">
                        {activeChart + 1} / {ChartTitles.length} · {title} · {period}
                    </p>
                    <div className="flex items-center gap-2">
                        <button type="button" aria-label="Gráfica anterior" aria-controls="activity-chart" onClick={() => changeChart(-1)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-secondary-200 text-secondary-600 hover:bg-secondary-100 focus-visible:outline-2 focus-visible:outline-primary-500">
                            <i aria-hidden="true" className="bi bi-chevron-left"></i>
                        </button>
                        {ChartTitles.map((chartTitle, index) => (
                            <button key={chartTitle} type="button" aria-label={`Ver gráfica de ${chartTitle.toLocaleLowerCase('es')}`} aria-pressed={activeChart === index} aria-controls="activity-chart"
                                onClick={() => setActiveChart(index)} className="flex h-9 w-6 items-center justify-center rounded focus-visible:outline-2 focus-visible:outline-primary-500">
                                <span className={`h-2 w-2 rounded-full ${activeChart === index ? 'bg-primary-500' : 'bg-secondary-300'}`}></span>
                            </button>
                        ))}
                        <button type="button" aria-label="Gráfica siguiente" aria-controls="activity-chart" onClick={() => changeChart(1)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-secondary-200 text-secondary-600 hover:bg-secondary-100 focus-visible:outline-2 focus-visible:outline-primary-500">
                            <i aria-hidden="true" className="bi bi-chevron-right"></i>
                        </button>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default Dashboard
