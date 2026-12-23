import datetime as dt
from decimal import Decimal
from typing import Any

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    String,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base

# US dollar amounts to the cent.
USD = Numeric(18, 2)
# Coin quantities and unit prices: fractions of a coin and sub-cent prices.
QUANTITY = Numeric(28, 10)
PRICE = Numeric(28, 10)

# Every new account, demo or registered, starts with this much cash.
STARTING_CASH_USD = Decimal("10000.00")


class Users(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    created_at: Mapped[dt.datetime | None] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    password_hash: Mapped[str] = mapped_column(String(255))
    cash_usd: Mapped[Decimal] = mapped_column(USD, default=STARTING_CASH_USD)
    # Throwaway accounts from "Try the demo", removed after a day.
    is_demo: Mapped[bool] = mapped_column(
        Boolean, default=False, server_default="false", index=True
    )


class Holdings(Base):
    __tablename__ = "holdings"
    __table_args__ = (
        UniqueConstraint("user_id", "symbol", name="uq_holdings_user_symbol"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    symbol: Mapped[str] = mapped_column(String(50))
    name: Mapped[str] = mapped_column(String(255))
    logo: Mapped[str | None] = mapped_column(String(255))
    quantity: Mapped[Decimal] = mapped_column(QUANTITY)
    # Average price paid per coin. Live prices come from market data.
    avg_cost_usd: Mapped[Decimal] = mapped_column(PRICE)


class Transaction(Base):
    __tablename__ = "transactions"
    # Trade history is always read per user, newest first.
    __table_args__ = (
        Index("ix_transactions_user_id_created_at", "user_id", "created_at"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    symbol: Mapped[str] = mapped_column(String(50))
    side: Mapped[str] = mapped_column(String(50))
    quantity: Mapped[Decimal] = mapped_column(QUANTITY)
    price_usd: Mapped[Decimal] = mapped_column(PRICE)
    total_value_usd: Mapped[Decimal] = mapped_column(USD)
    created_at: Mapped[dt.datetime | None] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


class NetWorthSnapshot(Base):
    __tablename__ = "net_worth_snapshots"
    __table_args__ = (
        UniqueConstraint("user_id", "date", name="uq_net_worth_snapshots_user_date"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    date: Mapped[dt.date] = mapped_column(Date)
    net_worth_usd: Mapped[Decimal] = mapped_column(USD)
    created_at: Mapped[dt.datetime | None] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


class SavedMarket(Base):
    """The last good market data, in one row. See services/market_store.py."""

    __tablename__ = "saved_market"

    id: Mapped[int] = mapped_column(primary_key=True)
    coins: Mapped[list[dict[str, Any]]] = mapped_column(JSONB)
