"""Portfolio valuation, always done on the server from live market prices."""

import datetime as dt
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from .. import models, schemas
from .trading import to_cents

HUNDRED = Decimal(100)
PCT = Decimal("0.01")


def percent(part: Decimal, whole: Decimal) -> Decimal | None:
    """part as a percentage of whole, to two decimals; None when whole is 0."""
    if whole == 0:
        return None
    return (part / whole * HUNDRED).quantize(PCT)


def value_holdings(
    db: Session, user: models.Users, market: list[schemas.MarketCoin]
) -> list[schemas.HoldingOut]:
    coins = {coin.symbol.upper(): coin for coin in market}
    rows = db.scalars(
        select(models.Holdings)
        .where(models.Holdings.user_id == user.id)
        .order_by(models.Holdings.symbol)
    )
    valued = []
    for row in rows:
        coin = coins.get(row.symbol)
        # If a coin drops out of the feed, value it at cost rather than zero.
        price = coin.priceUSD if coin else row.avg_cost_usd
        market_value = to_cents(row.quantity * price)
        cost_basis = to_cents(row.quantity * row.avg_cost_usd)
        pnl = market_value - cost_basis
        valued.append(
            schemas.HoldingOut(
                id=row.id,
                symbol=row.symbol,
                name=row.name,
                logo=(coin.logoUrl if coin else None) or row.logo,
                quantity=row.quantity,
                avg_cost_usd=row.avg_cost_usd,
                price=price,
                change24hPct=coin.change24hPct if coin else Decimal(0),
                sparkline=coin.sparkline if coin else None,
                market_value_usd=market_value,
                cost_basis_usd=cost_basis,
                unrealized_pnl_usd=pnl,
                unrealized_pnl_pct=percent(pnl, cost_basis),
            )
        )
    return valued


def summarize(
    user: models.Users, holdings: list[schemas.HoldingOut]
) -> schemas.PortfolioSummary:
    holdings_value = sum((h.market_value_usd for h in holdings), Decimal(0))
    cost_basis = sum((h.cost_basis_usd for h in holdings), Decimal(0))
    # Value of the same coins 24 hours ago, from each coin's 24h change.
    value_24h_ago = sum(
        (
            h.market_value_usd / (1 + h.change24hPct / HUNDRED)
            for h in holdings
            if h.change24hPct > -HUNDRED
        ),
        Decimal(0),
    )
    change_24h = to_cents(holdings_value - value_24h_ago)
    pnl = holdings_value - cost_basis
    return schemas.PortfolioSummary(
        cash_usd=user.cash_usd,
        holdings_value_usd=holdings_value,
        net_worth_usd=user.cash_usd + holdings_value,
        cost_basis_usd=cost_basis,
        unrealized_pnl_usd=pnl,
        unrealized_pnl_pct=percent(pnl, cost_basis),
        change_24h_usd=change_24h,
        change_24h_pct=percent(change_24h, to_cents(value_24h_ago)),
    )


def net_worth(
    db: Session, user: models.Users, market: list[schemas.MarketCoin]
) -> Decimal:
    """Cash plus every holding at its current market price."""
    return summarize(user, value_holdings(db, user, market)).net_worth_usd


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
