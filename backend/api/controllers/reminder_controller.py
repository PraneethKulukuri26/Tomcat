from flask import Blueprint, request, jsonify, current_app
from ..services.reminder_service import add_reminder, start_scheduler, remove_jobs_for_reminder
from ..services.mongo_store import (
    create_reminder,
    get_reminders,
    get_reminder_by_id,
    update_reminder,
    delete_reminder,
)

bp = Blueprint("reminder", __name__, url_prefix="/api")


@bp.route("/reminders", methods=["POST"])
def create_reminder_route():
    data = request.get_json() or {}
    sender = data.get("sender")
    label = data.get("label")
    times = data.get("times")  # list of HH:MM strings
    days = data.get("days")
    text = data.get("text", "It's time!")
    timezone = data.get("timezone")

    if not sender or not label or not times:
        return jsonify({"error": "missing sender or label or times"}), 400

    start_scheduler()
    ok = add_reminder(sender, label, times, days=days, text=text, timezone=timezone)
    if not ok:
        return jsonify({"error": "failed to schedule"}), 500

    # persist canonical reminder document
    doc = {
        "sender": sender,
        "label": label,
        "times": times,
        "days": days or [],
        "text": text,
        "timezone": timezone,
        "created_at": __import__("datetime").datetime.utcnow(),
    }
    rid = create_reminder(doc)
    return jsonify({"status": "scheduled", "id": rid}), 201


@bp.route("/reminders", methods=["GET"])
def list_reminders():
    sender = request.args.get("sender")
    docs = get_reminders(sender=sender)
    # convert ObjectId to string for ids
    out = []
    for d in docs:
        d["id"] = str(d.get("_id"))
        d.pop("_id", None)
        out.append(d)
    return jsonify(out), 200


@bp.route("/reminders/<rid>", methods=["GET"])
def get_reminder(rid):
    doc = get_reminder_by_id(rid)
    if not doc:
        return jsonify({"error": "not found"}), 404
    doc["id"] = str(doc.get("_id"))
    doc.pop("_id", None)
    return jsonify(doc), 200


@bp.route("/reminders/<rid>", methods=["PUT"])
def update_reminder_route(rid):
    patch = request.get_json() or {}
    ok = update_reminder(rid, patch)
    if not ok:
        return jsonify({"error": "failed to update"}), 500
    return jsonify({"status": "updated"}), 200


@bp.route("/reminders/<rid>", methods=["DELETE"])
def delete_reminder_route(rid):
    # remove scheduled jobs if any
    try:
        doc = get_reminder_by_id(rid)
        if not doc:
            return jsonify({"error": "not found"}), 404
        job_ids = doc.get("job_ids") or []
        # remove jobs from scheduler
        from ..services.reminder_service import remove_jobs_for_reminder

        removed_jobs = remove_jobs_for_reminder(job_ids=job_ids)

        removed = delete_reminder(rid)
        return jsonify({"status": "deleted", "removed_jobs": removed_jobs} if removed else {"error": "not found"}), (200 if removed else 404)
    except Exception:
        current_app.logger.exception("Failed deleting reminder %s", rid)
        return jsonify({"error": "failed"}), 500
