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


@router.get("/", response_model=list[schemas.HoldingOut])
def get_portfolio(
    current_user: models.Users = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    holdings = (
        db.query(models.Holdings)
        .filter(models.Holdings.user_id == current_user.id)
        .all()
    )

    return holdings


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
