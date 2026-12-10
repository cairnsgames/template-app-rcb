import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "../../../functions/apifetch";
import useUser from "../../../packages/auth/context/useuser";
import useTenant from "../../../packages/tenant/context/usetenant";
import useToast from "../../../packages/toasts/usetoast";
import eventing from "../../../packages/eventing/eventing";
import { logUntypedResponse } from "../../../functions/loguntypedresponse";
import {
  PartnerBankingDetails,
  PartnerBankingResponse,
  PartnerRoleOption,
  UpdatePartnerRolesRequest,
  UserRole,
} from "./partners.types";

const errorMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err));

export const usePartnerRoles = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<unknown>(null);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [bankingDetails, setBankingDetails] = useState<PartnerBankingDetails | null>(null);

  const { user, token } = useUser();
  const { tenant } = useTenant();
  const { addToast } = useToast();

  const [roleList] = useState<PartnerRoleOption[]>([
    { id: 26, name: "roles.teacher" },
    { id: 27, name: "roles.dj" },
    { id: 28, name: "roles.venue" },
    { id: 29, name: "roles.eventCoordinator" },
    { id: 30, name: "roles.supplier" },
  ]);

  const partnerApi = process.env.REACT_APP_PARTNER_API;
  if (!partnerApi) {
    console.error("REACT_APP_PARTNER_API environment variable is not set");
  }

  const fetchPartnerBankingDetails = useCallback(async () => {
    if (!user?.id) {
      console.error("User ID is not available");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const result = await apiFetch<PartnerBankingResponse>(partnerApi, `api.php/partner/${user.id}/banking`, {
        token,
        tenant,
      });
      if (Array.isArray(result) && result.length > 0) {
        setBankingDetails(result[0]);
      } else {
        setBankingDetails(result as PartnerBankingDetails);
      }
    } catch (error) {
      setError(errorMessage(error));
      console.error("Error fetching banking details:", error);
    } finally {
      setLoading(false);
    }
  }, [token, tenant, user?.id]);

  const updatePartnerRoles = useCallback(
    async (roles: UserRole[], payments: PartnerBankingDetails) => {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const payload: UpdatePartnerRolesRequest = {
        role: roles,
        payments: payments,
      };

      apiFetch<unknown, PartnerBankingDetails>(partnerApi, "api.php/banking", {
        method: "POST",
        token,
        tenant,
        body: payload.payments,
      }).catch((err: unknown) => console.error("Error updating banking details:", err));

      try {
        const result = await apiFetch<unknown, UpdatePartnerRolesRequest>(partnerApi, "partners.php", {
          method: "POST",
          token,
          tenant,
          body: payload,
        });
        setSuccess(logUntypedResponse<unknown>("usepartnerroles.updatePartnerRoles", result));
        addToast("Partner", "Partner status updated", "success");
        eventing.publish("permissions", "reload", payload);
      } catch (error) {
        setError(errorMessage(error));
        console.error("Error updating roles:", error);
      } finally {
        setLoading(false);
      }
    },
    [token, tenant],
  );

  const fetchUserRoles = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await apiFetch<UserRole[]>(partnerApi, "getroles.php", { token, tenant });
      setRoles(result);
    } catch (error) {
      setError(errorMessage(error));
      console.error("Error fetching roles:", error);
    } finally {
      setLoading(false);
    }
  }, [token, tenant]);

  useEffect(() => {
    if (token && tenant) {
      fetchUserRoles();
      fetchPartnerBankingDetails();
    }
  }, [token, tenant]);

  return {
    updatePartnerRoles,
    fetchUserRoles,
    fetchPartnerBankingDetails,
    loading,
    error,
    success,
    roles,
    roleList,
    bankingDetails,
  };
};

export default usePartnerRoles;
