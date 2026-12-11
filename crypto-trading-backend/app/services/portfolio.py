"""Portfolio valuation, always done on the server from live market prices."""

import datetime as dt
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from .. import models, schemas
from .trading import to_cents


def net_worth(
    db: Session, user: models.Users, market: list[schemas.MarketCoin]
) -> Decimal:
    """Cash plus every holding at its current market price."""
    prices = {coin.symbol.upper(): coin.priceUSD for coin in market}
    holdings = db.scalars(
        select(models.Holdings).where(models.Holdings.user_id == user.id)
    )
    total = user.cash_usd
    for holding in holdings:
        # Fall back to the last traded price if a coin is missing from the feed.
        price = prices.get(holding.symbol, holding.price)
        total += holding.quantity * price
    return to_cents(total)


def record_daily_snapshot(
    db: Session, user: models.Users, market: list[schemas.MarketCoin]
) -> None:
    """Store today's net worth, replacing an earlier value from the same day."""
    value = net_worth(db, user, market)
    stmt = insert(models.NetWorthSnapshot).values(
        user_id=user.id, date=dt.date.today(), net_worth_usd=value
    )
    db.execute(
        stmt.on_conflict_do_update(
            constraint="uq_net_worth_snapshots_user_date",
            set_={"net_worth_usd": value},
        )
    )
    db.commit()
