from typing import Any
import os
import requests
import logging


def send_whatsapp_text(to: str, message: str) -> bool:
    """Send a simple text message using Meta Graph API (WhatsApp). Returns True on success."""
    token = os.environ.get("WHATSAPP_ACCESS_TOKEN")
    phone_id = os.environ.get("WHATSAPP_PHONE_NUMBER_ID")
    if not token or not phone_id:
        logging.error("Missing WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID env vars")
        return False

    url = f"https://graph.facebook.com/v22.0/{phone_id}/messages"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }

    payload = {
        "messaging_product": "whatsapp",
        "to": to,
        "type": "text",
        "text": {"body": message},
    }

    try:
        resp = requests.post(url, headers=headers, json=payload, timeout=10)
        if 200 <= resp.status_code < 300:
            return True
        logging.error("WhatsApp send failed: %s %s", resp.status_code, resp.text)
        return False
    except Exception as e:
        logging.exception("Exception when sending WhatsApp message: %s", e)
        return False
