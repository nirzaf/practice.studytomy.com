"""Run with python -m unittest test_records against the dedicated service DB."""
import unittest
from unittest.mock import patch
import uuid

from app import app, ORIGIN, LMS


class RecordTests(unittest.TestCase):
    def test_lms_required_and_isolated(self):
        client = app.test_client()
        path = "/api/practice/records"
        device = str(uuid.uuid4())
        headers = {"Origin": ORIGIN, "X-Practice": device}
        kw = dict(base_url="https://" + LMS, headers=headers)
        for method in (client.get, client.put, client.delete):
            self.assertEqual(method(path, **kw).status_code, 401)
        self.assertEqual(client.options(path, **kw).status_code, 204)
        headers["Origin"] = "https://example.com"
        self.assertEqual(client.get(path, **kw).status_code, 403)
        headers["Origin"] = ORIGIN
        user = "test_" + str(uuid.uuid4())
        with patch("app.lms_user", return_value=user) as login:
            initial = client.get(path, **kw).json
            headers["X-Practice-Account"] = initial["account"]
            payload = dict(revision=0, enable=True, rows=[
                dict(kind="attempt", id="one", data=dict(outcome="correct")),
                dict(kind="library", id="light", data=dict(state="completed")),
            ])
            try:
                saved = client.put(path, json=payload, **kw)
                self.assertEqual(saved.json["summary"]["correct"], 1)
                self.assertEqual(saved.json["summary"]["completed"], 1)
                login.return_value = "other_" + str(uuid.uuid4())
                self.assertFalse(client.get(path, **kw).json["enabled"])
                self.assertEqual(client.put(path, json=payload, **kw).status_code, 403)
                self.assertEqual(client.delete(path, **kw).status_code, 403)
                login.return_value = user
                self.assertEqual(client.put(path, json=payload, **kw).status_code, 409)
                payload["revision"] = 1
                payload["rows"][0]["data"]["rawResponse"] = "reject"
                self.assertEqual(client.put(path, json=payload, **kw).status_code, 400)
                headers["X-Practice"] = str(uuid.uuid4())
                second = client.get(path, **kw).json
                self.assertFalse(second["enabled"])
                self.assertEqual(second["summary"]["records"], 2)
                headers["X-Practice-Account"] = second["account"]
                payload["rows"] = [dict(kind="assessment", id="exam", data=dict(state="submitted"))]
                self.assertEqual(client.put(path, json=payload, **kw).json["summary"]["records"], 3)
            finally:
                login.return_value = user
                self.assertEqual(client.delete(path, **kw).status_code, 200)
                self.assertFalse(client.get(path, **kw).json["enabled"])
