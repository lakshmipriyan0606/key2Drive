import { permanentRedirect } from "next/navigation";

export default function TariffsRedirectPage() {
  permanentRedirect("/pricing");
}
