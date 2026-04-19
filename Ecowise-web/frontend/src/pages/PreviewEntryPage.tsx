import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { enablePreviewMode } from "../lib/session";

export function PreviewEntryPage() {
  const navigate = useNavigate();

  useEffect(() => {
    enablePreviewMode();
    navigate("/dashboard", { replace: true });
  }, [navigate]);

  return null;
}
