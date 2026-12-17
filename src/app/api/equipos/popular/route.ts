import { EmptyPaged } from "@/DTOS/pagination/paged.dto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { DevicesDto } from "@/application/devices/dtos/devices.dto";

export async function GET(req: NextRequest) {
    let EventosView: any = EmptyPaged<any>()
     const cookieStore = await cookies()
    const testcookies = cookieStore.get('token')
    try {
        if (testcookies)
            await fetch(`${process.env.NEXT_SERVICE_BACK_URL}/api/Device/Popular${req.nextUrl.search}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${testcookies.value}`
                }
            })
                .then((response) => response.json())
                .then((userInfo) => {
                    EventosView = userInfo
                }).catch((error) => {
                })

                return NextResponse.json(EventosView)
    } catch (error) {
        return NextResponse.json(EventosView)
    }
}