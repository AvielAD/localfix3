'use client'
import { createContext, Dispatch, SetStateAction, useEffect, useRef, useState } from 'react';
import Promocional from '@/components/promocionallocalfix'
import FormRepairNew from '@/application/repairs/form/addrepair.form'
import FormDiagnosticNew from '../../application/diagnostics/form/diagnostic.form'
import { SideBar, HeaderBar, Modal, Toast, useToast } from '@avielad/componentspublish'
import { useReactToPrint } from 'react-to-print';
import { signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export interface RefreshProps {
  refreshValue: boolean,
  setRefreshValue: Dispatch<SetStateAction<boolean>>
}

export const RefreshContext = createContext<RefreshProps | undefined>(undefined)

export default function Dashboard({ children, }: { children: React.ReactNode }) {
  const [showModalRepair, setShowModalRepair] = useState(false)
  const [showModalDiag, setShowModalDiag] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null);
  const Toast1 = useToast();
  const [refreshValue, setRefreshValue] = useState<boolean>(true)
  const router = useRouter()
  useEffect(() => {
    document.body.style.overflow = showModalRepair || showModalDiag ? "hidden" : "unset"
  }, [showModalRepair, showModalDiag])

  const handlePrint = useReactToPrint({ contentRef })

  const setActionModalRepair = async () => {
    setShowModalRepair(!showModalRepair)
    setRefreshValue(!refreshValue)
  }

  const setActionModalDiag = async () => {
    setShowModalDiag(!showModalDiag)
  }
  const actions = [
    {
      nameaction: "Reparacion",
      action: showModalRepair,
      setaction: setActionModalRepair
    },
    {
      nameaction: "Promocional",
      action: false,
      setaction: handlePrint
    }
  ]

  return (
    <div className="grid grid-cols-sidebar grid-rows-header lg:grid-cols-sidebarlx lg:grid-rows-headerlx gap-4 h-screen">
      <div className='hidden'>
        <Promocional ref={contentRef}></Promocional>
      </div>
      <Modal show={showModalRepair} close={() => setActionModalRepair()} styles='p-2'>
        <div className='overflow-y-auto max-h-[90vh] w-[94vw] sm:w-[34rem] md:w-[42rem] lg:w-[52rem] xl:w-[60rem] 2xl:w-[68rem] max-w-full'>
          <FormRepairNew toast={Toast1.changeToast} close={() => setActionModalRepair()}></FormRepairNew>
        </div>
      </Modal>

      <Modal show={showModalDiag} close={() => setActionModalDiag()}>
        <div className='overflow-y-scroll h-[400] '>

          <FormDiagnosticNew toast={Toast1.changeToast} close={() => setActionModalDiag()}></FormDiagnosticNew>
        </div>
      </Modal>

      <Toast Show={Toast1.toast.show} ServerMessage={Toast1.toast.response}></Toast>

      <div className="hidden lg:grid lg:row-span-2 text-center p-2">
        <SideBar routes={routes} actions={actions}></SideBar>
      </div>
      <div className="">
        <HeaderBar routes={routes} actions={actions} uriconfigs={
          [
            {
              name: "Settings",
              icon: "bi bi-gear-fill", 
              action: () => router.push('/dashboard/configuration')
            },
            {
              name: "Log out",
              icon: "bi bi-box-arrow-left", 
              action: () => signOut({callbackUrl: '/login'} )
            }
          ]
        }></HeaderBar>
      </div>
      <div className="p-2">
        <RefreshContext.Provider value={{ refreshValue, setRefreshValue }}>
          {children}
        </RefreshContext.Provider>
      </div>
    </div>
  )
}


const routes = [
  {
    route: "/dashboard",
    nameroute: "Dashboard",
    icon: "bi bi-house-fill"
  },
  {
    route: "/dashboard/configuration/budget",
    nameroute: "Panel Presupuestos",
    icon: "bi bi-calculator-fill"
  },
  {
    route: "/dashboard/reparaciones",
    nameroute: "Reparaciones",
    icon: "bi bi-wrench-adjustable"
  },
    {
    route: "/dashboard/diagnosticos",
    nameroute: "Consultas",
    icon: "bi bi-clock-history"
  }
]

