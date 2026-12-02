"use client";
import { useState } from "react";
import { savePayment } from "./actions";
import { getLimaWorkDate } from "@/lib/attendance/lima";

export function Payment({id,status,date}:{id:string;status:string;date:string|null}) {
  const [choice,setChoice]=useState(status);
  const label=status==="paid"?"Pagada":status==="pending"?"Pendiente de pago":"Por confirmar";
  return <details><summary className="cursor-pointer">{label} {date?.split("-").reverse().join("/")}</summary>
    <form action={savePayment} className="space-y-2 p-2">
      <input type="hidden" name="period" value={id}/><input type="hidden" name="previousStatus" value={status}/><input type="hidden" name="previousDate" value={date??""}/>
      <label>Estado<select className="admin-field" name="status" value={choice} onChange={e=>setChoice(e.target.value)}>
        {status==="unconfirmed" && <option value="unconfirmed" disabled>Por confirmar</option>}<option value="pending">Pendiente de pago</option><option value="paid">Pagada</option></select></label>
      {choice==="paid" && <label>Fecha real de pago<input className="admin-field" type="date" name="paid" defaultValue={date??""} max={getLimaWorkDate()} required/></label>}
      <button className="rounded bg-[#b0bf12] p-2" disabled={choice==="unconfirmed"}>Guardar pago</button>
    </form></details>;
}
