"""
Session Events API Endpoint
Handles session event tracking data from the frontend
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any, Union
from datetime import datetime

router = APIRouter()


class SessionEvent(BaseModel):
    """Session event data model"""
    event_id: Optional[str] = None
    event_type: str
    category: str
    timestamp: str
    session_id: Optional[str] = None
    user_id: Optional[str] = None
    user_email: Optional[str] = None
    user_role: Optional[str] = None
    data: Optional[Dict[str, Any]] = None


@router.post("/session-events")
async def create_session_event(event_data: Union[Dict[str, Any], List[Dict[str, Any]]]):
    """
    Accept session events from the frontend (single event or batch)
    In production, this would store events in a database
    For now, we just acknowledge receipt
    """
    try:
        # Handle both single event and batch
        if isinstance(event_data, list):
            # Batch of events
            events = [SessionEvent(**e) if isinstance(e, dict) else e for e in event_data]
            return {
                "status": "success",
                "message": f"Received {len(events)} events",
                "count": len(events),
                "timestamp": datetime.utcnow().isoformat()
            }
        else:
            # Single event
            event = SessionEvent(**event_data) if isinstance(event_data, dict) else event_data
            return {
                "status": "success",
                "message": "Event received",
                "event_id": getattr(event, 'event_id', None) or event_data.get('event_id') or "generated_id",
                "timestamp": datetime.utcnow().isoformat()
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing event: {str(e)}")


@router.post("/session-events/batch")
async def create_session_events_batch(events: List[SessionEvent]):
    """
    Accept multiple session events in a batch
    """
    try:
        # TODO: Store events in database
        return {
            "status": "success",
            "message": f"Received {len(events)} events",
            "count": len(events),
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing events: {str(e)}")

