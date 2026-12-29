"""Browser-scoped progress records. No learner identity or answer text."""
from collections import OrderedDict
from hashlib import sha256
import json
from pathlib import Path
import re
import secrets
import time

import duckdb
from flask import Flask, abort, jsonify, request
import psycopg
from psycopg.types.json import Jsonb

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 4 * 1024**2
COOKIE = "__Host-practice-records"
ORIGIN = "https://practice.studytomy.com"
PASSWORD = Path("/run/secrets/writer").read_text().strip()
FIELDS = {
    "lesson": "contentVersion lastBaseTimeMs visitedSceneIds completedGateIds lastVisitedAt",
    "objective": "status correct eligible lastAttemptAt evidenceAttemptIds",
    "attempt": "sessionId recordedAt outcome earnedMarks hintsUsed solutionViewed firstSubmission exploredModel lessonId objectiveId questionId",
    "practice": "lessonId mode state currentIndex attemptIds startedAt completedAt submittedQuestionIds revealedQuestionIds exploredQuestionIds",
    "assessment": "assessmentId state currentIndex startedAt submittedAt earnedMarks",
    "preferences": "captions reducedMotion voiceEngine voice speed music soundEffects",
    "library": "contentVersion assessmentVersion state mode correctRequiredCheckIds audioMs videoMs",
    "check": "lessonId questionId wrong last",
    "mastery": "board gradeLevel subjectId strand canonicalTopicId objectiveCodes state updatedAt",
    "continuation": "path",
}
rates = OrderedDict()


def validate(rows):
    if not isinstance(rows, list) or len(rows) > 12000:
        abort(400)
    seen = set()
    for row in rows:
        if not isinstance(row, dict) or set(row) != {"kind", "id", "data"}:
            abort(400)
        kind, key, data = row["kind"], row["id"], row["data"]
        if (not isinstance(kind, str) or kind not in FIELDS
                or not isinstance(key, str) or not 0 < len(key) <= 256
                or (kind, key) in seen or not isinstance(data, dict)
                or not data or data.keys() - set(FIELDS[kind].split())):
            abort(400)
        seen.add((kind, key))
        for value in data.values():
            values = value if isinstance(value, list) else [value]
            if len(values) > 4096 or any(
                v is not None and (not isinstance(v, (str, int, float)) or len(str(v)) > 512)
                for v in values
            ):
                abort(400)
    try:
        if "\\u0000" in json.dumps(rows, allow_nan=False):
            abort(400)
    except ValueError:
        abort(400)


def summary(db):
    # RLS limits the result to this browser. Only non-identifying measures enter DuckDB.
    measures = db.execute("""
        SELECT coalesce(json_agg(json_build_object(
          'kind', kind, 'state', coalesce(data->>'state',data->>'status',data->>'outcome')
        )), '[]')::text FROM records
    """).fetchone()[0]
    with duckdb.connect(config={"threads": 1, "memory_limit": "96MB",
                                "enable_external_access": False}) as analytics:
        counts = analytics.execute("""
            SELECT count(*) FILTER(kind='attempt'),
                   count(*) FILTER(kind='attempt' AND state='correct'),
                   count(*) FILTER(kind='library' AND state='completed'),
                   count(*) FILTER(kind='assessment' AND state='submitted'),
                   count(*) FILTER(kind='objective' AND state='mastered'),
                   count(*)
            FROM (SELECT unnest(from_json(?::JSON, '[{"kind":"VARCHAR","state":"VARCHAR"}]'),
                                 recursive := true))
        """, [measures]).fetchone()
    return dict(zip(("attempts", "correct", "completed", "assessments", "mastered", "records"), counts))


@app.after_request
def private(response):
    response.headers["Cache-Control"] = "private, no-store"
    return response


@app.route("/api/records", methods=["GET", "POST", "PUT", "DELETE"])
def records():
    if request.headers.get("X-Practice") != "1" or (
        request.method != "GET" and request.headers.get("Origin") != ORIGIN
    ):
        abort(403)
    # Caddy replaces this header with its client address.
    now = int(time.monotonic() / 60)
    key = (request.headers.get("X-Practice-Client"), now)
    rates[key] = rates.get(key, 0) + 1
    if rates[key] > 150:
        abort(429)
    if len(rates) > 4096:
        rates.popitem(last=False)
    token = request.cookies.get(COOKIE, "")
    if not re.fullmatch("[0-9a-f]{64}", token):
        if request.method != "POST":
            return jsonify(enabled=False), 404
        token = secrets.token_hex(32)
    owner = sha256(token.encode()).hexdigest()
    if request.method == "PUT":
        body = request.get_json()
        if not isinstance(body, dict) or type(body.get("revision")) is not int:
            abort(400)
        rows = body.get("rows")
        validate(rows)
    with psycopg.connect(host="postgres", dbname="practice", user="practice_writer",
                         password=PASSWORD, connect_timeout=4,
                         options="-c statement_timeout=8000 -c lock_timeout=3000") as db:
        db.execute("SELECT set_config('practice.owner', %s, true)", (owner,))
        if request.method == "DELETE":
            db.execute("DELETE FROM profiles WHERE owner=%s", (owner,))
            result = jsonify(enabled=False)
            result.delete_cookie(COOKIE, secure=True, httponly=True, samesite="Strict")
            return result
        if request.method == "POST":
            db.execute("INSERT INTO profiles(owner) VALUES (%s) ON CONFLICT DO NOTHING", (owner,))
        profile = db.execute("SELECT revision FROM profiles WHERE owner=%s FOR UPDATE",
                             (owner,)).fetchone()
        if not profile:
            return jsonify(enabled=False), 404
        revision = profile[0]
        if request.method == "PUT":
            if body["revision"] != revision:
                return jsonify(revision=revision), 409
            db.execute("""
                WITH incoming AS (
                  SELECT * FROM jsonb_to_recordset(%s) AS r(kind text,id text,data jsonb)
                ), removed AS (
                  DELETE FROM records r WHERE r.owner=%s AND NOT EXISTS
                    (SELECT FROM incoming i WHERE (i.kind,i.id)=(r.kind,r.id))
                )
                INSERT INTO records(owner,kind,id,data)
                  SELECT %s,kind,id,data FROM incoming
                ON CONFLICT (owner,kind,id) DO UPDATE SET data=excluded.data,updated_at=now()
                WHERE records.data IS DISTINCT FROM excluded.data
            """, (Jsonb(rows), owner, owner))
            revision += 1
            db.execute("UPDATE profiles SET updated_at=now(),revision=%s WHERE owner=%s",
                       (revision, owner))
        result = jsonify(enabled=True, revision=revision, summary=summary(db))
        result.set_cookie(COOKIE, token, max_age=365*86400, secure=True,
                          httponly=True, samesite="Strict")
        return result
