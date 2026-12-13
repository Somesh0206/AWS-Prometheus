import json
import os
import time
from datetime import datetime, timezone
from decimal import Decimal
import boto3
from botocore.exceptions import ClientError

REGION = os.environ.get("AWS_REGION", "ap-south-1")
TABLE_NAME = os.environ.get("DYNAMODB_TABLE", "handover-vault-store")
BEDROCK_CANDIDATES = [
    "apac.amazon.nova-lite-v1:0",
    "amazon.nova-lite-v1:0",
    "apac.amazon.nova-micro-v1:0",
    "amazon.nova-micro-v1:0",
]

dynamodb = boto3.resource("dynamodb", region_name=REGION)
table = dynamodb.Table(TABLE_NAME)
bedrock = boto3.client("bedrock-runtime", region_name=REGION)


class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return int(obj) if obj % 1 == 0 else float(obj)
        return super().default(obj)


def _to_dynamo(obj):
    if isinstance(obj, float):
        return Decimal(str(obj))
    if isinstance(obj, dict):
        return {k: _to_dynamo(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_to_dynamo(v) for v in obj]
    return obj


def _response(status_code: int, payload: dict):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Content-Type,Authorization",
            "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
        },
        "body": json.dumps(payload, cls=DecimalEncoder),
    }


def _parse_body(event: dict) -> dict:
    raw = event.get("body") or "{}"
    if event.get("isBase64Encoded"):
        import base64
        raw = base64.b64decode(raw).decode("utf-8")
    try:
        return json.loads(raw)
    except Exception:
        return {}


