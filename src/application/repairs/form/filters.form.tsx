'use client'
import { RepairByFilters } from "../dto/repair.dto";
import { useForm } from "react-hook-form";
import { DateTime } from "luxon";

export const DATE_TYPE_LAST_STATE = 3

const ToIsoStart = (date: string) => DateTime.fromISO(date).startOf("day").toUTC().toISO()
const ToIsoEnd = (date: string) => DateTime.fromISO(date).endOf("day").toUTC().toISO()

// Todas las reparaciones activas (distintas de entregada y cancelada), sin límite de fechas
export const GetDefaultFilters = (): RepairByFilters => ({
    states: [1, 2, 3, 5, 7],
    name: null,
    dateStart: null,
    dateEnd: null,
    typeDateSearch: 0
})

const Add = (props: { OnSubmit: (values: RepairByFilters) => void }) => {

    const { register, handleSubmit, formState: { errors } } =
        useForm({  defaultValues:{
            state: "0",
            dateStart: DateTime.now().startOf("month").toISODate()!,
            dateEnd: DateTime.now().endOf("month").toISODate()!,
            typeDateSearch: String(DATE_TYPE_LAST_STATE)
        }})

    const submitAdd = async (values: { state: string, dateStart: string, dateEnd: string, typeDateSearch: string }) => {
        const typeDateSearch = Number(values.typeDateSearch)
        const useDates = typeDateSearch > 0
        props.OnSubmit({
            states: [Number(values.state)],
            name: null,
            typeDateSearch,
            dateStart: useDates && values.dateStart ? ToIsoStart(values.dateStart) : null,
            dateEnd: useDates && values.dateEnd ? ToIsoEnd(values.dateEnd) : null
        })
    }
    return (
        <form onSubmit={handleSubmit(submitAdd)} className="container px-6 mx-auto grid ">
                <div className="grid grid-cols-2 gap-2 px-4 py-1 mb-8 bg-white rounded-lg shadow-md">
                    <label className="block text-sm">
                        <span className="text-secondary-700 dark:text-secondary-400">Estado</span>
                        <select {...register("state")} 
                        className="border border-secondary-300 text-secondary-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5">
                            <option value="0">Todas</option>
                            <option value="1">Aceptadas</option>
                            <option value="2">Iniciadas</option>
                            <option value="3">Pausadas</option>
                            <option value="4">Canceladas</option>
                            <option value="5">Terminadas</option>
                            <option value="6">Entregadas</option>
                        </select>
                    </label>

                    <label className="block text-sm">
                        <span className="text-secondary-700 dark:text-secondary-400">Tipo Fecha</span>
                        <select {...register("typeDateSearch")} 
                        className="border border-secondary-300 text-secondary-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5">
                            <option value="0">Todas</option>
                            <option value="1">Recepcion</option>
                            <option value="2">Entrega</option>
                            <option value="3">Estado Reciente</option>
                        </select>
                    </label>
                    <label className="">
                        <span className="text-secondary-700 dark:text-secondary-400">Fecha Inicial</span>
                        <input
                            className="bg-secondary-50 border border-secondary-300 text-secondary-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                            type="date"
                            {...register("dateStart")}
                        ></input>
                    </label>
                    <label className="">
                        <span className="text-secondary-700 dark:text-secondary-400">Fecha final</span>
                        <input
                            className="bg-secondary-50 border border-secondary-300 text-secondary-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                            type="date"
                            {...register("dateEnd")}
                        ></input>
                    </label>

                    <div className="flex items-center justify-end sm:justify-end mt-4">
                        <button type="submit" className="bg-primary-500 hover:bg-primary-700 text-white font-bold py-2 px-4 rounded-sm focus:outline-hidden focus:shadow-outline">Buscar</button>
                    </div>

                </div>
        </form>)
}

export default Add

