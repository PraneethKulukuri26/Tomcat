from flask import jsonify, current_app
import os
import requests
import logging
from typing import Tuple, Optional, Any

from .rag_service import query_disease
from .state import redis_get, redis_set, redis_delete
from .mongo_store import save_message, create_reminder
from .reminder_service import add_reminder, start_scheduler
from .whatsapp_client import send_whatsapp_text
from .mongo_store import get_reminders, get_reminder_by_id, delete_reminder, get_reminder_by_prefix_or_index
from .reminder_service import remove_jobs_for_reminder
from .mongo_store import upsert_profile, get_profile, delete_profile, create_checkin, get_checkins


def get_main_menu(sender: str | None = None) -> str:
    """Return a menu adapted to the sender: if they have a profile, show View Profile; otherwise show Create Profile."""
    profile = None
    try:
        if sender:
            profile = get_profile(sender)
    except Exception:
        # don't fail menu generation if mongo unavailable
        profile = None

    profile_line = (
        "3. View Profile (type VIEW PROFILE or MY PROFILE)\n"
        if profile
        else "3. Create Profile (type PROFILE)\n"
    )

    return (
        "*Welcome to HealthBot!*\n"
        "Please choose an option by typing the keyword or number:\n"
        "1. Diagnose (type DIAGNOSE)\n"
        "2. Add Reminder (type ADD REMINDER)\n"
        "3. Daily Check-in (type CHECKIN)\n"
        f"{profile_line}"
        "4. My Reminders (type LIST REMINDERS or MY REMINDERS)\n"
        "5. View my recent check-ins (type MY CHECKINS)\n"
    )


def _parse_meta_message(data: dict) -> Tuple[Optional[str], Optional[str]]:
    """Extract (sender, message) from typical Meta/WhatsApp webhook payload.

    Returns (None, None) when no user message is present.
    """
    if not isinstance(data, dict):
        return None, None

    try:
        entries = data.get("entry") or []
        for entry in entries:
            changes = entry.get("changes") or []
            for change in changes:
                value = change.get("value") or {}
                messages = value.get("messages") or []
                for m in messages:
                    sender = m.get("from") or m.get("from_phone")
                    # text may be nested under text.body
                    text = None
                    t_field = m.get("text")
                    if isinstance(t_field, dict):
                        text = t_field.get("body")
                    elif isinstance(t_field, str):
                        text = t_field
                    # fallback
                    if not text and isinstance(m.get("message"), dict):
                        text = m.get("message", {}).get("body")
                    if text:
                        return sender, text.strip()
    except Exception:
        current_app.logger.exception("Failed parsing Meta webhook payload")

    return None, None


# send_whatsapp_text is provided by api.services.whatsapp_client