def handle_health():
    return _response(
        200,
        {
            "status": "ok",
            "service": "handover-vault-api",
            "region": REGION,
            "dynamodbTable": TABLE_NAME,
            "bedrockEnabled": True,
            "bedrockModels": BEDROCK_CANDIDATES,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )


def handle_get_societies():
    resp = table.get_item(Key={"pk": "GLOBAL", "sk": "SOCIETIES"})
    item = resp.get("Item")
    if not item:
        return _response(200, {"found": False, "societies": []})
    return _response(
        200,
        {
            "found": True,
            "societies": item.get("societies", []),
            "updatedAt": item.get("updatedAt"),
        },
    )


def handle_put_societies(body: dict):
    societies = body.get("societies")
    if not isinstance(societies, list):
        return _response(400, {"error": "Expected 'societies' list"})
    now = datetime.now(timezone.utc).isoformat()
    table.put_item(
        Item=_to_dynamo(
            {
                "pk": "GLOBAL",
                "sk": "SOCIETIES",
                "societies": societies,
                "updatedAt": now,
            }
        )
    )
    return _response(200, {"status": "saved", "count": len(societies), "updatedAt": now})


def handle_get_workspace(society_id: str):
    resp = table.get_item(Key={"pk": f"SOCIETY#{society_id}", "sk": "WORKSPACE"})
    item = resp.get("Item")
    if not item:
        return _response(200, {"found": False, "workspace": None})
    return _response(
        200,
        {
            "found": True,
            "workspace": item.get("workspace"),
            "updatedAt": item.get("updatedAt"),
        },
    )


def handle_put_workspace(society_id: str, body: dict):
    workspace = body.get("workspace")
    if not isinstance(workspace, dict):
        return _response(400, {"error": "Expected 'workspace' object"})
    now = datetime.now(timezone.utc).isoformat()
    table.put_item(
        Item=_to_dynamo(
            {
                "pk": f"SOCIETY#{society_id}",
                "sk": "WORKSPACE",
                "workspace": workspace,
                "updatedAt": now,
            }
        )
    )
    return _response(200, {"status": "saved", "societyId": society_id, "updatedAt": now})


def handle_post_chat(society_id: str, body: dict):
    message = body.get("message")
    if not isinstance(message, dict) or not message.get("text"):
        return _response(400, {"error": "Expected 'message' object with 'text'"})

    resp = table.get_item(Key={"pk": f"SOCIETY#{society_id}", "sk": "WORKSPACE"})
    item = resp.get("Item")
    workspace = (item.get("workspace") if item else None) or {
        "dossiers": body.get("fallbackWorkspace", {}).get("dossiers", []),
        "decisions": body.get("fallbackWorkspace", {}).get("decisions", []),
        "credentials": body.get("fallbackWorkspace", {}).get("credentials", []),
        "activities": body.get("fallbackWorkspace", {}).get("activities", []),
        "chatMessages": body.get("fallbackWorkspace", {}).get("chatMessages", []),
    }

    existing_msgs = workspace.get("chatMessages", [])
    existing_ids = {m.get("id") for m in existing_msgs}
    if message.get("id") not in existing_ids:
        existing_msgs.append(message)
        workspace["chatMessages"] = existing_msgs[-120:]

    now = datetime.now(timezone.utc).isoformat()
    table.put_item(
        Item=_to_dynamo(
            {
                "pk": f"SOCIETY#{society_id}",
                "sk": "WORKSPACE",
                "workspace": workspace,
                "updatedAt": now,
            }
        )
    )
    return _response(
        200,
        {
            "status": "sent",
            "chatMessages": workspace["chatMessages"],
            "updatedAt": now,
        },
    )


def handle_bedrock_rag(body: dict):
    query = (body.get("query") or "").strip()
    society_name = (body.get("societyName") or "KIIT University Society").strip()
    citations = body.get("citations") or []

    if not query:
        return _response(400, {"error": "Missing 'query'"})
    if not citations:
        return _response(200, {"mode": "no-context", "answer": ""})

    context_lines = []
    for c in citations[:5]:
        idx = c.get("index", 1)
        title = c.get("sourceTitle", "Vault Record")
        author = c.get("author", "Senior Lead")
        year = c.get("year", "2025")
        snippet = c.get("snippet", "")
        context_lines.append(f"[{idx}] {title} (Author: {author}, {year}):\n{snippet}")

    context_block = "\n\n".join(context_lines)
    system_prompt = (
        f"You are 'Ask Past Leads', an institutional memory AI co-pilot for {society_name} at KIIT University. "
        "Answer strictly and exclusively using the verified vault records provided. "
        "Cite sources inline using bracket numbers like [1], [2]. "
        "Format cleanly in GitHub markdown with a concise ### heading, bullet points or draft email blockquote if asked to draft, "
        "and zero fabricated metrics or outside assumptions."
    )
    user_prompt = f"VERIFIED VAULT RECORDS:\n{context_block}\n\nQUESTION:\n{query}"

    last_error = None
    for model_id in BEDROCK_CANDIDATES:
        try:
            t0 = time.time()
            res = bedrock.converse(
                modelId=model_id,
                system=[{"text": system_prompt}],
                messages=[{"role": "user", "content": [{"text": user_prompt}]}],
                inferenceConfig={"maxTokens": 650, "temperature": 0.25},
            )
            parts = res.get("output", {}).get("message", {}).get("content", [])
            answer = "".join(p.get("text", "") for p in parts).strip()
            if answer:
                return _response(
                    200,
                    {
                        "mode": "aws-bedrock",
                        "modelId": model_id,
                        "latencyMs": int((time.time() - t0) * 1000),
                        "answer": answer,
                    },
                )
        except ClientError as err:
            last_error = f"{model_id}: {err.response['Error'].get('Code')} - {err.response['Error'].get('Message')}"
        except Exception as err:
            last_error = f"{model_id}: {str(err)}"

    return _response(
        200,
        {
            "mode": "bedrock-unavailable",
            "reason": last_error or "Bedrock model invocation unavailable",
            "answer": "",
        },
    )


def lambda_handler(event, context):
    # Support both HTTP API v2 (payload 2.0) and REST API v1
    method = (
        event.get("requestContext", {}).get("http", {}).get("method")
        or event.get("httpMethod")
        or "GET"
    ).upper()
    raw_path = event.get("rawPath") or event.get("path") or "/"
    path = raw_path.rstrip("/") or "/"

    if method == "OPTIONS":
        return _response(200, {"ok": True})

    try:
        if path == "/" or path == "/health":
            return handle_health()

        if path == "/societies":
            if method == "GET":
                return handle_get_societies()
            if method == "PUT":
                return handle_put_societies(_parse_body(event))

        if path.startswith("/workspace/"):
            society_id = path.split("/workspace/", 1)[1].strip("/")
            if not society_id:
                return _response(400, {"error": "Missing societyId"})
            if method == "GET":
                return handle_get_workspace(society_id)
            if method == "PUT":
                return handle_put_workspace(society_id, _parse_body(event))

        if path.startswith("/chat/"):
            society_id = path.split("/chat/", 1)[1].strip("/")
            if not society_id:
                return _response(400, {"error": "Missing societyId"})
            if method == "POST":
                return handle_post_chat(society_id, _parse_body(event))

        if path == "/ai/rag" and method == "POST":
            return handle_bedrock_rag(_parse_body(event))

        return _response(404, {"error": f"Route not found: {method} {path}"})
    except Exception as exc:
        return _response(500, {"error": str(exc)})
