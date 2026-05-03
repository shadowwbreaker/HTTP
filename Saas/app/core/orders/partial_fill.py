def apply_partial_fill(order, fill_qty: float, fill_price: float):
    total_cost_existing = order.avg_fill_price * order.filled_quantity
    total_cost_new = fill_price * fill_qty

    new_total_qty = order.filled_quantity + fill_qty
    new_avg_price = (total_cost_existing + total_cost_new) / new_total_qty

    order.filled_quantity = new_total_qty
    order.avg_fill_price = new_avg_price