import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from atlas_live_marker import assert_expected_deploy, validate_expected_sha


class LiveMarkerChecks(unittest.TestCase):
    def test_local_candidate_can_omit_expected_commit(self):
        validate_expected_sha('', is_local=True)

    def test_remote_candidate_requires_full_expected_commit(self):
        for invalid in ('', 'main', 'ab1234', 'g' * 40):
            with self.subTest(invalid=invalid):
                with self.assertRaisesRegex(AssertionError, 'full expected commit SHA'):
                    validate_expected_sha(invalid, is_local=False)
        validate_expected_sha('a' * 40, is_local=False)

    def test_matching_live_commit_is_accepted(self):
        assert_expected_deploy('ab1234', 'ab1234')

    def test_missing_expected_commit_allows_pr_preview(self):
        assert_expected_deploy('ab1234', '')

    def test_stale_live_commit_fails_loudly(self):
        with self.assertRaisesRegex(AssertionError, 'expected commit'):
            assert_expected_deploy('older', 'newer')

    def test_missing_live_commit_marker_fails(self):
        with self.assertRaisesRegex(AssertionError, 'missing'):
            assert_expected_deploy(None, 'newer')


if __name__ == '__main__':
    unittest.main()
