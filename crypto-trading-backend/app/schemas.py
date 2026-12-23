from datetime import UTC, date, datetime
from decimal import Decimal
from typing import Annotated, Literal

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    PlainSerializer,
)

# Amounts are exact Decimals inside the API. In JSON they are sent as plain
# numbers, which is what the frontend expects for display.
Amount = Annotated[Decimal, PlainSerializer(float, return_type=float, when_used="json")]
# What a client may send as a trade quantity: positive, at most 10 decimals.
OrderQuantity = Annotated[Decimal, Field(gt=0, max_digits=28, decimal_places=10)]


def to_utc(moment: datetime) -> datetime:
    """Postgres returns timestamps in the session's time zone; the API sends UTC."""
    return moment.astimezone(UTC)


UtcDatetime = Annotated[datetime, AfterValidator(to_utc)]


class UserCreate(BaseModel):
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., min_length=8, description="Raw password (>= 8 chars)")


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    cash_usd: Amount
    is_demo: bool = False


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class HoldingOut(BaseModel):
    """A holding valued at the live market price."""

    id: int
    symbol: str
    name: str
    logo: str | None = None
    quantity: Amount
    avg_cost_usd: Amount
    price: Amount
    change24hPct: Amount
    sparkline: list[float] | None = None
    market_value_usd: Amount
    cost_basis_usd: Amount
    unrealized_pnl_usd: Amount
    unrealized_pnl_pct: Amount | None


class PortfolioSummary(BaseModel):
    cash_usd: Amount
    holdings_value_usd: Amount
    net_worth_usd: Amount
    cost_basis_usd: Amount
    unrealized_pnl_usd: Amount
    unrealized_pnl_pct: Amount | None
    change_24h_usd: Amount
    change_24h_pct: Amount | None


class MarketCoin(BaseModel):
    symbol: str
    name: str
    priceUSD: Amount
    change24hPct: Amount
    sparkline: list[float] | None = None
    logoUrl: str | None = None
    # Extra stats for the coin detail page. CoinGecko leaves some of them
    # null for some coins, so they are all optional.
    marketCapUSD: Amount | None = None
    volume24hUSD: Amount | None = None
    high24hUSD: Amount | None = None
    low24hUSD: Amount | None = None
    circulatingSupply: Amount | None = None
    athUSD: Amount | None = None
    # When CoinGecko last changed this price.
    updatedAt: UtcDatetime | None = None


class ChartPoint(BaseModel):
    t: int  # Unix time in milliseconds
    price: Amount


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
    created_at: UtcDatetime


class TransactionPage(BaseModel):
    """One page of a user's trade history, plus the total for the filters."""

    items: list[TransactionOut]
    total: int
    page: int
    page_size: int


class PasswordChange(BaseModel):
    current_password: str = Field(..., min_length=8)
    new_password: str = Field(..., min_length=8)


class EmailChange(BaseModel):
    email: EmailStr


class NetWorthSnapshotOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    date: date
    net_worth_usd: Amount
