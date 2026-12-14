from typing import Annotated

from fastapi import APIRouter, Response
from pydantic import BaseModel, StringConstraints

from unbound_audiobooks.core.use_cases.narrate_text import NarrateText


class NarrationRequest(BaseModel):
    # a sentence, with room for the very long ones of old books
    text: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=5000)
    ]


def narrations_router(narrate_text: NarrateText) -> APIRouter:
    router = APIRouter(tags=["narrations"])

    @router.post("/narrations", response_class=Response)
    def narrate(request: NarrationRequest) -> Response:
        narration = narrate_text.execute(request.text)
        return Response(narration.audio, media_type=narration.media_type)

    return router
