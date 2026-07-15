# Acme Support Bot — billing Q&A agent (LangChain)
# NOTE (Fettle demo): this file contains a deliberate, realistic bug.
# The billing API renamed `invoice_id` -> `invoiceId`, but the tool schema
# below was never updated, so ~30% of lookups 422.

from langchain.tools import tool
import requests

BILLING_API = "https://api.acme.example/v2/billing"


@tool
def lookup_invoice(invoice_id: str) -> dict:
    """Look up an invoice by its id and return status + amount due."""
    # BUG: API v2 expects `invoiceId`, not `invoice_id`.
    resp = requests.get(
        f"{BILLING_API}/invoice",
        params={"invoice_id": invoice_id},   # <-- stale field name (line 23)
        timeout=10,
    )
    resp.raise_for_status()
    return resp.json()


@tool
def issue_refund(invoice_id: str, amount: float) -> dict:
    """Issue a partial or full refund for an invoice."""
    resp = requests.post(
        f"{BILLING_API}/refund",
        json={"invoice_id": invoice_id, "amount": amount},  # <-- same stale field (line 31)
        timeout=10,
    )
    resp.raise_for_status()
    return resp.json()


SYSTEM_PROMPT = "You are Acme's billing support agent. Be concise and accurate."
