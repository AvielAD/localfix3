'use client'
import { postFetcher, putFetcher } from '@/Utilities/FetchHelper/Fetch.helper'
import { BarBanner, Modal, Toast, useToast } from "@avielad/componentspublish"
import { useEffect, useState } from "react"
import FormFilters from '@/application/devices/forms/devicepublic.form'
import { BudgetDto, BudgetInputFill, BudgetUpdateDto } from '@/application/budget/dtos/budget.dto'
import TableBudget from '@/application/budget/tables/budget.table'
import FormBudget from '@/application/budget/forms/budgetfill.form'
import Pagination from '@/components/pagination/pagination'
import { AsPaged, EmptyPaged, PagedDto } from '@/DTOS/pagination/paged.dto'
import { useRouter } from 'next/navigation'


export interface InfoModalDevice {
    show: boolean,
    info: BudgetInputFill | null
}

const Reparaciones = () => {
    const [showModalDevice, setShowModalDevice] = useState({ show: false, info: null } as InfoModalDevice)
    const [paged, setPaged] = useState<PagedDto<BudgetDto>>(EmptyPaged())
    const [page, setPage] = useState(1)
    const [filters, setFilters] = useState({ name: "" })
    const Toast1 = useToast();
    const router = useRouter()

    useEffect(() => {

        if (filters.name !== "") {
            postFetcher(`/api/budget/byfilters?page=${page}`, { title: filters.name }).then((data) => {
                setPaged(AsPaged<BudgetDto>(data))
            })
        }
    }, [filters, page])

    const OpenModal = (item: BudgetDto) => {
        setShowModalDevice({ 
            show: true, 
            info: {
                ...item,
                idBudget: item.id,
                idEquip: item.equip.id, 
                nameEquipo: item.equip.nombre, 
                idGroupService: item.groupService.id, 
                nameGroupService: item.groupService.nombre
            }})
    }
    const submitAdd = async (values: BudgetUpdateDto) => {
        putFetcher('/api/budget', {...values}).then(data => {
            Toast1.changeToast({ Message: data.message, Succedded: data.succeeded })
            if (data.succeeded) {
                setShowModalDevice({ show: false, info: null })
                //diagnosticosData.mutate()
            }
        })
    }
    const ActionButton = {
        action: () => { router.push(`/dashboard/configuration/budget/add`) },
        title: "Nuevo",
        icon: "bi bi-clipboard2-plus",
        disabled: false
    }

    return (
        <div className="">
            <Toast Show={Toast1.toast.show} ServerMessage={Toast1.toast.response}></Toast>
            <Modal show={showModalDevice.show} close={() => setShowModalDevice({ show: false, info: null })}>
                <FormBudget fill={showModalDevice.info} onSubmit={submitAdd} ></FormBudget>
            </Modal>

            <BarBanner title={{ message: "Panel Presupuestos", icon: "bi bi-calculator-fill" }} button={ActionButton} buttonback={{ action: () => router.back() }}>
                <FormFilters setValues={(f: any) => { setPage(1); setFilters(f) }}></FormFilters>
            </BarBanner>

            <TableBudget elements={paged.items} Open={OpenModal}></TableBudget>
            <Pagination page={paged.page} totalPages={paged.totalPages} totalItems={paged.totalItems} onChange={setPage}></Pagination>

        </div>
    )
}

export default Reparaciones