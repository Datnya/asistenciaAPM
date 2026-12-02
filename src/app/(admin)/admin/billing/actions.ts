"use server";
import { revalidatePath } from "next/cache";
import { getLimaWorkDate } from "@/lib/attendance/lima";
import { z } from "zod";
import { requireRole } from "@/lib/auth/guards";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function saveRate(form: FormData) {
  await requireRole("admin");
  const client_id = z.string().uuid().parse(form.get("client"));
  const rate = z.coerce.number().positive().max(99999999.99).multipleOf(0.01).parse(form.get("rate"));
  const { error } = await createAdminSupabaseClient().from("billing_rates").upsert({client_id, rate});
  if (error) throw new Error("No se pudo guardar la tarifa.");
  revalidatePath("/admin/billing");
}
export async function recordInvoice(form: FormData) {
  await requireRole("admin");
  const {error} = await createAdminSupabaseClient().rpc("record_period_invoice", {
    p_id: z.string().uuid().parse(form.get("period")), p_client: z.string().uuid().parse(form.get("client")),
    p_rate: z.coerce.number().positive().parse(form.get("rate")), p_minutes: z.coerce.number().int().positive().parse(form.get("minutes")),
    p_number: z.string().trim().min(1).max(80).parse(form.get("number")), p_issued: z.string().date().parse(form.get("issued"))
  });
  if (error) throw new Error("No se pudo registrar la factura. Actualiza la vista para revisar el período.");
  revalidatePath("/admin/billing");
}

export async function editInvoice(form: FormData) {
  await requireRole("admin");
  const fields = z.object({
    period: z.string().uuid(), number: z.string().trim().min(1).max(80),
    issued: z.string().date(), previousNumber: z.string(), previousIssued: z.string().date()
  }).safeParse(Object.fromEntries(form));
  if (!fields.success) return "Revisa el número y la fecha de emisión.";
  const {period, number, issued, previousNumber, previousIssued} = fields.data;
  const {data, error} = await createAdminSupabaseClient().from("period_invoices")
    .update({number, issued}).eq("period_id", period)
    .eq("number", previousNumber).eq("issued", previousIssued).select("period_id").maybeSingle();
  if (error) return "No se pudo guardar la factura. Inténtalo de nuevo.";
  if (!data) return "La factura cambió. Actualiza la página antes de editarla.";
  revalidatePath("/admin/billing");
  return "";
}

export async function saveConsultantRate(form: FormData) {
  await requireRole("admin");
  const db = createAdminSupabaseClient();
  const id = z.string().uuid().parse(form.get("consultant"));
  const date = z.string().date().parse(form.get("effective"));
  const rate = z.coerce.number().positive().max(99999999.99).multipleOf(0.01).parse(form.get("rate"));
  const { data: profile } = await db.from("profiles").select("user_id").eq("user_id",id).eq("role","consultant").single();
  if (!profile) throw new Error("Consultor no disponible.");
  const {error} = await db.from("consultant_pay_rates").upsert({consultant_user_id:id,effective_from:date,rate});
  if (error) throw new Error("No se pudo guardar la tarifa.");
  revalidatePath("/consultant");
  revalidatePath("/admin/billing");
}

export async function savePayment(form: FormData) {
  await requireRole("admin");
  const id = z.string().uuid().parse(form.get("period"));
  const status = z.enum(["pending","paid"]).parse(form.get("status"));
  const paid = status === "paid" ? z.string().date().parse(form.get("paid")) : null;
  if (paid && paid > getLimaWorkDate()) throw new Error("Selecciona una fecha de pago real.");
  const update = createAdminSupabaseClient().from("period_invoices")
    .update({payment_status:status,paid_on:paid}).eq("period_id",id)
    .eq("payment_status",String(form.get("previousStatus")))
    ;
  const previous = form.get("previousDate");
  const {error,data} = await (previous ? update.eq("paid_on",String(previous)) : update.is("paid_on",null)).select("period_id").maybeSingle();
  if (error) throw new Error("No se pudo guardar el pago.");
  if (!data) throw new Error("Actualiza la página para revisar el pago.");
  revalidatePath("/admin/billing");
}
