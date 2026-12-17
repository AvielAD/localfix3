'use client'
import useSWR from "swr"
import { useState } from "react"
import TableDiag from '@/application/diagnostics/table/diagnostics.table'
import Pagination from '@/components/pagination/pagination'
import { AsPaged } from '@/DTOS/pagination/paged.dto'
import { BarBanner } from "@avielad/componentspublish"
const fetcher = (url: string) => fetch(url).then(r => r.json())


const Diagnosticos = () => {
    const [page, setPage] = useState(1)
    const diagnosticosData = useSWR(`/api/diagnosticos?page=${page}&pageSize=10`, fetcher, { keepPreviousData: true })
    if (!diagnosticosData.data) return <>loading...</>
    const paged = AsPaged<any>(diagnosticosData.data)

    return (<>
            <div className="max-w-(--breakpoint-lg) mx-auto text-black">
            <BarBanner title={{ message: "Consultas", icon: "bi bi-calculator-fill" }}></BarBanner>
            <TableDiag elements={paged.items} ></TableDiag>
            <Pagination page={paged.page} totalPages={paged.totalPages} totalItems={paged.totalItems} onChange={setPage}></Pagination>
        </div>
    </>)
}

export default Diagnosticos