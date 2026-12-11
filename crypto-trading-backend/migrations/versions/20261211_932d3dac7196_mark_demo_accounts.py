"""mark demo accounts

Revision ID: 932d3dac7196
Revises: c6cf9380d030
Create Date: 2026-12-11 19:50:28.731017

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "932d3dac7196"
down_revision: str | Sequence[str] | None = "c6cf9380d030"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        "users",
        sa.Column("is_demo", sa.Boolean(), server_default="false", nullable=False),
    )
    op.create_index(op.f("ix_users_is_demo"), "users", ["is_demo"], unique=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(op.f("ix_users_is_demo"), table_name="users")
    op.drop_column("users", "is_demo")
