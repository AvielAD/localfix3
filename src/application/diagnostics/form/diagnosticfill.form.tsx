'use client'
import { number, object, string } from 'yup';
import { postFetcher } from '@/Utilities/FetchHelper/Fetch.helper'
import { ServerResponseDto } from "@avielad/componentspublish/dist/customhooks/Dtos/ServerResponse.dto";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect } from 'react';
import { InputFill } from '@/DTOS/reparaciones/reparacion';

const schemaValidation = object({
    failureDescription: string(),
    repairDescription: string(),
    nameEquip: string(),
    idEquip: number(),
    idGroupService: number(),
    budgetCost: number()
})

const inputClass = "bg-secondary-50 border border-secondary-300 text-secondary-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"

const Add = (params: { close: Function, toast: (params: ServerResponseDto) => void, fill: InputFill }) => {

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
        useForm({ resolver: yupResolver(schemaValidation), defaultValues: { budgetCost: 0 } })

    useEffect(() => {
        reset({
            failureDescription: "" + params.fill.nameDiagnostic,
            repairDescription: "" + params.fill.repairDescription,
            budgetCost: params.fill.totalCost
        })
    }, [params.fill])

    const submitAdd = async (values: any) => {
        await postFetcher('/api/diagnosticos/', {
            ...values,
            idEquip: params.fill.idEquip,
            idGroupService: params.fill.idDiagnostic
        }).then((data) => {
            params.toast({ Message: data.message, Succedded: data.succeeded })
            if (data.succeeded) {
                params.close()
            }
        }).catch(() => {
            params.toast({ Message: "No se pudo registrar el diagnóstico", Succedded: false })
        })
    }

    return (
        <form onSubmit={handleSubmit(submitAdd)} className="p-2 space-y-4">
            <header className="flex items-center gap-3 border-b border-secondary-300 pb-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-200 text-secondary-500">
                    <i className="bi bi-clipboard2-pulse-fill text-xl"></i>
                </span>
                <div className="min-w-0">
                    <h3 className="text-lg font-semibold leading-tight">Nuevo diagnóstico</h3>
                    <p className="text-sm text-secondary-500 truncate">{params.fill.nameEquip}</p>
                </div>
            </header>

            <label className="block text-sm">
                <span className="text-secondary-700">Costo del presupuesto (MXN)</span>
                <input {...register("budgetCost")} inputMode="decimal" className={inputClass} />
                {errors.budgetCost && <span className="text-danger-700 text-xs">{errors.budgetCost.message}</span>}
            </label>

            <label className="block text-sm">
                <span className="text-secondary-700">Descripción de la falla</span>
                <textarea {...register("failureDescription")} rows={3} className={inputClass}></textarea>
            </label>

            <label className="block text-sm">
                <span className="text-secondary-700">Reparación / Instalación</span>
                <textarea {...register("repairDescription")} rows={3} className={inputClass}></textarea>
            </label>

            <div className="flex justify-end gap-2 border-t border-secondary-300 pt-3">
                <button type="button" onClick={() => params.close()} className="rounded-lg border border-secondary-300 px-4 py-2 text-sm font-medium text-secondary-700 hover:bg-secondary-200">Cancelar</button>
                <button type="submit" disabled={isSubmitting} className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-60">
                    {isSubmitting ? "Guardando..." : "Registrar diagnóstico"}
                </button>
            </div>
        </form>
    )
}

export default Add