def chat_reply_service(type: str, data: Optional[dict]) -> Any:
    """Generate and send a reply for the given channel type and incoming payload.

    Returns a Flask response (jsonify(...) , status) or ("",200) to acknowledge.
    """
    if type != "whatsapp":
        return None

    data = data or {}

    # Try Meta payload parsing, fallback to simple format
    sender, message = _parse_meta_message(data)
    if not message:
        sender = sender or data.get("from")
        message = (data.get("message") or "").strip()

    if not message:
        current_app.logger.info("Webhook received but no message found; acking 200 to avoid retries. Payload keys: %s", list(data.keys()) if isinstance(data, dict) else str(type(data)))
        return "", 200

    msg_up = message.upper()

    # Menu
    if msg_up == "HI":
        reply = get_main_menu(sender)
        send_whatsapp_text(sender, reply)
        try:
            save_message(sender, "in", message, metadata={"intent": "menu"})
            save_message(sender, "out", reply, metadata={"intent": "menu"})
        except Exception:
            current_app.logger.exception("Failed to save menu messages to mongo")
        return jsonify({"to": sender, "message": reply}), 200

    if msg_up in ("HELP", "H", "MENU"):
        reply = get_main_menu(sender)
        send_whatsapp_text(sender, reply)
        try:
            save_message(sender, "in", message, metadata={"intent": "help"})
            save_message(sender, "out", reply, metadata={"intent": "help"})
        except Exception:
            current_app.logger.exception("Failed to save help messages to mongo")
        return jsonify({"to": sender, "message": reply}), 200

    if msg_up.startswith("DIAGNOSE"):
        # Set state to await the user's symptom description on next message
        if not sender:
            current_app.logger.warning("DIAGNOSE requested but sender unknown")
            return jsonify({"error": "sender unknown"}), 400
        redis_set(f"state:{sender}", "awaiting_diagnose", ex=300)  # expires in 5 minutes
        reply = "Please send your symptoms (brief text) and I will try to diagnose."
        send_whatsapp_text(sender, reply)
        try:
            save_message(sender, "in", message, metadata={"intent": "diagnose_start"})
            save_message(sender, "out", reply, metadata={"intent": "diagnose_start"})
        except Exception:
            current_app.logger.exception("Failed to save diagnose start messages to mongo")
        return jsonify({"to": sender, "message": reply}), 200

    # Add Reminder flow entry point
    if msg_up.startswith("ADD REMINDER") or msg_up.startswith("ADD REMINDERS") or msg_up.startswith("REMINDER"):
        if not sender:
            return jsonify({"error": "sender unknown"}), 400
        # initialize reminder data
        redis_set(f"state:{sender}", "awaiting_reminder_label", ex=600)
        redis_set(f"data:{sender}:reminder", "", ex=600)
        reply = "Sure — what's the label for this reminder? (e.g., 'Take medicine')"
        send_whatsapp_text(sender, reply)
        try:
            save_message(sender, "in", message, metadata={"intent": "reminder_start"})
            save_message(sender, "out", reply, metadata={"intent": "reminder_start"})
        except Exception:
            current_app.logger.exception("Failed to save reminder start messages to mongo")
        return jsonify({"to": sender, "message": reply}), 200

    # Profile management flows
    if msg_up.startswith("PROFILE") or msg_up.startswith("COLLECT PROFILE") or msg_up == "PROFILE START":
        # begin interactive profile collection
        redis_set(f"state:{sender}", "awaiting_profile_name", ex=600)
        reply = "Let's set up your profile. What's your full name?"
        send_whatsapp_text(sender, reply)
        return jsonify({"to": sender, "message": reply}), 200

    if msg_up.startswith("VIEW PROFILE") or msg_up == "MY PROFILE":
        prof = get_profile(sender)
        if not prof:
            reply = "No profile found. To create one, send PROFILE" 
            send_whatsapp_text(sender, reply)
            return jsonify({"to": sender, "message": reply}), 200
        reply = (
            f"Name: {prof.get('name','')}\n"
            f"Age: {prof.get('age','')}\n"
            f"Gender: {prof.get('gender','')}\n"
            f"Email: {prof.get('email','')}\n"
            f"Location: {prof.get('location','')}\n"
            f"Work: {prof.get('work_type','')}\n"
            f"Sleep: {prof.get('sleep_schedule','')}\n"
            f"Goal: {prof.get('goal','')}\n\n"
            f"To edit your profile, send *EDIT PROFILE*"
        )
        send_whatsapp_text(sender, reply)
        return jsonify({"to": sender, "message": reply}), 200

    if msg_up.startswith("DELETE PROFILE"):
        ok = delete_profile(sender)
        if ok:
            reply = "Your profile was deleted."
        else:
            reply = "No profile found to delete."
        send_whatsapp_text(sender, reply)
        return jsonify({"to": sender, "message": reply}), 200

    # Edit profile flow (fields except name and gender)
    if msg_up.startswith("EDIT PROFILE") or msg_up.startswith("EDIT"):
        prof = get_profile(sender)
        if not prof:
            reply = "No profile found. Send PROFILE to create one first."
            send_whatsapp_text(sender, reply)
            return jsonify({"to": sender, "message": reply}), 200

        # list editable fields
        editable = [
            ("age", "Age"),
            ("email", "Email"),
            ("location", "Location"),
            ("work_type", "Work type"),
            ("sleep_schedule", "Sleep schedule"),
            ("goal", "Goal"),
        ]

        parts = message.split()
        # if user provided a field directly: EDIT PROFILE email
        if len(parts) >= 3:
            token = parts[2].lower()
            # allow synonyms
            mapping = {"age": "age", "email": "email", "location": "location", "work": "work_type", "work_type": "work_type", "sleep": "sleep_schedule", "sleep_schedule": "sleep_schedule", "goal": "goal"}
            field = mapping.get(token)
            if not field:
                reply = "Unknown field. Editable fields: age, email, location, work_type, sleep_schedule, goal."
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200
            # set state to accept new value
            redis_set(f"state:{sender}", f"awaiting_edit_value_{field}", ex=300)
            reply = f"Please send the new value for {field.replace('_',' ')}:"
            send_whatsapp_text(sender, reply)
            return jsonify({"to": sender, "message": reply}), 200

        # otherwise present numbered choices and store mapping
        lines = []
        keys = []
        for i, (k, label) in enumerate(editable, start=1):
            val = prof.get(k, "")
            lines.append(f"{i}) {label}: {val}")
            keys.append(k)

        reply = "Which field would you like to edit? Reply the number or field name.\n" + "\n".join(lines)
        reply += "\nReply CANCEL to abort."
        redis_set(f"state:{sender}", "awaiting_edit_field", ex=300)
        redis_set(f"data:{sender}:edit:fields", ",".join(keys), ex=300)
        send_whatsapp_text(sender, reply)
        return jsonify({"to": sender, "message": reply}), 200

    # Daily health check-ins view (handle before starting a new check-in so 'MY CHECKINS' is not mis-routed)
    if msg_up in ("MY CHECKINS", "MY CHECKIN", "CHECKINS"):
        if not sender:
            return jsonify({"error": "sender unknown"}), 400
        # cancel any in-progress checkin state and clear temp data
        try:
            redis_delete(f"state:{sender}")
            for k in [
                "energy",
                "sleep_hours",
                "water_litres",
                "exercise_mins",
                "meal_type",
                "pain_level",
                "notes",
            ]:
                try:
                    redis_delete(f"data:{sender}:checkin:{k}")
                except Exception:
                    pass
        except Exception:
            current_app.logger.exception("Failed to clear checkin state for %s", sender)

        try:
            docs = get_checkins(sender, limit=10)
        except Exception:
            current_app.logger.exception("Failed to fetch checkins for %s", sender)
            send_whatsapp_text(sender, "Sorry, I couldn't fetch your check-ins right now. Try again later.")
            return jsonify({"to": sender, "message": "error"}), 200

        if not docs:
            reply = "No check-ins found. Send CHECKIN to record your first daily check-in."
            send_whatsapp_text(sender, reply)
            return jsonify({"to": sender, "message": reply}), 200

        lines = []
        for i, d in enumerate(docs, start=1):
            ts = d.get("ts") or d.get("created_at") or ""
            # format timestamp if possible
            try:
                ts = ts.strftime("%Y-%m-%d %H:%M") if hasattr(ts, "strftime") else str(ts)
            except Exception:
                ts = str(ts)

            energy = d.get("energy")
            sleep_h = d.get("sleep_hours")
            water = d.get("water_litres")
            exercise = d.get("exercise_mins")
            meal = d.get("meal_type")
            pain = d.get("pain_level")
            notes = (d.get("notes") or "").replace("\n", " ")
            if len(notes) > 60:
                notes = notes[:57] + "..."

            # concise numeric formatting
            try:
                energy_s = str(int(energy)) if energy is not None else ""
            except Exception:
                energy_s = str(energy)
            try:
                sleep_s = f"{float(sleep_h):g}" if sleep_h is not None else ""
            except Exception:
                sleep_s = str(sleep_h)
            try:
                water_s = f"{float(water):g}" if water is not None else ""
            except Exception:
                water_s = str(water)
            try:
                exercise_s = str(int(exercise)) if exercise is not None else "0"
            except Exception:
                exercise_s = str(exercise)
            meal_s = meal or ""
            try:
                pain_s = str(int(pain)) if pain is not None else ""
            except Exception:
                pain_s = str(pain)

            # user-friendly single-line format
            lines.append(
                f"{i}) {ts} \n Energy:{energy_s} \n · Sleep:{sleep_s}h \n · Water:{water_s}L \n · Exercise:{exercise_s}m \n · Meal:{meal_s} \n · Pain:{pain_s} \n · Notes:{notes}"
            )

        reply = "Your recent check-ins:\n" + "\n".join(lines)
        send_whatsapp_text(sender, reply)
        return jsonify({"to": sender, "message": reply}), 200

    # Daily health check-in entry point (start)
    if msg_up.startswith("CHECKIN"):
        if not sender:
            return jsonify({"error": "sender unknown"}), 400
        # start the interactive check-in flow
        redis_set(f"state:{sender}", "awaiting_checkin_energy", ex=600)
        reply = "Let's do a quick daily check-in. On a scale of 1-5, how would you rate your overall energy today? (1 = very low, 5 = very high)"
        send_whatsapp_text(sender, reply)
        return jsonify({"to": sender, "message": reply}), 200

    # List reminders via WhatsApp (numbered)
    if msg_up.startswith("LIST REMINDERS") or msg_up == "MY REMINDERS" or msg_up == "4":
        docs = get_reminders(sender=sender)
        if not docs:
            reply = "You have no reminders. Reply ADD REMINDER to create one."
            send_whatsapp_text(sender, reply)
            return jsonify({"to": sender, "message": reply}), 200
        lines = []
        ids = []
        for idx, d in enumerate(docs, start=1):
            rid = str(d.get("_id"))
            ids.append(rid)
            label = d.get("label")
            times = ",".join(d.get("times") or [])
            lines.append(f"{idx}) {rid[:8]} - {label} @ {times}")
        reply = "Your reminders:\n" + "\n".join(lines)
        reply += "\n\nReply with the number to view details, or 'DELETE REMINDER <number>' to delete, or CANCEL to abort."
        # set a short-lived state so a bare number can select an item
        redis_set(f"state:{sender}", "awaiting_list_selection", ex=120)
        redis_set(f"data:{sender}:list:ids", ",".join(ids), ex=120)
        send_whatsapp_text(sender, reply)
        return jsonify({"to": sender, "message": reply}), 200

    # View reminder details: VIEW REMINDER <id_prefix>
    if msg_up.startswith("VIEW REMINDER"):
        parts = message.split()
        if len(parts) < 3:
            reply = "Send: VIEW REMINDER <id|index|prefix>. Use LIST REMINDERS to see indexes or prefixes."
            send_whatsapp_text(sender, reply)
            return jsonify({"to": sender, "message": reply}), 200
        token = parts[2]
        doc = get_reminder_by_prefix_or_index(token, sender=sender)
        if not doc:
            reply = "Reminder not found. Use LIST REMINDERS to see ids."
            send_whatsapp_text(sender, reply)
            return jsonify({"to": sender, "message": reply}), 404
        reply = f"Label: {doc.get('label')}\nTimes: {','.join(doc.get('times') or [])}\nDays: {','.join(doc.get('days') or [])}\nText: {doc.get('text')}\nID: {str(doc.get('_id'))}"
        send_whatsapp_text(sender, reply)
        return jsonify({"to": sender, "message": reply}), 200

    # Delete reminder (interactive): DELETE REMINDER or DELETE REMINDER <id>
    if msg_up.startswith("DELETE REMINDER"):
        parts = message.split()
        if len(parts) >= 3:
            token = parts[2]
            doc = get_reminder_by_prefix_or_index(token, sender=sender)
            if not doc:
                reply = "Reminder not found. Use LIST REMINDERS to see ids."
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 404
            # ask for confirmation
            rid = str(doc.get("_id"))
            redis_set(f"state:{sender}", "awaiting_delete_confirm", ex=300)
            redis_set(f"data:{sender}:delete:rid", rid, ex=300)
            reply = f"Are you sure you want to delete reminder '{doc.get('label')}'? Reply YES to confirm or NO to cancel. Reply CANCEL to abort."
            send_whatsapp_text(sender, reply)
            return jsonify({"to": sender, "message": reply}), 200
        else:
            # prompt to list or provide id
            reply = "Send: DELETE REMINDER <id> or send LIST REMINDERS to see ids you can delete."
            send_whatsapp_text(sender, reply)
            return jsonify({"to": sender, "message": reply}), 200

    # if msg_up.startswith("INGEST") or msg_up.startswith("2"):
    #     reply = "To upload a dataset, POST a multipart/form-data file to /api/ingest"
    #     send_whatsapp_text(sender, reply)
    #     return jsonify({"to": sender, "message": reply}), 200

    # Default: check for pending follow-up state (e.g., awaiting_diagnose)
    try:
        if sender:
            state = redis_get(f"state:{sender}")
            print("Tree",state)
            if state == "awaiting_diagnose":
                # clear state and call rag_service
                redis_delete(f"state:{sender}")
                try:
                    result = query_disease(message)
                    gemini = result.get("gemini_prediction") if isinstance(result, dict) else None
                    reply = gemini or "Sorry, couldn't generate a diagnosis."
                    # Append medical disclaimer
                    disclaimer = "\n\nThis is not medical advice. Please consult a doctor."
                    reply_with_disclaimer = reply + disclaimer
                    send_whatsapp_text(sender, reply_with_disclaimer)
                    try:
                        save_message(sender, "in", message, metadata={"intent": "diagnose_query"})
                        save_message(sender, "out", reply_with_disclaimer, metadata={"intent": "diagnose_result"})
                    except Exception:
                        current_app.logger.exception("Failed to save diagnosis messages to mongo")
                    return jsonify({"to": sender, "message": reply}), 200
                except Exception:
                    current_app.logger.exception("Error during diagnosis call")
                    reply = "An error occurred while running diagnosis. Try again later."
                    reply_with_disclaimer = reply + "\n\nThis is not medical advice. Please consult a doctor."
                    send_whatsapp_text(sender, reply_with_disclaimer)
                    try:
                        save_message(sender, "in", message, metadata={"intent": "diagnose_query_error"})
                        save_message(sender, "out", reply_with_disclaimer, metadata={"intent": "diagnose_result_error"})
                    except Exception:
                        current_app.logger.exception("Failed to save diagnosis error messages to mongo")
                    return jsonify({"to": sender, "message": reply}), 200

                # Reminder flow: label -> times -> days -> text -> confirm
            if state == "awaiting_reminder_label":
                # store label
                redis_set(f"data:{sender}:reminder:label", message, ex=600)
                redis_delete(f"state:{sender}")
                redis_set(f"state:{sender}", "awaiting_reminder_times", ex=600)
                reply = "Got it. At what times should this reminder trigger? Provide times as HH:MM separated by commas. (e.g., 08:00,20:00)"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_reminder_times":
                times = [t.strip() for t in message.split(",") if t.strip()]
                if not times:
                    reply = "I couldn't parse times. Please send times like: 08:00,20:00"
                    send_whatsapp_text(sender, reply)
                    return jsonify({"to": sender, "message": reply}), 200
                redis_set(f"data:{sender}:reminder:times", ",".join(times), ex=600)
                redis_delete(f"state:{sender}")
                redis_set(f"state:{sender}", "awaiting_reminder_days", ex=600)
                reply = "Which days? Send comma-separated names (Mon,Tue,Wed) or 'everyday' for daily."
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_reminder_days":
                days_raw = message.strip()
                if days_raw.lower() in ("everyday", "daily"):
                    days = []
                else:
                    days = [d.strip() for d in days_raw.split(",") if d.strip()]
                redis_set(f"data:{sender}:reminder:days", ",".join(days), ex=600)
                redis_delete(f"state:{sender}")
                redis_set(f"state:{sender}", "awaiting_reminder_text", ex=600)
                reply = "Any reminder text? (e.g., 'Take 1 pill')"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_reminder_text":
                redis_set(f"data:{sender}:reminder:text", message, ex=600)
                # prepare summary and ask for confirmation
                label = redis_get(f"data:{sender}:reminder:label") or ""
                times = redis_get(f"data:{sender}:reminder:times") or ""
                days = redis_get(f"data:{sender}:reminder:days") or "everyday"
                text_body = redis_get(f"data:{sender}:reminder:text") or "It's time!"
                summary = f"Label: {label}\nTimes: {times}\nDays: {days if days else 'everyday'}\nText: {text_body}\nReply YES to confirm or NO to cancel."
                redis_delete(f"state:{sender}")
                redis_set(f"state:{sender}", "awaiting_reminder_confirm", ex=600)
                send_whatsapp_text(sender, summary)
                return jsonify({"to": sender, "message": summary}), 200

            if state == "awaiting_reminder_confirm":
                if msg_up in ("YES", "Y"):
                    label = redis_get(f"data:{sender}:reminder:label") or "Reminder"
                    times_raw = redis_get(f"data:{sender}:reminder:times") or ""
                    times = [t.strip() for t in times_raw.split(",") if t.strip()]
                    days_raw = redis_get(f"data:{sender}:reminder:days") or ""
                    days = [d.strip() for d in days_raw.split(",") if d.strip()] if days_raw else []
                    text_body = redis_get(f"data:{sender}:reminder:text") or "It's time!"
                    start_scheduler()
                    job_ids = add_reminder(sender, label, times, days=days, text=text_body)
                    ok = bool(job_ids)
                    redis_delete(f"state:{sender}")
                    # clear reminder data
                    redis_delete(f"data:{sender}:reminder:label")
                    redis_delete(f"data:{sender}:reminder:times")
                    redis_delete(f"data:{sender}:reminder:days")
                    redis_delete(f"data:{sender}:reminder:text")
                    if ok:
                        # persist canonical reminder
                        doc = {
                            "sender": sender,
                            "label": label,
                            "times": times,
                            "days": days,
                            "text": text_body,
                            "job_ids": job_ids,
                            "created_at": __import__("datetime").datetime.utcnow(),
                        }
                        try:
                            rid = create_reminder(doc)
                            current_app.logger.info("Persisted reminder %s for %s", rid, sender)
                        except Exception:
                            current_app.logger.exception("Failed to persist reminder for %s", sender)
                        reply = "Reminder scheduled successfully."
                    else:
                        reply = "Failed to schedule reminder. Try again later."
                    send_whatsapp_text(sender, reply)
                    try:
                        save_message(sender, "in", message, metadata={"intent": "reminder_confirm"})
                        save_message(sender, "out", reply, metadata={"intent": "reminder_confirm"})
                    except Exception:
                        current_app.logger.exception("Failed to save reminder confirm messages to mongo")
                    return jsonify({"to": sender, "message": reply}), 200
                else:
                    # cancel
                    redis_delete(f"state:{sender}")
                    redis_delete(f"data:{sender}:reminder:label")
                    redis_delete(f"data:{sender}:reminder:times")
                    redis_delete(f"data:{sender}:reminder:days")
                    redis_delete(f"data:{sender}:reminder:text")
                    reply = "Reminder creation cancelled."
                    send_whatsapp_text(sender, reply)
                    return jsonify({"to": sender, "message": reply}), 200
            # Profile collection states
            if state == "awaiting_profile_name":
                redis_set(f"data:{sender}:profile:name", message, ex=600)
                redis_set(f"state:{sender}", "awaiting_profile_age", ex=600)
                reply = "Thanks. How old are you?"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_profile_age":
                # basic numeric validation
                age = None
                try:
                    age = int(message.strip())
                except Exception:
                    reply = "Please send your age as a number (e.g., 29)."
                    send_whatsapp_text(sender, reply)
                    return jsonify({"to": sender, "message": reply}), 200
                redis_set(f"data:{sender}:profile:age", str(age), ex=600)
                redis_set(f"state:{sender}", "awaiting_profile_gender", ex=600)
                reply = "What's your gender? (Male/Female/Other)"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_profile_gender":
                redis_set(f"data:{sender}:profile:gender", message, ex=600)
                redis_set(f"state:{sender}", "awaiting_profile_email", ex=600)
                reply = "Email (optional):"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_profile_email":
                redis_set(f"data:{sender}:profile:email", message, ex=600)
                redis_set(f"state:{sender}", "awaiting_profile_location", ex=600)
                reply = "Location (city/country):"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_profile_location":
                redis_set(f"data:{sender}:profile:location", message, ex=600)
                redis_set(f"state:{sender}", "awaiting_profile_work", ex=600)
                reply = "Work type (e.g., remote, office, student):"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_profile_work":
                redis_set(f"data:{sender}:profile:work_type", message, ex=600)
                redis_set(f"state:{sender}", "awaiting_profile_sleep", ex=600)
                reply = "What's your typical sleep schedule? (e.g., 11pm-7am)"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_profile_sleep":
                redis_set(f"data:{sender}:profile:sleep_schedule", message, ex=600)
                redis_set(f"state:{sender}", "awaiting_profile_goal", ex=600)
                reply = "What's your health/fitness goal? (e.g., lose weight, gain muscle, feel better)"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            if state == "awaiting_profile_goal":
                redis_set(f"data:{sender}:profile:goal", message, ex=600)
                # compile profile and persist
                profile = {
                    "name": redis_get(f"data:{sender}:profile:name") or "",
                    "age": redis_get(f"data:{sender}:profile:age") or "",
                    "gender": redis_get(f"data:{sender}:profile:gender") or "",
                    "email": redis_get(f"data:{sender}:profile:email") or "",
                    "location": redis_get(f"data:{sender}:profile:location") or "",
                    "work_type": redis_get(f"data:{sender}:profile:work_type") or "",
                    "sleep_schedule": redis_get(f"data:{sender}:profile:sleep_schedule") or "",
                    "goal": redis_get(f"data:{sender}:profile:goal") or "",
                    "created_at": __import__("datetime").datetime.utcnow(),
                }
                ok = upsert_profile(sender, profile)
                redis_delete(f"state:{sender}")
                # clear temp data
                redis_delete(f"data:{sender}:profile:name")
                redis_delete(f"data:{sender}:profile:age")
                redis_delete(f"data:{sender}:profile:gender")
                redis_delete(f"data:{sender}:profile:email")
                redis_delete(f"data:{sender}:profile:location")
                redis_delete(f"data:{sender}:profile:work_type")
                redis_delete(f"data:{sender}:profile:sleep_schedule")
                redis_delete(f"data:{sender}:profile:goal")
                if ok:
                    reply = "Thanks — your profile has been saved. Reply VIEW PROFILE to see it."
                else:
                    reply = "There was a problem saving your profile. Try again later."
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200
            # handle edit selection
            if state == "awaiting_edit_field":
                txt = message.strip()
                if txt.upper() == "CANCEL":
                    redis_delete(f"state:{sender}")
                    redis_delete(f"data:{sender}:edit:fields")
                    reply = "Edit cancelled."
                    send_whatsapp_text(sender, reply)
                    return jsonify({"to": sender, "message": reply}), 200
                ids_raw = redis_get(f"data:{sender}:edit:fields") or ""
                keys = [k for k in ids_raw.split(",") if k]
                chosen = None
                # numeric selection
                if txt.isdigit():
                    idx = int(txt)
                    if 1 <= idx <= len(keys):
                        chosen = keys[idx - 1]
                else:
                    # name selection
                    token = txt.lower().replace(" ", "_")
                    if token in keys:
                        chosen = token

                if not chosen:
                    reply = "Invalid selection. Reply the number or the field name, or CANCEL."
                    send_whatsapp_text(sender, reply)
                    return jsonify({"to": sender, "message": reply}), 400

                # set state to wait for new value
                redis_set(f"state:{sender}", f"awaiting_edit_value_{chosen}", ex=300)
                redis_delete(f"data:{sender}:edit:fields")
                reply = f"Send the new value for {chosen.replace('_',' ')}:"
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200

            # handle awaiting edit value for a field
            if state and state.startswith("awaiting_edit_value_"):
                field = state.replace("awaiting_edit_value_", "")
                new_value = message.strip()
                # simple validation for age
                if field == "age":
                    try:
                        new_value = int(new_value)
                    except Exception:
                        reply = "Age must be a number. Please send the age as digits."
                        send_whatsapp_text(sender, reply)
                        return jsonify({"to": sender, "message": reply}), 400

                # apply update
                ok = upsert_profile(sender, {field: new_value})
                redis_delete(f"state:{sender}")
                if ok:
                    prof = get_profile(sender)
                    reply = f"Updated {field.replace('_',' ')}. Current value: {prof.get(field)}"
                else:
                    reply = "Failed to update profile. Try again later."
                send_whatsapp_text(sender, reply)
                return jsonify({"to": sender, "message": reply}), 200
            # --- Check-in state machine ---
            if state == "awaiting_checkin_energy":
                try:
                    energy = int(message.strip())
                except Exception:
                    send_whatsapp_text(sender, "Please reply with a number from 1 to 5 for your energy level.")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                if energy < 1 or energy > 5:
                    send_whatsapp_text(sender, "Energy must be between 1 and 5. Please reply with a number from 1 to 5.")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                redis_set(f"data:{sender}:checkin:energy", str(energy), ex=600)
                redis_set(f"state:{sender}", "awaiting_checkin_sleep_hours", ex=600)
                send_whatsapp_text(sender, "How many hours did you sleep last night? (e.g., 7.5)")
                return jsonify({"to": sender, "message": "ok"}), 200

            if state == "awaiting_checkin_sleep_hours":
                try:
                    sleep_hours = float(message.strip())
                except Exception:
                    send_whatsapp_text(sender, "Please reply with the number of hours you slept (e.g., 7 or 7.5).")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                if sleep_hours < 0 or sleep_hours > 24:
                    send_whatsapp_text(sender, "Please provide a reasonable number of hours between 0 and 24.")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                redis_set(f"data:{sender}:checkin:sleep_hours", str(sleep_hours), ex=600)
                redis_set(f"state:{sender}", "awaiting_checkin_water_litres", ex=600)
                send_whatsapp_text(sender, "How many litres of water did you drink today? (e.g., 1.5)")
                return jsonify({"to": sender, "message": "ok"}), 200

            if state == "awaiting_checkin_water_litres":
                try:
                    water = float(message.strip())
                except Exception:
                    send_whatsapp_text(sender, "Please reply with the amount of water in litres (e.g., 1.5).")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                if water < 0 or water > 10:
                    send_whatsapp_text(sender, "Please provide a reasonable water amount (0 - 10 litres).")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                redis_set(f"data:{sender}:checkin:water_litres", str(water), ex=600)
                redis_set(f"state:{sender}", "awaiting_checkin_exercise_mins", ex=600)
                send_whatsapp_text(sender, "How many minutes of exercise did you do today? (e.g., 30)")
                return jsonify({"to": sender, "message": "ok"}), 200

            if state == "awaiting_checkin_exercise_mins":
                try:
                    exercise = int(message.strip())
                except Exception:
                    send_whatsapp_text(sender, "Please reply with the number of minutes of exercise (e.g., 30).")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                if exercise < 0 or exercise > 1440:
                    send_whatsapp_text(sender, "Please provide a reasonable number of minutes between 0 and 1440.")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                redis_set(f"data:{sender}:checkin:exercise_mins", str(exercise), ex=600)
                redis_set(f"state:{sender}", "awaiting_checkin_meal_type", ex=600)
                send_whatsapp_text(sender, "What best describes your main meals today? Reply with one of: light, moderate, heavy, skipped")
                return jsonify({"to": sender, "message": "ok"}), 200

            if state == "awaiting_checkin_meal_type":
                meal = message.strip().lower()
                if meal not in ("light", "moderate", "heavy", "skipped"):
                    send_whatsapp_text(sender, "Please reply with one of: light, moderate, heavy, skipped")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                redis_set(f"data:{sender}:checkin:meal_type", meal, ex=600)
                redis_set(f"state:{sender}", "awaiting_checkin_pain_level", ex=600)
                send_whatsapp_text(sender, "On a scale of 0-10, how much pain did you experience today? (0 = no pain, 10 = worst possible)")
                return jsonify({"to": sender, "message": "ok"}), 200

            if state == "awaiting_checkin_pain_level":
                try:
                    pain = int(message.strip())
                except Exception:
                    send_whatsapp_text(sender, "Please reply with a number between 0 and 10 for pain level.")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                if pain < 0 or pain > 10:
                    send_whatsapp_text(sender, "Pain level must be between 0 and 10. Please reply with a number between 0 and 10.")
                    return jsonify({"to": sender, "message": "invalid"}), 200
                redis_set(f"data:{sender}:checkin:pain_level", str(pain), ex=600)
                redis_set(f"state:{sender}", "awaiting_checkin_notes", ex=600)
                send_whatsapp_text(sender, "Any additional notes you'd like to add? (or reply 'no')")
                return jsonify({"to": sender, "message": "ok"}), 200

            if state == "awaiting_checkin_notes":
                notes = message.strip()
                if notes.lower() == "no":
                    notes = ""
                redis_set(f"data:{sender}:checkin:notes", notes, ex=600)

                # assemble checkin
                try:
                    energy_v = int(redis_get(f"data:{sender}:checkin:energy") or 0)
                    sleep_v = float(redis_get(f"data:{sender}:checkin:sleep_hours") or 0.0)
                    water_v = float(redis_get(f"data:{sender}:checkin:water_litres") or 0.0)
                    exercise_v = int(redis_get(f"data:{sender}:checkin:exercise_mins") or 0)
                    meal_v = redis_get(f"data:{sender}:checkin:meal_type") or ""
                    pain_v = int(redis_get(f"data:{sender}:checkin:pain_level") or 0)
                    notes_v = redis_get(f"data:{sender}:checkin:notes") or ""
                except Exception:
                    current_app.logger.exception("Failed to read checkin temp data from redis")
                    send_whatsapp_text(sender, "An error occurred while collecting your check-in. Please try again later.")
                    redis_delete(f"state:{sender}")
                    return jsonify({"to": sender, "message": "error"}), 200

                checkin_doc = {
                    "energy": energy_v,
                    "sleep_hours": sleep_v,
                    "water_litres": water_v,
                    "exercise_mins": exercise_v,
                    "meal_type": meal_v,
                    "pain_level": pain_v,
                    "notes": notes_v,
                    "created_at": __import__("datetime").datetime.utcnow(),
                }

                # persist
                try:
                    cid = create_checkin(sender, checkin_doc)
                except Exception:
                    current_app.logger.exception("Failed to persist checkin to mongo")
                    cid = None

                # clear state and temp data
                redis_delete(f"state:{sender}")
                for k in [
                    "energy",
                    "sleep_hours",
                    "water_litres",
                    "exercise_mins",
                    "meal_type",
                    "pain_level",
                    "notes",
                ]:
                    try:
                        redis_delete(f"data:{sender}:checkin:{k}")
                    except Exception:
                        pass

                if cid:
                    send_whatsapp_text(sender, "Thanks — your daily check-in has been recorded. Reply 'MY CHECKINS' to view recent entries.")
                else:
                    send_whatsapp_text(sender, "Thanks — we tried to save your check-in but something went wrong. Please try again later.")
                return jsonify({"to": sender, "message": "saved"}), 200
            # handle numeric selection after LIST REMINDERS
            if state == "awaiting_list_selection":
                # user replied with a number to view details
                if message.strip().isdigit():
                    idx = int(message.strip())
                    ids_raw = redis_get(f"data:{sender}:list:ids") or ""
                    ids = [i for i in ids_raw.split(",") if i]
                    if 1 <= idx <= len(ids):
                        rid = ids[idx - 1]
                        doc = get_reminder_by_id(rid)
                        if not doc:
                            reply = "Reminder not found. It may have been deleted."
                            send_whatsapp_text(sender, reply)
                            redis_delete(f"state:{sender}")
                            redis_delete(f"data:{sender}:list:ids")
                            return jsonify({"to": sender, "message": reply}), 404
                        reply = f"Label: {doc.get('label')}\nTimes: {','.join(doc.get('times') or [])}\nDays: {','.join(doc.get('days') or [])}\nText: {doc.get('text')}\nID: {str(doc.get('_id'))}"
                        send_whatsapp_text(sender, reply)
                        redis_delete(f"state:{sender}")
                        redis_delete(f"data:{sender}:list:ids")
                        return jsonify({"to": sender, "message": reply}), 200
                    else:
                        reply = "Invalid selection number. Please try again or send LIST REMINDERS."
                        send_whatsapp_text(sender, reply)
                        return jsonify({"to": sender, "message": reply}), 400
                # allow 'DELETE <number>' while in this state
                if message.strip().upper().startswith("DELETE"):
                    parts = message.split()
                    if len(parts) >= 2 and parts[1].isdigit():
                        idx = int(parts[1])
                        ids_raw = redis_get(f"data:{sender}:list:ids") or ""
                        ids = [i for i in ids_raw.split(",") if i]
                        if 1 <= idx <= len(ids):
                            rid = ids[idx - 1]
                            doc = get_reminder_by_id(rid)
                            if not doc:
                                reply = "Reminder not found. It may have been deleted."
                                send_whatsapp_text(sender, reply)
                                redis_delete(f"state:{sender}")
                                redis_delete(f"data:{sender}:list:ids")
                                return jsonify({"to": sender, "message": reply}), 404
                            redis_set(f"state:{sender}", "awaiting_delete_confirm", ex=300)
                            redis_set(f"data:{sender}:delete:rid", rid, ex=300)
                            reply = f"Are you sure you want to delete reminder '{doc.get('label')}'? Reply YES to confirm or NO to cancel."
                            send_whatsapp_text(sender, reply)
                            return jsonify({"to": sender, "message": reply}), 200
                # otherwise ignore and fall through
            # handle delete confirmation
            if state == "awaiting_delete_confirm":
                if msg_up in ("YES", "Y"):
                    rid = redis_get(f"data:{sender}:delete:rid")
                    doc = get_reminder_by_id(rid) if rid else None
                    job_ids = doc.get("job_ids") if doc else []
                    removed_jobs = []
                    if job_ids:
                        removed_jobs = remove_jobs_for_reminder(job_ids=job_ids)
                    deleted = False
                    if rid:
                        deleted = delete_reminder(rid)
                    redis_delete(f"state:{sender}")
                    redis_delete(f"data:{sender}:delete:rid")
                    if deleted:
                        reply = f"Reminder deleted. Removed jobs: {removed_jobs}"
                    else:
                        reply = "Failed to delete reminder or it was not found."
                    send_whatsapp_text(sender, reply)
                    return jsonify({"to": sender, "message": reply}), 200
                else:
                    redis_delete(f"state:{sender}")
                    redis_delete(f"data:{sender}:delete:rid")
                    reply = "Delete cancelled."
                    send_whatsapp_text(sender, reply)
                    return jsonify({"to": sender, "message": reply}), 200
    except Exception:
        current_app.logger.exception("Error checking user state")

    # Default echo
    reply = f"You said: {message}. Reply HI to see the menu."
    # Optionally append disclaimer to default replies? keep default short; do not append there.
    send_whatsapp_text(sender, reply)
    try:
        save_message(sender, "in", message, metadata={"intent": "echo"})
        save_message(sender, "out", reply, metadata={"intent": "echo"})
    except Exception:
        current_app.logger.exception("Failed to save echo messages to mongo")
    return jsonify({"to": sender, "message": reply}), 200

