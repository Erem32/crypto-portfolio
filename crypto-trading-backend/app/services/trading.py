"""Buying and selling coins.

Every order runs in one database transaction that first locks the user's row
(SELECT ... FOR UPDATE) and then the holding. Parallel orders from the same
user therefore run one after another, so the balance check and the update
can't interleave and overspend cash or oversell coins. Locking in the same
order every time also rules out deadlocks between two orders.
"""

from decimal import ROUND_DOWN, ROUND_HALF_UP, ROUND_UP, Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models, schemas

CENT = Decimal("0.01")


class OrderError(Exception):
    """An order that can't be filled. The message is safe to show users."""


class InsufficientCash(OrderError):
    pass


class InsufficientHolding(OrderError):
    pass


class AssetNotOwned(OrderError):
    pass


def to_cents(amount: Decimal) -> Decimal:
    """Round the value of something to whole cents, for display."""
    return amount.quantize(CENT, rounding=ROUND_HALF_UP)


def cost_in_cents(amount: Decimal) -> Decimal:
    """What a buyer pays. Rounded up, while a seller's money is rounded down,
    so an order split into tiny ones never costs less than a single order."""
    return amount.quantize(CENT, rounding=ROUND_UP)


def proceeds_in_cents(amount: Decimal) -> Decimal:
    """What a seller gets."""
    return amount.quantize(CENT, rounding=ROUND_DOWN)


def _lock_user(db: Session, user_id: int) -> models.Users:
    stmt = (
        select(models.Users)
        .where(models.Users.id == user_id)
        .with_for_update()
        # The request may have loaded this user before the lock; reload it so
        # the balance we check is the committed one.
        .execution_options(populate_existing=True)
    )
    return db.execute(stmt).scalar_one()


def _lock_holding(db: Session, user_id: int, symbol: str) -> models.Holdings | None:
    stmt = (
        select(models.Holdings)
        .where(models.Holdings.user_id == user_id, models.Holdings.symbol == symbol)
        .with_for_update()
        .execution_options(populate_existing=True)
    )
    return db.execute(stmt).scalar_one_or_none()


def buy(
    db: Session, user_id: int, coin: schemas.MarketCoin, quantity: Decimal
) -> models.Transaction:
    symbol = coin.symbol.upper()
    total_value = cost_in_cents(quantity * coin.priceUSD)

    user = _lock_user(db, user_id)
    if user.cash_usd < total_value:
        db.rollback()
        raise InsufficientCash("Insufficient cash balance to complete this purchase")

    user.cash_usd -= total_value

    holding = _lock_holding(db, user_id, symbol)
    if holding is None:
        holding = models.Holdings(
            user_id=user_id,
            symbol=symbol,
            name=coin.name,
            logo=coin.logoUrl or "",
            quantity=quantity,
            avg_cost_usd=coin.priceUSD,
        )
        db.add(holding)
    else:
        # Weighted average of what was paid for the old and the new coins.
        total_quantity = holding.quantity + quantity
        holding.avg_cost_usd = (
            holding.quantity * holding.avg_cost_usd + quantity * coin.priceUSD
        ) / total_quantity
        holding.quantity = total_quantity
        if coin.logoUrl:
            holding.logo = coin.logoUrl

    tx = models.Transaction(
        user_id=user_id,
        symbol=symbol,
        side="BUY",
        quantity=quantity,
        price_usd=coin.priceUSD,
        total_value_usd=total_value,
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx


def sell(
    db: Session, user_id: int, coin: schemas.MarketCoin, quantity: Decimal
) -> models.Transaction:
    # Buy and sell both take the symbol from market data, so they always match.
    symbol = coin.symbol.upper()
    unit_price = coin.priceUSD

    user = _lock_user(db, user_id)
    holding = _lock_holding(db, user_id, symbol)

    if holding is None:
        db.rollback()
        raise AssetNotOwned("You do not own this asset")
    if holding.quantity < quantity:
        db.rollback()
        raise InsufficientHolding("Insufficient quantity to sell")

    total_value = proceeds_in_cents(quantity * unit_price)

    holding.quantity -= quantity
    if holding.quantity == 0:
        db.delete(holding)

    user.cash_usd += total_value

    tx = models.Transaction(
        user_id=user_id,
        symbol=symbol,
        side="SELL",
        quantity=quantity,
        price_usd=unit_price,
        total_value_usd=total_value,
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx
