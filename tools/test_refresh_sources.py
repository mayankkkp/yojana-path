import unittest
from datetime import timedelta
from unittest.mock import patch
from lxml import html
import refresh_sources as refresh


class DirectoryTests(unittest.TestCase):
    def test_scholarship_deadline_belongs_to_students(self):
        doc = html.fromstring("""<div><h6>Example Pre Matric Scholarship</h6>
            <span>Scheme Open from : 01-06-2026</span>
            <span>Student Application Closed on : 15-11-2026</span>
            <span>Institute Verification Open till:30-11-2026</span>
            <a href="/public/schemeGuidelines/guide.pdf">Specifications</a></div>""")
        entries = refresh.nsp_rows(refresh.DIRECTORIES["nsp"][1],doc)
        item = next(iter(entries.values()))
        self.assertEqual(item["closesOn"],"2026-11-15")
        self.assertEqual(item["stages"],["school"])
        doc.xpath("./span")[1].drop_tree()
        with self.assertRaises(ValueError):
            refresh.nsp_rows(refresh.DIRECTORIES["nsp"][1],doc)

    def test_job_extension_and_official_domain(self):
        start = refresh.TODAY.strftime("%d %B, %Y")
        end = (refresh.TODAY + timedelta(days=3)).strftime("%B %d, %Y")
        source = f"""<table><tr><td>Project Engineer</td><td>Civil</td><td>PI</td>
        <td>{start}</td><td>{start}<br>Extended till {end}</td>
        <td><a href="/dord/project/sample.html">Details</a></td></tr></table>"""
        result = refresh.index_rows("iitk-technical", refresh.BASE, html.fromstring(source))
        self.assertEqual(next(iter(result.values()))["closesOn"], (refresh.TODAY + timedelta(days=3)).isoformat())
        self.assertIsNone(refresh.allowed_link(refresh.BASE,"https://outside.example/dord/project/file","/dord/project/"))

    def test_incomplete_response_cannot_clear_directory(self):
        with self.assertRaises(ValueError):
            refresh.index_rows("up-msme", refresh.DIRECTORIES["up-msme"][1], html.fromstring("<p>Try later</p>"))
        with self.assertRaises(ValueError):
            refresh.page(b"<html><title>Access denied</title><body>blocked</body></html>")

    def test_failure_keeps_original_check_date(self):
        with patch.object(refresh,"get",side_effect=TimeoutError):
            result = refresh.make_item("up-msme","https://example.gov.in/abc",{"title":"Example"},{"excerpt":"Original requirement","detailChecked":"2026-11-01"})
        self.assertTrue(result["stale"])
        self.assertEqual((result["excerpt"],result["detailChecked"]),("Original requirement","2026-11-01"))

    def test_changed_rules_remain_flagged_until_review(self):
        item={"id":"test","source":"https://example.gov.in/rules","verified":"2026-11-01"}
        with patch.object(refresh,"fingerprint",return_value="a"):
            _, initial=refresh.watch(item,{})
        with patch.object(refresh,"fingerprint",return_value="b"):
            _, changed=refresh.watch(item,initial)
            self.assertEqual(changed["status"],"changed")
            self.assertEqual(refresh.watch(item,changed)[1]["status"],"changed")
            item["verified"]="2026-11-29"
            self.assertEqual(refresh.watch(item,changed)[1]["status"],"unchanged")

    def test_extract_only_eligibility_section(self):
        doc=html.fromstring("<body><section><h2>Eligibility</h2><p>Adults residing in UP</p></section><section><h2>Benefits</h2><p>Amount varies</p></section></body>")
        self.assertEqual(refresh.excerpt("up-msme",doc),"Adults residing in UP")
