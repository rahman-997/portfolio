"""Guard against testing an obsolete Render release by mistake."""


import re


def validate_expected_sha(expected, *, is_local):
    """Require a full expected revision for remote tests; local builds may omit it."""
    if not expected and is_local:
        return
    if not re.fullmatch(r"[0-9a-f]{40}", expected):
        raise AssertionError("A full expected commit SHA is required for live browser QA")


def assert_expected_deploy(actual, expected):
    """Check the page's public deployment marker when the triggering SHA is known."""
    if not expected:
        return
    if not actual:
        raise AssertionError(f"Live page is missing a deploy commit marker; expected commit {expected}")
    if actual != expected:
        raise AssertionError(f"Live page is on commit {actual}; expected commit {expected}")
