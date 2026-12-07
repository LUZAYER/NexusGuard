"""Model Performance, Governance & Registry router (backed by live MLModelRegistry)."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.api.deps import require_permission
from backend.database.session import get_db
from backend.models import User
from backend.services.ml_scoring import get_registry

router = APIRouter(prefix="/models", tags=["Model Governance"])


@router.get("", response_model=list[dict[str, Any]])
def list_models(
    current_user: User = Depends(require_permission("models:read")),
    db: Session = Depends(get_db),
):
    """List all active risk intelligence models and their governance metrics from loaded artifacts."""
    return get_registry().list_governance_models()


@router.get("/{model_id}/features")
def get_model_features(
    model_id: str,
    current_user: User = Depends(require_permission("models:read")),
):
    """Return top feature importance and TreeSHAP attributions for the active model."""
    return {
        "model_id": model_id,
        "feature_importance": get_registry().get_feature_importances(model_id),
    }


@router.get("/{model_id}/drift")
def get_model_drift(
    model_id: str,
    current_user: User = Depends(require_permission("models:read")),
):
    """Return feature and prediction drift monitoring statistics against training baselines."""
    return get_registry().get_drift_summary(model_id)


@router.post("/reload")
def reload_models(
    current_user: User = Depends(require_permission("users:manage")),
):
    """Hot-reload latest trained `.joblib` artifacts from `ml/artifacts/` into memory."""
    loaded = get_registry().reload()
    return {"status": "reloaded", "artifacts": loaded}
