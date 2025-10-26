import os
import redis
import logging

# Simple Redis helper for user state
REDIS_URL = os.environ.get("REDIS_URL", "redis://localhost:6379/0")

try:
    _redis = redis.from_url(REDIS_URL, decode_responses=True)
except Exception as e:
    logging.exception("Failed to connect to Redis at %s: %s", REDIS_URL, e)
    _redis = None


def redis_get(key: str):
    if not _redis:
        return None
    try:
        return _redis.get(key)
    except Exception:
        logging.exception("Redis GET failed for key %s", key)
        return None


def redis_set(key: str, value: str, ex: int | None = None):
    if not _redis:
        return False
    try:
        if ex:
            _redis.set(key, value, ex=ex)
        else:
            _redis.set(key, value)
        return True
    except Exception:
        logging.exception("Redis SET failed for key %s", key)
        return False


def redis_delete(key: str):
    if not _redis:
        return False
    try:
        _redis.delete(key)
        return True
    except Exception:
        logging.exception("Redis DEL failed for key %s", key)
        return False
