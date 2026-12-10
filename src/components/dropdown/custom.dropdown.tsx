'use client'
import { useEffect, useRef, useState } from "react"

export interface DropdownOption {
    value: number
    label: string
}

interface Props {
    label: string
    icon: string
    value: number
    options: Array<DropdownOption>
    onChange: (value: number) => void
    columns?: 1 | 2 | 3
    className?: string
}

const ColsClass = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' }

const CustomDropdown = ({ label, icon, value, options, onChange, columns = 1, className = '' }: Props) => {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const selected = options.find(o => o.value === value)

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
        document.addEventListener('mousedown', onClick)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', onClick)
            document.removeEventListener('keydown', onKey)
        }
    }, [])

    return (
        <div ref={ref} className={`relative ${className}`}>
            <span className="block mb-1 text-xs font-medium text-secondary-600">{label}</span>
            <button type="button" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}
                className={`flex w-full items-center gap-2 border text-sm transition rounded-xl px-4 py-2.5 shadow-sm ${open ? 'border-primary-500 ring-2 ring-primary-200 bg-white' : 'bg-white border-secondary-300 hover:border-primary-400'}`}>
                <i className={`${icon} text-primary-500`}></i>
                <span className="flex-1 text-left text-secondary-900">{selected?.label}</span>
                <i className={`bi bi-chevron-down text-secondary-400 transition-transform ${open ? 'rotate-180' : ''}`}></i>
            </button>
            {open && (
                <div role="listbox" className="absolute z-20 mt-2 w-max min-w-full max-h-72 overflow-auto rounded-2xl border border-secondary-200 bg-white p-2 shadow-xl">
                    <div className={`grid gap-1 ${ColsClass[columns]}`}>
                        {options.map(o => {
                            const active = o.value === value
                            return (
                                <button key={o.value} type="button" role="option" aria-selected={active}
                                    onClick={() => { onChange(o.value); setOpen(false) }}
                                    className={`rounded-lg px-3 py-2 text-left text-sm whitespace-nowrap transition ${active ? 'bg-primary-500 text-white font-semibold' : 'text-secondary-700 hover:bg-primary-50'}`}>
                                    {o.label}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}

export default CustomDropdown
