'use client'
import { CatalogQuery } from "@/DTOS/pagination/paged.dto"
import { ReparacionFirstDto, ReparacionFirstInputDto } from "@/DTOS/reparaciones/reparacion";
import { Field, Form, Formik, FormikProps, ErrorMessage, FieldProps, FormikHelpers, FormikState } from "formik";
import { date, number, object, string } from 'yup';
import { postFetcher, fetcher, listFetcher } from '@/Utilities/FetchHelper/Fetch.helper'
import useSWR from "swr";
import { DateTime } from "luxon";
import { BarBanner } from "@avielad/componentspublish";
import { ServerResponseDto } from "@avielad/componentspublish/dist/customhooks/Dtos/ServerResponse.dto";
import { useForm } from "react-hook-form";
import { DevicesDto } from "@/application/devices/dtos/devices.dto";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GroupServiceDto } from "@/application/groupservice/dto/groupservice.dto";
import { yupResolver } from "@hookform/resolvers/yup";

const schemaValidation = object({
    phoneNumberClient: string()
        .max(10, 'Numero telefonico debe tener 10 digitos')
        .matches(/^[0-9]*$/, 'Solo numeros estan permitidos'),
    nameEquip: string(),
    nameClient: string(),
    lastNameClient: string(),
    dateDelivery: string().required("Fecha entrega necesaria"),
    totalCost: number().typeError("Valor invalido").min(1, "valor minimo solicitado 1"),
    advancePayment: number().typeError("Valor invalido").min(0, "El anticipo no puede ser negativo")
        .test("max-total", "El anticipo no puede superar el costo total", function (value) {
            return (value ?? 0) <= (Number(this.parent.totalCost) || 0)
        }),
    failureDescription: string().required("Informacion necesaria"),
    repairDescription: string().required("Informacion necesaria"),
    idEquip: number().min(1, "Selecciona un equipo"),
    idGroupService: number(),
    idParentRepair: number().nullable()
})

const steps = [
    { title: "Equipo", fields: ["idEquip", "idGroupService"] },
    { title: "Reparacion", fields: ["failureDescription", "repairDescription", "dateDelivery"] },
    { title: "Costo", fields: ["totalCost", "advancePayment"] },
    { title: "Cliente", fields: ["nameClient", "lastNameClient", "phoneNumberClient"] }
] as const

const inputClass = "bg-secondary-50 border border-secondary-300 text-secondary-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"

const Add = (params: { close: Function, toast: (params: ServerResponseDto) => void }) => {
    const router = useRouter()
    const { data: DataEquipos } = useSWR<Array<DevicesDto>>(`/api/equipos/popular${CatalogQuery}`, listFetcher)
    const dataGroupService = useSWR(`/api/group_service${CatalogQuery}`, listFetcher)

    const [step, setStep] = useState<number>(0)
    const [saving, setSaving] = useState<boolean>(false)
    const [FilterEquipos, setFilterEquipos] = useState<Array<DevicesDto>>()
    const [queryFilter, setQueryFilter] = useState<string>("")
    const [onFocusFilter, setOnFocusFilter] = useState<boolean>(false)

    const { register, handleSubmit, setValue, trigger, watch, formState: { errors } } =
        useForm({
            resolver: yupResolver(schemaValidation),
            defaultValues: {
                nameEquip: "",
                nameClient: "",
                lastNameClient: "",
                phoneNumberClient: "",
                dateDelivery: "",
                totalCost: 0,
                advancePayment: 0,
                failureDescription: "",
                repairDescription: "",
                idEquip: 0,
                idGroupService: 0,
                idParentRepair: null
            }
        })

    const nameEquip = watch("nameEquip")
    const totalCost = Number(watch("totalCost")) || 0
    const advancePayment = Number(watch("advancePayment")) || 0

    useEffect(() => {
        if (!DataEquipos) return
        const words = queryFilter.toLocaleLowerCase().split(/\s+/).filter(Boolean)
        if (words.length === 0) {
            setFilterEquipos(DataEquipos.slice(0, 10))
            return
        }
        setFilterEquipos(
            DataEquipos.filter(x => {
                const text = `${x.company ?? ""} ${x.brand ?? ""} ${x.technicalModel ?? ""} ${x.popularModel ?? ""}`.toLocaleLowerCase()
                return words.every(w => text.includes(w))
            }).slice(0, 30))
    }, [queryFilter, DataEquipos])

    const SelectDeviceFilter = (idEquip: number, nameEquip: string) => {
        setValue("idEquip", idEquip, { shouldValidate: true })
        setValue("nameEquip", nameEquip)
        setQueryFilter(nameEquip)
    }

    const next = async () => {
        if (await trigger(steps[step].fields as any)) setStep(step + 1)
    }

    const submitAdd = async (values: any) => {
        setSaving(true)
        try {
            const data = await postFetcher('/api/reparaciones/first', values)
            params.toast({ Message: data.message, Succedded: data.succedded })
            if (data.succedded) {
                params.close()
                if (data.uuid) router.push(`/dashboard/reparaciones/details/${data.uuid}`)
            }
        } catch (e) {
            params.toast({ Message: "No se pudo agregar la reparacion", Succedded: false })
        } finally {
            setSaving(false)
        }
    }

    const error = (name: keyof typeof errors) => errors[name]
        ? <span className="text-danger-700 text-sm"> {errors[name]?.message as string}</span> : null

    return (
        <form onSubmit={handleSubmit(submitAdd)} onKeyDown={(e) => { if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault() }} className="w-full px-2 sm:px-6">
            <BarBanner title={{ message: `Reparacion`, icon: "bi bi-wrench-adjustable" }}></BarBanner>

            <ol className="flex items-center justify-between my-3 text-sm">
                {steps.map((item, index) => (
                    <li key={item.title} onClick={() => index < step && setStep(index)} className={`${index < step ? "cursor-pointer" : ""} flex-1 text-center border-b-4 pb-1 text-xs sm:text-sm ${index === step ? "border-primary-500 text-primary-700 font-bold" : index < step ? "border-primary-300 text-secondary-700" : "border-secondary-200 text-secondary-400"}`}>
                        {index + 1}. {item.title}
                    </li>
                ))}
            </ol>

            <div className="rounded-lg space-y-4 min-h-64">
                <div className={step === 0 ? "space-y-3" : "hidden"}>
                    <label className="block text-sm">
                        <span className="text-secondary-700">Buscar equipo</span>
                        <div className="relative">
                            <input
                                className={inputClass}
                                type="text"
                                autoComplete="off"
                                placeholder="Marca, modelo..."
                                value={nameEquip}
                                onChange={(e) => {
                                    setValue("nameEquip", e.target.value)
                                    setValue("idEquip", 0)
                                    setQueryFilter(e.target.value)
                                }}
                                onFocus={() => setOnFocusFilter(true)}
                                onBlur={() => setOnFocusFilter(false)}
                            />
                            {onFocusFilter && (
                                <ul className="absolute z-10 mt-1 w-full max-h-48 overflow-y-auto bg-white border border-secondary-300 text-black text-sm rounded-lg shadow-lg">
                                    {FilterEquipos?.length ? FilterEquipos.map((item: DevicesDto) => (
                                        <li key={item.id}
                                            className="hover:bg-primary-500 hover:text-white cursor-pointer py-2 px-2"
                                            onMouseDown={() => SelectDeviceFilter(item.id, `${item.brand} ${item.popularModel}`)}>
                                            {item.company} {item.brand} {item.popularModel}
                                        </li>
                                    )) : <li className="py-2 px-2 text-secondary-500">Sin resultados</li>}
                                </ul>
                            )}
                        </div>
                        {error("idEquip")}
                    </label>

                    <label className="block text-sm">
                        <span className="text-secondary-700">Tipo Diagnostico</span>
                        <select {...register("idGroupService")} className={inputClass}>
                            <option value="">Seleccionar...</option>
                            {dataGroupService.data?.map((item: GroupServiceDto) => (
                                <option key={item.id} value={item.id}>{item.name}</option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className={step === 1 ? "space-y-3" : "hidden"}>
                    <label className="block text-sm">
                        <span className="text-secondary-700">Descripcion Falla</span>
                        <textarea {...register("failureDescription")} rows={5} className={inputClass}></textarea>
                        {error("failureDescription")}
                    </label>
                    <label className="block text-sm">
                        <span className="text-secondary-700">Descripcion Reparacion</span>
                        <textarea {...register("repairDescription")} rows={5} className={inputClass}></textarea>
                        {error("repairDescription")}
                    </label>
                    <label className="block text-sm">
                        <span className="text-secondary-700">Fecha Entrega</span>
                        <input type="date" {...register("dateDelivery")} className={inputClass} />
                        {error("dateDelivery")}
                    </label>
                </div>

                <div className={step === 2 ? "space-y-3" : "hidden"}>
                    <label className="block text-sm">
                        <span className="text-secondary-700">Costo Total</span>
                        <input type="number" min={0} step="any" {...register("totalCost")} className={inputClass} />
                        {error("totalCost")}
                    </label>
                    <label className="block text-sm">
                        <span className="text-secondary-700">Anticipo</span>
                        <input type="number" min={0} step="any" {...register("advancePayment")} className={inputClass} />
                        {error("advancePayment")}
                    </label>
                    <p className="text-sm text-secondary-700">Restante: <b>${Math.max(totalCost - advancePayment, 0).toFixed(2)}</b></p>
                </div>

                <div className={step === 3 ? "space-y-3" : "hidden"}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block text-sm">
                            <span className="text-secondary-700">Nombre</span>
                            <input {...register("nameClient")} className={inputClass} />
                        </label>
                        <label className="block text-sm">
                            <span className="text-secondary-700">Apellido</span>
                            <input {...register("lastNameClient")} className={inputClass} />
                        </label>
                    </div>
                    <label className="block text-sm">
                        <span className="text-secondary-700">Telefono</span>
                        <input {...register("phoneNumberClient")} className={inputClass} />
                        {error("phoneNumberClient")}
                    </label>
                </div>
            </div>

            <div className="flex items-center justify-between gap-3 mt-4 pt-3 pb-2 border-t border-secondary-200">
                <button type="button" onClick={() => setStep(step - 1)}
                    className={`${step === 0 ? "invisible" : ""} flex items-center gap-2 px-4 py-2 rounded-lg border border-secondary-300 text-secondary-700 font-semibold hover:bg-secondary-100`}>
                    <i className="bi bi-arrow-left"></i> <span className="hidden sm:inline">Anterior</span>
                </button>
                <span className="text-xs sm:text-sm text-secondary-500">Paso {step + 1} de {steps.length}</span>
                {step < steps.length - 1
                    ? <button key="next" type="button" onClick={next}
                        className="flex items-center gap-2 px-6 py-2 rounded-lg bg-primary-500 hover:bg-primary-700 text-white font-bold shadow-xs">
                        Siguiente <i className="bi bi-arrow-right"></i>
                    </button>
                    : <button key="submit" type="submit" disabled={saving}
                        className="flex items-center gap-2 px-6 py-2 rounded-lg bg-success-500 hover:bg-success-700 disabled:opacity-50 text-white font-bold shadow-xs">
                        <i className="bi bi-check-lg"></i> Agregar
                    </button>}
            </div>
        </form>
    )
}
export default Add
