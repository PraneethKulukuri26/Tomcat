from flask import Blueprint, request, jsonify, current_app
import os
import requests
import logging

# # Prefer a proper relative import when this module is part of a package;
# # fall back to absolute imports (and to a lowercase package name) when run
# # in different execution contexts (e.g. as a script).
# try:
# 	from ..Services.chat_services import chat_reply_service
# except Exception:
# 	try:
# 		from Services.chat_services import chat_reply_service
# 	except Exception:
# 		from services.chat_services import chat_reply_service

from ..services.chat_services import chat_reply_service

bp = Blueprint("whatsapp", __name__, url_prefix="/api")


def get_main_menu():
	return (
		"*Welcome to HealthBot!*\n"
		"Please choose an option by typing the keyword or number:\n"
		"1. Diagnose (type DIAGNOSE)\n"
		"2. Upload dataset (type INGEST)\n"
		"3. Help (type HELP)"
	)


@bp.route("/whatsapp/webhook", methods=["GET", "POST"])
def whatsapp_webhook():
	"""Simple webhook to handle incoming WhatsApp-style messages.

	Expects JSON with at least 'from' and 'message' fields. When the message
	equals 'HI' (case-insensitive) returns the main menu. Otherwise returns
	a simple echo / instruction JSON to be expanded later.
	"""
	# Webhook verification (GET): respond to hub.challenge if tokens match
	if request.method == "GET":
		mode = request.args.get("hub.mode")
		verify_token = request.args.get("hub.verify_token")
		challenge = request.args.get("hub.challenge")

		expected = os.environ.get("WHATSAPP_VERIFY_TOKEN")
		if mode == "subscribe" and verify_token and expected and verify_token == expected:
			# Return the challenge string (plain text) for webhook registration
			return challenge or "", 200
		return "Verification token mismatch", 403

	# POST: incoming message handling
	data = request.get_json(silent=True) or {}
	# print(data)
	
	data = request.get_json(silent=True) or {}
	try:
		result = chat_reply_service("whatsapp", data)
		# chat_reply_service may return a Flask Response, tuple, string, or ("",200)
		if result is None:
			return "", 200
		return result
	except Exception:
		current_app.logger.exception("Error while delegating to chat_reply_service")
		return "", 500
