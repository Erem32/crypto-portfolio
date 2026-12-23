"""The last good market data in PostgreSQL.

The API keeps prices in memory, which is empty after every restart. With this
copy, a restart while CoinGecko is unavailable still begins with prices. Each
coin carries its own `updatedAt`, so the website can show how old they are.

A problem with the database must never stop prices that are already in memory,
so both functions log it and carry on.
"""

import logging
from decimal import Decimal
from typing import Any

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import SQLAlchemyError

from .. import models, schemas
from ..db import SessionLocal

logger = logging.getLogger(__name__)

# There is only one row, and every save replaces it.
ROW_ID = 1


def _to_json(coin: schemas.MarketCoin) -> dict[str, Any]:
    """Decimals become strings, so a saved price is exactly the fetched one."""
    row = coin.model_dump(exclude={"updatedAt"})
    row = {key: str(v) if isinstance(v, Decimal) else v for key, v in row.items()}
    if row["sparkline"] is not None:
        row["sparkline"] = [float(price) for price in row["sparkline"]]
    row["updatedAt"] = coin.updatedAt.isoformat() if coin.updatedAt else None
    return row


def save(coins: list[schemas.MarketCoin]) -> None:
    stmt = insert(models.SavedMarket).values(
        id=ROW_ID, coins=[_to_json(coin) for coin in coins]
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=[models.SavedMarket.id], set_={"coins": stmt.excluded.coins}
    )
    try:
        with SessionLocal() as db:
            db.execute(stmt)
            db.commit()
    except SQLAlchemyError:
        logger.exception("Could not save the market data")


def load() -> list[schemas.MarketCoin] | None:
    try:
        with SessionLocal() as db:
            saved = db.get(models.SavedMarket, ROW_ID)
            if saved is None:
                return None
            return [schemas.MarketCoin.model_validate(coin) for coin in saved.coins]
    except SQLAlchemyError:
        logger.exception("Could not load the saved market data")
        return None
