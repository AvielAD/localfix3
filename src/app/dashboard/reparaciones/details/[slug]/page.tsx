'use client'

import { ReparacionAllDto, StateHistoryDto } from "@/DTOS/reparaciones/reparacion"
import useSWR from "swr"
import { DateTime } from "luxon"
import { useReactToPrint } from 'react-to-print'
import ComponentNota from '@/components/notalocalfix'
import { use, useEffect, useRef, useState } from "react"
import { empresadto } from "@/DTOS/empresa/empresa.dto"
import { FormatMedDate } from "@/Utilities/DateTimeHelpers/FormattingDate"
import { putFetcher, fetcher, listFetcher } from "@/Utilities/FetchHelper/Fetch.helper"
import { CatalogQuery } from "@/DTOS/pagination/paged.dto"
import { AssingStateColor, TreeDto, TreeStates } from '@/UtilitiesLocal/StateChange'
import { Modal, Toast, useToast } from "@avielad/componentspublish"
import { BarBanner } from "@avielad/componentspublish"
import FormRepairNew from '@/application/repairs/form/refaction.form'
import { RefactionDto } from "@/application/repairs/dto/repair.dto"

const StateActions: Record<string, { label: string, icon: string, style: string }> = {
    START: { label: "Iniciar", icon: "bi-play-fill", style: "bg-theme2-100 text-theme2-700 hover:bg-theme2-600 hover:text-white" },
    PAUSE: { label: "Pausar", icon: "bi-pause-fill", style: "bg-warning-100 text-warning-700 hover:bg-warning-600 hover:text-white" },
    DONE: { label: "Marcar terminada", icon: "bi-check2-circle", style: "bg-success-100 text-success-700 hover:bg-success-600 hover:text-white" },
    DELIVERED: { label: "Entregar", icon: "bi-box-seam", style: "bg-primary-100 text-primary-700 hover:bg-primary-600 hover:text-white" },
    CANCEL: { label: "Cancelar", icon: "bi-x-circle", style: "bg-danger-100 text-danger-700 hover:bg-danger-600 hover:text-white" },
}

type DetailsProps = Promise<{ slug: string }>

