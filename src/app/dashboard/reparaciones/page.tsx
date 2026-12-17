'use client'
import useSWR from "swr"
import { fetcher, postFetcher } from '@/Utilities/FetchHelper/Fetch.helper'
import { ElementList, SkeletonTable } from "@avielad/componentspublish"
import { useContext, useEffect, useState } from "react"
import { RefreshContext } from "../layout"
import { ReparacionDto } from "@/DTOS/reparaciones/reparacion"
import { useRouter } from "next/navigation"
import { FormatMedDate } from "@/Utilities/DateTimeHelpers/FormattingDate"
import { RepairByFilters, RepairInput, RepairResumeDto } from "@/application/repairs/dto/repair.dto"
import Pagination from '@/components/pagination/pagination'
import { AsPaged, CatalogQuery, PagedDto } from '@/DTOS/pagination/paged.dto'
import { GetDefaultFilters } from '@/application/repairs/form/filters.form'
import HistoryTable from '@/application/repairs/table/history.table'
const StatusInfo = {
    "ACCEPT": "font-semibold bg-primary-100 text-primary-800",
    "START": "font-semibold bg-danger-100 text-danger-800",
    "DONE": "font-semibold text-success-800",
    "PAUSE": "font-semibold bg-black text-white",
    "CANCEL": "font-semibold bg-black text-white",
    "DELIVERED": "font-semibold bg-primary-200 text-primary-800"
}
const BoardFilters: RepairByFilters = { states: [1, 2, 5], name: null, dateStart: null, dateEnd: null, typeDateSearch: 0 }

const Reparaciones = () => {
    const [dataValuesFilter, setDataValuesFilter] = useState<RepairByFilters>(GetDefaultFilters)
    const [dataRepair, setDataRepair] = useState<PagedDto<RepairResumeDto>>()
    const [page, setPage] = useState(1)
    const [dataBoard, setDataBoard] = useState<Array<RepairResumeDto>>()
    const useRefreshContext = useContext(RefreshContext)
    const router = useRouter()
    const [tabView, setTabView] = useState(false)

    useEffect(() => {
        postFetcher(`/api/reparaciones/filters?page=${page}&pageSize=10`, dataValuesFilter)
            .then((data) => {
                setDataRepair(AsPaged<RepairResumeDto>(data))
            })
    }, [dataValuesFilter, page])

    useEffect(() => {
        postFetcher(`/api/reparaciones/filters${CatalogQuery}`, BoardFilters)
            .then((data) => {
                setDataBoard(AsPaged<RepairResumeDto>(data).items)
            })
    }, [useRefreshContext?.refreshValue])

    if (!dataRepair || !dataBoard) return <SkeletonTable></SkeletonTable>

    return (
        <div className="mx-auto">

            <div className="border-b border-secondary-200">
                <ul className="flex flex-wrap -mb-px text-sm font-medium text-center">
                    {[{ label: "Tablero", icon: "bi-diagram-3", history: false }, { label: "Historico", icon: "bi-clock", history: true }].map(t => (
                        <li key={t.label} className="me-2">
                            <a onClick={() => setTabView(t.history)}
                                className={`inline-flex items-center justify-center p-4 border-b-2 rounded-t-lg cursor-pointer ${tabView === t.history ? "text-primary-600 border-primary-500" : "border-transparent text-secondary-500 hover:text-primary-600 hover:border-secondary-300"}`}>
                                <i className={`bi ${t.icon} me-2`}></i>{t.label}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
            <div className={`${tabView ? 'hidden' : ''}`}>
                <div className='mt-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2'>
                    <div className=''>
                        <div className='mb-2'>
                            <span className='h-[50px] p-2 flex justify-center rounded-lg border border-theme1-500 bg-theme1-300'>Aceptadas</span>
                        </div>
                        <div className='grid gap-2'>
                            {
                                dataBoard ? dataBoard.map((item: RepairResumeDto, index: number) => {
                                    if (item.state.nombre === "ACCEPT")
                                        return (<ElementList
                                            title={`${item.brand} ${item.model}`}
                                            state={{ info: item.state.nombre, message: item.state.nombre }}
                                            bannermessage={``}
                                            buttons={[{ icon: "bi bi-eye", action: () => { router.push(`/dashboard/reparaciones/details/${item.uuid}`) }, title: "Ver Detalles", disabled: false }]}
                                            messages={[
                                                { title: "Fecha Recepcion", message: ` ${FormatMedDate(item.dateReception)}` },
                                                { title: "Fecha Entrega", message: ` ${FormatMedDate(item.dateDelivery)}` }
                                            ]}
                                            statusInfo={StatusInfo} key={index} ></ElementList>)
                                }) : <></>
                            }
                        </div>


                    </div>
                    <div className=''>
                        <div className='mb-2'>
                            <span className='h-[50px] p-2 flex justify-center rounded-lg border border-danger-500 bg-danger-300'>En Proceso</span>
                        </div>
                        <div className=''>
                            {
                                dataBoard ? dataBoard.map((item: RepairResumeDto, index: number) => {
                                    if (item.state.nombre === "START")
                                        return (<ElementList
                                            title={`${item.brand} ${item.model}`}
                                            state={{ info: item.state.nombre, message: item.state.nombre }}
                                            bannermessage={``}
                                            buttons={[{ icon: "bi bi-eye", action: () => { router.push(`/dashboard/reparaciones/details/${item.uuid}`) }, title: "Ver Detalles", disabled: false }]}
                                            messages={[
                                                { title: "Fecha Recepcion", message: ` ${FormatMedDate(item.dateReception)}` },
                                                { title: "Fecha Entrega", message: ` ${FormatMedDate(item.dateDelivery)}` }
                                            ]}
                                            statusInfo={StatusInfo} key={index} ></ElementList>)
                                }) : <></>
                            }
                        </div>


                    </div>
                    <div className=''>
                        <div className='mb-2'>
                            <span className='h-[50px] p-2 flex justify-center rounded-lg border border-success-500 bg-success-300'>Completadas</span>
                        </div>
                        <div className=''>
                            {
                                dataBoard ? dataBoard.map((item: RepairResumeDto, index: number) => {
                                    if (item.state.nombre === "DONE")
                                        return (<ElementList
                                            title={`${item.brand} ${item.model}`}
                                            state={{ info: item.state.nombre, message: item.state.nombre }}
                                            bannermessage={``}
                                            buttons={[{ icon: "bi bi-eye", action: () => { router.push(`/dashboard/reparaciones/details/${item.uuid}`) }, title: "Ver Detalles", disabled: false }]}
                                            messages={[
                                                { title: "Fecha Recepcion", message: ` ${FormatMedDate(item.dateReception)}` },
                                                { title: "Fecha Entrega", message: ` ${FormatMedDate(item.dateDelivery)}` }
                                            ]}
                                            statusInfo={StatusInfo} key={index} ></ElementList>)
                                }) : <></>
                            }
                        </div>


                    </div>
                </div>
            </div>
            <div className={`${tabView ? '' : 'hidden'}`}>
                <HistoryTable data={dataRepair.items} filters={dataValuesFilter}
                    onChange={(changes) => { setPage(1); setDataValuesFilter(prev => ({ ...prev, ...changes })) }}></HistoryTable>
                <Pagination page={dataRepair.page} totalPages={dataRepair.totalPages} totalItems={dataRepair.totalItems} onChange={setPage}></Pagination>
            </div>

        </div>
    )
}

export default Reparaciones