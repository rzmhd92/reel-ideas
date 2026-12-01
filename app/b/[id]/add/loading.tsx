import { FormLoading } from "@/components/FormLoading";

/** Add a Reel skeleton: shows at once while the form loads (no spinner). */
export default function AddLoading() {
  return <FormLoading label="Loading Add a Reel…" />;
}
