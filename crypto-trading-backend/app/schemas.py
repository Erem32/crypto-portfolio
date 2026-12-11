from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, PlainSerializer

# Amounts are exact Decimals inside the API. In JSON they are sent as plain
# numbers, which is what the frontend expects for display.
Amount = Annotated[Decimal, PlainSerializer(float, return_type=float, when_used="json")]
# What a client may send as a trade quantity: positive, at most 10 decimals.
OrderQuantity = Annotated[Decimal, Field(gt=0, max_digits=28, decimal_places=10)]


class UserCreate(BaseModel):
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., min_length=8, description="Raw password (>= 8 chars)")


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    cash_usd: Amount


class HoldingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    symbol: str
    name: str
    logo: str | None = None
    price: Amount
    quantity: Amount
    change24hPct: Amount
    sparkline: list[float] | None = None


class HoldingCreate(BaseModel):
    symbol: str
    name: str
    logo: str | None = None
    price: Decimal
    quantity: Decimal
    change24hPct: Decimal


class MarketCoin(BaseModel):
    symbol: str
    name: str
    priceUSD: Amount
    change24hPct: Amount
    sparkline: list[float] | None = None
    logoUrl: str | None = None


class TransactionCreate(BaseModel):
    symbol: str
    quantity: OrderQuantity


class TransactionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    symbol: str
    side: Literal["BUY", "SELL"]
    quantity: Amount
    price_usd: Amount
    total_value_usd: Amount
    created_at: datetime


class PasswordChange(BaseModel):
    current_password: str = Field(..., min_length=8)
    new_password: str = Field(..., min_length=8)


class EmailChange(BaseModel):
    email: EmailStr


class NetWorthSnapshotIn(BaseModel):
    net_worth_usd: Decimal


class NetWorthSnapshotOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    date: date
    net_worth_usd: Amount
