import logging
from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db
from ..services import portfolio as portfolio_service
from .auth import get_current_user
from .market import get_market_data

router = APIRouter(prefix="/portfolio", tags=["portfolio"])
logger = logging.getLogger(__name__)


def _market_or_503() -> list[schemas.MarketCoin]:
    try:
        return get_market_data()
    except HTTPException as exc:
        raise HTTPException(503, detail="Market data is unavailable") from exc


@router.get("/", response_model=list[schemas.HoldingOut])
def get_portfolio(
    current_user: models.Users = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Holdings valued at live prices, with cost basis and unrealised P&L."""
    return portfolio_service.value_holdings(db, current_user, _market_or_503())


@router.get("/summary", response_model=schemas.PortfolioSummary)
def get_summary(
    current_user: models.Users = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Cash, holdings value, net worth, P&L and 24h change for the dashboard."""
    holdings = portfolio_service.value_holdings(db, current_user, _market_or_503())
    return portfolio_service.summarize(current_user, holdings)


@router.get("/performance", response_model=list[schemas.NetWorthSnapshotOut])
def get_net_worth_history(
    days: int = Query(90, ge=1, le=365),
    current_user: models.Users = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    # Record today's value first, computed here from live prices. If market
    # data is unavailable, still return the history we already have.
    try:
        market = get_market_data()
    except HTTPException:
        logger.warning("Market data unavailable; skipping today's snapshot")
    else:
        portfolio_service.record_daily_snapshot(db, current_user, market)

    today = date.today()
    cutoff = today - timedelta(days=days - 1)

    q = (
        db.query(models.NetWorthSnapshot)
        .filter(
            models.NetWorthSnapshot.user_id == current_user.id,
            models.NetWorthSnapshot.date >= cutoff,
        )
        .order_by(models.NetWorthSnapshot.date.asc())
    )

    return q.all()
