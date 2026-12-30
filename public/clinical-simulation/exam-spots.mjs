// Keep the valid region IDs identical in the modal, game handler and checkpoint.
import { abdomenFor } from "./engine.js";
export const spotZoneIds = (kind, patient) => kind === "tongue" ? ["shape","coat","edge","tip"] : kind === "abdomen" ? abdomenFor(patient).map(zone=>zone.id) : [];
