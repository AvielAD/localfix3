'use client'

const Pagination = (props: { page: number, totalPages: number, totalItems: number, onChange: (page: number) => void }) => {
    if (props.totalPages <= 1) return <></>
    return (
        <div className="flex items-center justify-between gap-2 mt-3 px-1 text-sm text-secondary-500">
            <span>{props.totalItems} registros · Pagina {props.page} de {props.totalPages}</span>
            <div className="flex gap-2">
                <button type="button" disabled={props.page <= 1} onClick={() => props.onChange(props.page - 1)}
                    className="px-3 py-1 rounded-lg border border-secondary-300 bg-white hover:bg-secondary-100 disabled:opacity-50 disabled:cursor-not-allowed">
                    <i className="bi bi-chevron-left"></i> Anterior
                </button>
                <button type="button" disabled={props.page >= props.totalPages} onClick={() => props.onChange(props.page + 1)}
                    className="px-3 py-1 rounded-lg border border-secondary-300 bg-white hover:bg-secondary-100 disabled:opacity-50 disabled:cursor-not-allowed">
                    Siguiente <i className="bi bi-chevron-right"></i>
                </button>
            </div>
        </div>
    )
}

export default Pagination
