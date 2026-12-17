'use client'
import { postFetcher } from '@/Utilities/FetchHelper/Fetch.helper'
import { BarBanner, Modal, Toast, useToast } from "@avielad/componentspublish"
import { useEffect, useState } from "react"
import FormFilters from '@/application/devices/forms/devicepublic.form'
import CardPricing from '@/components/cards/cardpricing'
import { BudgetDto } from '@/application/budget/dtos/budget.dto'
import FormRepairNew from '@/application/repairs/form/addrepairfill.form'
import FormDiagnosticNew from '@/application/diagnostics/form/diagnosticfill.form'
import Pagination from '@/components/pagination/pagination'
import { AsPaged, EmptyPaged, PagedDto } from '@/DTOS/pagination/paged.dto'
import { InputFill } from '@/DTOS/reparaciones/reparacion'

const Reparaciones = () => {
    const [paged, setPaged] = useState<PagedDto<BudgetDto>>(EmptyPaged())
    const history = paged.items
    const [page, setPage] = useState(1)
    const [fillData, setFillData] = useState({} as InputFill)
    const [filters, setFilters] = useState({ name: "" })
    const [showModalRepair, setShowModalRepair] = useState(false)
    const [showModalDiag, setShowModalDiag] = useState(false)
    const [loading, setLoading] = useState(false)
    const [searched, setSearched] = useState(false)
    const Toast1 = useToast();

    useEffect(() => {

        if (filters.name !== "") {
            setLoading(true)
            postFetcher(`/api/budget/byfilters?page=${page}`, { title: filters.name })
                .then((data) => setPaged(AsPaged<BudgetDto>(data)))
                .catch(() => setPaged(EmptyPaged()))
                .finally(() => { setLoading(false); setSearched(true) })
        }
    }, [filters, page])

    const setActionModalRepair = async (fill?: InputFill) => {
        if (fill) {
            setFillData(fill)
        }
        setShowModalRepair(!showModalRepair)
    }

    const setActionModalDiag = async (fill?: InputFill) => {
        if (fill) {
            setFillData(fill)
        }
        setShowModalDiag(!showModalDiag)
    }
    return (
        <div className="">
            <Toast Show={Toast1.toast.show} ServerMessage={Toast1.toast.response}></Toast>

            <Modal show={showModalRepair} close={() => setActionModalRepair()} styles='p-2'>
                <div className='max-h-[80vh] overflow-y-auto'>
                    <FormRepairNew fill={fillData} toast={Toast1.changeToast} close={() => setActionModalRepair()}></FormRepairNew>
                </div>
            </Modal>

            <Modal show={showModalDiag} close={() => setActionModalDiag()}>
                <div className='max-h-[80vh] overflow-y-auto'>

                    <FormDiagnosticNew fill={fillData} toast={Toast1.changeToast} close={() => setActionModalDiag()}></FormDiagnosticNew>
                </div>
            </Modal>
            <BarBanner title={{ message: "Panel Presupuestos", icon: "bi bi-calculator-fill" }}>
                <FormFilters setValues={(f: any) => { setPage(1); setFilters(f) }}></FormFilters>
            </BarBanner>
            {loading && (
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4'>
                    {[0, 1, 2].map(i => <div key={i} className='h-52 rounded-xl bg-secondary-200 animate-pulse'></div>)}
                </div>
            )}
            {!loading && history.length === 0 && (
                <div className='mt-10 flex flex-col items-center gap-2 text-center text-secondary-500'>
                    <i className={`bi ${searched ? 'bi-emoji-frown' : 'bi-search'} text-4xl`}></i>
                    <p className='font-medium'>{searched ? 'No se encontraron presupuestos' : 'Busca un presupuesto'}</p>
                    <p className='text-sm'>{searched ? 'Prueba con otro término de búsqueda.' : 'Escribe el título o equipo para ver los precios disponibles.'}</p>
                </div>
            )}
            {!loading && history.length > 0 && (
                <p className='mt-4 mb-2 text-sm text-secondary-500'>{paged.totalItems} resultado{paged.totalItems === 1 ? '' : 's'} para &quot;{filters.name}&quot;</p>
            )}
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                {
                    (loading ? [] : history).map((item: BudgetDto) =>
                    (<CardPricing key={item.id}
                        element={{
                            Title: item.equip.nombre,
                            Subtitle: item.title,
                            Subtitle2: item.groupService.nombre,
                            Description: item.description,
                            Cost: item.cost
                        }}
                        consult={()=>setActionModalDiag({
                            idEquip: item.equip.id,
                            nameEquip: item.equip.nombre,
                            idDiagnostic: item.groupService.id,
                            nameDiagnostic: item.groupService.nombre,
                            totalCost: item.cost,
                            failureDescription: "",
                            repairDescription: item.title
                        })}
                        repair={() => setActionModalRepair({
                            idEquip: item.equip.id,
                            nameEquip: item.equip.nombre,
                            idDiagnostic: item.groupService.id,
                            nameDiagnostic: item.groupService.nombre,
                            totalCost: item.cost,
                            failureDescription: "",
                            repairDescription: item.title
                        })}></CardPricing>))

                }
            </div>
            <Pagination page={paged.page} totalPages={paged.totalPages} totalItems={paged.totalItems} onChange={setPage}></Pagination>

        </div>
    )
}

export default Reparaciones