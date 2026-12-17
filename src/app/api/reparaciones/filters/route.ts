import { EmptyPaged } from "@/DTOS/pagination/paged.dto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { RepairByFilters, RepairResumeDto } from "@/application/repairs/dto/repair.dto";

export async function POST(req: NextRequest) {
    let EventosView: any = EmptyPaged<RepairResumeDto>()
     const cookieStore = await cookies()
    const testcookies = cookieStore.get('token')
    const data:RepairByFilters = await req.json()
    try {
        if (testcookies)
            await fetch(`${process.env.NEXT_SERVICE_BACK_URL}/api/Repair/ByFilters${req.nextUrl.search}`, {
                method: 'POST',
                body: JSON.stringify(data),
                headers: {
                    'Authorization': `Bearer ${testcookies.value}`,
                    'Content-Type': 'application/json'
                }
            })
                .then((response) => response.json())
                .then((userInfo) => {
                    EventosView = userInfo
                }).catch((error) => {
                })
        if(EventosView)
            return NextResponse.json(EventosView)
        else
            return NextResponse.json(EmptyPaged<any>())
                
    } catch (error) {
        return NextResponse.json(EventosView)
    }
}