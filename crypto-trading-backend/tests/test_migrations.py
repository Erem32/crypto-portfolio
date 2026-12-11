from alembic.autogenerate import compare_metadata
from alembic.migration import MigrationContext

from app import models  # noqa: F401  (registers the tables on Base.metadata)
from app.db import Base, engine


def test_migrations_match_the_models() -> None:
    """Fails when a model changes without a matching Alembic migration."""
    with engine.connect() as conn:
        context = MigrationContext.configure(conn, opts={"compare_type": True})
        differences = compare_metadata(context, Base.metadata)

    assert differences == []
