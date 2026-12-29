"""Run with python -m unittest test_records against the dedicated service DB."""
import unittest

from app import app, ORIGIN


class RecordTests(unittest.TestCase):
    def test_isolation_validation_revision_and_removal(self):
        a, b = app.test_client(), app.test_client()
        path = "/api/records"
        kw = dict(base_url=ORIGIN, headers={"Origin": ORIGIN, "X-Practice": "1"})
        self.assertEqual(a.post(path, base_url=ORIGIN).status_code, 403)
        try:
            for client in (a, b):
                self.assertEqual(client.post(path, **kw).json["revision"], 0)
            payload = dict(revision=0, rows=[
                dict(kind="attempt", id="one", data=dict(outcome="correct")),
                dict(kind="library", id="light", data=dict(state="completed")),
            ])
            saved = a.put(path, json=payload, **kw)
            self.assertEqual(saved.json["summary"]["correct"], 1)
            self.assertEqual(saved.json["summary"]["completed"], 1)
            self.assertEqual(b.get(path, **kw).json["summary"]["records"], 0)
            self.assertEqual(a.put(path, json=payload, **kw).status_code, 409)
            payload["revision"] = 1
            payload["rows"][0]["data"]["rawResponse"] = "reject"
            self.assertEqual(a.put(path, json=payload, **kw).status_code, 400)
            payload["rows"] = []
            self.assertEqual(a.put(path, json=payload, **kw).json["summary"]["records"], 0)
        finally:
            for client in (a, b):
                self.assertEqual(client.delete(path, **kw).status_code, 200)
                self.assertEqual(client.get(path, **kw).status_code, 404)
