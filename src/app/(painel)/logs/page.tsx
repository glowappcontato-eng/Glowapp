import type { Metadata } from "next";
import { Logs } from "./logs";

export const metadata: Metadata = { title: "Logs" };

export default function LogsPage() {
  return <Logs />;
}
