"""
Backend package initialization for Hospital Management System.

This file ensures the backend directory is treated as a Python package
and exposes commonly used extensions so they can be imported easily
throughout the application.
"""

from .extensions import db, mail, cache

__all__ = ["db", "mail", "cache"]