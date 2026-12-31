"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { ClientQaView } from "./ClientQaView";

export function ClientQaRouteLoader() {
  const params = useSearchParams();
  const token = params.get("d");
  return <ClientQaView token={token} />;
}
