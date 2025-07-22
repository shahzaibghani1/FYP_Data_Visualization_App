import re


def validate_text(text: str) -> str | int:
    """
    Validate input text to prevent basic SQL injection patterns.
    Returns the text if clean, otherwise returns -1.
    """

    if not text or not isinstance(text, str):
        return -1

    # Basic SQL injection patterns
    suspicious_patterns = [
        r"(?i)\b(SELECT|INSERT|UPDATE|DELETE|DROP|TRUNCATE|ALTER|EXEC|UNION|GRANT|REVOKE)\b",
        r"(--|#)",  # SQL comments
        r"(/\*.*\*/)",  # Block comments
        r"(;|'|\"|=|--|\bOR\b|\bAND\b)",  # Common injection characters/operators
    ]

    for pattern in suspicious_patterns:
        if re.search(pattern, text):
            return -1

    return text
