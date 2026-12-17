export interface PagedDto<T> {
    items: Array<T>,
    page: number,
    pageSize: number,
    totalItems: number,
    totalPages: number,
    hasNext: boolean
}

export const EmptyPaged = <T,>(): PagedDto<T> => ({ items: [], page: 1, pageSize: 20, totalItems: 0, totalPages: 0, hasNext: false })

export const AsPaged = <T,>(data: any): PagedDto<T> => Array.isArray(data?.items) ? data : EmptyPaged<T>()

// el backend limita pageSize a 100; se usa para catalogos que alimentan selects
export const CatalogQuery = "?pageSize=100"
