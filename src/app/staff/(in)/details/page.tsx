import { requireStaff } from "@/lib/auth";
import { getDetails } from "@/lib/hotel";
import { DetailsForm } from "./DetailsForm";
export default async function StaffDetails() {
  await requireStaff();
  // Named here, not in the browser, because browsers word some names differently.
  const names = new Intl.DisplayNames("en", { type: "currency" });
  return (
    <div className="narrow">
      <h1>Hotel details</h1>
      <p>These appear across the website. Anything left empty is shown as “to be added” or not shown.</p>
      <DetailsForm details={await getDetails()} currencies={Intl.supportedValuesOf("currency").map((c) => [c, names.of(c) ?? c])} zones={["UTC", ...Intl.supportedValuesOf("timeZone").filter((z) => z !== "UTC")]} />
    </div>
  );
}
