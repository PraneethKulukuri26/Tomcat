"""Reminder scheduling service using APScheduler.

Provides start_scheduler() and add_reminder(...) to schedule reminders that send WhatsApp messages.
If APScheduler or pymongo are not installed, falls back to an in-memory scheduler.
"""
import os
import logging
from typing import List
from datetime import datetime

try:
    from apscheduler.schedulers.background import BackgroundScheduler
    from apscheduler.triggers.cron import CronTrigger
    from apscheduler.jobstores.mongodb import MongoDBJobStore
except Exception:
    BackgroundScheduler = None
    CronTrigger = None
    MongoDBJobStore = None

from .mongo_store import save_message
from .whatsapp_client import send_whatsapp_text

_scheduler = None


def start_scheduler():
    """Start the APScheduler instance (singleton) with MongoDB or in-memory jobstore."""
    global _scheduler
    if _scheduler is not None:
        return _scheduler

    if BackgroundScheduler is None:
        logging.warning("APScheduler not installed; reminders disabled")
        return None

    jobstores = None
    mongo_uri = os.environ.get("MONGO_URI", "mongodb://localhost:27017")
    mongo_db = os.environ.get("MONGO_DB", "healthbot")

    if MongoDBJobStore and mongo_uri:
        try:
            # Correct way: create a MongoClient and pass it via 'client'
            from pymongo import MongoClient
            client = MongoClient(mongo_uri)
            jobstores = {"default": MongoDBJobStore(database=mongo_db, client=client)}
            logging.info("Using MongoDBJobStore for reminders (db=%s)", mongo_db)
        except Exception:
            logging.exception("Failed to set up MongoDBJobStore; falling back to memory jobstore")
            jobstores = None

    if jobstores:
        _scheduler = BackgroundScheduler(jobstores=jobstores)
    else:
        _scheduler = BackgroundScheduler()
        logging.info("Using in-memory job store for reminders")

    _scheduler.start()
    logging.info("Reminder scheduler started (jobstores=%s)", "mongodb" if jobstores else "memory")
    return _scheduler


def _reminder_job(sender: str, label: str, text: str):
    """Job that sends the reminder message and saves it to MongoDB."""
    msg = f"Reminder: {label}\n{text}"
    try:
        send_whatsapp_text(sender, msg)
    except Exception:
        logging.exception("Failed to send reminder to %s", sender)
    try:
        save_message(sender, "out", msg, metadata={"reminder_label": label})
    except Exception:
        logging.exception("Failed to save reminder message to mongo for %s", sender)


def add_reminder(sender: str, label: str, times: List[str], days: List[str] | None = None, text: str = "It's time!", timezone: str | None = None):
    """Schedule reminders.

    times: list of strings "HH:MM" (24h)
    days: optional list of weekday names (Mon,Tue,Wed,Thu,Fri,Sat,Sun) or empty for everyday
    """
    sched = start_scheduler()
    if sched is None:
        logging.warning("Scheduler not available; cannot add reminder")
        return False

    day_map = {"MON": "mon", "TUE": "tue", "WED": "wed", "THU": "thu", "FRI": "fri", "SAT": "sat", "SUN": "sun"}
    dow = None
    if days:
        try:
            dow = ",".join([day_map.get(d.strip().upper()[:3], d.strip().lower()) for d in days])
        except Exception:
            dow = None

    created_job_ids = []
    for t in times:
        try:
            hh, mm = [int(x) for x in t.split(":")]
        except Exception:
            logging.warning("Invalid time format: %s", t)
            continue

        trigger = CronTrigger(hour=hh, minute=mm, day_of_week=dow, timezone=timezone) if CronTrigger else None
        job_id = f"reminder_{sender}_{label}_{t}_{datetime.utcnow().timestamp()}"
        try:
            if trigger:
                job = sched.add_job(_reminder_job, trigger, args=[sender, label, text], id=job_id, replace_existing=False)
                created_job_ids.append(job.id)
                logging.info("Scheduled reminder job id=%s next_run=%s", job.id, job.next_run_time)
            else:
                logging.warning("CronTrigger not available; skipping scheduling for time %s", t)
        except Exception:
            logging.exception("Failed to schedule reminder job %s", job_id)

    logging.info("Scheduled reminder '%s' for %s times=%s days=%s job_ids=%s", label, sender, times, days, created_job_ids)
    return created_job_ids


def remove_jobs_for_reminder(job_ids: list[str] | None = None, prefix: str | None = None) -> list[str]:
    """Remove scheduled jobs by explicit job_ids or by prefix matching. Returns list of removed job ids."""
    sched = start_scheduler()
    if sched is None:
        return []
    removed = []
    try:
        if job_ids:
            for jid in job_ids:
                try:
                    sched.remove_job(jid)
                    removed.append(jid)
                except Exception:
                    logging.exception("Failed to remove job %s", jid)
        elif prefix:
            for job in sched.get_jobs():
                if job.id.startswith(prefix):
                    try:
                        sched.remove_job(job.id)
                        removed.append(job.id)
                    except Exception:
                        logging.exception("Failed to remove job %s", job.id)
    except Exception:
        logging.exception("Error when removing jobs for reminder")
    return removed
