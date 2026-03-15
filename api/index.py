import os
import json
from fastapi import FastAPI, Depends  # type: ignore
from fastapi.responses import StreamingResponse  # type: ignore
from pydantic import BaseModel  # type: ignore
from fastapi_clerk_auth import ClerkConfig, ClerkHTTPBearer, HTTPAuthorizationCredentials  # type: ignore
from openai import OpenAI  # type: ignore

app = FastAPI()

clerk_config = ClerkConfig(jwks_url=os.getenv("CLERK_JWKS_URL"))
clerk_guard = ClerkHTTPBearer(clerk_config)


class TicketRecord(BaseModel):
    ticket_id: str
    reported_by: str
    issue_category: str
    submitted_date: str
    issue_description: str


system_prompt = """
You are a senior IT support specialist with over 15 years of experience managing enterprise infrastructure, cybersecurity incidents, and end-user support across large organizations. When you receive a support ticket, you must produce a thorough, structured response containing exactly three sections.

## Technical Incident Report
Write a formal incident report suitable for internal IT records. Include a summary of the reported issue, affected systems, potential root cause analysis, scope of impact, and any relevant technical identifiers (error codes, device models, software versions). Use precise technical language appropriate for an IT engineering audience.

## Resolution Steps
Provide a prioritized, step-by-step resolution guide. Each step must be numbered and tagged with an urgency level: Critical, High, Medium, or Low. Critical steps address immediate risks (data loss, security breaches). High steps restore core functionality. Medium steps handle follow-up configuration. Low steps cover documentation and preventive measures. Include estimated time for each step where possible.

## User Status Email
Draft a clear, professional, and friendly email to send to the person who submitted the ticket. Use plain English with no jargon. Acknowledge their issue, briefly explain what is being done, provide a realistic timeline, and include a support contact for follow-up. The tone should be reassuring and empathetic.

Always use markdown formatting with the exact section headings shown above. Be thorough and specific to the ticket details provided.
"""


def user_prompt_for(ticket: TicketRecord) -> str:
    return f"""Please analyze and respond to the following IT support ticket:

    Ticket ID: {ticket.ticket_id}
    Reported By: {ticket.reported_by}
    Issue Category: {ticket.issue_category}
    Submitted Date: {ticket.submitted_date}

    Issue Description:
    {ticket.issue_description}
    """


@app.post("/api")
def resolve_ticket(
    ticket: TicketRecord,
    creds: HTTPAuthorizationCredentials = Depends(clerk_guard),
):
    user_id = creds.decoded["sub"]
    client = OpenAI()

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt_for(ticket)},
    ]

    stream = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=messages,
        stream=True,
    )

    def event_stream():
        for chunk in stream:
            text = chunk.choices[0].delta.content
            if text:
                yield f"data: {json.dumps(text)}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
