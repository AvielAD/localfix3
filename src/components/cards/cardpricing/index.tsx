import { CardDto } from "../dto/card.dto"

const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

const Index = (props: { element: CardDto, consult: () => void, repair: () => void }) => {
    const { Title, Subtitle, Subtitle2, Description, Cost } = props.element
    return (
        <div className="flex flex-col justify-between rounded-xl border border-secondary-300 bg-white shadow-sm transition hover:shadow-lg hover:-translate-y-0.5">
            <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <h5 className="text-lg font-semibold truncate" title={Title}>{Title}</h5>
                        <p className="text-sm text-secondary-500 truncate" title={Subtitle}>{Subtitle}</p>
                    </div>
                    {Subtitle2 && (
                        <span className="shrink-0 rounded-full bg-secondary-200 px-2.5 py-0.5 text-xs font-medium text-secondary-500">
                            {Subtitle2}
                        </span>
                    )}
                </div>
                <p className="text-sm text-secondary-500 line-clamp-3 min-h-[3.75rem]">
                    {Description || "Sin descripción"}
                </p>
                <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold">{currency.format(Cost)}</span>
                    <span className="text-xs text-secondary-500">MXN</span>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2 border-t border-secondary-300 p-3">
                <button type="button" onClick={() => props.consult()} className="rounded-lg bg-secondary-200 text-secondary-500 hover:bg-secondary-500 hover:text-white py-1.5 text-sm font-medium transition">
                    <i className="bi bi-search me-1"></i>Consulta
                </button>
                <button type="button" onClick={() => props.repair()} className="rounded-lg bg-warning-200 text-warning-500 hover:bg-warning-500 hover:text-white py-1.5 text-sm font-medium transition">
                    <i className="bi bi-wrench me-1"></i>Reparación
                </button>
            </div>
        </div>
    )
}

export default Index
