from datetime import date, timedelta
import unittest
from retention import expired, FILES, PREFIX


class Retention(unittest.TestCase):
    def test_buckets(self):
        today = date(2026, 12, 30)
        keys = {f"{PREFIX}{today - timedelta(days=n)}/{name}"
                for n in range(120) for name in FILES}
        unrelated = {"other/database.dump.gpg", PREFIX + "2026-07-01/deletions.gpg"}
        removed = set(expired(keys | unrelated, today))
        self.assertTrue(removed.isdisjoint(unrelated))
        expected = {"12-30", "12-29", "12-28", "12-27", "12-26", "12-25", "12-24",
                    "12-20", "12-13", "11-30", "10-31"}
        self.assertEqual(keys - removed, {f"{PREFIX}2026-{d}/{n}" for d in expected for n in FILES})
        with self.assertRaises(ValueError):
            expired(keys - {PREFIX + "2026-12-30/deletions.gpg"}, today)


if __name__ == "__main__":
    unittest.main()
