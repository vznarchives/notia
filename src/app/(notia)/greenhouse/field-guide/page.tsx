import { redirect } from "next/navigation";

/** The field guide now lives in the Conservatory's collection rows (every species at every stage). */
export default function FieldGuide() {
  redirect("/greenhouse");
}
