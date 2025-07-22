from datetime import datetime, date


def model_to_dict(instance, include_relationships=False, exclude_fields=None):
    if instance is None:
        return None

    if exclude_fields is None:
        exclude_fields = []

    def serialize_value(value):
        if isinstance(value, (datetime, date)):
            return value.isoformat()
        return value

    data = {
        column.name: serialize_value(getattr(instance, column.name))
        for column in instance.__table__.columns
        if column.name not in exclude_fields
    }

    if include_relationships:
        for relationship in instance.__mapper__.relationships:
            rel_value = getattr(instance, relationship.key)
            if rel_value is None:
                data[relationship.key] = None
            elif relationship.uselist:
                data[relationship.key] = [model_to_dict(item) for item in rel_value]
            else:
                data[relationship.key] = model_to_dict(rel_value)

    return data
