"""One-click demo accounts.

Each visit to "Try the demo" gets its own throwaway account with a small
portfolio, so visitors never see each other's trades. Accounts are removed
after a day, and the number alive at once is capped.
"""

import datetime as dt
import secrets
from decimal import ROUND_DOWN, Decimal

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .. import models, schemas
from ..security import hash_password
from . import trading
from .portfolio import net_worth

DEMO_TTL = dt.timedelta(hours=24)
MAX_DEMO_ACCOUNTS = 200
HISTORY_DAYS = 7

# Dollars spent on each coin when the account is created.
DEMO_BASKET = {
    "BTC": Decimal("3000"),
    "ETH": Decimal("2000"),
    "SOL": Decimal("1000"),
    "DOGE": Decimal("500"),
}
DEMO_QUANTITY_STEP = Decimal("0.000001")


def create_demo_user(
    db: Session, market: list[schemas.MarketCoin], now: dt.datetime | None = None
) -> models.Users:
    now = now or dt.datetime.now(dt.UTC)
    remove_old_demo_users(db, now)

    user = models.Users(
        email=f"demo-{secrets.token_hex(4)}@example.com",
        # Nobody knows this password; the account is reached through its token.
        password_hash=hash_password(secrets.token_urlsafe(32)),
        cash_usd=models.STARTING_CASH_USD,
        is_demo=True,
    )
    db.add(user)
    db.commit()

    coins = {coin.symbol.upper(): coin for coin in market}
    for symbol, budget in DEMO_BASKET.items():
        coin = coins.get(symbol)
        if coin is None or coin.priceUSD <= 0:
            continue
        quantity = (budget / coin.priceUSD).quantize(
            DEMO_QUANTITY_STEP, rounding=ROUND_DOWN
        )
        if quantity > 0:
            # The normal order path, so balances and costs follow the usual rules.
            trading.buy(db, user.id, coin, quantity)

    db.refresh(user)
    _backfill_history(db, user, market, now.date())
    return user


def remove_old_demo_users(db: Session, now: dt.datetime) -> None:
    """Delete demo accounts older than a day, and the oldest over the cap."""
    expired = select(models.Users.id).where(
        models.Users.is_demo, models.Users.created_at < now - DEMO_TTL
    )
    # Keep room for the account about to be created.
    over_cap = (
        select(models.Users.id)
        .where(models.Users.is_demo)
        .order_by(models.Users.created_at.desc(), models.Users.id.desc())
        .offset(MAX_DEMO_ACCOUNTS - 1)
    )
    ids = set(db.scalars(expired)) | set(db.scalars(over_cap))
    if not ids:
        return
    for table in (models.Transaction, models.Holdings, models.NetWorthSnapshot):
        db.execute(delete(table).where(table.user_id.in_(ids)))
    db.execute(delete(models.Users).where(models.Users.id.in_(ids)))
    db.commit()


def _backfill_history(
    db: Session,
    user: models.Users,
    market: list[schemas.MarketCoin],
    today: dt.date,
) -> None:
    """Record what the demo holdings were worth on each of the last few days.

    Uses each coin's 7-day price history, so the performance chart has real
    price movement to show instead of starting empty.
    """
    histories = {
        c.symbol.upper(): c.sparkline
        for c in market
        if c.sparkline and len(c.sparkline) >= HISTORY_DAYS
    }
    if not histories:
        return

    for days_ago in range(HISTORY_DAYS - 1, 0, -1):
        past_market = []
        for coin in market:
            history = histories.get(coin.symbol.upper())
            if history is None:
                continue
            # Samples are evenly spaced over seven days, newest last.
            index = len(history) - 1 - round(days_ago * len(history) / 7)
            price = Decimal(str(history[max(index, 0)]))
            past_market.append(coin.model_copy(update={"priceUSD": price}))
        db.add(
            models.NetWorthSnapshot(
                user_id=user.id,
                date=today - dt.timedelta(days=days_ago),
                net_worth_usd=net_worth(db, user, past_market),
            )
        )
    db.commit()