const Details = (props: { params: DetailsProps }) => {
    const params = use(props.params)
    const uuid = params.slug
    const [showModalRefaction, setShowModalRefaction] = useState(false)

    const reparacionDetail = useSWR(`/api/reparaciones/${uuid}`, fetcher)
    const refactionList = useSWR(`/api/reparaciones/${uuid}/refaction${CatalogQuery}`, listFetcher)
    const statesData = useSWR<Array<StateHistoryDto>>(`/api/reparaciones/${uuid}/state${CatalogQuery}`, listFetcher)
    const empresaData = useSWR(`/api/empresa`, fetcher)
    const [copied, setCopied] = useState(false)
    const [pendingState, setPendingState] = useState<TreeDto | null>(null)
    const { toast, changeToast } = useToast()

    let allInfo = {} as ReparacionAllDto
    let empresaInfo = {} as empresadto
    let TreeState = {} as TreeDto | undefined

    const contentRef = useRef<HTMLDivElement>(null);
    const handlePrint = useReactToPrint({ contentRef })

    

    const stateHistory = Array.isArray(statesData.data) ? statesData.data : []

    if (!reparacionDetail.data) return <>loading...</>
    if (reparacionDetail.data) allInfo = reparacionDetail.data
    if (empresaData.data) empresaInfo = empresaData.data

    const setActionModalRefaction = async () => {
        setShowModalRefaction(!showModalRefaction)
    }
    const changeState = (newstate: TreeDto) => {

        putFetcher(`/api/reparaciones/${uuid}/state/${newstate.index}`, {}).then(data => {

            changeToast({ Message: data.message, Succedded: data.succedded })
            reparacionDetail.mutate()
            statesData.mutate()
        })
    }
    if (reparacionDetail.data) {
        TreeState = TreeStates.find(x => x.name == allInfo.estado.nombre)
    }
    const copyPhone = async () => {
        try {
            await navigator.clipboard.writeText(allInfo.phoneNumberClient)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            changeToast({ Message: "No se pudo copiar el numero", Succedded: false })
        }
    }
    const advance = Number(allInfo.advancePayment) || 0
    // las transiciones dependen del estado real aunque el estado mostrado sea cancelado
    const flowState = TreeStates.find(x => x.name == (allInfo.realState?.nombre ?? allInfo.estado?.nombre))
    const nextStates = (flowState?.value ?? []).map(n => TreeStates.find(x => x.name == n)).filter((x): x is TreeDto => !!x)

    return (
        <>
            <Modal show={showModalRefaction} close={() => setShowModalRefaction(false)} styles='p-2'>
                <div className='overflow-y-auto max-h-[90vh] w-[94vw] sm:w-[32rem] md:w-[40rem]'>
                    <FormRepairNew uuidSearch={uuid} toast={changeToast} close={() =>{ setActionModalRefaction(); refactionList.mutate()}}></FormRepairNew>
                </div>
            </Modal>

            <Toast Show={toast.show} ServerMessage={{ ...toast.response }}></Toast>

            <div className="hidden">

                <ComponentNota ref={contentRef}
                    nombreCliente={allInfo?.nameClient + " " + allInfo?.lastNameClient}
                    telCliente={allInfo?.phoneNumberClient}
                    modeloEquipo={allInfo?.brand + " " + allInfo?.model}
                    fechaRecepcion={allInfo?.dateReception}
                    fechaEntrega={allInfo?.dateDelivery}
                    descripcionFalla={allInfo?.failureDevice}
                    descripcionReparacion={allInfo?.diagnosticDevice}
                    costoTotal={parseInt(allInfo?.total)}
                    anticipo={Number(allInfo?.advancePayment) || 0}
                    nombreEmpresa={empresaInfo.nombre}
                    descripcionEmpresa={empresaInfo.descripcion}
                    direccionEmpresa={empresaInfo.direccion}
                    telefonoEmpresa={empresaInfo.telefono}
                    webEmpresa={empresaInfo.web}
                ></ComponentNota>
            </div>

            <div className="max-w-(--breakpoint-2xl) mx-auto space-y-4">
                {/* Encabezado */}
                <div className="rounded-2xl bg-linear-to-r from-primary-700 to-primary-500 text-white p-5 shadow-sm">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="min-w-0">
                            <p className="text-xs uppercase tracking-wide opacity-80"><i className="bi bi-wrench-adjustable"></i> Reparacion</p>
                            <h1 className="text-2xl font-bold truncate">{allInfo.brand} {allInfo.model}</h1>
                            {allInfo.isCancelled && <p className="text-xs mt-1 opacity-90">Reparacion cancelada · estado actual: {TreeStates.find(x => x.name == allInfo.realState?.nombre)?.trad ?? allInfo.realState?.nombre}</p>}
                            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${AssingStateColor(allInfo.estado.nombre)}`}>{TreeState?.trad ?? allInfo.estado.nombre}</span>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={handlePrint} title="Imprimir ticket"
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white/15 hover:bg-white hover:text-primary-700 font-semibold backdrop-blur-sm transition">
                                <i className="bi bi-printer"></i> Ticket
                            </button>
                            <button onClick={setActionModalRefaction} title="Agregar refaccion"
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white text-primary-700 hover:bg-success-500 hover:text-white font-semibold transition">
                                <i className="bi bi-plus-circle"></i> Refaccion
                            </button>
                        </div>
                    </div>
                </div>

                {/* Indicadores */}
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                    {[
                        { icon: "bi-calendar-check", label: "Recepcion", value: FormatMedDate(allInfo.dateReception) },
                        { icon: "bi-calendar-event", label: "Entrega", value: FormatMedDate(allInfo.dateDelivery) },
                        { icon: "bi-cash-stack", label: "Costo", value: `$ ${allInfo.budget}` },
                        { icon: "bi-wallet2", label: "Anticipo", value: `$ ${advance}` },
                        { icon: "bi-receipt", label: "Restante", value: `$ ${Math.max((Number(allInfo.total) || 0) - advance, 0)}` },
                    ].map(item => (
                        <div key={item.label} className="rounded-xl border border-secondary-200 bg-white p-3 flex items-center gap-3 shadow-xs">
                            <span className="h-10 w-10 shrink-0 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center"><i className={`bi ${item.icon}`}></i></span>
                            <div className="min-w-0">
                                <p className="text-xs text-secondary-500">{item.label}</p>
                                <p className="font-semibold truncate">{item.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4">
                    <div className="space-y-4">
                        {/* Estado */}
                        <section className="rounded-xl border border-secondary-200 bg-white shadow-xs p-5">
                            <h3 className="text-base font-semibold mb-3"><i className="bi bi-arrow-repeat"></i> Cambiar estado</h3>
                            {nextStates.length > 0
                                ? pendingState
                                    ? <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-sm">¿Cambiar a <b>{pendingState.trad}</b>?</span>
                                        <button onClick={() => { changeState(pendingState); setPendingState(null) }} className="px-3 py-1.5 text-sm font-semibold rounded-lg bg-primary-500 text-white hover:bg-primary-700">Confirmar</button>
                                        <button onClick={() => setPendingState(null)} className="px-3 py-1.5 text-sm font-semibold rounded-lg bg-secondary-100 text-secondary-700 hover:bg-secondary-200">Volver</button>
                                    </div>
                                    : <div className="flex flex-wrap gap-2">
                                        {nextStates.map(item => {
                                            const action = StateActions[item.name]
                                            return (
                                                <button key={item.name} onClick={() => setPendingState(item)}
                                                    className={`px-3 py-2 text-sm font-semibold rounded-lg ${action?.style ?? "bg-secondary-100 text-secondary-700 hover:bg-secondary-200"}`}>
                                                    <i className={`bi ${action?.icon ?? "bi-arrow-right"} me-1`}></i>{action?.label ?? item.trad}
                                                </button>
                                            )
                                        })}
                                    </div>
                                : <p className="text-sm text-secondary-500">No hay mas cambios de estado disponibles.</p>}
                        </section>

                        {/* Detalle del servicio */}
                        <section className="rounded-xl border border-secondary-200 bg-white shadow-xs p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="rounded-lg bg-danger-50 border border-danger-100 p-4">
                                <h3 className="text-sm font-semibold text-danger-700 mb-1"><i className="bi bi-exclamation-triangle"></i> Falla reportada</h3>
                                <p className="text-sm whitespace-pre-line">{allInfo.failureDevice}</p>
                            </div>
                            <div className="rounded-lg bg-success-50 border border-success-100 p-4">
                                <h3 className="text-sm font-semibold text-success-700 mb-1"><i className="bi bi-tools"></i> Servicio a realizar</h3>
                                <p className="text-sm whitespace-pre-line">{allInfo.diagnosticDevice}</p>
                            </div>
                        </section>

                        {/* Linea de tiempo */}
                        <section className="rounded-xl border border-secondary-200 bg-white shadow-xs p-5">
                            <h3 className="text-base font-semibold mb-4"><i className="bi bi-clock-history"></i> Linea de tiempo</h3>
                            {stateHistory.length === 0
                                ? <p className="text-sm text-secondary-500">Sin cambios de estado registrados</p>
                                : <ol className="relative border-s-2 border-secondary-200 ms-3">
                                    {stateHistory.map((item, index) => {
                                        const isLast = index === stateHistory.length - 1
                                        const info = TreeStates.find(x => x.name === item.code)
                                        return (
                                            <li key={`${item.idState}-${index}`} className="mb-6 ms-6 last:mb-0">
                                                <span className={`absolute -start-3 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white ${AssingStateColor(item.code ?? "") ?? "bg-secondary-500 text-white"} ${isLast ? "" : "opacity-70"}`}>
                                                    <i className={`bi ${isLast ? "bi-record-circle" : "bi-check"} text-xs`}></i>
                                                </span>
                                                <h4 className={`text-sm ${isLast ? "font-bold" : "font-medium"}`}>{info?.trad ?? item.name ?? item.code}</h4>
                                                <time className="text-xs text-secondary-500">{item.date ? DateTime.fromISO(item.date).toLocaleString(DateTime.DATETIME_MED) : ""}</time>
                                            </li>
                                        )
                                    })}
                                </ol>}
                        </section>
                    </div>

                    <aside className="space-y-4">
                        {/* Cliente */}
                        <section className="rounded-xl border border-secondary-200 bg-white shadow-xs overflow-hidden">
                            <div className="h-16 bg-linear-to-r from-secondary-200 to-secondary-100"></div>
                            <div className="px-5 pb-5 -mt-8">
                                <div className="h-16 w-16 rounded-full bg-primary-500 text-white text-xl font-bold flex items-center justify-center ring-4 ring-white">
                                    {(allInfo.nameClient ?? "").split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                                </div>
                                <h3 className="mt-2 text-lg font-semibold break-words">{allInfo.nameClient} {allInfo.lastNameClient}</h3>
                                {allInfo.phoneNumberClient
                                    ? <div className="mt-3 grid grid-cols-2 gap-2">
                                        <button type="button" onClick={copyPhone} className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-primary-100 text-primary-600 hover:bg-primary-500 hover:text-white text-sm font-semibold"><i className={`bi ${copied ? "bi-check2" : "bi-clipboard"}`}></i> {copied ? "Copiado" : "Copiar"}</button>
                                        <a href={`https://wa.me/52${allInfo.phoneNumberClient}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-success-100 text-success-600 hover:bg-success-500 hover:text-white text-sm font-semibold"><i className="bi bi-whatsapp"></i> WhatsApp</a>
                                    </div>
                                    : <p className="mt-2 text-sm text-secondary-500">Sin telefono registrado</p>}
                                <p className="mt-2 text-sm text-secondary-500">{allInfo.phoneNumberClient}</p>
                            </div>
                        </section>

                        {/* Refacciones */}
                        <section className="rounded-xl border border-secondary-200 bg-white shadow-xs p-5">
                            <h3 className="text-base font-semibold mb-3"><i className="bi bi-gear-wide-connected"></i> Refacciones</h3>
                            {refactionList.data && refactionList.data.length > 0
                                ? <div className="flex flex-wrap gap-2">
                                    {refactionList.data.map((item: RefactionDto, index: number) => (
                                        <span key={index} className="px-3 py-1 rounded-full bg-success-100 text-success-700 text-sm"><i className="bi bi-check"></i> {item.name}</span>
                                    ))}
                                </div>
                                : <p className="text-sm text-secondary-500">Sin refacciones agregadas</p>}
                        </section>
                    </aside>
                </div>
            </div>
        </>)
}

export default Details