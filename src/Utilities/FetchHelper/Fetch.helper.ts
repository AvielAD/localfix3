
export const fetcher = (url: string) => fetch(url).then(r => r.json())
// extrae items de una respuesta paginada; para catalogos que alimentan selects
export const listFetcher = (url: string) => fetch(url).then(r => r.json()).then(d => Array.isArray(d?.items) ? d.items : [])
export const postFetcher = async (url: string, data: any) => fetch(url, { method: "POST", body: JSON.stringify(data) }).then(r => r.json())
export const putFetcher = async (url: string, data: any) => fetch(url, { method: "PUT", body: JSON.stringify(data) }).then(r => r.json())
