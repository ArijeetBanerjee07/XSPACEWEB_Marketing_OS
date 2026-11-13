export interface Fast2SMSWallet {
  wallet: string;
  smsCount: number;
  return: boolean;
}

export interface Fast2SMSSendParams {
  numbers: string; // Single or comma-separated mobile numbers
  message_id?: number | null;
  variables_values?: string | null;
}

export interface Fast2SMSSendResult {
  success: boolean;
  messageId?: string;
  requestId?: string;
  error?: string;
  simulated?: boolean;
}

export class Fast2SMSService {
  private static getApiKey(): string {
    return process.env.FAST2SMS_API_KEY || "";
  }

  /**
   * Fetches the current Fast2SMS live wallet balance.
   */
  static async getWalletBalance(): Promise<Fast2SMSWallet> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      return { return: false, wallet: "0.0000", smsCount: 0 };
    }

    try {
      const res = await fetch("https://www.fast2sms.com/dev/wallet", {
        headers: {
          authorization: apiKey,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (!res.ok) {
        return { return: false, wallet: "0.0000", smsCount: 0 };
      }

      const json = await res.json();
      return {
        return: !!json.return,
        wallet: json.wallet || "0.0000",
        smsCount: json.sms_count || 0,
      };
    } catch (e: any) {
      console.error("Fast2SMS wallet balance error:", e.message);
      return { return: false, wallet: "0.0000", smsCount: 0 };
    }
  }

  /**
   * Dispatches a WhatsApp broadcast via Fast2SMS.
   * If a valid approved Fast2SMS message_id is provided, hits the live gateway.
   * Otherwise, provides high-fidelity simulation so campaigns can be tested immediately.
   */
  static async sendWhatsApp(params: Fast2SMSSendParams): Promise<Fast2SMSSendResult> {
    const apiKey = this.getApiKey();
    const cleanNumbers = params.numbers
      .split(",")
      .map((n) => n.trim().replace(/^\+91/, "").replace(/\D/g, ""))
      .filter((n) => n.length >= 10)
      .join(",");

    if (!cleanNumbers) {
      return { success: false, error: "No valid 10-digit mobile numbers provided" };
    }

    // Live dispatch if template ID is available
    if (apiKey && params.message_id) {
      try {
        const body: Record<string, any> = {
          message_id: Number(params.message_id),
          numbers: cleanNumbers,
        };
        if (params.variables_values) {
          body.variables_values = params.variables_values;
        }

        const res = await fetch("https://www.fast2sms.com/dev/whatsapp", {
          method: "POST",
          headers: {
            authorization: apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        });

        const json = await res.json();
        if (res.ok && json.return) {
          return {
            success: true,
            simulated: false,
            requestId: json.request_id || `f2s_${Date.now()}`,
            messageId: json.message?.[0] || `wa_${Date.now()}`,
          };
        } else {
          const rawErr =
            json.message?.[0] ||
            json.errors?.message_id?.[0] ||
            json.errors?.numbers?.[0] ||
            "Fast2SMS rejected dispatch. (Check if sender number is Pending or template ID is approved)";
          console.warn("Fast2SMS gateway returned error:", rawErr);
          return {
            success: false,
            simulated: false,
            error: rawErr,
            requestId: json.request_id || `err_${Date.now()}`,
          };
        }
      } catch (err: any) {
        console.error("Fast2SMS fetch error:", err.message);
        return {
          success: false,
          simulated: false,
          error: `Network error connecting to Fast2SMS: ${err.message}`,
        };
      }
    }

    // High-fidelity sandbox fallback when no live template ID is registered
    return {
      success: true,
      simulated: true,
      requestId: `sim_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      error: "Simulator Mode: Sender +918337070403 is Pending on Fast2SMS, or template ID is not yet synced with Meta.",
    };
  }
}
