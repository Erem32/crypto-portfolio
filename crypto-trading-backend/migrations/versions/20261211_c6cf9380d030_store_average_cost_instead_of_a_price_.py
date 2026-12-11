"""store average cost instead of a price copy

Revision ID: c6cf9380d030
Revises: 52fcf1cfbff3
Create Date: 2026-12-11 19:26:30.195978

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "c6cf9380d030"
down_revision: str | Sequence[str] | None = "52fcf1cfbff3"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Replace the stale price copy with the average cost per coin."""
    op.add_column(
        "holdings",
        sa.Column("avg_cost_usd", sa.Numeric(precision=28, scale=10), nullable=True),
    )
    # Existing holdings have no purchase history in this table, so their last
    # stored price is the best available starting point for the average cost.
    op.execute("UPDATE holdings SET avg_cost_usd = price")
    op.alter_column("holdings", "avg_cost_usd", nullable=False)
    op.drop_column("holdings", "price")
    op.drop_column("holdings", "change24hPct")


def downgrade() -> None:
    op.add_column(
        "holdings",
        sa.Column("price", sa.NUMERIC(precision=28, scale=10), nullable=True),
    )
    op.add_column(
        "holdings",
        sa.Column("change24hPct", sa.NUMERIC(precision=10, scale=4), nullable=True),
    )
    op.execute('UPDATE holdings SET price = avg_cost_usd, "change24hPct" = 0')
    op.alter_column("holdings", "price", nullable=False)
    op.alter_column("holdings", "change24hPct", nullable=False)
    op.drop_column("holdings", "avg_cost_usd")
