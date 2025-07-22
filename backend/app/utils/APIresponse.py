from typing import Any


def APIresponse(data: Any = None, msg: str = "", status: int = 200):
    return {"detail": {"data": data, "msg": msg, "status": status}}


def APIresponseDetail(data: Any = None, msg: str = "", status: int = 404):
    return {"data": data, "msg": msg, "status": status}
