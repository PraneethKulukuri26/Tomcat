"""Simple MongoDB helper for storing chat messages.

Functions:
- save_message(sender, direction, text, metadata=None)
- get_messages(sender, limit=100)

Environment variables:
- MONGO_URI (e.g., mongodb://localhost:27017)
- MONGO_DB (default: healthbot)
"""
import os
import logging
from datetime import datetime

try:
    from pymongo import MongoClient
except Exception:
    MongoClient = None

MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB = os.environ.get("MONGO_DB", "healthbot")

_client = None
_db = None
_collection = None

if MongoClient:
    try:
        _client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
        _db = _client[MONGO_DB]
        _collection = _db.get_collection("chats")
    except Exception as e:
        logging.exception("Failed to connect to MongoDB at %s: %s", MONGO_URI, e)
        _client = None
        _db = None
        _collection = None
else:
    logging.warning("pymongo not installed; mongo_store will be a no-op")


def save_message(sender: str, direction: str, text: str, metadata: dict | None = None) -> bool:
    """Save a chat message. direction is 'in' or 'out'."""
    if _collection is None:
        logging.debug("Mongo store not available; skipping save_message")
        return False
    try:
        doc = {
            "sender": sender,
            "direction": direction,
            "text": text,
            "metadata": metadata or {},
            "ts": datetime.utcnow(),
        }
        _collection.insert_one(doc)
        return True
    except Exception:
        logging.exception("Failed to save message to MongoDB for sender %s", sender)
        return False


def get_messages(sender: str, limit: int = 100):
    if _collection is None:
        return []
    try:
        docs = list(_collection.find({"sender": sender}).sort("ts", -1).limit(limit))
        return docs
    except Exception:
        logging.exception("Failed to fetch messages for %s", sender)
        return []


######### Reminders collection helpers #########
_reminders = None
if _db is not None:
    try:
        _reminders = _db.get_collection("reminders")
    except Exception:
        logging.exception("Failed to get reminders collection from MongoDB")


def create_reminder(doc: dict) -> str | None:
    """Insert a reminder document. Returns the inserted_id as string."""
    if _reminders is None:
        logging.debug("Reminders collection not available")
        return None
    try:
        res = _reminders.insert_one(doc)
        return str(res.inserted_id)
    except Exception:
        logging.exception("Failed to create reminder in MongoDB")
        return None


def get_reminders(sender: str | None = None, limit: int = 100):
    if _reminders is None:
        return []
    try:
        query = {}
        if sender:
            query["sender"] = sender
        docs = list(_reminders.find(query).sort("created_at", -1).limit(limit))
        return docs
    except Exception:
        logging.exception("Failed to fetch reminders")
        return []


def get_reminder_by_id(rid: str):
    if _reminders is None:
        return None
    try:
        from bson import ObjectId
        doc = _reminders.find_one({"_id": ObjectId(rid)})
        return doc
    except Exception:
        logging.exception("Failed to fetch reminder %s", rid)
        return None


def get_reminder_by_prefix_or_index(token: str, sender: str | None = None):
    """Resolve a reminder by:
    - numeric index (1-based) as returned in LIST REMINDERS
    - 8-char ObjectId prefix
    - full ObjectId string
    Returns the document or None.
    """
    if _reminders is None:
        return None
    try:
        # numeric index
        if token.isdigit():
            idx = int(token) - 1
            query = {"sender": sender} if sender else {}
            docs = list(_reminders.find(query).sort("created_at", -1).limit(100))
            if 0 <= idx < len(docs):
                return docs[idx]
            return None

        # 8-char prefix
        if len(token) == 8:
            query = {"sender": sender} if sender else {}
            query["_id"] = {"$regex": f"^{token}"}
            docs = list(_reminders.find(query).limit(10))
            if docs:
                return docs[0]
            return None

        # full id
        try:
            from bson import ObjectId

            doc = _reminders.find_one({"_id": ObjectId(token)})
            return doc
        except Exception:
            return None
    except Exception:
        logging.exception("Failed to resolve reminder token %s", token)
        return None


def update_reminder(rid: str, patch: dict) -> bool:
    if _reminders is None:
        return False
    try:
        from bson import ObjectId

        res = _reminders.update_one({"_id": ObjectId(rid)}, {"$set": patch})
        return res.modified_count > 0
    except Exception:
        logging.exception("Failed to update reminder %s", rid)
        return False


def delete_reminder(rid: str) -> bool:
    if _reminders is None:
        return False
    try:
        from bson import ObjectId

        res = _reminders.delete_one({"_id": ObjectId(rid)})
        return res.deleted_count > 0
    except Exception:
        logging.exception("Failed to delete reminder %s", rid)
        return False


######### User profile helpers #########
_profiles = None
if _db is not None:
    try:
        _profiles = _db.get_collection("profiles")
    except Exception:
        logging.exception("Failed to get profiles collection from MongoDB")


def upsert_profile(sender: str, profile: dict) -> bool:
    """Create or update a user profile by 'sender' (unique key)."""
    if _profiles is None:
        logging.debug("Profiles collection not available")
        return False
    try:
        _profiles.update_one({"sender": sender}, {"$set": profile, "$setOnInsert": {"sender": sender}}, upsert=True)
        return True
    except Exception:
        logging.exception("Failed to upsert profile for %s", sender)
        return False


def get_profile(sender: str):
    if _profiles is None:
        return None
    try:
        doc = _profiles.find_one({"sender": sender})
        return doc
    except Exception:
        logging.exception("Failed to fetch profile for %s", sender)
        return None


def delete_profile(sender: str) -> bool:
    if _profiles is None:
        return False
    try:
        res = _profiles.delete_one({"sender": sender})
        return res.deleted_count > 0
    except Exception:
        logging.exception("Failed to delete profile for %s", sender)
        return False


######### Check-ins helpers #########
_checkins = None
if _db is not None:
    try:
        _checkins = _db.get_collection("checkins")
    except Exception:
        logging.exception("Failed to get checkins collection from MongoDB")


def create_checkin(sender: str, doc: dict) -> str | None:
    """Insert a daily checkin document. Returns inserted id or None."""
    if _checkins is None:
        logging.debug("Checkins collection not available")
        return None
    try:
        doc["sender"] = sender
        doc["ts"] = datetime.utcnow()
        res = _checkins.insert_one(doc)
        return str(res.inserted_id)
    except Exception:
        logging.exception("Failed to create checkin for %s", sender)
        return None


def get_checkins(sender: str, limit: int = 30):
    if _checkins is None:
        return []
    try:
        docs = list(_checkins.find({"sender": sender}).sort("ts", -1).limit(limit))
        return docs
    except Exception:
        logging.exception("Failed to fetch checkins for %s", sender)
        return []
