'use client'
import { number, object, string } from 'yup';
import { postFetcher } from '@/Utilities/FetchHelper/Fetch.helper'
import { ServerResponseDto } from "@avielad/componentspublish/dist/customhooks/Dtos/ServerResponse.dto";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { InputFill } from '@/DTOS/reparaciones/reparacion';
import { DateTime } from "luxon";

const schemaValidation = object({
    phoneNumberClient: string()
        .max(10, 'Numero telefonico debe tener 10 digitos')
        .matches(/^[0-9]*$/, 'Solo numeros estan permitidos'),
    nameEquip: string(),
    nameClient: string(),
    lastNameClient: string(),
    dateDelivery: string().required("Fecha entrega necesaria"),
    totalCost: number().min(1, "valor minimo solicitado 1"),
    failureDescription: string().required("Informacion necesaria"),
    repairDescription: string().required("Informacion necesaria"),
    idEquip: number(),
    idGroupService: number(),
    idParentRepair: number().nullable()
})

const inputClass = "bg-secondary-50 border border-secondary-300 text-secondary-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

const Add = (params: { close: Function, toast: (params: ServerResponseDto) => void, fill: InputFill }) => {
    const tomorrow = DateTime.now().plus({ days: 1 }).toFormat("yyyy-MM-dd");

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
        useForm({
            resolver: yupResolver(schemaValidation),
            defaultValues: {
                nameEquip: "",
                nameClient: "",
                lastNameClient: "",
                phoneNumberClient: "",
                dateDelivery: tomorrow,
                totalCost: 0,
                failureDescription: "",
                repairDescription: "",
                idEquip: 0,
                idGroupService: 0,
                idParentRepair: null
            }
        })

    useEffect(() => {
        reset({
            nameEquip: "",
            nameClient: "",
            lastNameClient: "",
            phoneNumberClient: "",
            dateDelivery: tomorrow,
            totalCost: params.fill.totalCost,
            failureDescription: "" + params.fill.nameDiagnostic,
            repairDescription: "" + params.fill.repairDescription,
            idEquip: 0,
            idGroupService: 0,
            idParentRepair: null
        })
    }, [params.fill])

    const submitAdd = async (values: any) => {
        await postFetcher('/api/reparaciones/first', {
            ...values,
            idEquip: params.fill.idEquip,
            idGroupService: params.fill.idDiagnostic,
            totalCost: params.fill.totalCost,
        }).then((data) => {
            const ok = data.succeeded ?? data.succedded
            params.toast({ Message: data.message, Succedded: ok })
            if (ok) {
                params.close()
            }
        }).catch(() => {
            params.toast({ Message: "No se pudo registrar la reparación", Succedded: false })
        })
    }

    return (
        <form onSubmit={handleSubmit(submitAdd)} className="p-2 space-y-4">
            <header className="flex items-center gap-3 border-b border-secondary-300 pb-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-warning-200 text-warning-500">
                    <i className="bi bi-wrench-adjustable text-xl"></i>
                </span>
                <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold leading-tight">Nueva reparación</h3>
                    <p className="text-sm text-secondary-500 truncate">{params.fill.nameEquip}</p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-secondary-500">Costo total</p>
                    <p className="font-bold">{currency.format(params.fill.totalCost ?? 0)}</p>
                </div>
            </header>

            <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-secondary-700 mb-2">Datos del cliente</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-sm">
                        <span className="text-secondary-700">Nombre</span>
                        <input {...register("nameClient")} className={inputClass} />
                    </label>
                    <label className="text-sm">
                        <span className="text-secondary-700">Apellido</span>
                        <input {...register("lastNameClient")} className={inputClass} />
                    </label>
                    <label className="text-sm">
                        <span className="text-secondary-700">Teléfono</span>
                        <input {...register("phoneNumberClient")} inputMode="tel" maxLength={10} className={inputClass} />
                        {errors.phoneNumberClient && <span className="text-danger-700 text-xs">{errors.phoneNumberClient.message}</span>}
                    </label>
                    <label className="text-sm">
                        <span className="text-secondary-700">Fecha de entrega</span>
                        <input type="date" {...register("dateDelivery")} className={inputClass} />
                        {errors.dateDelivery && <span className="text-danger-700 text-xs">{errors.dateDelivery.message}</span>}
                    </label>
                </div>
            </fieldset>

            <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-secondary-700 mb-2">Detalle del servicio</legend>
                <label className="block text-sm">
                    <span className="text-secondary-700">Descripción de la falla</span>
                    <textarea {...register("failureDescription")} rows={3} className={inputClass}></textarea>
                    {errors.failureDescription && <span className="text-danger-700 text-xs">{errors.failureDescription.message}</span>}
                </label>
                <label className="block text-sm">
                    <span className="text-secondary-700">Reparación / Instalación</span>
                    <textarea {...register("repairDescription")} rows={3} className={inputClass}></textarea>
                    {errors.repairDescription && <span className="text-danger-700 text-xs">{errors.repairDescription.message}</span>}
                </label>
            </fieldset>

            <div className="flex justify-end gap-2 border-t border-secondary-300 pt-3">
                <button type="button" onClick={() => params.close()} className="rounded-lg border border-secondary-300 px-4 py-2 text-sm font-medium text-secondary-700 hover:bg-secondary-200">Cancelar</button>
                <button type="submit" disabled={isSubmitting} className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-60">
                    {isSubmitting ? "Guardando..." : "Registrar reparación"}
                </button>
            </div>
        </form>
    )
}
export default Add
