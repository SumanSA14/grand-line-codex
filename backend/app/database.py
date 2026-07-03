"""SQLite engine + session helpers for the Grand Line Codex."""
from __future__ import annotations

import os
from sqlmodel import SQLModel, Session, create_engine

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "codex.db")
ENGINE = create_engine(
    f"sqlite:///{DB_PATH}",
    echo=False,
    connect_args={"check_same_thread": False},
)


def init_db() -> None:
    SQLModel.metadata.create_all(ENGINE)


def reset_db() -> None:
    """Drop and recreate every table (used by the seeder)."""
    import warnings
    # character<->devilfruit form a benign FK cycle; SQLite drops fine, so hush
    # the cosmetic "can't sort tables for DROP" warning during reseed.
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        SQLModel.metadata.drop_all(ENGINE)
    SQLModel.metadata.create_all(ENGINE)


def get_session() -> Session:
    return Session(ENGINE)
