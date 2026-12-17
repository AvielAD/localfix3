import { EmptyPaged } from "@/DTOS/pagination/paged.dto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

type Params = Promise<{ uuidsearch: string }>

export async function GET(req: NextRequest, props: { params: Params }) {
    const cookieStore = await cookies()
    const token = cookieStore.get('token')
    const { uuidsearch } = await props.params
    try {
        if (token) {
            const res = await fetch(`${process.env.NEXT_SERVICE_BACK_URL}/api/Repair/${uuidsearch}/States${req.nextUrl.search}`, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token.value}` }
            })
            return NextResponse.json(await res.json())
        }
    } catch (error) {
    }
    return NextResponse.json(EmptyPaged<any>())
}
